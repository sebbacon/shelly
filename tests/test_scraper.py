import os
import runpy
import sys
from pathlib import Path
from urllib.parse import urlparse

import pytest
import requests

import shelly.scraper as scraper
from shelly import env

ImproperlyConfigured = scraper.ImproperlyConfigured
scrape_docs = scraper.scrape_docs


@pytest.fixture(autouse=True)
def reset_ca_cache():
    scraper._ca_bundle_path.cache_clear()
    yield
    scraper._ca_bundle_path.cache_clear()


class DummyResponse:
    def __init__(self, html):
        self.text = html

    def raise_for_status(self):
        return None


def _raise_ssl_error(*args, **kwargs):
    raise requests.exceptions.SSLError("bad cert")


def test_scrape_converts_html_to_markdown_without_nav(monkeypatch, tmp_path):
    html = """
    <html>
        <body>
            <header><div>Navigation Header</div></header>
            <nav><ul><li>Home</li><li>Docs</li></ul></nav>
            <main>
                <h1>Doc Title</h1>
                <p>Some description here.</p>
                <section>
                    <h2>Usage</h2>
                    <p>Call the API with care.</p>
                    <pre><code>curl example</code></pre>
                </section>
            </main>
            <footer>Footer content</footer>
        </body>
    </html>
    """

    monkeypatch.setenv("SHELLY_CLOUD_SERVER", "server")
    monkeypatch.setenv("SHELLY_CLOUD_AUTH_KEY", "auth")

    base_url = "https://shelly-api-docs.shelly.cloud/gen2/"
    pages = {base_url: html}

    monkeypatch.setattr(
        "shelly.scraper._fetch_html",
        lambda url, ca: pages[url],
    )

    docs_dir = tmp_path / "docs"
    output_paths = scrape_docs(base_url, docs_dir)

    assert len(output_paths) == 1
    output_path = output_paths[0]
    assert output_path == docs_dir / "gen2" / "index.md"
    content = output_path.read_text()
    assert "Doc Title" in content
    assert "Navigation Header" not in content
    assert "Home" not in content
    assert output_path.name == "index.md"


def test_scrape_creates_docs_directory(monkeypatch, tmp_path):
    html = "<html><body><main><h1>Only Title</h1></main></body></html>"

    monkeypatch.setenv("SHELLY_CLOUD_SERVER", "server")
    monkeypatch.setenv("SHELLY_CLOUD_AUTH_KEY", "auth")

    monkeypatch.setattr(
        "shelly.scraper._fetch_html",
        lambda url, ca: html,
    )

    docs_dir = tmp_path / "docs"
    scrape_docs("https://shelly-api-docs.shelly.cloud/gen2/", docs_dir)

    assert (docs_dir / "gen2").exists()


def test_scrape_uses_embedded_ca_bundle(monkeypatch, tmp_path):
    html = "<html><body><main><h1>Only Title</h1></main></body></html>"

    monkeypatch.setenv("SHELLY_CLOUD_SERVER", "server")
    monkeypatch.setenv("SHELLY_CLOUD_AUTH_KEY", "auth")

    captured = {}

    def fake_get(url, timeout, verify):
        captured["verify"] = verify
        return DummyResponse(html)

    monkeypatch.setattr("shelly.scraper.requests.get", fake_get)

    docs_dir = tmp_path / "docs"
    output_paths = scrape_docs("https://shelly-api-docs.shelly.cloud/gen2/", docs_dir)

    verify_path = Path(captured["verify"])
    assert verify_path.exists()
    bundle_text = verify_path.read_text()
    assert "Sectigo Public Server Authentication Root R46" in bundle_text
    assert output_paths[0].exists()


def test_scrape_uses_custom_ca_bundle(monkeypatch, tmp_path):
    html = "<html><body><main><h1>Only Title</h1></main></body></html>"

    monkeypatch.setenv("SHELLY_CLOUD_SERVER", "server")
    monkeypatch.setenv("SHELLY_CLOUD_AUTH_KEY", "auth")

    custom_bundle = tmp_path / "bundle.pem"
    custom_bundle.write_text("-----BEGIN CERTIFICATE-----\n-----END CERTIFICATE-----\n")
    monkeypatch.setenv("SHELLY_DOCS_CA_BUNDLE", str(custom_bundle))

    captured = {}

    def fake_get(url, timeout, verify):
        captured["verify"] = verify
        return DummyResponse(html)

    monkeypatch.setattr("shelly.scraper.requests.get", fake_get)

    docs_dir = tmp_path / "docs"
    output_paths = scrape_docs("https://shelly-api-docs.shelly.cloud/gen2/", docs_dir)

    assert captured["verify"] == str(custom_bundle)
    assert output_paths[0].exists()


