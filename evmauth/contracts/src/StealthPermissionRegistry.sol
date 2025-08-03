// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import "./EVMAuthExpiringERC1155.sol";
import "./interfaces/IKeystore.sol";

/// @title Stealth Permission Registry
/// @notice Main contract for managing stealth address permissions using EVMAuth tokens
contract StealthPermissionRegistry is EVMAuthExpiringERC1155 {
    
    // Permission types as token IDs
    uint256 public constant VIEWING_PERMISSION = 1;      // Can derive stealth addresses
    uint256 public constant ANALYTICS_PERMISSION = 2;   // Can read transaction history  
    uint256 public constant PROOF_PERMISSION = 3;       // Can generate ZK proofs
    uint256 public constant RELAYER_PERMISSION = 4;     // Can submit transactions
    uint256 public constant API_PREMIUM = 5;            // Premium API access
    uint256 public constant GAS_PERMISSION = 6;         // Can use privacy gas sponsorship
    
    // Reference to the existing keystore
    IKeystore public immutable keystore;
    
    // Permission grant data
    struct PermissionGrant {
        bytes32 stealthSecretHash;    // Hash of stealth_secret
        uint256 keystoreIndex;       // Which keystore slot
        uint256 expiresAt;          // Time-based expiration
        uint256 usesRemaining;      // Usage-based expiration
        address grantedTo;          // Which app can use this
        address grantedBy;          // Who granted the permission
        bool isActive;              // Can be revoked
    }
    
    // Composite permission grants (multiple permissions in one)
    struct CompositeGrant {
        uint256[] permissions;      // Array of permission token IDs
        uint256 expiresAt;
        uint256 usesRemaining;
        address grantedTo;
        address grantedBy;
        bool isActive;
    }
    
    mapping(uint256 => PermissionGrant) public permissionGrants;
    mapping(uint256 => CompositeGrant) public compositeGrants;
    mapping(address => uint256[]) public appPermissions;
    mapping(address => mapping(uint256 => bool)) public userHasBasePermission;
    
    // Privacy Gas Integration
    struct PrivacyGasDeposit {
        bytes32 semaphoreSecretHash;     // Hash of Semaphore identity secret
        bytes32 depositCouponHash;       // Hash of prepaidgas coupon
        uint256 gasCreditsAvailable;     // Available gas credits in wei
        uint256 poolMembership;          // Which privacy pool user joined
        address poolContract;            // External prepaidgas pool contract
        uint256 depositedAt;            // When deposit was made
        bool isActive;                  // Can spend gas credits
    }
    
    struct GasUsageGrant {
        uint256 gasLimit;               // Max gas per transaction
        uint256 maxTransactions;        // Max number of transactions
        uint256 transactionsUsed;       // Number of transactions used
        uint256 totalGasUsed;          // Total gas used across all transactions
        bool allowBatching;            // Can batch multiple operations
    }
    
    mapping(address => PrivacyGasDeposit) public privacyGasDeposits;
    mapping(uint256 => GasUsageGrant) public gasUsageGrants;
    mapping(bytes32 => address) public couponHashToUser;
    mapping(address => bytes32) public userToSemaphoreCommitment;
    
    // Events
    event PermissionGranted(
        uint256 indexed grantId,
        address indexed grantedTo,
        address indexed grantedBy,
        uint256 permissionType,
        uint256 keystoreIndex,
        uint256 duration,
        uint256 maxUses
    );
    
    event CompositePermissionGranted(
        uint256 indexed grantId,
        address indexed grantedTo,
        address indexed grantedBy,
        uint256[] permissions,
        uint256 duration,
        uint256 maxUses
    );
    
    event PermissionUsed(uint256 indexed grantId, address indexed user);
    event PermissionRevoked(uint256 indexed grantId);
    
    // Privacy Gas Events
    event PrivacyGasDeposited(
        address indexed user,
        bytes32 indexed semaphoreCommitment,
        uint256 amount,
        address poolContract
    );
    
    event GasPermissionGranted(
        uint256 indexed grantId,
        address indexed grantedTo,
        uint256 gasLimit,
        uint256 maxTransactions
    );
    
    event PrivacyGasUsed(
        uint256 indexed grantId,
        address indexed app,
        uint256 gasUsed,
        bytes32 indexed transactionHash
    );
    
    event SemaphoreIdentityGenerated(
        address indexed user,
        bytes32 indexed commitment,
        uint256 keystoreIndex
    );
    
    constructor(address initialAdmin, address _keystore) 
        EVMAuthExpiringERC1155(initialAdmin)
    {
        keystore = IKeystore(_keystore);
        
        // Create base permission token types
        _initializePermissionTypes();
    }
    
    /// @notice Initialize the base permission token types
    function _initializePermissionTypes() private {
        // Create base permission tokens (permanent, non-transferable)
        createTokenWithTTL(true, false, true, 0); // VIEWING_PERMISSION
        createTokenWithTTL(true, false, true, 0); // ANALYTICS_PERMISSION  
        createTokenWithTTL(true, false, true, 0); // PROOF_PERMISSION
        createTokenWithTTL(true, false, true, 0); // RELAYER_PERMISSION
        createTokenWithTTL(true, false, true, 0); // API_PREMIUM
        createTokenWithTTL(true, false, true, 0); // GAS_PERMISSION
    }
    
    /// @notice User claims base permissions by proving keystore ownership
    function claimBasePermissions(
        uint256 keystoreIndex,
        bytes32 pubKeyX,
        bytes32 pubKeyY,
        bytes32[6] calldata proofs,
        uint8[6] calldata positions
    ) external {
        // Verify user owns this keystore slot
        bytes32 leaf = keystore.computeLeaf(keystoreIndex, pubKeyX, pubKeyY);
        require(keystore.verify(leaf, proofs, positions), "Invalid keystore proof");
        
        // Verify the public key matches the caller
        address computedAddress = keystore.publicKeyToAddress(pubKeyX, pubKeyY);
        require(computedAddress == msg.sender, "Public key mismatch");
        
        // Grant base permissions
        if (!userHasBasePermission[msg.sender][VIEWING_PERMISSION]) {
            _mint(msg.sender, VIEWING_PERMISSION, 1, "");
            _mint(msg.sender, ANALYTICS_PERMISSION, 1, "");
            _mint(msg.sender, PROOF_PERMISSION, 1, "");
            _mint(msg.sender, RELAYER_PERMISSION, 1, "");
            
            userHasBasePermission[msg.sender][VIEWING_PERMISSION] = true;
            userHasBasePermission[msg.sender][ANALYTICS_PERMISSION] = true;
            userHasBasePermission[msg.sender][PROOF_PERMISSION] = true;
            userHasBasePermission[msg.sender][RELAYER_PERMISSION] = true;
        }
    }
    
    /// @notice Grant viewing permission to an app
    function grantViewingPermission(
        address app,
        uint256 keystoreIndex,
        bytes32 stealthSecretHash,
        uint256 duration,
        uint256 maxUses
    ) external returns (uint256 grantId) {
        require(balanceOf(msg.sender, VIEWING_PERMISSION) > 0, "No viewing token");
        require(app != address(0), "Invalid app address");
        
        // Create grant token
        grantId = createTokenWithTTL(
            true,                          // active
            true,                         // burnable (revokable)
            false,                        // not transferable
            duration                      // TTL
        );
        
        _mint(app, grantId, 1, "");
        
        permissionGrants[grantId] = PermissionGrant({
            stealthSecretHash: stealthSecretHash,
            keystoreIndex: keystoreIndex,
            expiresAt: block.timestamp + duration,
            usesRemaining: maxUses,
            grantedTo: app,
            grantedBy: msg.sender,
            isActive: true
        });
        
        appPermissions[app].push(grantId);
        
        emit PermissionGranted(
            grantId,
            app,
            msg.sender,
            VIEWING_PERMISSION,
            keystoreIndex,
            duration,
            maxUses
        );
    }
    
    /// @notice Grant composite permission (multiple permissions in one)
    function grantCompositePermission(
        address app,
        uint256[] calldata permissionTypes,
        uint256 keystoreIndex,
        bytes32 stealthSecretHash,
        uint256 duration,
        uint256 maxUses
    ) external returns (uint256 grantId) {
        // Verify user has all required base permissions
        for (uint256 i = 0; i < permissionTypes.length; i++) {
            require(balanceOf(msg.sender, permissionTypes[i]) > 0, "Missing permission");
        }
        
        // Create composite grant token
        grantId = createTokenWithTTL(
            true,                          // active
            true,                         // burnable (revokable)
            false,                        // not transferable
            duration                      // TTL
        );
        
        _mint(app, grantId, 1, "");
        
        compositeGrants[grantId] = CompositeGrant({
            permissions: permissionTypes,
            expiresAt: block.timestamp + duration,
            usesRemaining: maxUses,
            grantedTo: app,
            grantedBy: msg.sender,
            isActive: true
        });
        
        // Also create a permission grant for viewing access
        permissionGrants[grantId] = PermissionGrant({
            stealthSecretHash: stealthSecretHash,
            keystoreIndex: keystoreIndex,
            expiresAt: block.timestamp + duration,
            usesRemaining: maxUses,
            grantedTo: app,
            grantedBy: msg.sender,
            isActive: true
        });
        
        appPermissions[app].push(grantId);
        
        emit CompositePermissionGranted(
            grantId,
            app,
            msg.sender,
            permissionTypes,
            duration,
            maxUses
        );
    }
    
    /// @notice Consume one use of a permission grant
    function consumePermissionUse(uint256 grantId) external {
        PermissionGrant storage grant = permissionGrants[grantId];
        require(grant.grantedTo == msg.sender, "Unauthorized");
        require(grant.isActive, "Grant not active");
        require(grant.expiresAt > block.timestamp, "Grant expired");
        require(grant.usesRemaining > 0, "No uses remaining");
        
        grant.usesRemaining--;
        emit PermissionUsed(grantId, msg.sender);
        
        // Auto-burn if no uses left
        if (grant.usesRemaining == 0) {
            _burn(msg.sender, grantId, 1);
            grant.isActive = false;
        }
    }
    
    /// @notice Revoke a permission grant
    function revokePermission(uint256 grantId) external {
        PermissionGrant storage grant = permissionGrants[grantId];
        require(grant.grantedBy == msg.sender, "Not grant owner");
        require(grant.isActive, "Grant not active");
        
        // Burn the token
        if (balanceOf(grant.grantedTo, grantId) > 0) {
            _burn(grant.grantedTo, grantId, 1);
        }
        
        grant.isActive = false;
        emit PermissionRevoked(grantId);
    }
    
    /// @notice Check if a grant is valid and active
    function isGrantValid(uint256 grantId) external view returns (bool) {
        PermissionGrant memory grant = permissionGrants[grantId];
        return grant.isActive && 
               grant.expiresAt > block.timestamp && 
               grant.usesRemaining > 0;
    }
    
    /// @notice Get all permissions for an app
    function getAppPermissions(address app) external view returns (uint256[] memory) {
        return appPermissions[app];
    }
    
    /// @notice Check if user has claimed base permissions
    function hasBasePermissions(address user) external view returns (bool) {
        return userHasBasePermission[user][VIEWING_PERMISSION];
    }
    
    // ====================================
    // PRIVACY GAS INTEGRATION FUNCTIONS
    // ====================================
    
    /// @notice Generate deterministic Semaphore identity from keystore data
    function generateSemaphoreIdentity(
        uint256 keystoreIndex,
        bytes32 pubKeyX,
        bytes32 pubKeyY,
        bytes32[6] calldata proofs,
        uint8[6] calldata positions
    ) external returns (bytes32 commitment) {
        // Verify user owns this keystore slot
        bytes32 leaf = keystore.computeLeaf(keystoreIndex, pubKeyX, pubKeyY);
        require(keystore.verify(leaf, proofs, positions), "Invalid keystore proof");
        
        // Generate deterministic Semaphore secret from keystore data + user address
        bytes32 semaphoreSecret = keccak256(abi.encodePacked(
            msg.sender,           // User's address
            keystoreIndex,        // Which keystore slot
            pubKeyX,             // Public key components
            pubKeyY,
            "semaphore_privacy_pool", // Salt for privacy
            block.chainid        // Chain-specific
        ));
        
        // Generate Semaphore commitment (simplified - in production use proper Poseidon hash)
        commitment = keccak256(abi.encodePacked(semaphoreSecret, "commitment"));
        
        // Store the commitment mapping
        userToSemaphoreCommitment[msg.sender] = commitment;
        
        emit SemaphoreIdentityGenerated(msg.sender, commitment, keystoreIndex);
        
        return commitment;
    }
    
    /// @notice Deposit ETH to privacy gas pool and store coupon securely
    function depositToPrivacyPool(
        address poolContract,
        bytes32 semaphoreCommitment,
        bytes calldata depositProof
    ) external payable {
        require(msg.value > 0, "Must deposit ETH");
        require(poolContract != address(0), "Invalid pool contract");
        require(
            userToSemaphoreCommitment[msg.sender] == semaphoreCommitment,
            "Invalid semaphore commitment"
        );
        
        // Generate unique coupon for this deposit
        bytes32 coupon = keccak256(abi.encodePacked(
            msg.sender,
            semaphoreCommitment,
            msg.value,
            block.timestamp,
            block.number
        ));
        
        // Store privacy gas deposit
        privacyGasDeposits[msg.sender] = PrivacyGasDeposit({
            semaphoreSecretHash: keccak256(abi.encodePacked(semaphoreCommitment, "secret")),
            depositCouponHash: keccak256(coupon),
            gasCreditsAvailable: msg.value,
            poolMembership: block.number, // Use block number as pool membership ID
            poolContract: poolContract,
            depositedAt: block.timestamp,
            isActive: true
        });
        
        // Map coupon hash to user (without revealing actual coupon)
        couponHashToUser[keccak256(coupon)] = msg.sender;
        
        // Forward ETH deposit to the external privacy pool contract
        (bool success, ) = poolContract.call{value: msg.value}(
            abi.encodeWithSignature("deposit(bytes32,bytes)", semaphoreCommitment, depositProof)
        );
        require(success, "Privacy pool deposit failed");
        
        emit PrivacyGasDeposited(msg.sender, semaphoreCommitment, msg.value, poolContract);
    }
    
    /// @notice Grant gas permission to an app with usage limits
    function grantGasPermission(
        address app,
        uint256 gasLimit,
        uint256 maxTransactions,
        uint256 duration,
        bool allowBatching
    ) external returns (uint256 grantId) {
        require(privacyGasDeposits[msg.sender].isActive, "No active gas deposit");
        require(gasLimit > 0 && maxTransactions > 0, "Invalid limits");
        
        // Create standard permission grant
        grantId = _createPermissionGrant(
            app,
            GAS_PERMISSION,
            0, // No keystore index needed for gas
            duration,
            maxTransactions
        );
        
        // Create specific gas usage grant
        gasUsageGrants[grantId] = GasUsageGrant({
            gasLimit: gasLimit,
            maxTransactions: maxTransactions,
            transactionsUsed: 0,
            totalGasUsed: 0,
            allowBatching: allowBatching
        });
        
        emit GasPermissionGranted(grantId, app, gasLimit, maxTransactions);
        
        return grantId;
    }
    
    /// @notice Apps use this to spend privacy gas (called by app or relayer)
    function usePrivacyGas(
        uint256 grantId,
        uint256 estimatedGas,
        bytes32 transactionHash
    ) external returns (bool success) {
        PermissionGrant storage grant = permissionGrants[grantId];
        GasUsageGrant storage gasGrant = gasUsageGrants[grantId];
        
        require(grant.isActive, "Permission not active");
        require(grant.grantedTo == msg.sender, "Not authorized");
        require(block.timestamp <= grant.expiresAt, "Permission expired");
        require(gasGrant.transactionsUsed < gasGrant.maxTransactions, "Transaction limit exceeded");
        require(estimatedGas <= gasGrant.gasLimit, "Gas limit exceeded");
        
        address user = grant.grantedBy;
        PrivacyGasDeposit storage deposit = privacyGasDeposits[user];
        
        require(deposit.isActive, "Gas deposit not active");
        require(deposit.gasCreditsAvailable >= estimatedGas, "Insufficient gas credits");
        
        // Update usage tracking
        gasGrant.transactionsUsed++;
        gasGrant.totalGasUsed += estimatedGas;
        deposit.gasCreditsAvailable -= estimatedGas;
        grant.usesRemaining--;
        
        // Deactivate if no gas credits remaining
        if (deposit.gasCreditsAvailable == 0) {
            deposit.isActive = false;
        }
        
        emit PrivacyGasUsed(grantId, msg.sender, estimatedGas, transactionHash);
        
        return true;
    }
    
    /// @notice Get user's privacy gas deposit info
    function getPrivacyGasDeposit(address user) external view returns (
        uint256 gasCreditsAvailable,
        uint256 poolMembership,
        address poolContract,
        uint256 depositedAt,
        bool isActive
    ) {
        PrivacyGasDeposit storage deposit = privacyGasDeposits[user];
        return (
            deposit.gasCreditsAvailable,
            deposit.poolMembership,
            deposit.poolContract,
            deposit.depositedAt,
            deposit.isActive
        );
    }
    
    /// @notice Get gas usage grant details
    function getGasUsageGrant(uint256 grantId) external view returns (
        uint256 gasLimit,
        uint256 maxTransactions,
        uint256 transactionsUsed,
        uint256 totalGasUsed,
        bool allowBatching
    ) {
        GasUsageGrant storage gasGrant = gasUsageGrants[grantId];
        return (
            gasGrant.gasLimit,
            gasGrant.maxTransactions,
            gasGrant.transactionsUsed,
            gasGrant.totalGasUsed,
            gasGrant.allowBatching
        );
    }
    
    /// @notice Get user's Semaphore commitment
    function getSemaphoreCommitment(address user) external view returns (bytes32) {
        return userToSemaphoreCommitment[user];
    }
    
    /// @notice Check if user has active privacy gas deposit
    function hasActivePrivacyGas(address user) external view returns (bool) {
        return privacyGasDeposits[user].isActive && privacyGasDeposits[user].gasCreditsAvailable > 0;
    }
}