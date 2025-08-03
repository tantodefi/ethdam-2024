# 🖥️ Frontend4 - Complete Stealth Keystore Application

> **Development interface** for the Enhanced Stealth Keystore System with EVMAuth integration

This frontend provides a **complete development environment** for testing stealth address management, permission granting, and privacy gas integration concepts.

## 🔄 **Dual Workflow Testing**

Frontend4 now includes **two complete workflows** for comprehensive testing and comparison:

### **📋 Current Flow (Standard)**
- The original 9-step workflow with privacy gas added at step 6
- Compatible with existing patterns and easy to understand
- ⚠️ Some setup steps may expose user identity to on-chain analysis

### **🔒 Privacy-First Flow (Optimal)**  
- **NEW!** Anonymous bootstrap setup with privacy gas FIRST
- All stealth system setup happens anonymously via privacy gas
- ✅ Maximum privacy protection with zero identity leakage

**Use the workflow selector in the interface to test both approaches during local and testnet deployment.**

## ✅ What's Integrated

### Core EVMAuth Features
- **Permission Management UI** - Grant, revoke, and monitor app permissions
- **6 Permission Types** - Granular access control for different app needs (including Privacy Gas)
- **Privacy Gas Integration** - Anonymous gas sponsorship through Semaphore identity
- **Secure Integration** - Works seamlessly with existing keystore system
- **Cross-Chain Ready** - Base Mainnet and Base Sepolia support

### New Components Added
- `components/hooks/useStealthPermissions.ts` - React hooks for contract interaction
- `components/hooks/usePrivacyGas.ts` - Privacy gas integration hooks (in useStealthPermissions)
- `components/evmauth/PermissionManager.tsx` - Main permission management interface
- `components/evmauth/PermissionGrantList.tsx` - View and manage active grants
- `components/evmauth/PrivacyGasManager.tsx` - Privacy gas management interface
- `components/logic/EVMAuthKeystoreIntegration.tsx` - Main integration component
- `components/providers/Web3Provider.tsx` - Wagmi/RainbowKit configuration

### Enhanced Dependencies
- **wagmi** - Ethereum React hooks
- **@rainbow-me/rainbowkit** - Wallet connection UI
- **@tanstack/react-query** - Async state management

## 🔧 Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
```bash
cp .env.local.example .env.local
# Edit .env.local with your contract addresses after deployment
```

### 3. Deploy EVMAuth Contracts
```bash
cd ../evmauth/contracts
npm install
# Set KEYSTORE_ADDRESS in .env to your existing keystore
npm run deploy:sepolia
# Copy the deployed addresses to frontend4/.env.local
```

### 4. Start Development Server
```bash
npm run dev
```

## 🏗️ Frontend Architecture

