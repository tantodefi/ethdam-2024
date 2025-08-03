// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

/// @title IPrepaidGasPool
/// @notice Interface for external prepaid gas pool contracts
/// @dev This interface allows EVMAuth to interact with various prepaidgas implementations
interface IPrepaidGasPool {
    
    /// @notice Deposit ETH to join privacy pool with Semaphore membership
    /// @param semaphoreCommitment The user's Semaphore identity commitment
    /// @param membershipProof Proof of eligibility to join the pool
    /// @return coupon Unique coupon ID for this deposit
    function deposit(
        bytes32 semaphoreCommitment,
        bytes calldata membershipProof
    ) external payable returns (bytes32 coupon);
    
    /// @notice Withdraw gas credits using zero-knowledge proof
    /// @param zkProof Semaphore proof of membership without revealing identity
    /// @param amount Amount of gas credits to withdraw
    /// @param recipient Address to receive the gas sponsorship
    /// @return success Whether the withdrawal was successful
    function withdraw(
        bytes calldata zkProof,
        uint256 amount,
        address recipient
    ) external returns (bool success);
    
    /// @notice Check available credits for a coupon (without revealing coupon)
    /// @param couponHash Hash of the coupon to check
    function getAvailableCredits(bytes32 couponHash) external view returns (uint256);
    
    /// @notice Get pool information
    function getPoolInfo() external view returns (
        uint256 totalDeposits,
        uint256 activeMembers,
        uint256 minimumDeposit
    );
    
    /// @notice Verify if a commitment is a member of the pool
    function isMember(bytes32 commitment) external view returns (bool);
    
    /// @notice Get the pool's anonymity set size
    function getAnonymitySetSize() external view returns (uint256);
}