def test_scrape_raises_when_custom_ca_missing(monkeypatch, tmp_path):
    monkeypatch.setenv("SHELLY_CLOUD_SERVER", "server")
    monkeypatch.setenv("SHELLY_CLOUD_AUTH_KEY", "auth")
    monkeypatch.setenv("SHELLY_DOCS_CA_BUNDLE", str(tmp_path / "missing.pem"))

    with pytest.raises(ImproperlyConfigured):
        scrape_docs("https://shelly-api-docs.shelly.cloud/gen2/", tmp_path / "docs")


def test_scrape_crawls_internal_links(monkeypatch, tmp_path):
    base_url = "https://shelly-api-docs.shelly.cloud/gen2/"
    rest_url = "https://shelly-api-docs.shelly.cloud/gen2/rest/"
    detail_url = "https://shelly-api-docs.shelly.cloud/gen2/rest/details.html"

    pages = {
        base_url: """
        <html><body>
            <main>
                <h1>Base</h1>
                <a href=\"rest/\">REST</a>
                <a href=\"https://example.com/out\">External</a>
                <a href=\"asset.png\">Asset</a>
                <a href=\"./\">Self</a>
                <a href=\"rest/index.html\">Rest Index</a>
                <a href=\"mailto:docs@example.com\">Email</a>
                <a href=\"javascript:void(0)\">JS</a>
                <a href=\"tel:+123\">Call</a>
            </main>
        </body></html>
        """,
        rest_url: """
        <html><body>
            <main>
                <h1>Rest</h1>
                <a href=\"details.html\">Details</a>
                <a href=\"#fragment\">Fragment</a>
            </main>
        </body></html>
        """,
        detail_url: """
        <html><body>
            <main>
                <h1>Details</h1>
            </main>
        </body></html>
        """,
    }

    fetched = []

    monkeypatch.setenv("SHELLY_CLOUD_SERVER", "server")
    monkeypatch.setenv("SHELLY_CLOUD_AUTH_KEY", "auth")

    def fake_fetch(url, ca):
        fetched.append(url)
        return pages[url]

    monkeypatch.setattr("shelly.scraper._fetch_html", fake_fetch)

    docs_dir = tmp_path / "docs"
    paths = scrape_docs(base_url, docs_dir)

    expected = {
        docs_dir / "gen2" / "index.md",
        docs_dir / "gen2" / "rest" / "index.md",
        docs_dir / "gen2" / "rest" / "details.md",
    }

    assert set(paths) == expected
    for path in expected:
        assert path.exists()

    assert set(fetched) == {base_url, rest_url, detail_url}

    all_written = {p for p in docs_dir.rglob("*.md")}
    assert all_written == expected


def test_normalize_url_filters_and_normalizes():
    base_url = "https://example.com/gen2/"
    base_parsed = urlparse(base_url)
    base_path = base_parsed.path

    assert scraper._normalize_url("index.html", base_url, base_parsed, base_path) == base_url
    assert scraper._normalize_url("https://example.com/gen2", base_url, base_parsed, base_path) == base_url
    assert scraper._normalize_url("https://example.com/gen2/sub/", base_url, base_parsed, base_path) == "https://example.com/gen2/sub/"
    assert scraper._normalize_url("http://example.com/gen2/", base_url, base_parsed, base_path) is None
    assert scraper._normalize_url("https://other.com/gen2/", base_url, base_parsed, base_path) is None
    assert scraper._normalize_url("../secret/", base_url, base_parsed, base_path) is None
    assert scraper._normalize_url("manual.pdf", base_url, base_parsed, base_path) is None
    assert scraper._normalize_url("https://example.com", base_url, base_parsed, base_path) is None

    root_url = "https://example.com/"
    root_parsed = urlparse(root_url)
    root_path = root_parsed.path

    assert scraper._normalize_url("index.html", root_url, root_parsed, root_path) == root_url
    assert scraper._normalize_url("https://example.com", root_url, root_parsed, root_path) == root_url

    virtual_url = "https://example.com/gen2/virtual/"
    virtual_parsed = urlparse(virtual_url)
    assert (
        scraper._normalize_url("text", virtual_url, virtual_parsed, virtual_parsed.path)
        == "https://example.com/gen2/virtual/text/"
    )


