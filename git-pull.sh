#!/bin/bash

# Skripta je namenjena za PRODUKCIJSKI server
# Automatizuje proces pull-ovanja update-ova sa GitHub repozitorijuma i uklanjanja nepotrebnih fajlova i foldera

git stash

git config --local --add pull.rebase true
git config --local --add rebase.stat true

if ! git pull origin; then
    git reset --hard
    git pull origin
fi

git stash apply

git stash drop

git config --local --unset pull.rebase
git config --local --unset rebase.stat

find ./frontend -mindepth 1 ! -path './frontend/build*' -exec rm -rf {} +