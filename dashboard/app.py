import streamlit as st
from web3 import Web3
import pandas as pd
import time
import os

# First Streamlit call must be set_page_config
st.set_page_config(page_title="Cross-Chain IoT", layout="wide")

RPC_A = os.getenv("RPC_A", "http://127.0.0.1:8545")
RPC_B = os.getenv("RPC_B", "http://127.0.0.1:8546")
REGISTRY_ADDR = st.sidebar.text_input("Registry address", os.getenv("REGISTRY_ADDR", ""))

ABI = [{
    "anonymous": False,
    "inputs": [
        {"indexed": False, "internalType": "string",  "name": "devId",       "type": "string"},
        {"indexed": False, "internalType": "bytes32", "name": "payloadHash", "type": "bytes32"},
        {"indexed": False, "internalType": "uint256","name": "ts",          "type": "uint256"},
        {"indexed": False, "internalType": "uint256","name": "nonce",       "type": "uint256"},
        {"indexed": False, "internalType": "bytes32", "name": "sourceTxHash","type": "bytes32"}
    ],
    "name": "ReadingRecorded",
    "type": "event"
}]

st.title("Cross-Chain IoT: Chain A -> Chain B Mirror")

if not REGISTRY_ADDR:
    st.info("Paste Registry address in the sidebar to start.")
    st.stop()

w3a = Web3(Web3.HTTPProvider(RPC_A))
w3b = Web3(Web3.HTTPProvider(RPC_B))
registry = w3b.eth.contract(address=Web3.to_checksum_address(REGISTRY_ADDR), abi=ABI)

tab_live, tab_metrics, tab_explorer = st.tabs(["Live", "Metrics", "Explorer"])

data = []
start_block = w3b.eth.block_number

with tab_live:
    kpi1, kpi2, kpi3, kpi4 = st.columns(4)
    table = st.empty()

with tab_metrics:
    lat_chart = st.line_chart()
    thr_chart = st.line_chart()

with tab_explorer:
    dev_filter = st.text_input("Filter devId contains", "")
    nonce_min = st.number_input("Min nonce", 0, step=1)
    nonce_max = st.number_input("Max nonce (0=ignore)", 0, step=1)
    result = st.empty()

while True:
    latest = w3b.eth.block_number
    logs = registry.events.ReadingRecorded().get_logs(fromBlock=start_block + 1, toBlock=latest)
    start_block = latest
    for log in logs:
        args = log["args"]
        devId = args["devId"]
        payloadHash = args["payloadHash"].hex()
        ts = int(args["ts"])
        nonce = int(args["nonce"])
        sourceTx = args["sourceTxHash"].hex()
        try:
            a_receipt = w3a.eth.get_transaction_receipt(sourceTx)
            a_block = w3a.eth.get_block(a_receipt["blockNumber"])
            tA = int(a_block["timestamp"])
        except Exception:
            tA = ts
        b_block = w3b.eth.get_block(log["blockNumber"])
        tB = int(b_block["timestamp"])
        latency = tB - tA
        data.append({
            "devId": devId,
            "nonce": nonce,
            "payload": payloadHash[:10] + "...",
            "tA": tA,
            "tB": tB,
            "latency_s": latency,
            "sourceTx": sourceTx[:10] + "...",
        })

    df = pd.DataFrame(data[-500:])
    if not df.empty:
        with tab_live:
            kpi1.metric("Records mirrored", len(data))
            kpi2.metric("P50 latency (s)", int(df["latency_s"].quantile(0.5)))
            kpi3.metric("P95 latency (s)", int(df["latency_s"].quantile(0.95)))
            kpi4.metric("Latest block (B)", latest)
            table.dataframe(df, use_container_width=True)

        with tab_metrics:
            lat_chart.add_rows(df[["latency_s"]].tail(30))
            thr = pd.DataFrame({"throughput/min": [len(df.tail(60)) / 1.0]})
            thr_chart.add_rows(thr)

        with tab_explorer:
            view = df
            if dev_filter:
                view = view[view["devId"].str.contains(dev_filter)]
            if nonce_max > 0:
                view = view[(view["nonce"] >= nonce_min) & (view["nonce"] <= nonce_max)]
            else:
                view = view[view["nonce"] >= nonce_min]
            result.dataframe(view, use_container_width=True)

    time.sleep(1)

