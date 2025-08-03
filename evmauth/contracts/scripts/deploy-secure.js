// SECURITY FIX: Secure deployment script for privacy-first contracts
const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  
  console.log("🛡️  SECURE DEPLOYMENT: Deploying privacy-first contracts");
  console.log("Deploying contracts with the account:", deployer.address);
  
  const balance = await deployer.provider.getBalance(deployer.address);
  const balanceInEth = hre.ethers.formatEther(balance);
  console.log("Account balance:", balanceInEth, "ETH");
  
  // Check minimum balance for deployment
  if (balance < hre.ethers.parseEther("0.02")) {
    console.warn("⚠️  WARNING: Account balance is low. Secure contracts require more gas.");
  }

  // Get keystore address from environment
  const KEYSTORE_ADDRESS = process.env.KEYSTORE_ADDRESS;
  
  if (!KEYSTORE_ADDRESS || KEYSTORE_ADDRESS === "" || KEYSTORE_ADDRESS === "0x1234567890123456789012345678901234567890") {
    console.error("❌ ERROR: KEYSTORE_ADDRESS environment variable is required");
    console.error("Please set KEYSTORE_ADDRESS in your .env file");
    process.exit(1);
  }
  
  // Validate address format
  if (!KEYSTORE_ADDRESS.match(/^0x[a-fA-F0-9]{40}$/)) {
    console.error("❌ ERROR: KEYSTORE_ADDRESS must be a valid Ethereum address");
    process.exit(1);
  }
  
  console.log("✅ Using Keystore address:", KEYSTORE_ADDRESS);

  // SECURITY: Deploy immutable SecureStealthPermissionRegistry
  console.log("\n🔐 Deploying SecureStealthPermissionRegistry (IMMUTABLE)...");
  const SecureStealthPermissionRegistry = await hre.ethers.getContractFactory("SecureStealthPermissionRegistry");
  const securePermissionRegistry = await SecureStealthPermissionRegistry.deploy(
    deployer.address, // admin
    KEYSTORE_ADDRESS  // keystore
  );
  
  await securePermissionRegistry.waitForDeployment();
  const securePermissionRegistryAddress = await securePermissionRegistry.getAddress();
  console.log("✅ SecureStealthPermissionRegistry deployed to:", securePermissionRegistryAddress);
  
  // SECURITY NOTE: This contract is IMMUTABLE - no upgradeability
  console.log("🛡️  SECURITY: Contract is immutable (no upgrade capability)");

  // Deploy ViewingKeyDerivation with secure registry
  console.log("\n🔍 Deploying ViewingKeyDerivation with secure integration...");
  
  // Get factory addresses from environment (required for proper derivation)
  const STEALTH_SAFE_FACTORY_ADDRESS = process.env.STEALTH_SAFE_FACTORY_ADDRESS;
  const HYDRATOR_ADDRESS = process.env.HYDRATOR_ADDRESS;
  const VERIFIER_ADDRESS = process.env.VERIFIER_ADDRESS;
  
  if (!STEALTH_SAFE_FACTORY_ADDRESS || !HYDRATOR_ADDRESS || !VERIFIER_ADDRESS) {
    console.error("❌ ERROR: Missing required contract addresses for ViewingKeyDerivation");
    console.error("Required environment variables:");
    console.error("- STEALTH_SAFE_FACTORY_ADDRESS");
    console.error("- HYDRATOR_ADDRESS");
    console.error("- VERIFIER_ADDRESS");
    process.exit(1);
  }
  
  const ViewingKeyDerivation = await hre.ethers.getContractFactory("ViewingKeyDerivation");
  const viewingKeyDerivation = await ViewingKeyDerivation.deploy(
    securePermissionRegistryAddress, // Use secure registry
    STEALTH_SAFE_FACTORY_ADDRESS,
    HYDRATOR_ADDRESS,
    VERIFIER_ADDRESS
  );
  
  await viewingKeyDerivation.waitForDeployment();
  const viewingKeyDerivationAddress = await viewingKeyDerivation.getAddress();
  console.log("✅ ViewingKeyDerivation deployed to:", viewingKeyDerivationAddress);

  // Deploy PrivacyGasRelay for secure privacy gas execution
  console.log("\n⚡ Deploying PrivacyGasRelay...");
  const PrivacyGasRelay = await hre.ethers.getContractFactory("PrivacyGasRelay");
  const privacyGasRelay = await PrivacyGasRelay.deploy(
    securePermissionRegistryAddress
  );
  
  await privacyGasRelay.waitForDeployment();
  const privacyGasRelayAddress = await privacyGasRelay.getAddress();
  console.log("✅ PrivacyGasRelay deployed to:", privacyGasRelayAddress);

  // Verify all deployments
  console.log("\n📋 SECURE DEPLOYMENT SUMMARY:");
  console.log("================================");
  console.log("🔐 SecureStealthPermissionRegistry:", securePermissionRegistryAddress);
  console.log("🔍 ViewingKeyDerivation:", viewingKeyDerivationAddress);
  console.log("⚡ PrivacyGasRelay:", privacyGasRelayAddress);
  console.log("🌳 Existing Keystore:", KEYSTORE_ADDRESS);
  console.log("🏭 Existing Factory:", STEALTH_SAFE_FACTORY_ADDRESS);
  console.log("💧 Existing Hydrator:", HYDRATOR_ADDRESS);
  console.log("✅ Existing Verifier:", VERIFIER_ADDRESS);

  // Create deployment artifacts for secure system
  const deploymentInfo = {
    network: hre.network.name,
    chainId: hre.network.config.chainId,
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
    contracts: {
      // SECURE contracts (new deployment)
      SecureStealthPermissionRegistry: {
        address: securePermissionRegistryAddress,
        contractName: "SecureStealthPermissionRegistry",
        isImmutable: true,
        securityFeatures: [
          "Commitment-based storage",
          "Private mappings",
          "No enumeration",
          "ZK proof verification",
          "Client-side encryption"
        ]
      },
      ViewingKeyDerivation: {
        address: viewingKeyDerivationAddress,
        contractName: "ViewingKeyDerivation"
      },
      PrivacyGasRelay: {
        address: privacyGasRelayAddress,
        contractName: "PrivacyGasRelay"
      },
      // EXISTING contracts (references only)
      Keystore: {
        address: KEYSTORE_ADDRESS,
        contractName: "Keystore",
        note: "Existing contract - not deployed by this script"
      },
      StealthSafeFactory: {
        address: STEALTH_SAFE_FACTORY_ADDRESS,
        contractName: "StealthSafeFactory",
        note: "Existing contract - required for address derivation"
      },
      Hydrator: {
        address: HYDRATOR_ADDRESS,
        contractName: "Hydrator",
        note: "Existing contract - required for address derivation"
      },
      Verifier: {
        address: VERIFIER_ADDRESS,
        contractName: "UltraVerifier",
        note: "Existing contract - required for ZK proof verification"
      }
    },
    securityMitigations: [
      "SBT linkage replaced with commitments",
      "Sensitive data moved off-chain with encryption",
      "Private mappings prevent enumeration attacks",
      "Immutable contracts prevent governance attacks",
      "ZK proofs for all sensitive operations"
    ]
  };

  // Save deployment artifacts
  const artifactsDir = path.join(__dirname, '../deployments');
  if (!fs.existsSync(artifactsDir)) {
    fs.mkdirSync(artifactsDir, { recursive: true });
  }
  
  const deploymentFile = path.join(artifactsDir, `secure-deployment-${hre.network.name}.json`);
  fs.writeFileSync(deploymentFile, JSON.stringify(deploymentInfo, null, 2));
  console.log("\n💾 Deployment info saved to:", deploymentFile);

  // Generate environment file for frontend
  const envContent = `# SECURE EVMAuth Deployment - ${hre.network.name}
# Generated on ${deploymentInfo.timestamp}

# SECURE CONTRACTS (Privacy-First Implementation)
NEXT_PUBLIC_SECURE_STEALTH_PERMISSION_REGISTRY=${securePermissionRegistryAddress}
NEXT_PUBLIC_VIEWING_KEY_DERIVATION=${viewingKeyDerivationAddress}
NEXT_PUBLIC_PRIVACY_GAS_RELAY=${privacyGasRelayAddress}

# EXISTING CONTRACTS (References)
NEXT_PUBLIC_KEYSTORE=${KEYSTORE_ADDRESS}
NEXT_PUBLIC_STEALTH_SAFE_FACTORY=${STEALTH_SAFE_FACTORY_ADDRESS}
NEXT_PUBLIC_HYDRATOR=${HYDRATOR_ADDRESS}
NEXT_PUBLIC_VERIFIER=${VERIFIER_ADDRESS}

# NETWORK INFO
NEXT_PUBLIC_CHAIN_ID=${hre.network.config.chainId}
NEXT_PUBLIC_NETWORK=${hre.network.name}

# SECURITY FLAGS
NEXT_PUBLIC_USE_SECURE_CONTRACTS=true
NEXT_PUBLIC_ENABLE_CLIENT_ENCRYPTION=true
NEXT_PUBLIC_COMMITMENT_BASED_STORAGE=true
`;

  const envFile = path.join(__dirname, '../../frontend/.env.secure');
  fs.writeFileSync(envFile, envContent);
  console.log("📝 Secure environment file created:", envFile);

  // Verification commands
  console.log("\n🔍 OPTIONAL: Verify contracts on block explorer:");
  console.log("================================");
  console.log(`npx hardhat verify --network ${hre.network.name} ${securePermissionRegistryAddress} "${deployer.address}" "${KEYSTORE_ADDRESS}"`);
  console.log(`npx hardhat verify --network ${hre.network.name} ${viewingKeyDerivationAddress} "${securePermissionRegistryAddress}" "${STEALTH_SAFE_FACTORY_ADDRESS}" "${HYDRATOR_ADDRESS}" "${VERIFIER_ADDRESS}"`);
  console.log(`npx hardhat verify --network ${hre.network.name} ${privacyGasRelayAddress} "${securePermissionRegistryAddress}"`);

  // Security notice
  console.log("\n🛡️  SECURITY DEPLOYMENT COMPLETE!");
  console.log("================================");
  console.log("✅ All critical security fixes implemented:");
  console.log("   • Commitment-based SBT linkage (no direct mapping)");
  console.log("   • Private mappings (no enumeration attacks)");
  console.log("   • Client-side encryption (sensitive data protected)");
  console.log("   • Immutable contracts (no governance attacks)");
  console.log("   • ZK proof integration (anonymous verification)");
  console.log("\n🔐 Your system is now privacy-first and secure!");
  console.log("📖 Update your frontend to use the secure hooks and storage.");
}

// Enhanced error handling for secure deployment
main()
  .then(() => {
    console.log("\n🎉 Secure deployment completed successfully!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ Secure deployment failed:");
    console.error(error);
    process.exit(1);
  });