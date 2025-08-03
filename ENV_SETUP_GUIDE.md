# 🔧 Environment Setup Guide

This guide explains how to configure the environment variables for both the **EVMAuth contracts** and **Frontend4** application.

## 📋 Overview

You need to configure environment variables in **two locations**:

1. **`evmauth/contracts/.env`** - For deploying the smart contracts
2. **`frontend4/.env.local`** - For running the frontend application

## 🏗️ Step 1: Configure Contract Deployment

### Location: `evmauth/contracts/.env`

```bash
cd evmauth/contracts
cp .env.example .env
```

### Required Variables:

```bash
# REQUIRED: Your private key (without 0x prefix)
PRIVATE_KEY=abcd1234efgh5678...

# REQUIRED: Your existing keystore contract address
KEYSTORE_ADDRESS=0x742d35Cc6639B9C1F6976Bd3c4EfbC67c3E1234F

# REQUIRED: Network RPC URL
RPC_URL=https://sepolia.base.org

# RECOMMENDED: For contract verification
BASESCAN_API_KEY=YourAPIKey123

# Network selection
NETWORK=baseSepolia
```

### Where to get these values:

- **PRIVATE_KEY**: Export from your wallet (MetaMask → Account Details → Export Private Key)
- **KEYSTORE_ADDRESS**: Your deployed stealth keystore contract address
- **BASESCAN_API_KEY**: Get from [https://basescan.org/apis](https://basescan.org/apis)
- **RPC_URL**: Use public RPCs or get from [Alchemy](https://alchemy.com) / [Infura](https://infura.io)

## 🎨 Step 2: Configure Frontend

### Location: `frontend4/.env.local`

```bash
cd frontend4
cp .env.example .env.local
```

### Required Variables:

```bash
# Contract addresses (from Step 1 deployment output)
NEXT_PUBLIC_STEALTH_PERMISSION_REGISTRY=0x1234...
NEXT_PUBLIC_VIEWING_KEY_DERIVATION=0x5678...
NEXT_PUBLIC_KEYSTORE_ADDRESS=0x9abc...

# Wallet Connect project ID
NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID=your_project_id
```

### Where to get these values:

- **Contract Addresses**: From the deployment output in Step 1
- **WALLET_CONNECT_PROJECT_ID**: Get from [WalletConnect Cloud](https://cloud.walletconnect.com)

## 🚀 Complete Setup Flow

### 1. Deploy Contracts First
```bash
# Configure contract deployment
cd evmauth/contracts
cp .env.example .env
# Edit .env with your values
npm install
npm run deploy:sepolia
```

**Copy the deployment output addresses!**

### 2. Configure Frontend
```bash
# Configure frontend
cd ../../frontend4
cp .env.example .env.local
# Edit .env.local with the addresses from step 1
npm install
npm run dev
```

## 📝 Environment Variable Reference

### Frontend4 Variables

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `NEXT_PUBLIC_STEALTH_PERMISSION_REGISTRY` | ✅ | Main permission contract | `0x1234...` |
| `NEXT_PUBLIC_VIEWING_KEY_DERIVATION` | ✅ | Address derivation contract | `0x5678...` |
| `NEXT_PUBLIC_KEYSTORE_ADDRESS` | ✅ | Your existing keystore | `0x9abc...` |
| `NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID` | ✅ | WalletConnect ID | `abc123...` |
| `NEXT_PUBLIC_BASE_RPC_URL` | ⚪ | Base mainnet RPC | `https://mainnet.base.org` |
| `NEXT_PUBLIC_BASE_SEPOLIA_RPC_URL` | ⚪ | Base sepolia RPC | `https://sepolia.base.org` |

### Contract Variables

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `PRIVATE_KEY` | ✅ | Deployer private key | `abcd1234...` (no 0x) |
| `KEYSTORE_ADDRESS` | ✅ | Existing keystore contract | `0x742d35...` |
| `RPC_URL` | ✅ | Network RPC endpoint | `https://sepolia.base.org` |
| `BASESCAN_API_KEY` | ⚪ | For contract verification | `YourAPIKey123` |
| `NETWORK` | ⚪ | Target network | `baseSepolia` or `base` |

## 🔒 Security Best Practices

### ✅ Do:
- Use a dedicated deployer account, not your main wallet
- Test on Base Sepolia before deploying to mainnet
- Keep your `.env` files secure and never commit them
- Use environment-specific API keys
- Verify contracts after deployment

### ❌ Don't:
- Share your private keys or commit `.env` files
- Use your main wallet for contract deployment
- Deploy to mainnet without testing on testnet first
- Use the same keys across different environments

## 🆘 Troubleshooting

### Common Issues:

**❌ "Invalid private key" error**
- Ensure private key has no `0x` prefix
- Check private key is 64 characters (32 bytes)
- Verify account has ETH for gas fees

**❌ "Contract not found" error**
- Double-check `KEYSTORE_ADDRESS` is correct
- Ensure keystore contract is deployed on target network
- Verify network matches between contract and RPC URL

**❌ "Network mismatch" error** 
- Ensure `NETWORK` variable matches `RPC_URL`
- Check wallet is connected to same network
- Verify contract addresses are for correct network

**❌ Frontend shows "Contract not deployed"**
- Confirm contracts deployed successfully
- Check contract addresses in `frontend4/.env.local`
- Ensure all three contract addresses are set

## 📋 Quick Setup Checklist

- [ ] **Step 1**: Configure `evmauth/contracts/.env`
  - [ ] Set `PRIVATE_KEY` (no 0x prefix)
  - [ ] Set `KEYSTORE_ADDRESS` (your existing keystore)
  - [ ] Set `RPC_URL` (Base Sepolia for testing)
  - [ ] Set `BASESCAN_API_KEY` (optional)
  - [ ] Set `NETWORK=baseSepolia`

- [ ] **Step 2**: Deploy contracts
  - [ ] Run `npm install` in `evmauth/contracts`
  - [ ] Run `npm run deploy:sepolia`
  - [ ] **Copy the output addresses**

- [ ] **Step 3**: Configure `frontend4/.env.local`
  - [ ] Set contract addresses from deployment output
  - [ ] Set `NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID`
  - [ ] Optionally set custom RPC URLs

- [ ] **Step 4**: Test frontend
  - [ ] Run `npm install` in `frontend4`
  - [ ] Run `npm run dev`
  - [ ] Visit `http://localhost:3000`
  - [ ] Test wallet connection and permissions

## 🎉 Success!

Once configured correctly, you'll have:
- ✅ EVMAuth contracts deployed and verified
- ✅ Frontend4 connected to the contracts
- ✅ Wallet integration working
- ✅ Permission system ready to use

Your complete stealth keystore with EVMAuth permissions is ready! 🚀