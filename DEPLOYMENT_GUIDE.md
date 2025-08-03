# 🚀 **Complete Deployment Guide**

> **Step-by-step instructions** to deploy and run the Enhanced Stealth Keystore System

This guide covers deploying all components: **Core Keystore**, **EVMAuth Permissions**, **Privacy Gas Integration**, and **Frontend Applications**.

---

## 📋 **Prerequisites**

### **Required Tools**
```bash
# Node.js & Package Manager
node >= 18.0.0
npm >= 9.0.0

# Git
git --version  # Any recent version

# Optional: Smart Contract Development
foundry        # For original keystore contracts
# OR
hardhat        # Alternative contract framework
```

### **Required Accounts & Resources**
- **Deployer wallet** with ETH for gas fees
- **RPC endpoints** for target networks (Base Sepolia recommended)
- **Block explorer API keys** (optional, for contract verification)

---

## 🗂️ **System Components**

### **Component Overview**
| Component | Purpose | Required |
|-----------|---------|----------|
| **Core Keystore** | Original stealth address system | ✅ Yes |
| **EVMAuth Contracts** | Permission management system | ✅ Yes |
| **Privacy Gas Paymaster** | Anonymous gas sponsorship | 🔶 Optional |
| **Frontend4** | Complete user interface | ✅ Yes |

---

## 🔧 **Step 1: Environment Setup**

### **1.1 Clone Repository**
```bash
git clone <repository-url>
cd ethdam-2024
```

### **1.2 Install All Dependencies**
```bash
# Install frontend dependencies
cd frontend4
npm install

# Install contract dependencies  
cd ../evmauth/contracts
npm install

# Install utilities (if needed)
cd ../../ts
npm install
```

### **1.3 Create Environment Files**
```bash
# Frontend environment
cp frontend4/.env.example frontend4/.env.local

# EVMAuth contracts environment
cp evmauth/contracts/.env.example evmauth/contracts/.env

# Privacy gas environment (if using)
cp evmauth/.env.example evmauth/.env
```

---

## ⛓️ **Step 2: Deploy Core Keystore Contracts**

### **2.1 Original Keystore System**

If you don't have the original keystore deployed:

```bash
cd forge

# Configure foundry.toml for your network
# Deploy using forge
forge script script/Deploy.s.sol --rpc-url $BASE_SEPOLIA_RPC_URL --private-key $PRIVATE_KEY --broadcast

# Or deploy manually via Remix/Hardhat
```

**Required Contracts:**
- ✅ `Keystore.sol` - Merkle tree key storage
- ✅ `StealthOwner.sol` - ERC1271 signature validation
- ✅ `StealthSafeFactory.sol` - Safe deployment factory
- ✅ `Hydrator.sol` - Minimal Safe deployment
- ✅ `Verifier.sol` - ZK proof verification

### **2.2 Record Deployed Addresses**

Save all deployed contract addresses - you'll need them for EVMAuth deployment:

```bash
# Example deployed addresses (replace with yours)
KEYSTORE_ADDRESS=0x1234567890123456789012345678901234567890
STEALTH_SAFE_FACTORY=0x2345678901234567890123456789012345678901
HYDRATOR=0x3456789012345678901234567890123456789012
VERIFIER=0x4567890123456789012345678901234567890123
```

---

## 🎫 **Step 3: Deploy EVMAuth Contracts**

### **3.1 Configure Environment**

Edit `evmauth/contracts/.env`:

```bash vi evmauth/contracts/.env
# Required: Your deployed keystore address
KEYSTORE_ADDRESS=0x1234567890123456789012345678901234567890

# Required: Factory addresses for proper stealth derivation
STEALTH_SAFE_FACTORY=0x2345678901234567890123456789012345678901
HYDRATOR=0x3456789012345678901234567890123456789012
VERIFIER=0x4567890123456789012345678901234567890123

# Required: Deployer private key (without 0x prefix)
PRIVATE_KEY=your_private_key_here

# Optional: Custom RPC URLs
BASE_SEPOLIA_RPC_URL=https://sepolia.base.org
```

### **3.2 Deploy EVMAuth System**

```bash
cd evmauth/contracts

# Validate configuration
npm run deploy:sepolia --dry-run

# Deploy to Base Sepolia
npm run deploy:sepolia

# Expected output:
# ✅ StealthPermissionRegistry deployed to: 0x...
# ✅ ViewingKeyDerivation deployed to: 0x...
#   - StealthSafeFactory: 0x...
#   - Hydrator: 0x...
#   - Verifier: 0x...
```

### **3.3 Verify Contracts (Optional)**

```bash
# If you have a block explorer API key
npm run verify:sepolia
```

### **3.4 Record EVMAuth Addresses**

```bash
# Example EVMAuth addresses (replace with yours)
STEALTH_PERMISSION_REGISTRY=0x5678901234567890123456789012345678901234
VIEWING_KEY_DERIVATION=0x6789012345678901234567890123456789012345
```

---

## 🔋 **Step 4: Privacy Gas Integration**

