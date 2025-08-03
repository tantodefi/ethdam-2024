# EVMAuth Integration with Existing Stealth Keystore

This folder contains integration components that can be added to your existing `frontend3` project to enable EVMAuth permission management.

## Integration Steps

### 1. Install Dependencies

Add to your existing `frontend3/package.json`:

```bash
npm install viem wagmi @tanstack/react-query
```

### 2. Copy Files

Copy the following files to your existing frontend:

```bash
# Copy hooks
cp evmauth/frontend/hooks/useStealthPermissions.ts frontend3/components/hooks/

# Copy components  
cp -r evmauth/frontend/components/ frontend3/components/evmauth/

# Copy integration component
cp evmauth/frontend/integration/EVMAuthKeystoreIntegration.tsx frontend3/components/logic/
```

### 3. Add to Main Page

Update `frontend3/app/page.tsx`:

```tsx
import EVMAuthKeystoreIntegration from "@/components/logic/EVMAuthKeystoreIntegration";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center p-12">
      <h1 className="text-4xl font-bold mb-16 text-center">🗒️ Stealth Keystore</h1>
      
      {/* Existing components */}
      <GenerateKeys />
      <SetSpendingKeys />
      <GenerateStealthAccounts />
      <ApproveTransaction />
      
      {/* NEW: EVMAuth Integration */}
      <EVMAuthKeystoreIntegration />
      
      <div className="mt-32 text-center text-gray-500">
        <p>a demo created by <a href="https://fluidkey.com" target="_blank" className="font-mono font-bold text-teal-700 hover:text-teal-500">fluidkey</a> 💧🔑</p>
      </div>
    </main>
  );
}
```

### 4. Environment Variables

Add to your `frontend3/.env.local`:

```env
NEXT_PUBLIC_STEALTH_PERMISSION_REGISTRY=0x... # Address after deployment
NEXT_PUBLIC_VIEWING_KEY_DERIVATION=0x...      # Address after deployment
```

### 5. Deploy Contracts

From the `evmauth/contracts` directory:

```bash
# Install dependencies
forge install OpenZeppelin/openzeppelin-contracts

# Set up environment
cp .env.example .env
# Edit .env with your values

# Deploy
forge script script/DeployStealthPermissions.s.sol --rpc-url $RPC_URL --broadcast
```

## How It Works

### Permission Flow

1. **User Claims Base Permissions**: Proves ownership of keystore slot
2. **User Grants App Permissions**: Creates time/usage-limited grants
3. **App Uses Permissions**: Derives stealth addresses with viewing access
4. **User Can Revoke**: Full control over granted permissions

### Security Model

- **Private keys never shared**: Only viewing access is granted
- **Time-limited grants**: Permissions expire automatically
- **Usage-limited grants**: Finite number of uses per grant
- **Revokable access**: User can revoke at any time
- **ZK-compatible**: Maintains privacy through zero-knowledge proofs

### Integration Points

The EVMAuth system integrates with your existing keystore:

- Uses existing keystore index for permission grants
- Leverages existing stealth secret for address derivation  
- Maintains same privacy guarantees as original system
- Adds permission layer without changing core functionality

## Example Apps

### Portfolio Tracker
```tsx
// Apps request permission to scan user's stealth addresses
const grantId = await stealthPermissions.grantViewingPermission(
  portfolioTrackerAddress,
  keystoreIndex,
  stealthSecretHash,
  3600, // 1 hour
  100   // 100 address derivations
);
```

### DeFi Aggregator  
```tsx
// Apps request composite permissions for trading
const grantId = await stealthPermissions.grantCompositePermission(
  deFiAggregatorAddress,
  [VIEWING_PERMISSION, PROOF_PERMISSION, RELAYER_PERMISSION],
  keystoreIndex,
  stealthSecretHash,
  7200, // 2 hours
  10    // 10 transactions
);
```

## Architecture

```
Existing Keystore ←─┐
                    ├─→ EVMAuth Permission Registry
Existing Frontend ←─┤    ├─→ ViewingKeyDerivation
                    │    └─→ Permission Grants
New Apps ──────────→┘
```

The EVMAuth system acts as a **composable permission layer** on top of your existing elegant stealth keystore, enabling app ecosystem growth while maintaining security and privacy.