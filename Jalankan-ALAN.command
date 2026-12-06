#!/bin/zsh
cd -- "${0:A:h}" || exit 1
export PORT="${PORT:-4173}"
exec npm run dev
