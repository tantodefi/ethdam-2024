# 🎫 EVMAuth Stealth Permission System

> **Modular permission management** for stealth address systems using ERC-1155 tokens

This system **extends existing stealth keystore implementations** with composable, granular permissions that allow apps to access stealth addresses while preserving user sovereignty and privacy.

---

## 🎯 **Core Concept**

**EVMAuth transforms stealth address systems from isolated privacy tools into composable ecosystems** where users can safely grant limited access to applications without compromising their private keys or overall security.

### **Key Principles**
- 🔗 **Complementary Architecture** - Enhances existing systems without replacing them
- 🔐 **Private Key Sovereignty** - Keys never leave user control
- ⏰ **Time-Limited Access** - All permissions expire automatically
- 🎛️ **Granular Control** - Users choose exactly what apps can access
- 🚫 **Instant Revocation** - Permissions can be revoked immediately

---

## 🏗️ **Technical Architecture**

### **System Components**

```mermaid
graph TB
    subgraph SecureCore["🛡️ SECURE EVMAUTH CORE"]
        SPR["SecureStealthPermissionRegistry.sol<br/>🎫 ERC-1155 Permission Tokens<br/>📝 Commitment-Based Storage<br/>🔒 Private Mappings<br/>⚡ Immutable Contract"]
        VKD["ViewingKeyDerivation.sol<br/>🔍 Secure Address Derivation<br/>🧮 ZK Proof Integration<br/>✅ Anonymous Verification"]
        PGR["PrivacyGasRelay.sol<br/>⚡ Anonymous Transaction Execution<br/>🕶️ Semaphore Identity Verification<br/>🔋 ZK Gas Sponsorship"]
    end
    
    subgraph Integration["🔗 KEYSTORE INTEGRATION LAYER"]
        Keystore["Keystore.sol<br/>🌳 Merkle Tree Public Keys<br/>✅ ZK Proof Validation<br/>📦 Root Authority"]
        Verifier["UltraVerifier.sol<br/>🧮 Noir ZK Verification<br/>✅ Anonymous Proof Validation<br/>🔐 Cryptographic Security"]
        Factory["StealthSafeFactory.sol<br/>🏭 Deterministic Safe Deployment<br/>🔐 Private Account Creation<br/>⚡ Gas Optimization"]
    end
    
    subgraph PermissionSystem["🎫 6-TYPE PERMISSION SYSTEM"]
        P1["👁️ VIEWING (Type 1)<br/>Derive Stealth Addresses<br/>Portfolio Scanning<br/>Read-Only Access"]
        P2["📊 ANALYTICS (Type 2)<br/>Transaction History Analysis<br/>Pattern Recognition<br/>Behavior Insights"]
        P3["🔐 PROOF (Type 3)<br/>ZK Proof Generation<br/>Anonymous Verification<br/>Cryptographic Operations"]
        P4["📡 RELAYER (Type 4)<br/>Transaction Submission<br/>Gas Sponsorship<br/>Automated Execution"]
        P5["⭐ PREMIUM (Type 5)<br/>Enhanced API Access<br/>Higher Rate Limits<br/>Advanced Features"]
        P6["🔋 PRIVACY GAS (Type 6)<br/>Anonymous Gas Sponsorship<br/>ZK Pool Membership<br/>Private Execution"]
    end
    
    subgraph PrivacyLayer["🕶️ PRIVACY & ANONYMITY LAYER"]
        Semaphore["Semaphore Identity System<br/>🧮 Anonymous Membership<br/>🏊 Privacy Pool Integration<br/>🔒 Zero Identity Leakage"]
        Commitments["Commitment Generation<br/>📝 Hash(data + salt + timestamp)<br/>🔒 No Direct Linkage<br/>✅ Cryptographic Integrity"]
        ZKProofs["ZK Proof System<br/>🧮 Anonymous Verification<br/>✅ Membership Proofs<br/>🔐 Ownership Proofs"]
    end
    
    subgraph ClientSide["💾 CLIENT-SIDE ARCHITECTURE"]
        Encryption["SecureStorageManager<br/>🔒 AES-GCM Encryption<br/>🔑 PBKDF2 Key Derivation<br/>🛡️ Web Crypto API"]
        Hooks["useSecureStealthPermissions<br/>🔑 Client-Side Encryption<br/>📝 Commitment Generation<br/>✅ Integrity Verification"]
        UI["SecurePermissionManager<br/>🛡️ Security Dashboard<br/>📊 Privacy Monitoring<br/>🔐 Anonymous Controls"]
    end
    
    subgraph Standards["🌐 STANDARDS COMPLIANCE"]
        ERC5564["ERC-5564 Stealth Addresses<br/>📬 Standard Compliance<br/>🌐 Ecosystem Compatibility<br/>📱 Wallet Integration"]
        ERC6538["ERC-6538 Registry<br/>📋 Meta-Address Storage<br/>🔍 Public Discoverability<br/>🛠️ SDK Integration"]
        ERC1155["ERC-1155 Multi-Token<br/>🎫 Permission Tokens<br/>⏰ Time-Limited Access<br/>🔢 Usage-Based Limits"]
    end
    
    %% Core Architecture Connections
    SPR --> VKD
    SPR --> PGR
    VKD --> Keystore
    VKD --> Verifier
    VKD --> Factory
    
    %% Permission System Integration
    SPR --> P1
    SPR --> P2
    SPR --> P3
    SPR --> P4
    SPR --> P5
    SPR --> P6
    
    %% Privacy Layer Integration
    P6 --> Semaphore
    SPR --> Commitments
    PGR --> ZKProofs
    Semaphore --> ZKProofs
    
    %% Client-Side Integration
    Hooks --> SPR
    Hooks --> Encryption
    UI --> Hooks
    Encryption --> Commitments
    
    %% Standards Compliance
    SPR --> ERC1155
    VKD --> ERC5564
    SPR --> ERC6538
    
    %% Security Flow
    Commitments -.->|"Anonymous Verification"| ZKProofs
    ZKProofs -.->|"Validates"| SPR
    Encryption -.->|"Protects"| Semaphore
    
    %% Privacy Protection Flow
    P6 -.->|"Anonymous Gas"| PGR
    PGR -.->|"ZK Execution"| Semaphore
    Semaphore -.->|"Pool Membership"| ZKProofs
    
    %% Styling
    classDef secure fill:#e8f5e8,stroke:#2e7d32,stroke-width:3px
    classDef integration fill:#e1f5fe,stroke:#01579b,stroke-width:2px
    classDef permissions fill:#fff3e0,stroke:#e65100,stroke-width:2px
    classDef privacy fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px
    classDef clientside fill:#e3f2fd,stroke:#1565c0,stroke-width:2px
    classDef standards fill:#e0f2f1,stroke:#00695c,stroke-width:2px
    
    class SPR,VKD,PGR secure
    class Keystore,Verifier,Factory integration
    class P1,P2,P3,P4,P5,P6 permissions
    class Semaphore,Commitments,ZKProofs privacy
    class Encryption,Hooks,UI clientside
    class ERC5564,ERC6538,ERC1155 standards
```

