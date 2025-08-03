// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

/// @title Interface for the UltraVerifier (Noir ZK verifier)
/// @notice This matches the verifier interface from your existing system
interface IUltraVerifier {
    function verify(bytes calldata proof, bytes32[] calldata publicInputs) external view returns (bool);
}