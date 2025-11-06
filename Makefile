SHELL := /bin/bash


export $(shell sed 's/=.*//' .env 2>/dev/null)


up:
	@echo "Starting two Anvil chains + MQTT (choose one broker option in README)..."
	@bash scripts/start-anvil.sh


compile:
	@cd contracts && npm i && npx hardhat compile
	@cd deploy && npm i && node export-artifacts.ts


deploy:
	@cd deploy && node deployA.ts
	@cd deploy && node deployB.ts


ingestor:
	@cd ingestor && npm i && npx ts-node src/index.ts


relayer:
	@cd relayer && npm i && npx ts-node src/index.ts


sim:
	@python3 -m venv simulator/.venv && source simulator/.venv/bin/activate && pip install -r simulator/requirements.txt && python simulator/gen.py


ui:
	@python3 -m venv dashboard/.venv && source dashboard/.venv/bin/activate && pip install -r dashboard/requirements.txt && streamlit run dashboard/app.py


demo:
	@make ingestor & sleep 1
	@make relayer & sleep 1
	@make sim & sleep 1
	@make ui