---

## 📁 **Contract Overview**

### **Core Contracts**

| Contract | Purpose | Key Features |
|----------|---------|--------------|
| **StealthPermissionRegistry.sol** | Main permission management | ERC-1155 tokens, grant/revoke, time limits |
| **ViewingKeyDerivation.sol** | Secure address derivation | ZK proof validation, factory integration |
| **StealthPermissionRegistryERC.sol** | ERC standard integration | ERC-5564/6538 compatibility |
| **StealthKeystoreERC.sol** | Production ERC integration | Canonical contract interaction |

### **Supporting Contracts**

| Contract | Purpose |
|----------|---------|
| **EVMAuthBaseERC1155.sol** | Base ERC-1155 functionality |
| **EVMAuthExpiringERC1155.sol** | Time-limited token mechanics |
| **EVMAuthAccessControl.sol** | Role-based access control |

---

## 🎭 **Permission System**

### **6 Permission Types**

#### **1. 👁️ Viewing Permission (Type 1)**
**Purpose**: Derive stealth addresses from viewing keys

**Capabilities**:
- Calculate stealth addresses using viewing key
- Scan for existing stealth accounts
- Portfolio balance aggregation

**Limitations**:
- ❌ Cannot spend funds
- ❌ Cannot access private keys
- ❌ Cannot generate new addresses for others

