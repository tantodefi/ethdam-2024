// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

/// @title Interface for the existing Keystore contract
/// @notice This allows EVMAuth contracts to interact with the stealth keystore
interface IKeystore {
    function root() external view returns (bytes32);
    function nextFreeSlot() external view returns (uint256);
    function getLeaf(uint256 index) external view returns (bytes32);
    function getAllLeaves() external view returns (bytes32[] memory);
    function verify(bytes32 leaf, bytes32[6] calldata proofs, uint8[6] calldata positions) external view returns (bool);
    function computeLeaf(uint256 index, bytes32 pubKeyX, bytes32 pubKeyY) external view returns (bytes32);
    function publicKeyToAddress(bytes32 pubKeyX, bytes32 pubKeyY) external pure returns (address);
}