# 🔐 EVMAuth Secret Management Architecture

## 🎯 **Core Innovation: EVMAuth as Orchestration Layer**

EVMAuth doesn't just manage permissions - it acts as the **central secret management and orchestration layer** that bridges your keystore, privacy gas system, and applications. Here's exactly how all the pieces work together:

---

## 📋 **What is Stored Where**

### **🌳 Layer 1: Keystore.sol (Root Authority)**
```solidity
// STORES: Public keys + ZK proof validation
mapping(bytes32 => bool) public registeredKeys;  // Public keys only
mapping(address => uint256) public userSlots;    // User → keystore slot mapping

// NEVER STORES: Private keys, secrets, permissions
```

**What's Here:**
- ✅ **Public Keys** - Viewing + Spending public keys in Merkle tree
- ✅ **ZK Proof Validation** - Proves ownership without revealing private keys
- ✅ **Slot Assignment** - Maps users to their keystore positions

**What's NOT Here:**
- ❌ **Private Keys** - Always user-controlled off-chain
- ❌ **Permissions** - Handled by EVMAuth layer
- ❌ **App Access** - No direct app interaction

### **🎫 Layer 2: StealthPermissionRegistry.sol (EVMAuth Secret Store)**
```solidity
// STORES: All derived secrets + permission management
struct StealthMetaAddress {
    bytes32 viewingPublicKey;     // Derived from keystore
    bytes32 spendingPublicKey;    // Derived from keystore
    uint256 keystoreSlot;         // Links back to keystore
    bool isActive;
}

struct PrivacyGasDeposit {
    bytes32 semaphoreSecretHash;  // Commitment, not actual secret
    bytes32 depositCouponHash;    // Coupon tracking
    uint256 gasCreditsAvailable;  // Anonymous gas balance
    uint256 poolMembership;       // Privacy pool ID
    address poolContract;         // External pool address
    bool isActive;
}

struct PermissionGrant {
    address grantee;              // App address
    uint256 permissionType;       // 1-6 permission types
    uint256 expiresAt;           // Time limit
    uint256 maxUses;             // Usage limit
    uint256 usesRemaining;       // Current usage
    bool isActive;
}

// MAPPINGS: Link everything together
mapping(address => StealthMetaAddress) public userSMAs;
mapping(address => PrivacyGasDeposit) public privacyGasDeposits;
mapping(uint256 => PermissionGrant) public permissionGrants;
mapping(bytes32 => address) public couponHashToUser;      // Privacy gas tracking
mapping(address => bytes32) public userToSemaphoreCommitment; // Anonymous identity
```

**What EVMAuth Stores:**
- ✅ **Stealth Meta-Address Components** - Public keys derived from keystore
- ✅ **Semaphore Identity Commitments** - For anonymous privacy gas proofs
- ✅ **Privacy Gas Coupon Hashes** - Tracks deposits without revealing secrets
- ✅ **Permission Grants** - ERC-1155 tokens with time/usage limits
- ✅ **Keystore Links** - Connects EVMAuth tokens to keystore slots
- ✅ **Gas Credit Balances** - Anonymous gas pool management

**What EVMAuth NEVER Stores:**
- ❌ **Private Keys** - Always user-controlled
- ❌ **Semaphore Secrets** - Only commitments/hashes stored
- ❌ **Actual Coupons** - Only hashes for privacy protection

### **🔒 Layer 3: User-Controlled Off-Chain**
```typescript
// USER WALLET: Never leaves user control
interface UserSecrets {
  viewingPrivateKey: string;     // For deriving stealth addresses
  spendingPrivateKey: string;    // For spending from stealth addresses
  semaphoreSecret: bigint;       // For anonymous privacy gas proofs
  walletSigningKey: string;      // For approving permissions
  
  // NEVER STORED ON-CHAIN OR SHARED WITH APPS
}
```

---

## 🚪 **How Easy is App Access? (Very Structured!)**

### **🔍 Step 1: App Discovery (Public)**
```typescript
// Apps can easily find users with EVMAuth tokens
const userEVMAuthToken = await stealthPermissionRegistry.getUserToken(userAddress);
const availablePermissions = await stealthPermissionRegistry.getAvailablePermissionTypes(userAddress);

// Public information apps can read:
// ✅ Does user have EVMAuth token?
// ✅ What permission types are available?
// ✅ Are there active grants to other apps?
// ❌ NO access to secrets or private data
```