```mermaid
graph TB
    subgraph Frontend4[Frontend4 Architecture]
        direction TB
        
        subgraph Core[Core Components]
            HomePage[📄 page.tsx<br/>Main application page]
            Layout[🏗️ layout.tsx<br/>Web3Provider + MainProvider]
        end
        
        subgraph Original[Original Stealth Keystore]
            GenerateKeys[🔑 GenerateKeys<br/>Create key pairs]
            SetSpendingKeys[💰 SetSpendingKeys<br/>Register in keystore]
            GenerateStealthAccounts[👤 GenerateStealthAccounts<br/>Deploy stealth safes]
            ApproveTransaction[✅ ApproveTransaction<br/>Sign and execute txs]
        end
        
        subgraph EVMAuth[New EVMAuth Integration]
            EVMAuthIntegration[🎫 EVMAuthKeystoreIntegration<br/>Main integration component]
            PermissionManager[⚙️ PermissionManager<br/>Grant permissions to apps]
            PermissionGrantList[📋 PermissionGrantList<br/>View active grants]
            useStealthPermissions[🔗 useStealthPermissions<br/>Contract interaction hook]
        end
        
        subgraph Web3[Web3 Infrastructure]
            Web3Provider[🌐 Web3Provider<br/>Wagmi + RainbowKit setup]
            WalletConnection[💳 Wallet Connection<br/>MetaMask WalletConnect etc]
        end
        
        Layout --> HomePage
        HomePage --> GenerateKeys
        HomePage --> SetSpendingKeys
        HomePage --> GenerateStealthAccounts
        HomePage --> ApproveTransaction
        HomePage --> EVMAuthIntegration
        
        EVMAuthIntegration --> PermissionManager
        EVMAuthIntegration --> PermissionGrantList
        PermissionManager --> useStealthPermissions
        PermissionGrantList --> useStealthPermissions
        
        Layout --> Web3Provider
        Web3Provider --> WalletConnection
        
        useStealthPermissions -.-> WalletConnection
    end
    
    subgraph External[External Contracts]
        StealthPermissionRegistry[🎫 StealthPermissionRegistry]
        ViewingKeyDerivation[🔍 ViewingKeyDerivation]
        Keystore[🔑 Original Keystore]
    end
    
    useStealthPermissions --> StealthPermissionRegistry
    useStealthPermissions --> ViewingKeyDerivation
    SetSpendingKeys --> Keystore
    
    classDef core fill:#e3f2fd,stroke:#1976d2,stroke-width:2px
    classDef original fill:#e8f5e8,stroke:#388e3c,stroke-width:2px
    classDef evmauth fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px
    classDef web3 fill:#fff3e0,stroke:#f57c00,stroke-width:2px
    classDef contracts fill:#ffebee,stroke:#d32f2f,stroke-width:2px
    
    class HomePage,Layout core
    class GenerateKeys,SetSpendingKeys,GenerateStealthAccounts,ApproveTransaction original
    class EVMAuthIntegration,PermissionManager,PermissionGrantList,useStealthPermissions evmauth
    class Web3Provider,WalletConnection web3
    class StealthPermissionRegistry,ViewingKeyDerivation,Keystore contracts
```

## 🎯 User Experience Flow

### Original Stealth Keystore Flow (Unchanged)
1. **Generate Keys** - Create keypairs for the keystore
2. **Set Spending Keys** - Register keys in the keystore contract  
3. **Generate Stealth Accounts** - Deploy stealth safes
4. **Approve Transactions** - Execute private transactions

### New EVMAuth Permission Flow
5. **Claim Base Permissions** - Prove ownership of keystore slot
6. **Grant App Permissions** - Give specific access to apps
7. **Monitor Active Grants** - View and revoke permissions
8. **Understand Permission Types** - Learn about different access levels

## 🔐 The 6 Permission Types Explained

### Permission System Architecture

```mermaid
graph TB
    subgraph Tokens[Permission Token Types ERC-1155]
        P1[👁️ Type 1 VIEWING<br/>Derive stealth addresses<br/>Read-only access<br/>Portfolio tracking]
        P2[📊 Type 2 ANALYTICS<br/>Transaction history<br/>Public blockchain data<br/>Tax reporting services]
        P3[🔐 Type 3 PROOF<br/>Generate ZK proofs<br/>Prove key ownership<br/>DeFi integrations]
        P4[📡 Type 4 RELAYER<br/>Submit transactions<br/>Gasless operations<br/>Automation services]
        P5[⭐ Type 5 API_PREMIUM<br/>Enhanced service levels<br/>Priority access<br/>Advanced features]
    end
    
    subgraph Attributes[Permission Attributes]
        Duration[⏰ Time-Limited<br/>Expires after N seconds]
        Uses[🔢 Usage-Limited<br/>Max N operations]
        Revocable[🚫 Revocable<br/>User can revoke anytime]
        NonTransferable[🔒 Non-Transferable<br/>Bound to specific app]
    end
    
    subgraph Lifecycle[Grant Lifecycle]
        Request[📝 1 App Requests<br/>Specifies permission type and limits]
        Review[👀 2 User Reviews<br/>Sees app name permissions limits]
        Grant[✅ 3 User Grants<br/>Mints ERC-1155 token to app]
        Use[🔄 4 App Uses<br/>Consumes permission uses]
        Expire[⌛ 5 Auto Expire<br/>Time usage limits reached]
        Revoke[🛑 6 Manual Revoke<br/>User terminates early]
    end
    
    subgraph Security[Security Model]
        BasePermissions[🎫 Base Permissions Required<br/>User must prove keystore ownership]
        ZKProof[🔐 ZK Proof Validation<br/>Apps prove legitimate access]
        AddressValidation[✅ Address Validation<br/>Deterministic derivation]
        UsageTracking[📊 Usage Tracking<br/>Prevent over-consumption]
    end
    
    P1 --> Duration
    P2 --> Duration
    P3 --> Duration
    P4 --> Duration
    P5 --> Duration
    
    Duration --> Uses
    Uses --> Revocable
    Revocable --> NonTransferable
    
    Request --> Review
    Review --> Grant
    Grant --> Use
    Use --> Expire
    Grant --> Revoke
    
    Grant --> BasePermissions
    Use --> ZKProof
    Use --> AddressValidation
    Use --> UsageTracking
    
    classDef permissions fill:#e8f5e8,stroke:#388e3c,stroke-width:2px
    classDef attributes fill:#e3f2fd,stroke:#1976d2,stroke-width:2px
    classDef lifecycle fill:#fff3e0,stroke:#f57c00,stroke-width:2px
    classDef security fill:#ffebee,stroke:#d32f2f,stroke-width:2px
    
    class P1,P2,P3,P4,P5 permissions
    class Duration,Uses,Revocable,NonTransferable attributes
    class Request,Review,Grant,Use,Expire,Revoke lifecycle
    class BasePermissions,ZKProof,AddressValidation,UsageTracking security
```

