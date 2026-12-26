#!/usr/bin/env bash
# Shared helpers. Source this from the numbered scripts.
set -Eeuo pipefail

LOG_FILE="${LOG_FILE:-/var/log/ems-setup.log}"

log() { printf '%s [%s] %s\n' "$(date '+%F %T')" "${0##*/}" "$*" | tee -a "$LOG_FILE"; }
die() { log "ERROR: $*"; exit 1; }
require_root() { [[ $EUID -eq 0 ]] || die "run with sudo"; }

trap 'log "failed at line $LINENO"' ERR
