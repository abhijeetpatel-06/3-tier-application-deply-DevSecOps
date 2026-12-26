TF := terraform -chdir=terraform

.DEFAULT_GOAL := help
.PHONY: help init fmt validate plan apply output test monitoring-check deploy health destroy

help: ## list commands
	@grep -E '^[a-z-]+:.*##' $(MAKEFILE_LIST) | sed 's/:.*## /\t/'

init: ## terraform init (needs terraform/backend.hcl)
	$(TF) init -backend-config=backend.hcl

fmt: ## format terraform
	$(TF) fmt -recursive

validate: ## check formatting and config
	$(TF) fmt -check -recursive
	$(TF) validate

plan: ## save a plan for review
	$(TF) plan -out=tfplan

apply: ## apply the saved plan (asks first)
	@read -p "This creates billable resources. Type 'apply': " a; [ "$$a" = apply ]
	$(TF) apply tfplan

output: ## show terraform outputs
	$(TF) output

test: ## application tests
	cd app && npm ci && npm run lint && npm test

monitoring-check: ## check targets (Phase 6)
	@echo "NOT RUN: not written yet"; exit 1

deploy: ## deploy application (Phase 9)
	@echo "NOT RUN: not written yet"; exit 1

health: ## local health check
	curl -fsS http://127.0.0.1:3000/health

destroy: ## remove infrastructure (asks first)
	@read -p "This deletes infrastructure. Type 'destroy': " a; [ "$$a" = destroy ]
	$(TF) destroy

COMPOSE := docker compose --env-file .env -f docker/compose.local.yml
.PHONY: up down logs

.env: # first run only: random local DB password
	(umask 077; sed "s/^DB_PASSWORD=$$/DB_PASSWORD=$$(openssl rand -hex 16)/" .env.example > .env)

up: .env ## run app and MySQL locally
	$(COMPOSE) up -d --build

down: ## stop local containers, data is kept
	$(COMPOSE) down

logs: ## follow local logs
	$(COMPOSE) logs -f