def test_output_path_removes_legacy_file(tmp_path):
    docs_dir = tmp_path / "docs"
    legacy = docs_dir / "foo"
    legacy.parent.mkdir(parents=True, exist_ok=True)
    legacy_file = legacy.with_suffix(".md")
    legacy_file.write_text("stale")

    path = scraper._output_path_for("https://example.com/foo/", docs_dir)

    assert not legacy_file.exists()
    assert path == legacy / "index.md"


def test_ca_bundle_raises_when_embedded_missing(monkeypatch, tmp_path):
    monkeypatch.setenv("SHELLY_CLOUD_SERVER", "server")
    monkeypatch.setenv("SHELLY_CLOUD_AUTH_KEY", "auth")
    monkeypatch.delenv("SHELLY_DOCS_CA_BUNDLE", raising=False)

    monkeypatch.setattr(scraper, "EXTRA_CA_CERT", tmp_path / "nope.pem", raising=False)

    with pytest.raises(ImproperlyConfigured):
        scrape_docs("https://shelly-api-docs.shelly.cloud/gen2/", tmp_path / "docs")


def test_scrape_writes_root_index_for_top_level_url(monkeypatch, tmp_path):
    base_url = "https://example.com/"
    pages = {base_url: "<html><body><main><h1>Root</h1></main></body></html>"}

    monkeypatch.setenv("SHELLY_CLOUD_SERVER", "server")
    monkeypatch.setenv("SHELLY_CLOUD_AUTH_KEY", "auth")
    monkeypatch.setattr("shelly.scraper._fetch_html", lambda url, ca: pages[url])

    docs_dir = tmp_path / "docs"
    paths = scrape_docs(base_url, docs_dir)

    assert paths == [docs_dir / "index.md"]
    assert paths[0].exists()


def test_scrape_normalizes_base_url_without_trailing_slash(monkeypatch, tmp_path):
    base_url = "https://example.com/gen2"
    canonical = "https://example.com/gen2/"
    pages = {canonical: "<html><body><main><h1>Base</h1></main></body></html>"}

    monkeypatch.setenv("SHELLY_CLOUD_SERVER", "server")
    monkeypatch.setenv("SHELLY_CLOUD_AUTH_KEY", "auth")
    monkeypatch.setattr("shelly.scraper._fetch_html", lambda url, ca: pages[url])

    docs_dir = tmp_path / "docs"
    paths = scrape_docs(base_url, docs_dir)

    expected = docs_dir / "gen2" / "index.md"
    assert paths == [expected]
    assert expected.exists()


def test_fetch_html_falls_back_to_curl(monkeypatch, tmp_path):
    monkeypatch.setattr("shelly.scraper.requests.get", _raise_ssl_error)

    monkeypatch.setattr("shelly.scraper.shutil.which", lambda name: "/usr/bin/curl")

    class Result:
        returncode = 0
        stdout = "<html></html>"
        stderr = ""

    ca_path = tmp_path / "dummy.pem"

    def fake_run(cmd, capture_output, text, check, env):
        assert "--fail" in cmd
        assert env["CURL_CA_BUNDLE"] == str(ca_path)
        return Result()

    monkeypatch.setattr("shelly.scraper.subprocess.run", fake_run)

    html = scraper._fetch_html("https://example.com", ca_path)
    assert html == "<html></html>"


def test_fetch_html_raises_when_curl_missing(monkeypatch, tmp_path):
    monkeypatch.setattr("shelly.scraper.requests.get", _raise_ssl_error)
    monkeypatch.setattr("shelly.scraper.shutil.which", lambda name: None)

    with pytest.raises(ImproperlyConfigured):
        scraper._fetch_html("https://example.com", tmp_path / "dummy.pem")


def test_fetch_html_raises_when_curl_fails(monkeypatch, tmp_path):
    monkeypatch.setattr("shelly.scraper.requests.get", _raise_ssl_error)
    monkeypatch.setattr("shelly.scraper.shutil.which", lambda name: "/usr/bin/curl")

    class Result:
        returncode = 7
        stdout = ""
        stderr = "connection reset"

    monkeypatch.setattr(
        "shelly.scraper.subprocess.run",
        lambda *args, **kwargs: Result(),
    )

    with pytest.raises(RuntimeError) as exc:
        scraper._fetch_html("https://example.com", tmp_path / "dummy.pem")

    assert "curl exited with code 7" in str(exc.value)


def test_fetch_html_ignores_404_from_curl(monkeypatch, tmp_path):
    monkeypatch.setattr("shelly.scraper.requests.get", _raise_ssl_error)
    monkeypatch.setattr("shelly.scraper.shutil.which", lambda name: "/usr/bin/curl")

    class Result:
        returncode = 22
        stdout = ""
        stderr = "curl: (22) The requested URL returned error: 404"

    monkeypatch.setattr(
        "shelly.scraper.subprocess.run",
        lambda *args, **kwargs: Result(),
    )

    html = scraper._fetch_html("https://example.com/missing", tmp_path / "dummy.pem")
    assert html == ""


