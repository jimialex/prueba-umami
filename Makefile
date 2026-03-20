.PHONY: build up up_analytics down stop restart api_bash web_bash test lint format api_logs web_logs
.SILENT: clean

COMPOSE := docker compose -f docker-compose.yml
COMPOSE_API := docker compose -f docker-compose.yml run --rm api
COMPOSE_WEB := docker compose -f docker-compose.yml run --rm web
API_TASK := $(COMPOSE_API) sh /app/scripts/api-task
WEB_TASK := $(COMPOSE_WEB) sh /app/scripts/web-task

ARG=

build:
	$(COMPOSE) build

up:
	$(COMPOSE) up

up_analytics:
	$(COMPOSE) up

down:
	$(COMPOSE) down

stop:
	docker ps -qa | xargs -r docker stop

restart: down up

api_bash:
	$(COMPOSE_API) sh

web_bash:
	$(COMPOSE_WEB) sh

test:
	$(API_TASK) pytest $(ARG)

lint:
	$(API_TASK) ruff check .
	$(API_TASK) mypy .
	$(WEB_TASK) lint

format:
	$(API_TASK) ruff format .
	$(WEB_TASK) format

api_logs:
	$(COMPOSE) logs -f api

web_logs:
	$(COMPOSE) logs -f web

clean:
	docker ps -aq | xargs -r docker stop
	docker ps -aq | xargs -r docker rm
