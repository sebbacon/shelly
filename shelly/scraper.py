import os
import shutil
import subprocess
import tempfile
from collections import deque
from functools import lru_cache
from pathlib import Path, PurePosixPath
from urllib.parse import urljoin, urlparse

import certifi
import requests
from bs4 import BeautifulSoup
from markdownify import markdownify
from requests import exceptions as request_exc


class ImproperlyConfigured(RuntimeError):
    pass


REQUIRED_ENV_VARS = (
    "SHELLY_CLOUD_SERVER",
    "SHELLY_CLOUD_AUTH_KEY",
)

EXTRA_CA_CERT = Path(__file__).with_name("certs").joinpath(
    "sectigo_public_server_authentication_root_r46.pem"
)


def load_env(env_path=None):
    path = Path(env_path) if env_path is not None else Path(".env")
    if not path.exists():
        return path

    for line in path.read_text().splitlines():
        if not line or line.strip().startswith("#"):
            continue
        key, sep, value = line.partition("=")
        if sep and key and key not in os.environ:
            os.environ[key] = value
    return path


def ensure_env(env_path=None):
    load_env(env_path)
    missing = [key for key in REQUIRED_ENV_VARS if not os.environ.get(key)]
    if missing:
        raise ImproperlyConfigured(
            "Missing required environment variables: " + ", ".join(missing)
        )


@lru_cache(maxsize=1)
def _ca_bundle_path():
    custom_bundle = os.environ.get("SHELLY_DOCS_CA_BUNDLE")
    if custom_bundle:
        bundle_path = Path(custom_bundle)
        if not bundle_path.is_file():
            raise ImproperlyConfigured(
                f"Custom CA bundle not found at {bundle_path}"
            )
        return bundle_path

    if not EXTRA_CA_CERT.exists():
        raise ImproperlyConfigured(
            f"Embedded CA certificate missing at {EXTRA_CA_CERT}"
        )

    base_bundle = Path(certifi.where()).read_bytes()
    extra_bundle = EXTRA_CA_CERT.read_bytes()

    combined = Path(tempfile.gettempdir()) / "shelly_docs_ca_bundle.pem"
    combined.write_bytes(base_bundle + b"\n" + extra_bundle)
    return combined


def _normalize_url(href, current_url, base_parsed, base_path):
    joined = urljoin(current_url, href)
    parsed = urlparse(joined)
    if parsed.scheme != base_parsed.scheme:
        return None
    if parsed.netloc != base_parsed.netloc:
        return None

    target_path = parsed.path or "/"
    if target_path.endswith("index.html"):
        target_path = target_path[: -len("index.html")]
        if not target_path.endswith("/"):  # pragma: no cover - slash already present after slicing
            target_path += "/"

    if not target_path:  # pragma: no cover - normalized inputs always non-empty
        target_path = "/"

    if base_path.endswith("/") and target_path == base_path[:-1]:  # pragma: no cover
        target_path = base_path

    if not target_path.startswith(base_path):
        return None

    if not PurePosixPath(target_path).suffix and not target_path.endswith("/"):
        target_path += "/"

    suffix = PurePosixPath(target_path).suffix.lower()
    if suffix and suffix not in {".html", ".htm"}:
        return None

    cleaned = parsed._replace(path=target_path, params="", query="", fragment="")
    normalized = cleaned.geturl()
    return normalized if not target_path.endswith("/") else normalized.rstrip("/") + "/"


def _extract_links(html, current_url, base_parsed, base_path):
    soup = BeautifulSoup(html, "html.parser")
    links = set()
    for tag in soup.find_all("a", href=True):
        href = tag["href"].strip()
        if not href or href.startswith("#"):
            continue
        lowered = href.lower()
        if lowered.startswith("mailto:") or lowered.startswith("javascript:") or lowered.startswith("tel:"):
            continue
        normalized = _normalize_url(href, current_url, base_parsed, base_path)
        if normalized and normalized != current_url:
            links.add(normalized)
    return links


