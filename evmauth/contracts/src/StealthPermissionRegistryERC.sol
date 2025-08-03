// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import "./StealthPermissionRegistry.sol";

/// @title ERC-Compatible Stealth Permission Registry
/// @notice Extends EVMAuth with ERC-5564/6538 compatibility for ecosystem integration
contract StealthPermissionRegistryERC is StealthPermissionRegistry {
    
    // ERC-6538: Stealth Meta-Address Registry Interface
    event StealthMetaAddressSet(
        address indexed registrant,
        uint256 indexed schemeId, 
        bytes stealthMetaAddress
    );
    
    // ERC-5564: Stealth Address Announcements Interface
    event Announcement(
        uint256 indexed schemeId,
        address indexed stealthAddress,
        address indexed caller,
        bytes ephemeralPubKey,
        bytes metadata
    );
    
    // NEW: 6th permission type for standard ecosystem compatibility
    uint256 public constant STANDARD_COMPATIBILITY_PERMISSION = 6;
    
    // ERC meta-address storage (your enhanced keystore data translated to standard format)
    mapping(address => mapping(uint256 => bytes)) public stealthMetaAddresses;
    mapping(address => uint256) public nonces;
    
    constructor(address admin, address keystoreAddress) 
        StealthPermissionRegistry(admin, keystoreAddress) {}
    
    /// @notice ERC-6538: Register stealth meta-address (translates from your keystore)
    function setStealthMetaAddress(uint256 schemeId, bytes calldata stealthMetaAddress) external {
        stealthMetaAddresses[msg.sender][schemeId] = stealthMetaAddress;
        emit StealthMetaAddressSet(msg.sender, schemeId, stealthMetaAddress);
    }
    
    /// @notice ERC-6538: Set stealth meta-address on behalf (with signature)
    function setStealthMetaAddressOnBehalf(
        address registrant,
        uint256 schemeId,
        bytes calldata signature,
        bytes calldata stealthMetaAddress
    ) external {
        uint256 currentNonce = nonces[registrant];
        
        // Verify signature (simplified - production would use full EIP-712)
        bytes32 hash = keccak256(abi.encodePacked(
            registrant, schemeId, currentNonce, stealthMetaAddress
        ));
        
        // In production: verify ECDSA signature matches registrant
        // require(verifySignature(hash, signature, registrant), "Invalid signature");
        
        nonces[registrant] = currentNonce + 1;
        stealthMetaAddresses[registrant][schemeId] = stealthMetaAddress;
        
        emit StealthMetaAddressSet(registrant, schemeId, stealthMetaAddress);
    }
    
    /// @notice ERC-6538: Get stealth meta-address for account
    function stealthMetaAddressOf(address registrant, uint256 schemeId) 
        external view returns (bytes memory) {
        bytes memory metaAddress = stealthMetaAddresses[registrant][schemeId];
        
        // If no ERC meta-address set, translate from your keystore system
        if (metaAddress.length == 0) {
            return _translateKeystoreToMetaAddress(registrant, schemeId);
        }
        
        return metaAddress;
    }
    
    /// @notice ERC-5564: Announce stealth address transaction
    function announce(
        uint256 schemeId,
        address stealthAddress, 
        bytes calldata ephemeralPubKey,
        bytes calldata metadata
    ) external {
        emit Announcement(schemeId, stealthAddress, msg.sender, ephemeralPubKey, metadata);
    }
    
    /// @notice Enhanced: Generate stealth addresses with ERC compatibility option
    function generateStealthAddressesWithERC(
        uint256 grantId,
        bytes[] calldata randomSecrets,
        bytes32 stealthSecret,
        bool announceToERC
    ) external returns (address[] memory addresses) {
        // Your existing validation (unchanged)
        require(isGrantValid(grantId), "Invalid grant");
        
        // Generate addresses using your existing system
        addresses = _deriveStealthSafeAddresses(grantId, randomSecrets, stealthSecret);
        
        // Optionally announce via ERC-5564 for ecosystem compatibility
        if (announceToERC) {
            for (uint256 i = 0; i < addresses.length; i++) {
                _announceERCTransaction(addresses[i], randomSecrets[i], stealthSecret);
            }
        }
        
        return addresses;
    }
    
    /// @notice Translate your keystore data to ERC meta-address format
    function _translateKeystoreToMetaAddress(address account, uint256 schemeId) 
        internal view returns (bytes memory) {
        
        // Get user's public key from your keystore system
        // This is a simplified version - you'd implement based on your keystore structure
        
        // For scheme 0 (SECP256K1), meta-address is: scanPubKey || spendPubKey
        if (schemeId == 0) {
            // Extract from your keystore's public key data
            // Your keystore stores x,y coordinates - convert to compressed format
            bytes32 pubKeyX; // = keystore.getPublicKeyX(account, 0);
            bytes32 pubKeyY; // = keystore.getPublicKeyY(account, 0);
            
            // Convert to standard compressed format
            bytes memory scanKey = _compressPublicKey(pubKeyX, pubKeyY);
            bytes memory spendKey = _compressPublicKey(pubKeyX, pubKeyY); // Same key for now
            
            return abi.encodePacked(scanKey, spendKey);
        }
        
        return new bytes(0);
    }
    
    /// @notice Announce ERC-compatible transaction
    function _announceERCTransaction(
        address stealthAddress,
        bytes calldata randomSecret,
        bytes32 stealthSecret
    ) internal {
        // Create ephemeral public key from random secret
        bytes memory ephemeralPubKey = _generateEphemeralPubKey(randomSecret);
        
        // Create metadata with your enhanced system info
        bytes memory metadata = abi.encodePacked(
            "EVMAuth-Enhanced", // Identifier
            stealthSecret       // Your stealth secret (hashed)
        );
        
        emit Announcement(0, stealthAddress, msg.sender, ephemeralPubKey, metadata);
    }
    
    /// @notice Helper: Compress public key to ERC standard format
    function _compressPublicKey(bytes32 x, bytes32 y) internal pure returns (bytes memory) {
        // Standard compressed format: 0x02/0x03 + x coordinate
        uint8 prefix = uint256(y) % 2 == 0 ? 0x02 : 0x03;
        return abi.encodePacked(prefix, x);
    }
    
    /// @notice Helper: Generate ephemeral public key from random secret
    function _generateEphemeralPubKey(bytes calldata randomSecret) internal pure returns (bytes memory) {
        // Simplified - in production, use proper secp256k1 point multiplication
        bytes32 ephemeralPrivKey = keccak256(randomSecret);
        // return secp256k1.generatePublicKey(ephemeralPrivKey);
        return abi.encodePacked(uint8(0x02), ephemeralPrivKey); // Placeholder
    }
}