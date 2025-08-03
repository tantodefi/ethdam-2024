// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import "@openzeppelin/contracts/access/AccessControlDefaultAdminRules.sol";

/// @title EVMAuth Access Control
/// @notice Base access control functionality for EVMAuth system
contract EVMAuthAccessControl is AccessControlDefaultAdminRules {
    
    // Role definitions
    bytes32 public constant BLACKLIST_MANAGER_ROLE = keccak256("BLACKLIST_MANAGER_ROLE");
    bytes32 public constant TOKEN_MANAGER_ROLE = keccak256("TOKEN_MANAGER_ROLE");
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant BURNER_ROLE = keccak256("BURNER_ROLE");
    bytes32 public constant FINANCE_MANAGER_ROLE = keccak256("FINANCE_MANAGER_ROLE");
    
    // Blacklisted accounts
    mapping(address => bool) public blacklisted;
    
    // Events
    event AccountBlacklisted(address indexed account);
    event AccountUnblacklisted(address indexed account);
    
    constructor(address initialAdmin) 
        AccessControlDefaultAdminRules(3 days, initialAdmin) 
    {
        _grantRole(BLACKLIST_MANAGER_ROLE, initialAdmin);
        _grantRole(TOKEN_MANAGER_ROLE, initialAdmin);
        _grantRole(MINTER_ROLE, initialAdmin);
        _grantRole(BURNER_ROLE, initialAdmin);
        _grantRole(FINANCE_MANAGER_ROLE, initialAdmin);
    }
    
    /// @notice Blacklist an account
    function blacklistAccount(address account) external onlyRole(BLACKLIST_MANAGER_ROLE) {
        blacklisted[account] = true;
        emit AccountBlacklisted(account);
    }
    
    /// @notice Remove account from blacklist
    function unblacklistAccount(address account) external onlyRole(BLACKLIST_MANAGER_ROLE) {
        blacklisted[account] = false;
        emit AccountUnblacklisted(account);
    }
    
    /// @notice Check if account is blacklisted
    function isBlacklisted(address account) external view returns (bool) {
        return blacklisted[account];
    }
    
    /// @notice Grant multiple roles in a single transaction
    function grantRoles(bytes32[] calldata roles, address account) external onlyRole(DEFAULT_ADMIN_ROLE) {
        for (uint256 i = 0; i < roles.length; i++) {
            _grantRole(roles[i], account);
        }
    }
    
    /// @notice Revoke multiple roles in a single transaction
    function revokeRoles(bytes32[] calldata roles, address account) external onlyRole(DEFAULT_ADMIN_ROLE) {
        for (uint256 i = 0; i < roles.length; i++) {
            _revokeRole(roles[i], account);
        }
    }
    
    /// @notice Modifier to check if account is not blacklisted
    modifier notBlacklisted(address account) {
        require(!blacklisted[account], "Account is blacklisted");
        _;
    }
}