**Privacy gas is now integrated directly into the EVMAuth contracts!** The `StealthPermissionRegistry` and `PrivacyGasRelay` contracts handle all privacy gas functionality.

### **4.1 Contract-Level Integration**

The EVMAuth deployment (Step 3) automatically includes:
- **PrivacyGasRelay.sol** - Transaction execution with anonymous gas
- **Privacy gas functions** in StealthPermissionRegistry
- **Semaphore identity generation** from keystore data
- **Coupon management** without exposing secrets to apps

### **4.2 External Privacy Pool Integration**

Connect to existing prepaid gas deployments:

```bash
# Base Sepolia testnet deployments (example addresses)
GAS_LIMITED_PAYMASTER=0x742d35Cc6639B9C1F6976Bd3c4EfbC67c3E12341
ONE_TIME_PAYMASTER=0x851d35Cc6639B9C1F6976Bd3c4EfbC67c3E12342
CACHE_ENABLED_PAYMASTER=0x951d35Cc6639B9C1F6976Bd3c4EfbC67c3E12343
SEMAPHORE_VERIFIER=0xa61d35Cc6639B9C1F6976Bd3c4EfbC67c3E12344
PRIVACY_POOL=0xb71d35Cc6639B9C1F6976Bd3c4EfbC67c3E12345
```

### **4.2 Custom Privacy Gas Deployment**

If you want to deploy your own privacy gas system:

```bash
# Clone and deploy prepaid gas contracts
git clone https://github.com/KannuSingh/prepaid-gas-paymaster-contracts
cd prepaid-gas-paymaster-contracts

# Follow their deployment guide
# Update your .env with deployed addresses
```

---

## 🖥️ **Step 5: Configure Frontend**

### **5.1 Update Frontend Environment**

Edit `frontend4/.env.local`:

```bash
# Core system (from Step 2)
NEXT_PUBLIC_KEYSTORE_ADDRESS=0x1234567890123456789012345678901234567890

# EVMAuth system (from Step 3)
NEXT_PUBLIC_STEALTH_PERMISSION_REGISTRY=0x5678901234567890123456789012345678901234
NEXT_PUBLIC_VIEWING_KEY_DERIVATION=0x6789012345678901234567890123456789012345

# Privacy gas system (from Step 4)
NEXT_PUBLIC_GAS_LIMITED_PAYMASTER=0x742d35Cc6639B9C1F6976Bd3c4EfbC67c3E12341
NEXT_PUBLIC_PRIVACY_POOL=0xb71d35Cc6639B9C1F6976Bd3c4EfbC67c3E12345

# Network configuration
NEXT_PUBLIC_CHAIN_ID=84532
NEXT_PUBLIC_RPC_URL=https://sepolia.base.org

# Optional: Analytics/monitoring
NEXT_PUBLIC_ENABLE_ANALYTICS=true
```

### **5.2 Test Configuration**

```bash
cd frontend4

# Validate environment
npm run validate-env

# Start development server
npm run dev

# Visit http://localhost:3000
```

---

## ✅ **Step 6: System Verification**

### **6.1 Contract Verification**

Verify all contracts are properly deployed:

```bash
# Check core keystore
cast call $KEYSTORE_ADDRESS "merkleRoot()" --rpc-url $BASE_SEPOLIA_RPC_URL

# Check EVMAuth permission registry
cast call $STEALTH_PERMISSION_REGISTRY "keystore()" --rpc-url $BASE_SEPOLIA_RPC_URL

# Check viewing key derivation
cast call $VIEWING_KEY_DERIVATION "permissionRegistry()" --rpc-url $BASE_SEPOLIA_RPC_URL
```

### **6.2 Frontend Integration Test**

Navigate through the complete workflow:

1. **✅ Generate Keys** - Should create cryptographic key pairs
2. **✅ Register in Keystore** - Should store keys in Merkle tree
3. **✅ Generate Stealth Meta-Address** - Should convert to ERC-5564 format
4. **✅ Register in ERC-6538** - Should enable ecosystem compatibility
5. **✅ Mint Soulbound Token** - Should create EVMAuth identity
6. **✅ Setup Privacy Gas Pool** - Should generate Semaphore identity
7. **✅ Deploy Stealth Safe** - Should create privacy-preserving account
8. **✅ Grant App Permissions** - Should mint permission tokens
9. **✅ Execute Private Transaction** - Should complete with anonymous gas

### **6.3 Permission System Test**

Test EVMAuth permissions:

```bash
# Test permission granting
# (via frontend or direct contract call)
cast send $STEALTH_PERMISSION_REGISTRY "grantViewingPermission(address,uint256,bytes32,uint256,uint256)" \
  $APP_ADDRESS $KEYSTORE_INDEX $STEALTH_SECRET_HASH 3600 10 \
  --private-key $PRIVATE_KEY --rpc-url $BASE_SEPOLIA_RPC_URL

# Test address derivation
cast call $VIEWING_KEY_DERIVATION "deriveStealthAddresses(uint256,bytes32[],bytes32)" \
  $GRANT_ID "[\"0x1234...\"]" $STEALTH_SECRET \
  --rpc-url $BASE_SEPOLIA_RPC_URL
```