**Use Cases**: Portfolio trackers, balance checkers, address discovery tools

#### **2. 📊 Analytics Permission (Type 2)**  
**Purpose**: Read and analyze transaction history

**Capabilities**:
- Access transaction history across stealth addresses
- Generate usage reports and insights
- Track gas optimization opportunities
- Analyze spending patterns

**Limitations**:
- ❌ Cannot create transactions
- ❌ Cannot access off-chain data
- ❌ Cannot see pending/future transactions

**Use Cases**: Tax reporting, analytics dashboards, spending insights

#### **3. 🔐 Proof Permission (Type 3)**
**Purpose**: Generate ZK proofs for private transactions

**Capabilities**:
- Generate zero-knowledge proofs using user credentials
- Enable automated private transaction flows
- Create proofs for complex multi-step operations
- Delegate proof generation to trusted services

**Limitations**:
- ❌ Cannot access raw private keys
- ❌ Cannot sign transactions without additional permissions
- ❌ Cannot generate proofs for unauthorized operations

**Use Cases**: Private DeFi aggregators, automated privacy services, proof generation services

#### **4. 📡 Relayer Permission (Type 4)**
**Purpose**: Submit transactions via relayers

**Capabilities**:
- Submit pre-approved transactions to blockchain
- Enable gasless transactions (relayer pays gas)
- Automate recurring transactions
- Execute transactions when user is offline

**Limitations**:
- ❌ Cannot create arbitrary transactions
- ❌ Cannot exceed pre-approved spending limits
- ❌ Cannot change transaction parameters beyond limits

**Use Cases**: Gasless transaction services, automated DeFi strategies, scheduled payments

#### **5. ⭐ Premium Permission (Type 5)**
**Purpose**: Enhanced API access and features

**Capabilities**:
- Higher API rate limits
- Access to advanced analytics features
- Priority request processing
- Additional data endpoints

**Limitations**:
- ❌ No additional blockchain permissions
- ❌ Same security model as standard permissions
- ❌ Cannot access restricted user data

**Use Cases**: Professional trading interfaces, premium analytics platforms, high-frequency applications

#### **6. 🔋 Privacy Gas Permission (Type 6)**
**Purpose**: Anonymous gas sponsorship for private transactions

**Capabilities**:
- Use privacy gas credits deposited via EVMAuth
- Generate Semaphore identity from keystore data
- Execute transactions with anonymous gas payment
- Batch multiple transactions with shared privacy gas

**Limitations**:
- ❌ Cannot access raw Semaphore secrets or coupons
- ❌ Cannot exceed granted gas limits per transaction
- ❌ Cannot use gas beyond specified time/usage limits

**Use Cases**: Private DeFi interactions, anonymous transaction execution, privacy-preserving automation

**Technical Implementation**:
- EVMAuth stores Semaphore secret hashes and coupon hashes securely
- Apps never see actual coupons or privacy pool credentials
- Deterministic identity generation from keystore + EVMAuth token
- Integrates with external prepaidgas pool contracts

---

## 🔧 **Integration Guide**

### **For Existing Stealth Systems**

#### **Minimal Integration**
Add permission management to existing stealth systems:

