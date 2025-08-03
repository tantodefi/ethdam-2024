// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import "./StealthPermissionRegistry.sol";
import "./interfaces/IPrepaidGasPool.sol";

/// @title Privacy Gas Relay
/// @notice Handles actual gas sponsorship using EVMAuth permissions and external prepaidgas pools
contract PrivacyGasRelay {
    
    StealthPermissionRegistry public immutable permissionRegistry;
    
    struct RelayRequest {
        address target;           // Contract to call
        bytes data;              // Call data
        uint256 gasLimit;        // Gas limit for the call
        uint256 grantId;         // EVMAuth grant ID for authorization
        bytes32 transactionHash; // Hash of the transaction
    }
    
    mapping(bytes32 => bool) public processedTransactions;
    
    event TransactionRelayed(
        bytes32 indexed transactionHash,
        address indexed target,
        uint256 grantId,
        uint256 gasUsed,
        bool success
    );
    
    event GasSponsorshipFailed(
        bytes32 indexed transactionHash,
        uint256 grantId,
        string reason
    );
    
    constructor(address _permissionRegistry) {
        permissionRegistry = StealthPermissionRegistry(_permissionRegistry);
    }
    
    /// @notice Execute transaction with privacy gas sponsorship
    /// @param request The relay request containing transaction details
    /// @param zkProof Zero-knowledge proof for privacy pool withdrawal
    function executeWithPrivacyGas(
        RelayRequest calldata request,
        bytes calldata zkProof
    ) external returns (bool success) {
        require(!processedTransactions[request.transactionHash], "Transaction already processed");
        
        // Mark transaction as processed to prevent replay
        processedTransactions[request.transactionHash] = true;
        
        // Verify and consume EVMAuth gas permission
        bool gasPermissionValid = permissionRegistry.usePrivacyGas(
            request.grantId,
            request.gasLimit,
            request.transactionHash
        );
        
        if (!gasPermissionValid) {
            emit GasSponsorshipFailed(request.transactionHash, request.grantId, "Invalid gas permission");
            return false;
        }
        
        // Get the user who granted the permission
        (, , , , , address user, ) = permissionRegistry.permissionGrants(request.grantId);
        
        // Get user's privacy gas deposit info
        (, , address poolContract, , bool isActive) = permissionRegistry.getPrivacyGasDeposit(user);
        
        if (!isActive) {
            emit GasSponsorshipFailed(request.transactionHash, request.grantId, "No active gas deposit");
            return false;
        }
        
        // Withdraw gas from privacy pool using zkProof
        if (poolContract != address(0)) {
            try IPrepaidGasPool(poolContract).withdraw(
                zkProof,
                request.gasLimit,
                address(this)
            ) returns (bool withdrawSuccess) {
                if (!withdrawSuccess) {
                    emit GasSponsorshipFailed(request.transactionHash, request.grantId, "Privacy pool withdrawal failed");
                    return false;
                }
            } catch {
                emit GasSponsorshipFailed(request.transactionHash, request.grantId, "Privacy pool call failed");
                return false;
            }
        }
        
        // Execute the actual transaction
        uint256 gasStart = gasleft();
        (bool callSuccess, ) = request.target.call{gas: request.gasLimit}(request.data);
        uint256 gasUsed = gasStart - gasleft();
        
        emit TransactionRelayed(
            request.transactionHash,
            request.target,
            request.grantId,
            gasUsed,
            callSuccess
        );
        
        return callSuccess;
    }
    
    /// @notice Batch execute multiple transactions with shared privacy gas
    function batchExecuteWithPrivacyGas(
        RelayRequest[] calldata requests,
        bytes calldata zkProof
    ) external returns (bool[] memory results) {
        require(requests.length > 0, "No requests provided");
        
        results = new bool[](requests.length);
        
        // Verify first request has batching permission
        (uint256 gasLimit, , , , bool allowBatching) = permissionRegistry.getGasUsageGrant(requests[0].grantId);
        require(allowBatching, "Batching not allowed for this grant");
        
        uint256 totalGasNeeded = 0;
        for (uint256 i = 0; i < requests.length; i++) {
            totalGasNeeded += requests[i].gasLimit;
        }
        require(totalGasNeeded <= gasLimit, "Total gas exceeds limit");
        
        // Execute each request
        for (uint256 i = 0; i < requests.length; i++) {
            results[i] = executeWithPrivacyGas(requests[i], zkProof);
        }
        
        return results;
    }
    
    /// @notice Emergency function to recover stuck ETH
    function recoverETH(address payable recipient) external {
        require(msg.sender == address(permissionRegistry), "Only permission registry");
        recipient.transfer(address(this).balance);
    }
    
    /// @notice Check if a transaction has been processed
    function isTransactionProcessed(bytes32 transactionHash) external view returns (bool) {
        return processedTransactions[transactionHash];
    }
    
    /// @notice Receive ETH from privacy pool withdrawals
    receive() external payable {}
}