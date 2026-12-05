#!/bin/bash
# Finder may start Terminal with a different PATH from an interactive shell.
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
if ! command -v node >/dev/null && [ -s "${NVM_DIR:-$HOME/.nvm}/nvm.sh" ]; then
  . "${NVM_DIR:-$HOME/.nvm}/nvm.sh"
fi
if ! command -v node >/dev/null; then
  echo "Install Node.js 22.12 or newer from https://nodejs.org/ and open this file again."
  read -r -p "Press Return to close. "
  exit 1
fi
folder=$(dirname "$0")
launcher="$folder/launch-preview.mjs"
if [ ! -f "$launcher" ]; then
  launcher="$folder/web/launch-preview.mjs"
fi
if [ ! -f "$launcher" ]; then
  echo "Place this file in the project root or its web folder."
  read -r -p "Press Return to close. "
  exit 1
fi
node "$launcher" || {
  read -r -p "Press Return to close. "
  exit 1
}