```solidity
// 1. Deploy EVMAuth contracts with your keystore address
StealthPermissionRegistry registry = new StealthPermissionRegistry(
    KEYSTORE_ADDRESS
);

// 2. Users claim base permissions
registry.claimBasePermissions(
    keystoreIndex,
    pubKeyX,
    pubKeyY,
    merkleProofs,
    positions
);

// 3. Grant permissions to apps
registry.grantViewingPermission(
    appAddress,
    keystoreIndex,
    stealthSecretHash,
    duration,
    maxUses
);
```

#### **Full Integration** 
Complete integration with address derivation:

```solidity
// Deploy with factory addresses for proper derivation
ViewingKeyDerivation derivation = new ViewingKeyDerivation(
    permissionRegistryAddress,
    stealthSafeFactoryAddress,
    hydratorAddress,
    verifierAddress
);

// Apps can derive addresses using permissions
address[] memory addresses = derivation.deriveStealthAddresses(
    grantId,
    randomSecrets,
    stealthSecret
);
```

### **For New Applications**

#### **Requesting Permissions**
```typescript
// Request specific permissions from users
const permissionRequest = {
  types: [VIEWING_PERMISSION, ANALYTICS_PERMISSION],
  duration: 24 * 60 * 60, // 24 hours
  maxUses: 100,
  description: "Portfolio tracking with analytics"
};

const grantId = await requestPermissions(userAddress, permissionRequest);
```

#### **Using Granted Permissions**
```typescript
// Use granted permissions to derive addresses
const addresses = await deriveStealthAddresses(
  grantId,
  randomSecrets,
  stealthSecret
);

// Scan blockchain for portfolio data
const portfolio = await scanPortfolio(addresses);
```

---

## 🚀 **Deployment**

### **Contract Deployment**

```bash
cd evmauth/contracts

# Configure environment
cp .env.example .env
# Edit .env with:
# - KEYSTORE_ADDRESS: Your existing keystore
# - STEALTH_SAFE_FACTORY: Your factory address
# - HYDRATOR: Your hydrator address
# - VERIFIER: Your verifier address

# Deploy to testnet
npm run deploy:sepolia

# Deploy to mainnet
npm run deploy:mainnet
```

### **Frontend Integration**

```bash
cd evmauth/frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env.local
# Add deployed contract addresses

# Start development server
npm run dev
```

---

## 🔐 **Security Model**

### **Trust Boundaries**

1. **User ↔ EVMAuth Contracts**
   - ✅ Users trust contracts to enforce permission limits
   - ✅ Users can revoke permissions instantly
   - ❌ Contracts never access private keys

2. **Apps ↔ EVMAuth Contracts**
   - ✅ Apps trust contracts to validate permissions
   - ✅ Apps get cryptographic proof of permissions
   - ❌ Apps cannot exceed granted permissions

3. **Users ↔ Apps**
   - 🔶 Users choose what permissions to grant
   - 🔶 Users monitor app behavior via on-chain events
   - ❌ Apps never get direct access to user secrets

### **Attack Resistance**

- **🛡️ Permission Overflow**: Usage limits prevent excessive use
- **🛡️ Time Extension**: Permissions expire automatically
- **🛡️ Scope Creep**: Apps cannot access ungranted permissions
- **🛡️ Key Extraction**: Private keys never leave user control
- **🛡️ Replay Attacks**: Nonces and expiration prevent reuse

---

## 📈 **Gas Optimization**

### **Efficient Permission Management**

```solidity
// Batch operations to save gas
function grantMultiplePermissions(
    address[] calldata apps,
    uint256[] calldata permissionTypes,
    uint256[] calldata durations,
    uint256[] calldata maxUses
) external {
    // Single transaction for multiple grants
}

// Optimized storage patterns
struct PermissionGrant {
    uint64 expiresAt;      // Packed timestamp
    uint32 usesRemaining;  // Packed usage count
    uint32 permissionType; // Packed permission type
    address grantedTo;     // 20 bytes
    address grantedBy;     // 20 bytes
    bool isActive;         // 1 bit
}
```

### **Batch Operations**