def test_missing_env_raises_improperly_configured(monkeypatch, tmp_path):
    for key in ("SHELLY_CLOUD_SERVER", "SHELLY_CLOUD_AUTH_KEY"):
        monkeypatch.delenv(key, raising=False)

    env_path = tmp_path / ".env"
    env_path.write_text("SHELLY_CLOUD_SERVER=abc\n")

    with pytest.raises(ImproperlyConfigured):
        scrape_docs("https://shelly-api-docs.shelly.cloud/gen2/", tmp_path / "docs", env_path=env_path)


def test_html_to_markdown_removes_embedded_navigation(monkeypatch):
    html = """
    <html><body>
        <main>
            <header>Logo</header>
            <div class="primary-nav">nav text</div>
            <div class="nav primary">list nav</div>
            <section role="navigation">role nav</section>
            <nav><ul><li>Option</li></ul></nav>
            <article>
                <h1>Real Content</h1>
                <p>Keep this text.</p>
                <script>console.log('remove me');</script>
            </article>
            <aside>Sidebar</aside>
        </main>
    </body></html>
    """

    markdown = scraper.html_to_markdown(html)

    assert "nav text" not in markdown
    assert "role nav" not in markdown
    assert "Option" not in markdown
    assert "Sidebar" not in markdown
    assert "list nav" not in markdown
    assert "Real Content" in markdown
    assert "console.log" not in markdown


def test_dominant_content_prefers_article_when_main_missing():
    soup = scraper.BeautifulSoup("<body><article><p>info</p></article></body>", "html.parser")
    node = scraper._dominant_content_node(soup.body)
    assert node.name == "article"


def test_load_env_handles_missing_file(tmp_path):
    env_path = tmp_path / "missing.env"
    result = env.load_env(env_path)
    assert result == env_path


def test_load_env_parses_comments_and_sets_values(monkeypatch, tmp_path):
    env_path = tmp_path / ".env"
    env_path.write_text("# comment\nA=1\nB=2\n")
    monkeypatch.delenv("A", raising=False)
    monkeypatch.setenv("B", "from-env")

    env.load_env(env_path)

    assert os.environ["A"] == "1"
    assert os.environ["B"] == "from-env"


def test_remove_navigation_allows_none():
    assert scraper._remove_navigation(None) is None


def test_dominant_content_returns_body_when_no_special_tags():
    soup = scraper.BeautifulSoup("<body><div>plain</div></body>", "html.parser")
    node = scraper._dominant_content_node(soup.body)
    assert node == soup.body


def test_dominant_content_handles_none():
    assert scraper._dominant_content_node(None) is None


def test_class_contains_nav_handles_iterables():
    assert scraper._class_contains_nav(["foo", "nav-item"]) is True
    assert scraper._class_contains_nav(["foo", "bar"]) is False


def test_main_uses_scrape_docs(monkeypatch, capsys):
    returned_paths = [Path("docs/gen2/index.md"), Path("docs/gen2/rest/index.md")]

    def fake_scrape_docs(url, docs_dir):
        assert url == "https://shelly-api-docs.shelly.cloud/gen2/"
        assert docs_dir == Path("docs")
        return returned_paths

    monkeypatch.setattr(scraper, "scrape_docs", fake_scrape_docs)

    scraper.main()

    captured = capsys.readouterr()
    assert "Scraped 2 pages into docs" in captured.out


def test_module_entry_point_runs_main(monkeypatch, tmp_path, capsys):
    base_url = "https://shelly-api-docs.shelly.cloud/gen2/"
    pages = {base_url: "<html><body><main><h1>Generated</h1></main></body></html>"}

    def fake_get(url, timeout, verify):
        assert Path(verify).exists()
        return DummyResponse(pages[url])

    monkeypatch.setenv("SHELLY_CLOUD_SERVER", "server")
    monkeypatch.setenv("SHELLY_CLOUD_AUTH_KEY", "auth")
    monkeypatch.setattr(requests, "get", fake_get)
    monkeypatch.chdir(tmp_path)
    monkeypatch.delitem(sys.modules, "shelly.scraper", raising=False)

    runpy.run_module("shelly.scraper", run_name="__main__", alter_sys=True)

    captured = capsys.readouterr()
    assert "Scraped 1 page into docs" in captured.out

    docs_path = Path("docs/gen2/index.md")
    assert docs_path.exists()
