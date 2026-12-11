import os
from pathlib import Path


class ImproperlyConfigured(RuntimeError):
    pass


REQUIRED_ENV_VARS = (
    "SHELLY_CLOUD_SERVER",
    "SHELLY_CLOUD_AUTH_KEY",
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