### **📝 Step 2: Permission Request (Structured)**
```typescript
// Apps request specific, limited access
await stealthPermissionRegistry.requestPermission({
  permissionType: VIEWING_PERMISSION,  // Specific type (1-6)
  duration: 24 * 60 * 60,             // 24 hours max
  maxUses: 100,                       // 100 address derivations max
  paymentAmount: 0.01,                // Optional: Pay for premium access
  justification: "Portfolio tracking"  // Human-readable reason
});

// Apps CANNOT request:
// ❌ Unlimited access
// ❌ Private key access
// ❌ Permissions they don't need
```

### **👤 Step 3: User Approval (User Controlled)**
```typescript
// User sees clear permission request
interface PermissionRequest {
  appName: "Portfolio Tracker Pro";
  appAddress: "0x123...";
  requestedAccess: "View stealth addresses only";
  timeLimit: "24 hours";
  usageLimit: "100 address derivations";
  riskLevel: "LOW - Read only access";
  costToUser: "Free";
}

// User approves with wallet signature
const signature = await wallet.signMessage(permissionRequest);
// EVMAuth automatically mints ERC-1155 permission token
```

### **🔓 Step 4: Controlled Secret Access (Protected)**
```typescript
// Apps get ONLY what they're permitted to access
class PortfolioTracker {
  async getPortfolioData(userAddress: string) {
    // 1. App uses its permission token
    const grantId = await this.getActiveViewingPermission(userAddress);
    
    // 2. EVMAuth validates permission + tracks usage
    const addresses = await stealthPermissionRegistry.deriveStealthAddresses(
      grantId,
      randomSecrets,  // App provides randomness
      10             // Number of addresses to derive
    );
    
    // 3. App gets derived addresses ONLY - no private keys!
    // 4. EVMAuth decrements usesRemaining (90 left out of 100)
    
    return addresses; // Apps never see the underlying keys
  }
}
```

---

## 🏭 **No Factory Contract Needed - All Built-In!**

### **🎫 Integrated ERC-1155 Factory**
```solidity
// StealthPermissionRegistry.sol IS the factory
contract StealthPermissionRegistry is ERC1155 {
    uint256 private _grantIdCounter;
    
    function grantPermission(
        address app,
        uint256 permissionType,
        uint256 duration,
        uint256 maxUses
    ) external returns (uint256 grantId) {
        // Validate user owns keystore slot
        require(hasKeystoreSlot(msg.sender), "No keystore slot");
        
        // Create new permission grant
        grantId = ++_grantIdCounter;
        
        // Mint ERC-1155 token directly to app
        _mint(app, grantId, 1, "");
        
        // Store permission details
        permissionGrants[grantId] = PermissionGrant({
            grantee: app,
            permissionType: permissionType,
            expiresAt: block.timestamp + duration,
            maxUses: maxUses,
            usesRemaining: maxUses,
            isActive: true
        });
        
        emit PermissionGranted(grantId, app, permissionType, duration, maxUses);
        return grantId;
    }
    
    // No separate factory contract - everything integrated!
}
```

### **⚡ Permission Lifecycle Management**
```solidity
// Built-in lifecycle management
function usePermission(uint256 grantId, bytes calldata data) external {
    PermissionGrant storage grant = permissionGrants[grantId];
    
    // Automatic validation
    require(grant.isActive, "Grant inactive");
    require(grant.expiresAt > block.timestamp, "Grant expired");
    require(grant.usesRemaining > 0, "No uses remaining");
    require(balanceOf(msg.sender, grantId) > 0, "Not authorized");
    
    // Decrement usage
    grant.usesRemaining--;
    
    // Auto-cleanup when expired
    if (grant.usesRemaining == 0 || grant.expiresAt <= block.timestamp) {
        grant.isActive = false;
        _burn(msg.sender, grantId, 1);  // Remove permission token
    }
    
    // Execute permitted action
    // ... specific permission logic ...
}
```

---

## 🔗 **How All Pieces Work Together**

### **🌊 Complete Integration Flow**

#### **1. Initial Setup (User)**
```typescript
// User journey from zero to full privacy system
async function completeSetup() {
  // 1a. Generate keys (off-chain)
  const keys = generateKeyPair();
  
  // 1b. Register in keystore (on-chain public keys only)
  await keystore.registerKeys([keys.viewingPublicKey, keys.spendingPublicKey]);
  
  // 1c. EVMAuth detects keystore registration
  const keystoreSlot = await keystore.getUserSlot(userAddress);
  
  // 1d. Mint soulbound EVMAuth identity token
  await stealthPermissionRegistry.mintIdentityToken(keystoreSlot);
  
  // 1e. Generate Stealth Meta-Address from keystore
  await stealthPermissionRegistry.generateSMA(keystoreSlot);
  
  // 1f. Setup privacy gas (optional)
  const semaphoreSecret = generateSemaphoreSecret(keys.privateKey, keystoreSlot);
  await stealthPermissionRegistry.setupPrivacyGas(semaphoreSecret, depositAmount);
}
```

