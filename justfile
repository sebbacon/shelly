# Project tasks

clean:
	. .venv/bin/activate && ruff check --fix . && isort .

test:
	. .venv/bin/activate && pytest
	npm test

coverage:
	. .venv/bin/activate && pytest --cov --cov-report=term-missing

scrape-docs:
	. .venv/bin/activate && python -m shelly.scraper

build:
	set -a && . .env && set +a && . .venv/bin/activate && python tools/render_switch_script.py

check:
	. .venv/bin/activate && ruff check .
	npm install
	npm run lint

upload: build
	set -a && . .env && set +a && . .venv/bin/activate && python tools/upload_switch_script.py

logs *args:
	set -a && . .env && set +a && . .venv/bin/activate && python tools/tail_debug_logs.py {{args}}

status:
	set -a && . .env && set +a && . .venv/bin/activate && python tools/device_script.py status

restart:
	set -a && . .env && set +a && . .venv/bin/activate && python tools/device_script.py restart

log-ping:
	set -a && . .env && set +a && . .venv/bin/activate && python tools/device_script.py log-ping
