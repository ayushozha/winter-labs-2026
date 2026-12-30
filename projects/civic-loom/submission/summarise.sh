#!/usr/bin/env bash
set -eu
exec python3 "$(dirname "$0")/summarise.py" "$1" "$2"