#### **2. App Integration (Portfolio Tracker)**
```typescript
// How a portfolio tracker integrates
class PortfolioTracker {
  async integrateWithUser(userAddress: string) {
    // 2a. Discover user's EVMAuth token
    const hasToken = await stealthPermissionRegistry.hasIdentityToken(userAddress);
    if (!hasToken) throw new Error("User not setup with EVMAuth");
    
    // 2b. Request viewing permission
    const requestTx = await stealthPermissionRegistry.requestPermission({
      user: userAddress,
      permissionType: VIEWING_PERMISSION,
      duration: 24 * 60 * 60,  // 24 hours
      maxUses: 1000,           // 1000 address derivations
      justification: "Portfolio tracking with 24hr refresh"
    });
    
    // 2c. User approves (separate transaction)
    // User sees request and approves via wallet
    
    // 2d. App receives ERC-1155 permission token
    const grantId = await this.getActivePermission(userAddress, VIEWING_PERMISSION);
    
    // 2e. App uses permission to access derived secrets
    const stealthAddresses = await stealthPermissionRegistry.deriveStealthAddresses(
      grantId,
      this.generateRandomSecrets(50),  // App provides randomness
      50  // Derive 50 addresses
    );
    
    // 2f. App builds portfolio (no private keys involved!)
    const portfolio = await this.fetchPortfolioData(stealthAddresses);
    return portfolio;
  }
}
```

#### **3. Privacy Gas Integration (Anonymous DeFi)**
```typescript
// How privacy gas works with EVMAuth
class AnonymousDeFiAggregator {
  async executePrivateSwap(userAddress: string, swapParams: SwapParams) {
    // 3a. Request composite permissions
    const grantId = await stealthPermissionRegistry.requestCompositePermission({
      user: userAddress,
      permissionTypes: [VIEWING_PERMISSION, PROOF_PERMISSION, RELAYER_PERMISSION, PRIVACY_GAS_PERMISSION],
      duration: 2 * 60 * 60,  // 2 hours for trading session
      maxUses: 10,            // 10 transactions max
      justification: "Private DeFi trading session"
    });
    
    // 3b. Generate ZK proof using proof permission
    const zkProof = await stealthPermissionRegistry.generateZKProof(
      grantId,
      swapParams,
      userAddress
    );
    
    // 3c. Execute swap using privacy gas (anonymous!)
    const txHash = await stealthPermissionRegistry.executeWithPrivacyGas(
      grantId,
      swapParams.txData,
      swapParams.targetContract,
      estimatedGas
    );
    
    // 3d. Transaction is anonymous - no connection to user's main wallet
    return { txHash, anonymousExecution: true };
  }
}
```

---

## 🎯 **Key Architectural Benefits**

### **🔒 Security Through Separation**
- **Private keys never leave user control** - Apps work with derived public data only
- **Granular permissions** - Apps get exactly what they need, nothing more
- **Time-bounded access** - All permissions automatically expire
- **Usage tracking** - Every permission use is monitored and limited

### **🚀 Developer Experience**
- **Single integration point** - Apps only interact with EVMAuth, not multiple contracts
- **Standard ERC-1155 interface** - Familiar token-based permission system
- **Built-in factory** - No separate deployment needed
- **Automatic cleanup** - Expired permissions are automatically removed

### **👤 User Experience**
- **Clear permission requests** - Users see exactly what apps are requesting
- **Instant revocation** - Users can remove app access immediately
- **No secret sharing** - Users never give private keys to apps
- **Multi-device sync** - Shogun integration enables cross-device access

### **🌐 System Scalability**
- **Unlimited apps** - Any number of apps can integrate
- **Unlimited users** - System scales horizontally
- **Modular permissions** - Easy to add new permission types
- **Cross-chain ready** - Same system works across networks

---

## 🎉 **The Result: Ultimate Secret Management**

EVMAuth creates a **complete secret management ecosystem** where:

✅ **Users maintain full control** - Private keys never leave user wallets  
✅ **Apps get structured access** - Clear permission boundaries with time/usage limits  
✅ **Secrets are properly isolated** - Keystore, privacy gas, and app permissions are separate layers  
✅ **No factory complexity** - Everything is built into one elegant contract  
✅ **Privacy is preserved** - Anonymous transactions via privacy gas integration  
✅ **System is composable** - Apps can mix and match permission types  

**This architecture solves the fundamental Web3 problem: How do users safely share derived secrets with apps without giving up private key control!** 🔐✨

The system makes it **easy for apps to request access** while making it **impossible for apps to abuse that access** - the perfect balance of usability and security.

---

*Ready to deploy the ultimate secret management and permission orchestration system!* 🚀🔒