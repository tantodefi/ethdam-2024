// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import "forge-std/Script.sol";
import "../src/StealthPermissionRegistry.sol";
import "../src/ViewingKeyDerivation.sol";

/// @title Deploy Stealth Permissions
/// @notice Deployment script for the stealth permission system
contract DeployStealthPermissions is Script {
    
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address deployer = vm.addr(deployerPrivateKey);
        
        // Get existing keystore address from environment
        address keystoreAddress = vm.envAddress("KEYSTORE_ADDRESS");
        
        console2.log("Deploying with account:", deployer);
        console2.log("Keystore address:", keystoreAddress);
        
        vm.startBroadcast(deployerPrivateKey);
        
        // Deploy StealthPermissionRegistry
        StealthPermissionRegistry permissionRegistry = new StealthPermissionRegistry(
            deployer,
            keystoreAddress
        );
        
        console2.log("StealthPermissionRegistry deployed at:", address(permissionRegistry));
        
        // Deploy ViewingKeyDerivation
        ViewingKeyDerivation viewingKeyDerivation = new ViewingKeyDerivation(
            address(permissionRegistry)
        );
        
        console2.log("ViewingKeyDerivation deployed at:", address(viewingKeyDerivation));
        
        vm.stopBroadcast();
        
        // Save deployment addresses to file
        string memory deploymentInfo = string(abi.encodePacked(
            "export const STEALTH_PERMISSION_REGISTRY = '", 
            vm.toString(address(permissionRegistry)),
            "';\nexport const VIEWING_KEY_DERIVATION = '",
            vm.toString(address(viewingKeyDerivation)),
            "';\nexport const KEYSTORE_ADDRESS = '",
            vm.toString(keystoreAddress),
            "';\n"
        ));
        
        vm.writeFile("deployment/addresses.ts", deploymentInfo);
        
        console2.log("Deployment complete!");
        console2.log("Addresses saved to deployment/addresses.ts");
    }
}