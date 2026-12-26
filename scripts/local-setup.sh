#!/usr/bin/env bash
# Prepares an Ubuntu 24.04 workstation to run the project locally.
set -Eeuo pipefail

sudo apt-get update
sudo apt-get install -y git make curl openssl
# keep an existing Docker install; the Ubuntu packages would conflict with Docker's own
command -v docker >/dev/null || sudo apt-get install -y docker.io docker-compose-v2
sudo systemctl enable --now docker
sudo usermod -aG docker "$USER"
echo "Done. Log out and back in, then run: make up"
