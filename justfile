# Project tasks

default:
    @just --list

# Lint and tidy the Python docs scraper
clean:
    . .venv/bin/activate && ruff check --fix . && isort .

# Every test: the Worker's (and that each page's script parses) and the docs scraper's
test:
    npm test
    . .venv/bin/activate && pytest

# Coverage of both; the Worker's must be 100%
coverage:
    npm run coverage
    . .venv/bin/activate && pytest --cov --cov-report=term-missing

# Run the site locally at http://127.0.0.1:8787, with secrets from .env
dev:
    npx wrangler d1 migrations apply home --local
    npx wrangler dev --port 8787

# End-to-end smoke test against `just dev`, with pretend devices
smoke:
    node scripts/fake_device.mjs

# Tests and checks that gate a deploy
check:
    just test
    npm run worker:check

# Apply pending D1 migrations to the production database
migrate:
    npx wrangler d1 migrations apply home --remote

# Deploy the Worker to home.bacon.boutique
deploy-worker:
    npm run worker:deploy

# Check, then migrate and deploy
deploy: check migrate deploy-worker

# Stream the Worker's logs
tail:
    npx wrangler tail home

# Point a Shelly on this network at the site: just connect 192.168.1.132 [--stop-script 1]
connect *args:
    node scripts/connect_device.mjs {{args}}

# Mirror Shelly's Gen2+ API docs into docs/gen2/
scrape-docs:
    . .venv/bin/activate && python -m shelly.scraper
