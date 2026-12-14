#!/bin/bash
cd "$HOME/ipod-nano"
exec "$HOME/ipod-nano/node_modules/electron/dist/electron" . --ozone-platform=x11 --no-sandbox > "$HOME/ipod-nano/journal.txt" 2>&1
