# 🚀 Complete Setup Guide - EVMAuth + Frontend4

This guide walks you through setting up the complete EVMAuth system with your existing stealth keystore.

## 📋 Prerequisites

- Node.js 18+ installed
- Your existing stealth keystore contract deployed
- Wallet with ETH for gas fees (Base Sepolia for testing)
- Basescan API key (optional, for contract verification)

## 🏗️ Step 1: Deploy EVMAuth Contracts

### 1.1 Navigate to contracts directory
```bash
cd evmauth/contracts
npm install
```

### 1.2 Configure environment
```bash
cp .env.example .env
```

### 1.3 Edit `.env` file with your values:
```bash
# Required values:
PRIVATE_KEY=your_private_key_without_0x_prefix
KEYSTORE_ADDRESS=0x... # Your existing keystore contract address
RPC_URL=https://sepolia.base.org
BASESCAN_API_KEY=your_basescan_api_key # Optional but recommended
NETWORK=baseSepolia
```

### 1.4 Deploy contracts
```bash
# For Base Sepolia testnet (recommended first)
npm run deploy:sepolia

# For Base Mainnet (production)
npm run deploy:mainnet
```

### 1.5 Save deployment addresses
After successful deployment, you'll see output like:
```
StealthPermissionRegistry deployed to: 0x1234...
ViewingKeyDerivation deployed to: 0x5678...
```

Copy these addresses - you'll need them for the frontend!

## 🎨 Step 2: Configure Frontend4

### 2.1 Navigate to frontend4
```bash
cd ../../frontend4
npm install
```

### 2.2 Configure environment
```bash
cp .env.example .env.local
```

### 2.3 Edit `.env.local` with deployed addresses:
```bash
# Contract addresses from Step 1.5
NEXT_PUBLIC_STEALTH_PERMISSION_REGISTRY=0x1234... # From deployment output
NEXT_PUBLIC_VIEWING_KEY_DERIVATION=0x5678...       # From deployment output  
NEXT_PUBLIC_KEYSTORE_ADDRESS=0x9abc...             # Your existing keystore

# Wallet Connect (get from https://cloud.walletconnect.com)
NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID=your_project_id
```

### 2.4 Start development server
```bash
npm run dev
```

Visit `http://localhost:3000` to see your enhanced stealth keystore!

## 🧪 Step 3: Test the Integration

### 3.1 Complete Stealth Keystore Setup
1. **Connect Wallet** - Use RainbowKit wallet connection
2. **Generate Keys** - Create keypairs for the keystore
3. **Set Spending Keys** - Register keys in your keystore contract
4. **Deploy Stealth Accounts** - Create stealth safe accounts

### 3.2 Test EVMAuth Permissions
5. **Claim Base Permissions** - Prove ownership of your keystore slot
6. **Grant App Permissions** - Try granting viewing permission to a mock app
7. **Monitor Active Grants** - View your active permissions in the grants tab
8. **Learn Permission Types** - Review the 5 different permission types

## 🔧 Step 4: Environment Files Reference

### Frontend4 `.env.local`
```bash
# Contract Addresses (from deployment)
NEXT_PUBLIC_STEALTH_PERMISSION_REGISTRY=0x...
NEXT_PUBLIC_VIEWING_KEY_DERIVATION=0x...
NEXT_PUBLIC_KEYSTORE_ADDRESS=0x...

# Wallet Connect
NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID=...

# Optional: Custom RPC URLs
NEXT_PUBLIC_BASE_RPC_URL=https://mainnet.base.org
NEXT_PUBLIC_BASE_SEPOLIA_RPC_URL=https://sepolia.base.org
```

### EVMAuth Contracts `.env`
```bash
# Deployment Configuration
PRIVATE_KEY=... # No 0x prefix
KEYSTORE_ADDRESS=0x... # Your existing keystore
RPC_URL=https://sepolia.base.org
BASESCAN_API_KEY=... # For verification
NETWORK=baseSepolia

# Output (populated by deployment)
STEALTH_PERMISSION_REGISTRY=0x...
VIEWING_KEY_DERIVATION=0x...
```

## 🔒 Step 5: Understanding the Permission System

### The 5 Permission Types

1. **🔍 Viewing Permission (Type 1)**
   - Apps can derive your stealth addresses
   - Used by: Portfolio trackers, balance checkers
   - Security: Read-only, no spending capability

2. **📊 Analytics Permission (Type 2)**
   - Apps can read transaction history
   - Used by: Tax services, analytics dashboards
   - Security: Public blockchain data only

3. **🔐 Proof Permission (Type 3)**
   - Apps can generate ZK proofs on your behalf
   - Used by: DeFi aggregators, automated privacy
   - Security: Proves ownership without revealing keys

4. **📡 Relayer Permission (Type 4)**
   - Apps can submit pre-approved transactions
   - Used by: Gasless transactions, automation
   - Security: Limited to approved transaction types

5. **⭐ API Premium Permission (Type 5)**
   - Apps get enhanced service levels
   - Used by: High-frequency trading, premium features
   - Security: Same security with enhanced service

### Permission Granting Flow
```typescript
// User grants viewing permission to an app
const grantId = await grantViewingPermission(
  '0x...', // app address
  0,       // keystore index
  'secret', // stealth secret
  3600,    // 1 hour duration
  100      // max 100 uses
);

// App can now derive stealth addresses
const addresses = await deriveStealthAddresses(grantId, randomSecrets, stealthSecret);
```

## 🚨 Troubleshooting

### Common Issues

**❌ "Contract not deployed" error**
- Verify contract addresses in `.env.local` match deployment output
- Ensure you're on the correct network (Base Sepolia vs Base Mainnet)

**❌ "No base permissions" message**
- Complete the original stealth keystore setup first
- Click "Claim Base Permissions" and confirm the transaction

**❌ Wallet connection issues**
- Check `NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID` is set
- Try refreshing the page and reconnecting

**❌ Transaction failures**
- Ensure deployer account has sufficient ETH for gas
- Verify `KEYSTORE_ADDRESS` points to a valid keystore contract
- Check network configuration matches your wallet network

### Getting Help

1. **Check the logs** - Browser console and terminal output
2. **Verify addresses** - Ensure all contract addresses are correct
3. **Test on Sepolia first** - Always test on testnet before mainnet
4. **Check network** - Make sure wallet and contracts are on same network

## 🎉 Success!

Once complete, you'll have:

✅ **Enhanced Stealth Keystore** - All original functionality preserved
✅ **Permission Management** - Granular control over app access
✅ **Secure App Integration** - Apps can access stealth addresses safely
✅ **Cross-Chain Ready** - Works on Base Mainnet and Sepolia
✅ **Future-Proof** - Standard ERC-1155 permission tokens

Your privacy-first dApp ecosystem is ready! 🚀

## 📚 Next Steps

- **Integrate with real apps** - Use the permission system with actual applications
- **Deploy to Base Mainnet** - Move to production when ready
- **Explore composability** - Combine different permission types for complex use cases
- **Build new apps** - Create applications that use the permission system

The complete stealth keystore with EVMAuth permissions is now at your fingertips!