### 1. 🔍 Viewing Permission (Type 1)
**Purpose:** Allows apps to derive your stealth addresses from viewing keys

**What it enables:**
- Apps can calculate your stealth addresses using your viewing key
- Portfolio scanners can find all your stealth accounts
- Balance checkers can see your funds across addresses

**What it does NOT allow:**
- Apps cannot spend your funds
- Apps cannot access your private keys
- Apps cannot generate new stealth addresses for you

**Example Apps:**
- Portfolio trackers like "Portfolio Pro"
- Balance monitoring services
- Address discovery tools

**Security:** Read-only access to derive addresses, no spending capability

---

### 2. 📊 Analytics Permission (Type 2)
**Purpose:** Read transaction history and analyze on-chain activity

**What it enables:**
- Apps can read your transaction history across stealth addresses
- Generate reports on your activity patterns
- Provide insights into your usage statistics
- Track gas costs and optimization opportunities

**What it does NOT allow:**
- Apps cannot modify or create transactions
- Apps cannot access off-chain private data
- Apps cannot see future intended transactions

**Example Apps:**
- Tax reporting services
- Analytics dashboards
- Activity tracking tools
- Gas optimization advisors

**Security:** Read-only access to public blockchain data, no transaction capability

---

### 3. 🔐 Proof Permission (Type 3)
**Purpose:** Generate ZK proofs for private transactions on your behalf

**What it enables:**
- Apps can generate zero-knowledge proofs using your credentials
- Enable automated private transactions
- Delegate proof generation to trusted services
- Create proofs for complex multi-step operations

**What it does NOT allow:**
- Apps cannot access your actual private keys
- Apps cannot sign transactions without additional permissions
- Apps cannot generate proofs for unauthorized operations

**Example Apps:**
- Private DeFi aggregators
- Automated privacy services  
- Proof generation services
- Complex multi-step transaction builders

**Security:** Can prove ownership/authorization without revealing private keys

---

### 4. 📡 Relayer Permission (Type 4)
**Purpose:** Submit transactions on your behalf through relayers

**What it enables:**
- Apps can submit pre-approved transactions to the blockchain
- Enable gasless transactions (app pays gas)
- Automate recurring transactions
- Execute transactions when you're offline

**What it does NOT allow:**
- Apps cannot create arbitrary transactions
- Apps cannot change transaction parameters beyond approved limits
- Apps cannot drain your funds beyond specified amounts

**Example Apps:**
- Gasless transaction services
- Automated DeFi strategies
- Scheduled payment systems
- Emergency transaction broadcasters

**Security:** Limited to pre-approved transaction types with spending limits

---

### 5. ⭐ API Premium Permission (Type 5)
**Purpose:** Access to premium API features and higher rate limits

**What it enables:**
- Apps get higher API rate limits
- Access to advanced analytics features
- Priority processing of requests
- Additional data endpoints and insights

