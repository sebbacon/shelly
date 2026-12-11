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
	. .venv/bin/activate && python -m shelly.device build

check:
	. .venv/bin/activate && ruff check .
	npm install
	npm run lint

upload:
	. .venv/bin/activate && python -m shelly.device upload

logs *args:
	. .venv/bin/activate && python -m shelly.device logs {{args}}

status:
	. .venv/bin/activate && python -m shelly.device status

restart:
	. .venv/bin/activate && python -m shelly.device restart

log-ping:
	. .venv/bin/activate && python -m shelly.device log-ping