def _output_path_for(url, docs_directory):
    parsed = urlparse(url)
    relative = parsed.path.lstrip("/")
    relative_path = PurePosixPath(relative)

    if not relative_path.parts:
        dest_dir = docs_directory
        dest_file = dest_dir / "index.md"
    elif parsed.path.endswith("/"):
        dest_dir = docs_directory.joinpath(*relative_path.parts)
        legacy_file = dest_dir.with_suffix(".md")
        if legacy_file.exists():  # cleanup from older scraper versions
            legacy_file.unlink()
        dest_file = dest_dir / "index.md"
    else:
        parent_parts = relative_path.parts[:-1]
        dest_dir = docs_directory.joinpath(*parent_parts) if parent_parts else docs_directory
        stem = Path(relative_path.name).stem or "index"
        dest_file = dest_dir / f"{stem}.md"

    dest_file.parent.mkdir(parents=True, exist_ok=True)
    return dest_file


def _run_curl(url, ca_bundle):
    curl_path = shutil.which("curl")
    if curl_path is None:
        raise ImproperlyConfigured(
            "TLS handshake failed and 'curl' is not available for fallback"
        )

    env = os.environ.copy()
    env["CURL_CA_BUNDLE"] = str(ca_bundle)

    result = subprocess.run(
        [curl_path, "--fail", "--silent", "--show-error", url],
        capture_output=True,
        text=True,
        check=False,
        env=env,
    )
    if result.returncode != 0:
        raise RuntimeError(
            f"curl exited with code {result.returncode}: {result.stderr.strip()}"
        )
    return result.stdout


def _fetch_html(url, ca_bundle):
    try:
        response = requests.get(url, timeout=15, verify=str(ca_bundle))
        response.raise_for_status()
        return response.text
    except request_exc.SSLError:
        try:
            return _run_curl(url, ca_bundle)
        except RuntimeError as exc:
            message = str(exc)
            if "404" in message:
                return ""
            raise


def _remove_navigation(content_root):
    if content_root is None:
        return
    for selector in ("header", "nav", "footer", "aside"):
        for element in content_root.find_all(selector):
            element.decompose()
    for element in content_root.find_all(attrs={"role": "navigation"}):
        element.decompose()
    for element in content_root.find_all(class_=_class_contains_nav):
        element.decompose()


def _class_contains_nav(value):
    if isinstance(value, str):
        return "nav" in value.lower()
    if isinstance(value, (list, tuple, set)):
        return any(isinstance(item, str) and "nav" in item.lower() for item in value)
    return False


def _dominant_content_node(soup):
    if soup is None:
        return None
    if soup.find("main") is not None:
        return soup.find("main")
    if soup.find("article") is not None:
        return soup.find("article")
    return soup


def html_to_markdown(html):
    soup = BeautifulSoup(html, "html.parser")
    for selector in ("script", "style"):
        for element in soup.find_all(selector):
            element.decompose()

    body = soup.body or soup
    content_root = _dominant_content_node(body)
    _remove_navigation(content_root)

    markdown = markdownify(str(content_root), heading_style="ATX")
    return markdown.strip()


def scrape_docs(base_url, docs_dir, env_path=None):
    ensure_env(env_path)

    normalized_base = base_url.rstrip("/") + "/"
    base_parsed = urlparse(normalized_base)
    base_parsed = base_parsed._replace(params="", query="", fragment="")
    base_path = base_parsed.path or "/"
    if not base_path.endswith("/"):  # pragma: no cover - base normalized above
        base_path += "/"
    base_url_clean = base_parsed.geturl()

    ca_bundle = _ca_bundle_path()

    docs_directory = Path(docs_dir)
    docs_directory.mkdir(parents=True, exist_ok=True)

    visited = set()
    queue = deque([base_url_clean])
    output_paths = {}

    while queue:
        current_url = queue.popleft()
        if current_url in visited:  # pragma: no cover
            continue
        visited.add(current_url)

        html = _fetch_html(current_url, ca_bundle)
        markdown = html_to_markdown(html)

        output_path = _output_path_for(current_url, docs_directory)
        output_path.write_text(markdown + "\n")
        output_paths[current_url] = output_path

        for link in _extract_links(html, current_url, base_parsed, base_path):
            if link not in visited:
                queue.append(link)

    return sorted(set(output_paths.values()))


def main():
    docs_dir = Path("docs")
    output_paths = scrape_docs("https://shelly-api-docs.shelly.cloud/gen2/", docs_dir)
    count = len(output_paths)
    noun = "page" if count == 1 else "pages"
    print(f"Scraped {count} {noun} into {docs_dir}")


if __name__ == "__main__":
    main()
