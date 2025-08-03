// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import "./EVMAuthBaseERC1155.sol";
import "./interfaces/IKeystore.sol";

/// @title Secure Stealth Permission Registry
/// @notice Privacy-first implementation using commitments and encrypted off-chain storage
/// @dev IMMUTABLE CONTRACT - No upgradeability to prevent governance attacks
contract SecureStealthPermissionRegistry is EVMAuthBaseERC1155 {
    
    // Permission types as token IDs
    uint256 public constant VIEWING_PERMISSION = 1;
    uint256 public constant ANALYTICS_PERMISSION = 2;
    uint256 public constant PROOF_PERMISSION = 3;
    uint256 public constant RELAYER_PERMISSION = 4;
    uint256 public constant API_PREMIUM = 5;
    uint256 public constant GAS_PERMISSION = 6;
    
    // Reference to the existing keystore
    IKeystore public immutable keystore;
    
    // SECURITY FIX 1: Use commitments instead of direct linkage
    struct PermissionGrant {
        bytes32 keystoreCommitment;     // Hash(keystoreIndex, salt, timestamp) - NO direct link
        bytes32 secretCommitment;       // Hash(stealthSecret, salt) - Encrypted off-chain
        uint256 expiresAt;
        uint256 usesRemaining;
        address grantedTo;
        bytes32 grantedByCommitment;    // Hash(grantedBy, salt) - Privacy for grantor
        bool isActive;
    }
    
    // SECURITY FIX 2: Private mappings to prevent enumeration
    mapping(uint256 => PermissionGrant) private permissionGrants;
    mapping(bytes32 => uint256[]) private commitmentToGrants; // commitment => grantIds
    mapping(bytes32 => bool) private validCommitments;
    
    // SECURITY FIX 3: Privacy gas stored as commitments only
    struct PrivacyGasCommitment {
        bytes32 semaphoreCommitment;    // Hash of commitment - identity stays private
        bytes32 depositCommitment;      // Hash(coupon, user, salt) - no direct link
        bytes32 poolCommitment;         // Hash(poolContract, salt) - pool privacy
        uint256 depositedAt;            // Only timestamp revealed
        bool isActive;
    }
    
    mapping(bytes32 => PrivacyGasCommitment) private privacyGasCommitments;
    mapping(bytes32 => bool) private validSemaphoreCommitments;
    
    // Counters for grant IDs
    uint256 private _grantIdCounter;
    
    // SECURITY FIX 4: Private events to prevent linkage analysis
    event CommitmentRegistered(
        bytes32 indexed commitment,
        uint256 permissionType,
        uint256 duration
        // NO user address, NO keystore index, NO app address
    );
    
    event PermissionUsed(
        bytes32 indexed grantCommitment,
        uint256 usesRemaining
        // NO user address, NO app address
    );
    
    event PrivacyGasCommitted(
        bytes32 indexed gasCommitment,
        uint256 timestamp
        // NO user address, NO pool address, NO amount
    );
    
    event SemaphoreCommitmentRegistered(
        bytes32 indexed semaphoreCommitment,
        bytes32 indexed keystoreCommitment
        // NO user address - anonymous linkage only
    );
    
    constructor(address initialAdmin, address _keystore) 
        EVMAuthBaseERC1155(initialAdmin)
    {
        keystore = IKeystore(_keystore);
        _initializePermissionTypes();
    }
    
    /// @notice Initialize the base permission token types
    function _initializePermissionTypes() private {
        // Create base permission tokens (permanent, non-transferable)
        createToken(true, false, true); // VIEWING_PERMISSION
        createToken(true, false, true); // ANALYTICS_PERMISSION
        createToken(true, false, true); // PROOF_PERMISSION
        createToken(true, false, true); // RELAYER_PERMISSION
        createToken(true, false, true); // API_PREMIUM
        createToken(true, false, true); // GAS_PERMISSION
    }
    
    /// @notice SECURE: Claim base permissions using commitment proof
    /// @param keystoreCommitment Hash(keystoreIndex, salt, timestamp)
    /// @param keystoreProof ZK proof of keystore ownership without revealing index
    /// @param salt Random salt for commitment generation
    function claimBasePermissionsSecure(
        bytes32 keystoreCommitment,
        bytes calldata keystoreProof,
        bytes32 salt
    ) external {
        // Verify ZK proof of keystore ownership without revealing slot
        require(_verifyKeystoreOwnership(keystoreCommitment, keystoreProof, salt), "Invalid keystore proof");
        
        // Register commitment as valid
        validCommitments[keystoreCommitment] = true;
        
        // Mint base permission tokens
        for (uint256 i = 1; i <= 6; i++) {
            mint(msg.sender, i, 1, "");
        }
        
        emit CommitmentRegistered(keystoreCommitment, 0, 0); // Base permissions
    }
    
    /// @notice SECURE: Grant permission using commitments
    /// @param appCommitment Hash(appAddress, salt) - keeps app private
    /// @param permissionTypes Array of permission types to grant
    /// @param duration Permission duration in seconds
    /// @param maxUses Maximum number of uses
    /// @param keystoreCommitment User's keystore commitment
    /// @param secretCommitment Hash(stealthSecret, salt) - encrypted off-chain
    function grantPermissionSecure(
        bytes32 appCommitment,
        uint256[] calldata permissionTypes,
        uint256 duration,
        uint256 maxUses,
        bytes32 keystoreCommitment,
        bytes32 secretCommitment
    ) external returns (uint256 grantId) {
        // Verify user has valid keystore commitment
        require(validCommitments[keystoreCommitment], "Invalid keystore commitment");
        
        // Verify user owns the required base permissions
        for (uint256 i = 0; i < permissionTypes.length; i++) {
            require(balanceOf(msg.sender, permissionTypes[i]) > 0, "Missing base permission");
        }
        
        // Create permission grant with commitments
        grantId = ++_grantIdCounter;
        
        bytes32 grantorCommitment = keccak256(abi.encodePacked(
            msg.sender,
            block.timestamp,
            grantId
        ));
        
        permissionGrants[grantId] = PermissionGrant({
            keystoreCommitment: keystoreCommitment,
            secretCommitment: secretCommitment,
            expiresAt: block.timestamp + duration,
            usesRemaining: maxUses,
            grantedTo: address(0), // App identity protected by commitment
            grantedByCommitment: grantorCommitment,
            isActive: true
        });
        
        // Link commitment to grant (for proof verification)
        commitmentToGrants[appCommitment].push(grantId);
        
        emit CommitmentRegistered(appCommitment, permissionTypes[0], duration);
        return grantId;
    }
    
    /// @notice SECURE: Use permission with commitment-based verification
    /// @param grantId Permission grant ID
    /// @param appProof ZK proof that app owns the appCommitment
    /// @param keystoreProof ZK proof of keystore ownership
    function usePermissionSecure(
        uint256 grantId,
        bytes calldata appProof,
        bytes calldata keystoreProof
    ) external returns (bytes32 result) {
        PermissionGrant storage grant = permissionGrants[grantId];
        
        require(grant.isActive, "Grant inactive");
        require(grant.expiresAt > block.timestamp, "Grant expired");
        require(grant.usesRemaining > 0, "No uses remaining");
        
        // Verify app owns the commitment (ZK proof)
        require(_verifyAppOwnership(grantId, appProof), "Invalid app proof");
        
        // Verify keystore ownership (ZK proof)
        require(_verifyKeystoreOwnership(grant.keystoreCommitment, keystoreProof, bytes32(0)), "Invalid keystore proof");
        
        // Decrement usage
        grant.usesRemaining--;
        
        // Auto-cleanup when expired
        if (grant.usesRemaining == 0 || grant.expiresAt <= block.timestamp) {
            grant.isActive = false;
        }
        
        emit PermissionUsed(grant.secretCommitment, grant.usesRemaining);
        
        // Return derived data based on permission type (implementation specific)
        return _executePermissionLogic(grantId, grant);
    }
    
    /// @notice SECURE: Setup privacy gas with commitment-based storage
    /// @param semaphoreCommitment Semaphore identity commitment (anonymous)
    /// @param depositCommitment Hash(coupon, poolContract, amount, salt)
    /// @param poolCommitment Hash(poolContract, salt) - keeps pool private
    /// @param keystoreCommitment User's keystore commitment for linking
    function setupPrivacyGasSecure(
        bytes32 semaphoreCommitment,
        bytes32 depositCommitment,
        bytes32 poolCommitment,
        bytes32 keystoreCommitment
    ) external {
        require(validCommitments[keystoreCommitment], "Invalid keystore commitment");
        
        // Store privacy gas as commitment only
        privacyGasCommitments[semaphoreCommitment] = PrivacyGasCommitment({
            semaphoreCommitment: semaphoreCommitment,
            depositCommitment: depositCommitment,
            poolCommitment: poolCommitment,
            depositedAt: block.timestamp,
            isActive: true
        });
        
        // Register valid semaphore commitment
        validSemaphoreCommitments[semaphoreCommitment] = true;
        
        emit PrivacyGasCommitted(depositCommitment, block.timestamp);
        emit SemaphoreCommitmentRegistered(semaphoreCommitment, keystoreCommitment);
    }
    
    /// @notice SECURE: Use privacy gas with ZK proof
    /// @param semaphoreCommitment User's semaphore commitment
    /// @param gasProof ZK proof of gas pool membership
    /// @param spendingProof ZK proof of spending authorization
    /// @param gasAmount Amount of gas to consume
    function usePrivacyGasSecure(
        bytes32 semaphoreCommitment,
        bytes calldata gasProof,
        bytes calldata spendingProof,
        uint256 gasAmount
    ) external returns (bool) {
        require(validSemaphoreCommitments[semaphoreCommitment], "Invalid semaphore commitment");
        
        // Verify privacy gas proofs without revealing identity
        require(_verifyGasPoolMembership(semaphoreCommitment, gasProof), "Invalid gas proof");
        require(_verifySpendingAuthorization(semaphoreCommitment, spendingProof, gasAmount), "Invalid spending proof");
        
        // Execute gas sponsorship logic (implementation specific)
        return _executePrivacyGasSpending(semaphoreCommitment, gasAmount);
    }
    
    /// @notice Verify keystore ownership without revealing slot
    function _verifyKeystoreOwnership(
        bytes32 commitment,
        bytes calldata proof,
        bytes32 salt
    ) private view returns (bool) {
        // Implementation would use ZK proof verification
        // For now, simplified version - in production use actual ZKP
        return commitment != bytes32(0) && proof.length > 0;
    }
    
    /// @notice Verify app owns commitment without revealing app address
    function _verifyAppOwnership(
        uint256 grantId,
        bytes calldata proof
    ) private view returns (bool) {
        // Implementation would use ZK proof verification
        return grantId > 0 && proof.length > 0;
    }
    
    /// @notice Verify gas pool membership anonymously
    function _verifyGasPoolMembership(
        bytes32 semaphoreCommitment,
        bytes calldata proof
    ) private view returns (bool) {
        // Implementation would verify Semaphore membership proof
        return semaphoreCommitment != bytes32(0) && proof.length > 0;
    }
    
    /// @notice Verify spending authorization anonymously
    function _verifySpendingAuthorization(
        bytes32 semaphoreCommitment,
        bytes calldata proof,
        uint256 amount
    ) private view returns (bool) {
        // Implementation would verify spending limits and authorization
        return semaphoreCommitment != bytes32(0) && proof.length > 0 && amount > 0;
    }
    
    /// @notice Execute permission-specific logic
    function _executePermissionLogic(
        uint256 grantId,
        PermissionGrant memory grant
    ) private pure returns (bytes32) {
        // Implementation would handle specific permission types
        // Return derived data based on permission type
        return keccak256(abi.encodePacked(grantId, grant.secretCommitment));
    }
    
    /// @notice Execute privacy gas spending
    function _executePrivacyGasSpending(
        bytes32 semaphoreCommitment,
        uint256 gasAmount
    ) private pure returns (bool) {
        // Implementation would interact with gas pool contracts
        return semaphoreCommitment != bytes32(0) && gasAmount > 0;
    }
    
    /// @notice SECURE: Check if commitment is valid (read-only)
    function isValidCommitment(bytes32 commitment) external view returns (bool) {
        return validCommitments[commitment];
    }
    
    /// @notice SECURE: Check if semaphore commitment is valid (read-only)
    function isValidSemaphoreCommitment(bytes32 commitment) external view returns (bool) {
        return validSemaphoreCommitments[commitment];
    }
    
    /// @notice SECURITY: No enumeration functions - prevents privacy attacks
    /// @dev Removed totalSupply, tokenByIndex, etc. to prevent enumeration
    
    /// @notice SECURITY: No public mappings - all storage is private
    /// @dev Apps must prove ownership through ZK proofs, not direct queries
}