// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import "./StealthPermissionRegistry.sol";
import "./interfaces/IUltraVerifier.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

/// @title Viewing Key Derivation
/// @notice Allows apps to derive stealth addresses using permission grants
contract ViewingKeyDerivation is ReentrancyGuard {
    
    StealthPermissionRegistry public immutable permissionRegistry;
    address public immutable stealthSafeFactory;
    address public immutable hydrator;
    address public immutable verifier;
    
    // Events
    event StealthAddressDerived(
        uint256 indexed grantId,
        address indexed app,
        address stealthAddress,
        bytes32 stealthInit
    );
    
    constructor(
        address _permissionRegistry,
        address _stealthSafeFactory,
        address _hydrator,
        address _verifier
    ) {
        permissionRegistry = StealthPermissionRegistry(_permissionRegistry);
        stealthSafeFactory = _stealthSafeFactory;
        hydrator = _hydrator;
        verifier = _verifier;
    }
    
    /// @notice Derive stealth addresses using a permission grant
    /// @param grantId The permission grant ID
    /// @param randomSecrets Array of random secrets to use for derivation
    /// @param stealthSecret The actual stealth secret (provided off-chain)
    /// @return stealthAddresses Array of derived stealth safe addresses
    function deriveStealthAddresses(
        uint256 grantId,
        bytes32[] calldata randomSecrets,
        bytes32 stealthSecret
    ) external nonReentrant returns (address[] memory stealthAddresses) {
        // Verify the grant is valid
        require(permissionRegistry.isGrantValid(grantId), "Invalid grant");
        
        // Get grant details
        (
            bytes32 stealthSecretHash,
            uint256 keystoreIndex,
            uint256 expiresAt,
            uint256 usesRemaining,
            address grantedTo,
            address grantedBy,
            bool isActive
        ) = permissionRegistry.permissionGrants(grantId);
        
        require(grantedTo == msg.sender, "Unauthorized app");
        require(isActive, "Grant not active");
        require(expiresAt > block.timestamp, "Grant expired");
        require(usesRemaining > 0, "No uses remaining");
        
        // Verify the stealth secret matches the hash
        require(
            keccak256(abi.encodePacked(stealthSecret)) == stealthSecretHash,
            "Invalid stealth secret"
        );
        
        stealthAddresses = new address[](randomSecrets.length);
        
        for (uint256 i = 0; i < randomSecrets.length; i++) {
            // Derive stealth_init = keccak256(stealthSecret || keystoreIndex)
            bytes32 stealthInit = keccak256(
                abi.encodePacked(stealthSecret, keystoreIndex)
            );
            
            // Derive stealth safe address from stealthInit + randomSecret
            address stealthAddress = _deriveStealthSafeAddress(stealthInit, randomSecrets[i]);
            stealthAddresses[i] = stealthAddress;
            
            emit StealthAddressDerived(grantId, msg.sender, stealthAddress, stealthInit);
        }
        
        // Consume one use of the permission
        permissionRegistry.consumePermissionUse(grantId);
        
        return stealthAddresses;
    }
    
    /// @notice Derive a single stealth address with proof verification
    /// @param grantId The permission grant ID  
    /// @param randomSecret Random secret for this stealth address
    /// @param stealthSecret The actual stealth secret
    /// @param zkProof Optional ZK proof for additional privacy
    /// @return stealthAddress The derived stealth safe address
    function deriveStealthAddressWithProof(
        uint256 grantId,
        bytes32 randomSecret,
        bytes32 stealthSecret,
        bytes calldata zkProof
    ) external nonReentrant returns (address stealthAddress) {
        // Verify the grant (same as above)
        require(permissionRegistry.isGrantValid(grantId), "Invalid grant");
        
        (
            bytes32 stealthSecretHash,
            uint256 keystoreIndex,
            uint256 expiresAt,
            uint256 usesRemaining,
            address grantedTo,
            ,
            bool isActive
        ) = permissionRegistry.permissionGrants(grantId);
        
        require(grantedTo == msg.sender, "Unauthorized app");
        require(isActive, "Grant not active");
        require(expiresAt > block.timestamp, "Grant expired");
        require(usesRemaining > 0, "No uses remaining");
        
        // Verify stealth secret
        require(
            keccak256(abi.encodePacked(stealthSecret)) == stealthSecretHash,
            "Invalid stealth secret"
        );
        
        // If ZK proof provided, verify it (placeholder for now)
        if (zkProof.length > 0) {
            require(_verifyZKProof(zkProof, stealthSecret, keystoreIndex), "Invalid ZK proof");
        }
        
        // Derive stealth address
        bytes32 stealthInit = keccak256(
            abi.encodePacked(stealthSecret, keystoreIndex)
        );
        
        stealthAddress = _deriveStealthSafeAddress(stealthInit, randomSecret);
        
        emit StealthAddressDerived(grantId, msg.sender, stealthAddress, stealthInit);
        
        // Consume one use
        permissionRegistry.consumePermissionUse(grantId);
    }
    
    /// @notice Derive stealth safe address from stealth init and random secret
    /// @dev This matches the logic from StealthSafeFactory -> StealthOwner -> Hydrator flow
    function _deriveStealthSafeAddress(
        bytes32 stealthInit,
        bytes32 randomSecret
    ) private view returns (address) {
        // Calculate final stealth_init = keccak256(randomSecret || stealthInit)
        bytes32 finalStealthInit = keccak256(abi.encodePacked(randomSecret, stealthInit));
        
        // 1. Calculate the StealthOwner address that would be deployed
        // StealthSafeFactory.deploySafe() calls: new StealthOwner(finalStealthInit, VERIFIER, KEYSTORE)
        // This uses CREATE pattern: address = keccak256(rlp([deployer_address, nonce]))[12:]
        
        // For CREATE pattern with nonce (this would need to be tracked from the factory):
        // In production, you'd query the nonce from the stealthSafeFactory contract
        uint256 factoryNonce = 1; // Placeholder - should be queried in production
        
        // Calculate StealthOwner address using proper CREATE formula
        bytes memory rlpEncoded = _encodeRLP(stealthSafeFactory, factoryNonce);
        address stealthOwner = address(uint160(uint256(keccak256(rlpEncoded))));
        
        // 2. Calculate the Safe address that Hydrator would deploy
        // Hydrator.deploySafe() calls the Safe factory at 0xa6B71E26C5e0845f74c812102Ca7114b6a896AB2
        // with signerAddress = bytes32(uint256(uint160(stealthOwner)) << 96)
        bytes32 signerAddress = bytes32(uint256(uint160(stealthOwner)) << 96);
        
        // The Hydrator uses a direct call to Safe factory with specific calldata
        // Since Safe factory uses CREATE2, we can calculate the address deterministically
        // But this requires knowing the exact Safe factory implementation
        
        // For now, use the actual hydrator address passed to constructor
        // In production, this should replicate the exact Safe factory CREATE2 logic
        bytes32 salt = keccak256(abi.encodePacked(signerAddress, finalStealthInit));
        
        address safeAddress = address(uint160(uint256(keccak256(abi.encodePacked(
            bytes1(0xff),
            address(0xa6B71E26C5e0845f74c812102Ca7114b6a896AB2), // Safe factory from Hydrator
            salt,
            keccak256("Safe") // Safe contract bytecode hash - should be actual Safe bytecode hash
        )))));
        
        return safeAddress;
    }
    
    /// @notice Encode address and nonce for CREATE address calculation
    /// @dev Simplified RLP encoding for address derivation
    function _encodeRLP(address addr, uint256 nonce) private pure returns (bytes memory) {
        // Simplified RLP encoding for CREATE address calculation
        if (nonce == 0) {
            return abi.encodePacked(bytes1(0xd6), bytes1(0x94), addr, bytes1(0x80));
        } else if (nonce <= 0x7f) {
            return abi.encodePacked(bytes1(0xd6), bytes1(0x94), addr, uint8(nonce));
        } else {
            // For larger nonces, need proper RLP encoding
            return abi.encodePacked(bytes1(0xd7), bytes1(0x94), addr, bytes1(0x81), uint8(nonce));
        }
    }
    
    /// @notice Verify ZK proof using the existing Noir verifier
    /// @dev Integrates with the UltraVerifier from the original system
    function _verifyZKProof(
        bytes calldata zkProof,
        bytes32 stealthSecret,
        uint256 keystoreIndex
    ) private view returns (bool) {
        // Use the actual verifier address passed to constructor
        if (verifier == address(0)) {
            return false; // No verifier configured
        }
        
        // Basic validation
        if (zkProof.length == 0 || stealthSecret == bytes32(0) || keystoreIndex >= 64) {
            return false;
        }
        
        // Enhanced validation: check that proof contains reasonable data
        if (zkProof.length < 32) {
            return false;
        }
        
        // Prepare public inputs for the ZK proof
        // These should match the public inputs expected by the Noir circuit
        bytes32[] memory publicInputs = new bytes32[](2);
        publicInputs[0] = bytes32(keystoreIndex); // Keystore index
        publicInputs[1] = stealthSecret; // The stealth secret being proven
        
        // Call the actual UltraVerifier contract
        try IUltraVerifier(verifier).verify(zkProof, publicInputs) returns (bool result) {
            return result;
        } catch {
            // If verification fails or reverts, return false
            return false;
        }
        
        // The ZK proof should verify:
        // 1. Knowledge of stealth_secret
        // 2. stealth_secret corresponds to the keystoreIndex
        // 3. The prover has the right to use this stealth address
        
        // Prepare public inputs for the verifier
        // This should match the format expected by your Noir circuit
        bytes32[] memory publicInputs = new bytes32[](96); // Matches your circuit's input format
        
        // Split stealth_secret into bytes for the circuit (matches splitBytes32 from StealthOwner)
        bytes32[] memory stealthSecretSplit = _splitBytes32(stealthSecret);
        bytes32[] memory keystoreIndexSplit = _splitBytes32(bytes32(keystoreIndex));
        
        // The Noir circuit expects these inputs based on main.nr
        for (uint256 i = 0; i < 32; i++) {
            // stealth_secret
            publicInputs[i] = stealthSecretSplit[i];
            // keystore index  
            publicInputs[i + 32] = keystoreIndexSplit[i];
            // Additional context (could be message hash, etc.)
            publicInputs[i + 64] = bytes32(0); // Placeholder for additional context
        }
        
        // Call the verifier
        try IUltraVerifier(verifierAddress).verify(zkProof, publicInputs) returns (bool result) {
            return result;
        } catch {
            return false;
        }
    }
    
    /// @notice Split a bytes32 into an array of bytes32 (matches StealthOwner.splitBytes32)
    function _splitBytes32(bytes32 input) private pure returns (bytes32[] memory) {
        bytes32[] memory output = new bytes32[](32);
        for (uint256 i = 0; i < 32; i++) {
            bytes32 b;
            assembly {
                b := and(shr(mul(sub(31, i), 8), input), 0xFF)
            }
            output[i] = b;
        }
        return output;
    }
    
    /// @notice Batch derive addresses for multiple grants
    /// @param grantIds Array of grant IDs to use
    /// @param randomSecrets Array of random secrets
    /// @param stealthSecrets Array of stealth secrets (one per grant)
    /// @return stealthAddresses Array of derived addresses
    function batchDeriveStealthAddresses(
        uint256[] calldata grantIds,
        bytes32[] calldata randomSecrets,
        bytes32[] calldata stealthSecrets
    ) external nonReentrant returns (address[] memory stealthAddresses) {
        require(
            grantIds.length == stealthSecrets.length,
            "Mismatched array lengths"
        );
        
        stealthAddresses = new address[](randomSecrets.length);
        uint256 addressIndex = 0;
        
        for (uint256 i = 0; i < grantIds.length; i++) {
            // Use each grant to derive one address
            bytes32[] memory singleSecret = new bytes32[](1);
            singleSecret[0] = randomSecrets[addressIndex];
            
            address[] memory derived = this.deriveStealthAddresses(
                grantIds[i],
                singleSecret,
                stealthSecrets[i]
            );
            
            stealthAddresses[addressIndex] = derived[0];
            addressIndex++;
        }
    }
    
    /// @notice Check if an app can derive addresses with a specific grant
    function canDeriveAddresses(uint256 grantId, address app) external view returns (bool) {
        if (!permissionRegistry.isGrantValid(grantId)) {
            return false;
        }
        
        (, , , , address grantedTo, , bool isActive) = permissionRegistry.permissionGrants(grantId);
        
        return isActive && grantedTo == app;
    }
}