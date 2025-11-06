#!/usr/bin/env bash
set -e
cd contracts && npm i && npx hardhat compile
cd ..
node deploy/export-artifacts.ts


