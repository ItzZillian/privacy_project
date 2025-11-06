// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

contract Registry {
    address public relayer;
    mapping(bytes32 => bool) public processed;

    event ReadingRecorded(
        string devId,
        bytes32 payloadHash,
        uint256 ts,
        uint256 nonce,
        bytes32 sourceTxHash
    );

    error NotRelayer();
    error AlreadyProcessed();

    constructor(address _relayer) { relayer = _relayer; }

    function setRelayer(address _relayer) external { relayer = _relayer; }

    function record(
        string calldata devId,
        bytes32 payloadHash,
        uint256 ts,
        uint256 nonce,
        bytes32 sourceTxHash
    ) external {
        if (msg.sender != relayer) revert NotRelayer();
        if (processed[sourceTxHash]) revert AlreadyProcessed();
        processed[sourceTxHash] = true;
        emit ReadingRecorded(devId, payloadHash, ts, nonce, sourceTxHash);
    }
}