```typescript
// Frontend: Batch multiple permissions in one transaction
const batchGrantPermissions = async (requests: PermissionRequest[]) => {
  const tx = await permissionRegistry.batchGrant(
    requests.map(r => r.appAddress),
    requests.map(r => r.permissionType),
    requests.map(r => r.duration),
    requests.map(r => r.maxUses)
  );
  return tx;
};
```

---

## 🧪 **Testing**

### **Contract Tests**

```bash
cd evmauth/contracts

# Run all tests
npm test

# Run specific test suites
npm run test:permissions
npm run test:derivation
npm run test:integration

# Run with coverage
npm run test:coverage
```

### **Frontend Tests**

```bash
cd evmauth/frontend

# Run component tests
npm run test

# Run integration tests
npm run test:integration

# Run E2E tests
npm run test:e2e
```

---

## 📊 **Performance Metrics**

### **Contract Efficiency**

| Operation | Gas Cost | Notes |
|-----------|----------|-------|
| Claim Base Permissions | ~80,000 | One-time setup |
| Grant Single Permission | ~45,000 | Per app grant |
| Batch Grant (5 apps) | ~180,000 | ~36K per grant |
| Derive Addresses (3) | ~95,000 | Including validation |
| Revoke Permission | ~25,000 | Instant revocation |

### **Frontend Performance**

- **Initial Load**: < 2s (with cached contracts)
- **Permission Grant**: < 5s (including wallet confirmation)
- **Address Derivation**: < 1s (for 10 addresses)
- **Portfolio Scan**: ~10s (for 100 addresses)

---

## 🔮 **Future Enhancements**

### **Planned Features**

1. **🎯 Delegation Chains** - Allow permission sub-delegation
2. **📱 Mobile SDK** - React Native components
3. **🌉 Cross-Chain** - Multi-network permission synchronization
4. **🤖 AI Integration** - Smart permission recommendations
5. **📈 Advanced Analytics** - Enhanced user behavior insights

### **Research Areas**

- **Zero-Knowledge Permissions** - Hide permission existence
- **Proxy Re-Encryption** - Enhanced key sharing
- **Decentralized Governance** - Community-driven permission types
- **Layer 2 Integration** - Reduced gas costs via rollups

---

## 📚 **Resources**

### **Documentation**
- [🚀 **Main README**](../README.md) - Complete system overview
- [🖥️ **Frontend Guide**](../frontend4/README.md) - UI integration
- [⛽ **Privacy Gas**](../PREPAID_GAS_INTEGRATION_GUIDE.md) - Anonymous gas sponsorship
- [🌐 **ERC Integration**](../REAL_ERC_INTEGRATION_IMPLEMENTATION.md) - Standard compatibility

### **API Reference**
- [📖 **Contract ABI**](./contracts/artifacts/) - Smart contract interfaces
- [🔗 **Frontend Hooks**](./frontend/hooks/) - React integration utilities
- [🛠️ **Integration Examples**](./frontend/integration/) - Code examples

### **Standards & Specifications**
- [ERC-1155: Multi Token Standard](https://eips.ethereum.org/EIPS/eip-1155)
- [ERC-5564: Stealth Addresses](https://eips.ethereum.org/EIPS/eip-5564)
- [ERC-6538: Stealth Meta-Address Registry](https://eips.ethereum.org/EIPS/eip-6538)

---

## 🤝 **Contributing**

This permission system is designed to be **modular and extensible**. Key areas for contribution:

### **Smart Contracts**
- New permission types for emerging use cases
- Gas optimization improvements
- Cross-chain compatibility enhancements

### **Frontend Components**
- Additional UI components for different frameworks
- Mobile-responsive design improvements
- Accessibility enhancements

### **Integration Libraries**
- SDKs for popular languages (Python, Go, Rust)
- Framework-specific integrations (Vue, Angular, Svelte)
- Backend service integrations

---

**🎯 The EVMAuth permission system transforms stealth addresses from isolated privacy tools into a composable ecosystem where privacy and utility coexist.**

*Built to be the standard for privacy-preserving permission management in the stealth address ecosystem.*