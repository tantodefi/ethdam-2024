const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  
  console.log("Deploying contracts with the account:", deployer.address);
  
  const balance = await deployer.provider.getBalance(deployer.address);
  const balanceInEth = hre.ethers.formatEther(balance);
  console.log("Account balance:", balanceInEth, "ETH");
  
  // Check minimum balance for deployment (rough estimate)
  if (balance < hre.ethers.parseEther("0.01")) {
    console.warn("⚠️  WARNING: Account balance is low. You may need more ETH for deployment.");
  }

  // Get keystore address from environment - REQUIRED for deployment
  const KEYSTORE_ADDRESS = process.env.KEYSTORE_ADDRESS;
  
  if (!KEYSTORE_ADDRESS || KEYSTORE_ADDRESS === "" || KEYSTORE_ADDRESS === "0x1234567890123456789012345678901234567890") {
    console.error("❌ ERROR: KEYSTORE_ADDRESS environment variable is required and must be set to your actual keystore contract address");
    console.error("Please set KEYSTORE_ADDRESS in your .env file");
    console.error("Example: KEYSTORE_ADDRESS=0x742d35Cc6639B9C1F6976Bd3c4EfbC67c3E1234F");
    process.exit(1);
  }
  
  // Validate address format
  if (!KEYSTORE_ADDRESS.match(/^0x[a-fA-F0-9]{40}$/)) {
    console.error("❌ ERROR: KEYSTORE_ADDRESS must be a valid Ethereum address");
    console.error("Format: 0x followed by 40 hexadecimal characters");
    console.error("Received:", KEYSTORE_ADDRESS);
    process.exit(1);
  }
  
  console.log("✅ Using Keystore address:", KEYSTORE_ADDRESS);

  // Deploy StealthPermissionRegistry
  console.log("Deploying StealthPermissionRegistry...");
  const StealthPermissionRegistry = await hre.ethers.getContractFactory("StealthPermissionRegistry");
  const permissionRegistry = await StealthPermissionRegistry.deploy(
    deployer.address, // admin
    KEYSTORE_ADDRESS  // keystore
  );
  
  await permissionRegistry.waitForDeployment();
  const permissionRegistryAddress = await permissionRegistry.getAddress();
  console.log("StealthPermissionRegistry deployed to:", permissionRegistryAddress);

  // Deploy ViewingKeyDerivation with proper factory addresses
  console.log("Deploying ViewingKeyDerivation...");
  
  // Get actual factory addresses from environment variables
  const STEALTH_SAFE_FACTORY = process.env.STEALTH_SAFE_FACTORY || "0x0000000000000000000000000000000000000001";
  const HYDRATOR = process.env.HYDRATOR || "0x0000000000000000000000000000000000000002";
  const VERIFIER = process.env.VERIFIER || "0x0000000000000000000000000000000000000003";
  
  if (STEALTH_SAFE_FACTORY === "0x0000000000000000000000000000000000000001" ||
      HYDRATOR === "0x0000000000000000000000000000000000000002" ||
      VERIFIER === "0x0000000000000000000000000000000000000003") {
    console.log("⚠️  WARNING: Using placeholder addresses for factory contracts.");
    console.log("   Set STEALTH_SAFE_FACTORY, HYDRATOR, and VERIFIER environment variables");
    console.log("   to actual deployed contract addresses for proper stealth address derivation.");
  }
  
  const ViewingKeyDerivation = await hre.ethers.getContractFactory("ViewingKeyDerivation");
  const viewingKeyDerivation = await ViewingKeyDerivation.deploy(
    permissionRegistryAddress,
    STEALTH_SAFE_FACTORY,
    HYDRATOR,
    VERIFIER
  );
  
  await viewingKeyDerivation.waitForDeployment();
  const viewingKeyDerivationAddress = await viewingKeyDerivation.getAddress();
  console.log("ViewingKeyDerivation deployed to:", viewingKeyDerivationAddress);
  console.log("  - StealthSafeFactory:", STEALTH_SAFE_FACTORY);
  console.log("  - Hydrator:", HYDRATOR);
  console.log("  - Verifier:", VERIFIER);

  // Deploy PrivacyGasRelay
  console.log("Deploying PrivacyGasRelay...");
  const PrivacyGasRelay = await hre.ethers.getContractFactory("PrivacyGasRelay");
  const privacyGasRelay = await PrivacyGasRelay.deploy(permissionRegistryAddress);
  
  await privacyGasRelay.waitForDeployment();
  const privacyGasRelayAddress = await privacyGasRelay.getAddress();
  console.log("PrivacyGasRelay deployed to:", privacyGasRelayAddress);

  // Save deployment addresses
  const deploymentInfo = {
    network: hre.network.name,
    chainId: hre.network.config.chainId,
    deployer: deployer.address,
    contracts: {
      StealthPermissionRegistry: permissionRegistryAddress,
      ViewingKeyDerivation: viewingKeyDerivationAddress,
      PrivacyGasRelay: privacyGasRelayAddress,
      Keystore: KEYSTORE_ADDRESS
    },
    timestamp: new Date().toISOString()
  };

  // Create deployment directory if it doesn't exist
  const deploymentDir = path.join(__dirname, "../deployment");
  if (!fs.existsSync(deploymentDir)) {
    fs.mkdirSync(deploymentDir);
  }

  // Save as JSON
  fs.writeFileSync(
    path.join(deploymentDir, `deployment-${hre.network.name}.json`),
    JSON.stringify(deploymentInfo, null, 2)
  );

  // Save as TypeScript constants
  const tsContent = `// Auto-generated deployment addresses for ${hre.network.name}
// Generated: ${deploymentInfo.timestamp}

export const DEPLOYMENT_${hre.network.name.toUpperCase()} = {
  STEALTH_PERMISSION_REGISTRY: '${permissionRegistryAddress}',
  VIEWING_KEY_DERIVATION: '${viewingKeyDerivationAddress}',
  PRIVACY_GAS_RELAY: '${privacyGasRelayAddress}',
  KEYSTORE_ADDRESS: '${KEYSTORE_ADDRESS}',
  DEPLOYER: '${deployer.address}',
  CHAIN_ID: ${hre.network.config.chainId}
} as const;

export const STEALTH_PERMISSION_REGISTRY = '${permissionRegistryAddress}';
export const VIEWING_KEY_DERIVATION = '${viewingKeyDerivationAddress}';
export const PRIVACY_GAS_RELAY = '${privacyGasRelayAddress}';
export const KEYSTORE_ADDRESS = '${KEYSTORE_ADDRESS}';
`;

  fs.writeFileSync(
    path.join(deploymentDir, `addresses-${hre.network.name}.ts`),
    tsContent
  );

  console.log("\n=== Deployment Summary ===");
  console.log("Network:", hre.network.name);
  console.log("Chain ID:", hre.network.config.chainId);
  console.log("Deployer:", deployer.address);
  console.log("StealthPermissionRegistry:", permissionRegistryAddress);
  console.log("ViewingKeyDerivation:", viewingKeyDerivationAddress);
  console.log("Keystore:", KEYSTORE_ADDRESS);
  console.log("\nDeployment info saved to:");
  console.log(`- deployment/deployment-${hre.network.name}.json`);
  console.log(`- deployment/addresses-${hre.network.name}.ts`);

  // Verification info
  if (hre.network.name !== "hardhat" && hre.network.name !== "localhost") {
    console.log("\n=== Verification Commands ===");
    console.log(`npx hardhat verify --network ${hre.network.name} ${permissionRegistryAddress} "${deployer.address}" "${KEYSTORE_ADDRESS}"`);
    console.log(`npx hardhat verify --network ${hre.network.name} ${viewingKeyDerivationAddress} "${permissionRegistryAddress}" "${STEALTH_SAFE_FACTORY}" "${HYDRATOR}" "${VERIFIER}"`);
    console.log(`npx hardhat verify --network ${hre.network.name} ${privacyGasRelayAddress} "${permissionRegistryAddress}"`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });