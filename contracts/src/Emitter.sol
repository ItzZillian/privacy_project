// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

contract Emitter {
    address public ingestor;
    mapping(bytes32 => uint256) public nonces;

    event ReadingEmitted(
        string devId,
        bytes32 payloadHash,
        uint256 ts,
        uint256 nonce,
        bytes32 sourceId
    );

    error NotIngestor();
    error NonceTooLow();

    constructor(address _ingestor) { ingestor = _ingestor; }

    function setIngestor(address _ingestor) external { ingestor = _ingestor; }

    function emitReading(
        string calldata devId,
        bytes32 payloadHash,
        uint256 ts,
        uint256 nonce,
        bytes32 sourceId
    ) external {
        if (msg.sender != ingestor) revert NotIngestor();
        bytes32 key = keccak256(bytes(devId));
        if (nonce <= nonces[key]) revert NonceTooLow();
        nonces[key] = nonce;
        emit ReadingEmitted(devId, payloadHash, ts, nonce, sourceId);
    }
}


