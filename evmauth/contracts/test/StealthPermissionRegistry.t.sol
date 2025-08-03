// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import "forge-std/Test.sol";
import "../src/StealthPermissionRegistry.sol";
import "../src/ViewingKeyDerivation.sol";

contract MockKeystore {
    bytes32 public root = keccak256("mock_root");
    
    function verify(bytes32, bytes32[6] calldata, uint8[6] calldata) external pure returns (bool) {
        return true; // Mock always returns true
    }
    
    function computeLeaf(uint256 index, bytes32 pubKeyX, bytes32 pubKeyY) external pure returns (bytes32) {
        return keccak256(abi.encodePacked(pubKeyX, pubKeyY, index));
    }
    
    function publicKeyToAddress(bytes32 pubKeyX, bytes32 pubKeyY) external pure returns (address) {
        return address(uint160(uint256(keccak256(abi.encodePacked(pubKeyX, pubKeyY)))));
    }
}

contract StealthPermissionRegistryTest is Test {
    StealthPermissionRegistry public registry;
    ViewingKeyDerivation public derivation;
    MockKeystore public keystore;
    
    address public admin = address(0x1);
    address public user = address(0x2);
    address public app = address(0x3);
    
    bytes32 constant pubKeyX = bytes32(uint256(0x123));
    bytes32 constant pubKeyY = bytes32(uint256(0x456));
    bytes32 constant stealthSecret = keccak256("secret");
    bytes32 constant stealthSecretHash = keccak256(abi.encodePacked(stealthSecret));
    
    function setUp() public {
        keystore = new MockKeystore();
        
        vm.startPrank(admin);
        registry = new StealthPermissionRegistry(admin, address(keystore));
        derivation = new ViewingKeyDerivation(address(registry));
        vm.stopPrank();
    }
    
    function testClaimBasePermissions() public {
        vm.startPrank(user);
        
        // Mock keystore proof data
        bytes32[6] memory proofs;
        uint8[6] memory positions;
        
        // Set up the user address to match the public key
        address expectedUser = keystore.publicKeyToAddress(pubKeyX, pubKeyY);
        vm.stopPrank();
        vm.startPrank(expectedUser);
        
        // Claim base permissions
        registry.claimBasePermissions(0, pubKeyX, pubKeyY, proofs, positions);
        
        // Check permissions were granted
        assertTrue(registry.balanceOf(expectedUser, 1) > 0); // VIEWING_PERMISSION
        assertTrue(registry.balanceOf(expectedUser, 2) > 0); // ANALYTICS_PERMISSION
        assertTrue(registry.balanceOf(expectedUser, 3) > 0); // PROOF_PERMISSION
        assertTrue(registry.balanceOf(expectedUser, 4) > 0); // RELAYER_PERMISSION
        
        vm.stopPrank();
    }
    
    function testGrantViewingPermission() public {
        // First claim base permissions
        address expectedUser = keystore.publicKeyToAddress(pubKeyX, pubKeyY);
        vm.startPrank(expectedUser);
        
        bytes32[6] memory proofs;
        uint8[6] memory positions;
        registry.claimBasePermissions(0, pubKeyX, pubKeyY, proofs, positions);
        
        // Grant viewing permission to app
        uint256 grantId = registry.grantViewingPermission(
            app,
            0, // keystoreIndex
            stealthSecretHash,
            3600, // 1 hour
            10 // 10 uses
        );
        
        vm.stopPrank();
        
        // Check app received the grant
        assertTrue(registry.balanceOf(app, grantId) > 0);
        
        // Check grant details
        (
            bytes32 storedHash,
            uint256 keystoreIndex,
            uint256 expiresAt,
            uint256 usesRemaining,
            address grantedTo,
            address grantedBy,
            bool isActive
        ) = registry.permissionGrants(grantId);
        
        assertEq(storedHash, stealthSecretHash);
        assertEq(keystoreIndex, 0);
        assertEq(usesRemaining, 10);
        assertEq(grantedTo, app);
        assertEq(grantedBy, expectedUser);
        assertTrue(isActive);
    }
    
    function testDeriveStealthAddresses() public {
        // Setup: claim permissions and grant to app
        address expectedUser = keystore.publicKeyToAddress(pubKeyX, pubKeyY);
        vm.startPrank(expectedUser);
        
        bytes32[6] memory proofs;
        uint8[6] memory positions;
        registry.claimBasePermissions(0, pubKeyX, pubKeyY, proofs, positions);
        
        uint256 grantId = registry.grantViewingPermission(
            app,
            0,
            stealthSecretHash,
            3600,
            10
        );
        vm.stopPrank();
        
        // App derives stealth addresses
        vm.startPrank(app);
        
        bytes32[] memory randomSecrets = new bytes32[](2);
        randomSecrets[0] = keccak256("random1");
        randomSecrets[1] = keccak256("random2");
        
        address[] memory stealthAddresses = derivation.deriveStealthAddresses(
            grantId,
            randomSecrets,
            stealthSecret
        );
        
        vm.stopPrank();
        
        // Check addresses were derived
        assertEq(stealthAddresses.length, 2);
        assertTrue(stealthAddresses[0] != address(0));
        assertTrue(stealthAddresses[1] != address(0));
        assertTrue(stealthAddresses[0] != stealthAddresses[1]);
        
        // Check permission was consumed
        (, , , uint256 usesRemaining, , , ) = registry.permissionGrants(grantId);
        assertEq(usesRemaining, 9);
    }
    
    function testRevokePermission() public {
        // Setup: claim permissions and grant to app
        address expectedUser = keystore.publicKeyToAddress(pubKeyX, pubKeyY);
        vm.startPrank(expectedUser);
        
        bytes32[6] memory proofs;
        uint8[6] memory positions;
        registry.claimBasePermissions(0, pubKeyX, pubKeyY, proofs, positions);
        
        uint256 grantId = registry.grantViewingPermission(
            app,
            0,
            stealthSecretHash,
            3600,
            10
        );
        
        // Revoke the permission
        registry.revokePermission(grantId);
        
        vm.stopPrank();
        
        // Check permission was revoked
        assertEq(registry.balanceOf(app, grantId), 0);
        
        (, , , , , , bool isActive) = registry.permissionGrants(grantId);
        assertFalse(isActive);
    }
    
    function testCompositePermission() public {
        // Setup: claim permissions
        address expectedUser = keystore.publicKeyToAddress(pubKeyX, pubKeyY);
        vm.startPrank(expectedUser);
        
        bytes32[6] memory proofs;
        uint8[6] memory positions;
        registry.claimBasePermissions(0, pubKeyX, pubKeyY, proofs, positions);
        
        // Grant composite permission
        uint256[] memory permissionTypes = new uint256[](3);
        permissionTypes[0] = 1; // VIEWING_PERMISSION
        permissionTypes[1] = 2; // ANALYTICS_PERMISSION  
        permissionTypes[2] = 3; // PROOF_PERMISSION
        
        uint256 grantId = registry.grantCompositePermission(
            app,
            permissionTypes,
            0,
            stealthSecretHash,
            3600,
            5
        );
        
        vm.stopPrank();
        
        // Check composite grant
        assertTrue(registry.balanceOf(app, grantId) > 0);
        
        (uint256[] memory storedPermissions, , , , , ) = registry.compositeGrants(grantId);
        assertEq(storedPermissions.length, 3);
        assertEq(storedPermissions[0], 1);
        assertEq(storedPermissions[1], 2);
        assertEq(storedPermissions[2], 3);
    }
}