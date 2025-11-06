#!/usr/bin/env bash
set -e

# Chain A
pkill anvil || true
(anvil --chain-id 1337 --host 127.0.0.1 --port 8545 --block-time 1 > /tmp/anvilA.log 2>&1 &)

# Chain B
(anvil --chain-id 2337 --host 127.0.0.1 --port 8546 --block-time 1 > /tmp/anvilB.log 2>&1 &)
echo "Anvil A on 8545 (id 1337), Anvil B on 8546 (id 2337)"


