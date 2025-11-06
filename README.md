# Cross-Chain IoT Data Exchange (Local, Software-Only)

A complete local demo that ingests simulated IoT MQTT messages, records hashed readings on Chain A, and securely mirrors them onto Chain B. Includes a Streamlit dashboard with live metrics and an explorer.

## Architecture

```
+-------------+        MQTT        +-----------+       emitReading       +-----------+
|  Simulator  |  --->  broker ---> |  Ingestor |  -->  Emitter (A)  ==>  |  Relayer  |
+-------------+                     +-----------+                         +-----------+
                                          |                                   |
                                          | ReadingEmitted event              | record(...)
                                          v                                   v
                                    Chain A (anvil, id 1337)           Chain B (anvil, id 2337)

Dashboard (Streamlit) reads Chain B events, computes latency (A->B), and shows throughput.
```

- **Emitter.sol (A)**: role-gated by `ingestor`, enforces per-device monotonic nonce.
- **Registry.sol (B)**: role-gated by `relayer`, idempotent by `sourceTxHash`.
- **Ingestor**: subscribes to MQTT topics, hashes payloads (sha256), enforces local nonce, sends to Chain A.
- **Relayer**: listens to Chain A events, verifies source tx receipt success, writes to Chain B.
- **Dashboard**: displays mirrored records, P50/P95 latency, throughput; includes explorer with filters.

## Prerequisites

- Node.js 20.x
- Python 3.11
- Foundry (provides `anvil`)
- MQTT broker on localhost:1883 (Mosquitto recommended). Fallback Node broker provided (`scripts/start-mqtt-aedes.js`).

## Quickstart

```bash
cp .env.example .env

# Start two local chains (1337 and 2337). Start your MQTT broker separately.
make up

# Compile contracts and export ABIs/binaries
make compile

# Deploy to both chains (copy addresses from output)
make deploy
# Update .env with EMITTER_ADDR and REGISTRY_ADDR

# Run everything: ingestor, relayer, simulator, dashboard
make demo
```

### Run services individually

```bash
make ingestor
make relayer
make sim
make ui
```

## Broker options

- Mosquitto (recommended): run locally on port 1883.
- Fallback Node broker:
  ```bash
  node scripts/start-mqtt-aedes.js
  ```

## Security notes

- **Nonce**: `Emitter` enforces per-device strictly increasing nonces.
- **Role gating**: `Emitter` only allows `ingestor`; `Registry` only allows `relayer`.
- **Idempotency**: `Registry` records each `sourceTxHash` once.
- **Receipt verification**: Relayer checks the source transaction receipt status on Chain A.

## Metrics

- **Latency**: P50/P95 from Chain A block timestamp to Chain B block timestamp.
- **Throughput**: records/min.
- **Errors** and **gas**: visible in process logs; extendable.

## Optional Docker (not required by default)

- Mosquitto config provided at `docker/mosquitto.conf`
- You can create a `docker-compose.yml` to run Mosquitto and point simulator/ingestor to it.

## Acceptance Tests (what to check)

- Unit compile: `npx hardhat compile` succeeds.
- Deploy locally: `node deploy/deployA.ts` and `deployB.ts` print addresses.
- Ingestor connects to MQTT and Chain A; prints tx confirmations.
- Relayer listens to A and mirrors to B; prints success lines.
- Dashboard shows increasing record count and latency metrics.

## Repository structure

See the project tree in the request; key paths:
- `contracts/` Hardhat config and Solidity contracts
- `deploy/` scripts to export artifacts and deploy
- `ingestor/` MQTT -> Chain A
- `relayer/` Chain A -> Chain B
- `simulator/` message generator
- `dashboard/` Streamlit UI
- `scripts/` helpers for chains and broker

## License

MIT