**What it does NOT allow:**
- Apps don't get additional blockchain permissions
- No additional access to your private data
- No changes to core security model

**Example Apps:**
- High-frequency trading interfaces
- Professional analytics platforms
- Premium portfolio management tools
- Advanced DeFi interfaces

**Security:** Enhanced service level with same security guarantees

### 6. 🔋 Privacy Gas Permission (Type 6)
**Purpose:** Anonymous gas sponsorship for private transactions

**What it enables:**
- Generate Semaphore identity from keystore data
- Deposit ETH to privacy pools for anonymous gas credits
- Execute transactions with anonymous gas payment
- Batch multiple transactions with shared privacy gas

**What it does NOT allow:**
- Apps cannot access raw Semaphore secrets or coupons
- Apps cannot exceed granted gas limits per transaction
- Apps cannot use gas beyond specified time/usage limits

**Example Apps:**
- Private DeFi aggregators with gasless transactions
- Anonymous transaction execution services
- Privacy-preserving automation tools
- Anonymous batch operation services

**Security:** EVMAuth manages all privacy secrets - apps never see coupons or Semaphore identities

## 🔒 Permission Security Model

### Time-Limited Access
All permissions have expiration times:
- **Short-term:** 1-24 hours for high-risk operations
- **Medium-term:** 1-7 days for regular app usage  
- **Long-term:** 1-30 days for trusted applications

### Usage-Limited Access
All permissions have usage limits:
- **Viewing:** Number of address derivations allowed
- **Analytics:** Number of queries permitted
- **Proof:** Number of proofs that can be generated
- **Relayer:** Number of transactions that can be submitted
- **Premium:** API calls or requests allowed

### Granular Control
Users can grant multiple permission types to the same app:
- **Basic Access:** Viewing only
- **Read-Only Analysis:** Viewing + Analytics
- **Full Service:** Viewing + Analytics + Proof + Relayer
- **Premium Service:** All permissions + API Premium

### Instant Revocation
Users can revoke any permission at any time:
- All active grants are immediately invalidated
- Apps lose access instantly
- No grace period or delayed revocation

## 🎮 Integration Examples

### Portfolio Tracker App
```typescript
// App requests viewing and analytics permissions
const permissions = await requestPermissions({
  types: [VIEWING_PERMISSION, ANALYTICS_PERMISSION],
  duration: 24 * 60 * 60, // 24 hours
  maxUses: 1000
});

// App can now derive addresses and analyze activity
const addresses = await deriveStealthAddresses(permissions.grantId, randomSecrets);
const portfolio = await analyzePortfolio(addresses);
```

### DeFi Aggregator
```typescript
// App requests composite permissions for trading
const permissions = await requestPermissions({
  types: [VIEWING_PERMISSION, PROOF_PERMISSION, RELAYER_PERMISSION],
  duration: 2 * 60 * 60, // 2 hours  
  maxUses: 10
});

// App can now execute private swaps
const swapProof = await generateSwapProof(permissions.grantId, swapParams);
const txHash = await submitPrivateSwap(permissions.grantId, swapProof);
```

## 🌟 Benefits of This Integration

### For Users
- **Complete Control:** Choose exactly what each app can access
- **Time-Bounded Security:** All access expires automatically
- **Instant Revocation:** Remove app access immediately
- **Privacy Preserved:** Private keys never leave your control

### For App Developers  
- **Standard Interface:** ERC-1155 token-based permissions
- **Clear Boundaries:** Know exactly what access you have
- **No Key Management:** Never handle user private keys
- **Cross-Chain Compatibility:** Same system across networks

### For the Ecosystem
- **Composable Permissions:** Mix and match access types
- **Interoperable Standard:** All apps use same permission system
- **Scalable Architecture:** Supports unlimited apps and users
- **Future-Proof Design:** Easy to add new permission types

## 🚀 Next Steps

1. **Deploy EVMAuth contracts** using the deployment scripts
2. **Test the integration** with the demo interface
3. **Grant permissions** to example apps
4. **Monitor active grants** through the management interface
5. **Integrate with real apps** in your ecosystem

This integration demonstrates a **privacy-first dApp development framework** where users maintain sovereignty while enabling rich app interactions!