---

## 🌐 **Step 7: Production Deployment**

### **7.1 Network Migration**

To deploy on mainnet or other networks:

```bash
# Update network configuration
# In evmauth/contracts/hardhat.config.js
networks: {
  baseMainnet: {
    url: "https://mainnet.base.org",
    chainId: 8453,
    accounts: [process.env.PRIVATE_KEY]
  }
}

# Deploy to mainnet
npm run deploy:mainnet
```

### **7.2 Security Checklist**

Before production deployment:

- [ ] **Audit smart contracts** - Consider professional audit
- [ ] **Test all workflows** - Complete integration testing
- [ ] **Verify contract source code** - On block explorers
- [ ] **Set up monitoring** - Track contract interactions
- [ ] **Backup private keys** - Secure key management
- [ ] **Test key rotation** - Verify emergency procedures
- [ ] **Load test frontend** - Ensure scalability
- [ ] **Set up CI/CD** - Automated testing and deployment

### **7.3 Frontend Production Build**

```bash
cd frontend4

# Build production version
npm run build

# Test production build locally
npm run start

# Deploy to hosting service (Vercel, Netlify, etc.)
npm run deploy
```

---

## 🔧 **Troubleshooting**

### **Common Issues**

#### **Contract Deployment Fails**
```bash
# Check deployer balance
cast balance $DEPLOYER_ADDRESS --rpc-url $BASE_SEPOLIA_RPC_URL

# Verify private key format (no 0x prefix)
echo $PRIVATE_KEY | wc -c  # Should be 65 characters (64 + newline)

# Test network connection
cast block-number --rpc-url $BASE_SEPOLIA_RPC_URL
```

#### **Frontend Environment Issues**
```bash
# Validate all required variables are set
npm run validate-env

# Check contract addresses are valid
cast code $NEXT_PUBLIC_KEYSTORE_ADDRESS --rpc-url $BASE_SEPOLIA_RPC_URL
```

#### **Permission System Not Working**
```bash
# Verify keystore integration
cast call $STEALTH_PERMISSION_REGISTRY "keystore()" --rpc-url $BASE_SEPOLIA_RPC_URL

# Check ViewingKeyDerivation configuration
cast call $VIEWING_KEY_DERIVATION "stealthSafeFactory()" --rpc-url $BASE_SEPOLIA_RPC_URL
cast call $VIEWING_KEY_DERIVATION "hydrator()" --rpc-url $BASE_SEPOLIA_RPC_URL
cast call $VIEWING_KEY_DERIVATION "verifier()" --rpc-url $BASE_SEPOLIA_RPC_URL
```

### **Getting Help**

1. **Check contract events** - Look for emitted events during transactions
2. **Enable debug logging** - Set `DEBUG=true` in frontend environment
3. **Review transaction traces** - Use block explorer transaction details
4. **Test with minimal examples** - Start with basic contract calls

---

## 📊 **Deployment Checklist**

### **Pre-Deployment**
- [ ] All dependencies installed
- [ ] Environment files configured
- [ ] Deployer wallet funded
- [ ] Network RPC endpoints working

### **Core Deployment**
- [ ] Keystore contract deployed
- [ ] StealthOwner contracts deployed
- [ ] Factory contracts deployed
- [ ] Verifier contracts deployed
- [ ] All addresses recorded

### **EVMAuth Deployment**
- [ ] StealthPermissionRegistry deployed
- [ ] ViewingKeyDerivation deployed
- [ ] Factory addresses configured correctly
- [ ] Integration tests passing

### **Frontend Deployment**
- [ ] Environment variables set
- [ ] Build successful
- [ ] Local testing complete
- [ ] Production deployment ready

### **Post-Deployment**
- [ ] End-to-end testing complete
- [ ] All workflows verified
- [ ] Monitoring set up
- [ ] Documentation updated
- [ ] Team trained on system

---

## 🎯 **Success Metrics**

After successful deployment, you should be able to:

✅ **Generate and register keys** in the on-chain keystore
✅ **Deploy stealth Safe accounts** controlled by registered keys  
✅ **Grant granular permissions** to apps via EVMAuth tokens
✅ **Execute private transactions** with anonymous gas sponsorship
✅ **Integrate with ERC ecosystem** via standard stealth address protocols
✅ **Rotate keys** and maintain control over all associated accounts

**🎉 Congratulations! You now have the world's most advanced stealth address system deployed!**

---

## 📚 **Next Steps**

1. **Explore the UI** - Navigate through all 9 workflow steps
2. **Integrate with apps** - Use the permission system for third-party apps
3. **Test privacy features** - Verify transaction unlinkability
4. **Scale the system** - Deploy across multiple networks
5. **Build on top** - Create new applications using the permission primitives

**Ready to revolutionize privacy-preserving smart account management!** 🚀