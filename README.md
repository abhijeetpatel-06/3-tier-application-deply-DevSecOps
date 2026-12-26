# Employee Management System on AWS (3-tier)

A small CRUD app, used as a reason to build the infrastructure around it properly:
Terraform, Ubuntu 24.04, Docker, Jenkins, Prometheus, Grafana and CloudWatch.

## Status
Phases 1 and 2 (layout and application). Nothing is deployed.

| Phase | Work | Done |
|---|---|---|
| 1 | Foundation | yes |
| 2 | Application | yes |
| 3-4 | Terraform and cost modes | |
| 5 | Ubuntu scripts | |
| 6-8 | Monitoring and alerts | |
| 9-11 | CI/CD, security, CloudWatch | |
| 12-14 | Docs, automation, testing | |

## Layout
- `app/` Node.js application
- `terraform/` root config and modules
- `scripts/` Ubuntu setup, app and monitoring kept apart
- `docker/`, `jenkins/`, `monitoring/`, `docs/`

## Commands
Built for Linux (tested target: Ubuntu 24.04).

    bash scripts/local-setup.sh   # once, then log in again
    make up                        # http://localhost:3000
    make down

`make test` needs Node.js 20 or newer on the host.
