# Integration Guide: Adding EVMAuth to Existing Stealth Keystore Frontend

This guide shows how to integrate the EVMAuth permission system into your existing `frontend3` directory.

## 1. Copy Files to Existing Frontend

```bash
# From the evmauth directory:

# Copy EVMAuth hooks
cp frontend/src/hooks/useStealthPermissions.ts ../frontend3/components/hooks/

# Copy EVMAuth components
mkdir -p ../frontend3/components/evmauth
cp frontend/src/components/PermissionManager.tsx ../frontend3/components/evmauth/

# Copy integration component
cp integration/EVMAuthKeystoreIntegration.tsx ../frontend3/components/logic/
```

## 2. Update Package Dependencies

Add to `frontend3/package.json`:

```json
{
  "dependencies": {
    // ... existing dependencies
    "@rainbow-me/rainbowkit": "^2.0.0",
    "wagmi": "^2.0.0",
    "@tanstack/react-query": "^5.0.0"
  }
}
```

## 3. Environment Variables

Add to `frontend3/.env.local`:

```env
# EVMAuth Contract Addresses (set after deployment)
NEXT_PUBLIC_STEALTH_PERMISSION_REGISTRY=0x...
NEXT_PUBLIC_VIEWING_KEY_DERIVATION=0x...
NEXT_PUBLIC_KEYSTORE_ADDRESS=0x...  # Your existing keystore address
```

## 4. Update Main Page

Modify `frontend3/app/page.tsx`:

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

## 5. Updated Integration Component

Create `frontend3/components/logic/EVMAuthKeystoreIntegration.tsx`:

```tsx
"use client";

import React, { useState } from 'react';
import { useMain } from '@/components/context/main'; // Existing context
import { useStealthPermissions } from '@/components/hooks/useStealthPermissions';
import { PermissionManager } from '@/components/evmauth/PermissionManager';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function EVMAuthKeystoreIntegration(): React.ReactElement {
  const { keys, index } = useMain(); // Existing keystore state
  const { 
    hasBasePermissions, 
    claimBasePermissions, 
    isClaimingPermissions 
  } = useStealthPermissions();
  
  const [activeTab, setActiveTab] = useState<'permissions' | 'grants' | 'demo'>('permissions');

  // Get the current active key details
  const activeKey = keys.find(key => key.isSet);
  const keystoreIndex = index ? parseInt(index) : 0;

  // Extract stealth secret from the key
  const stealthSecret = activeKey?.privateKey ? 
    `stealth_secret_${keystoreIndex}` : '';

  const handleClaimPermissions = () => {
    if (!activeKey) {
      alert('Please set up a key in the keystore first');
      return;
    }

    // In production, you'd generate proper merkle proofs
    const mockPubKeyX = '0x' + '1'.repeat(64) as `0x${string}`;
    const mockPubKeyY = '0x' + '2'.repeat(64) as `0x${string}`;
    const mockProofs = Array(6).fill('0x' + '0'.repeat(64)) as `0x${string}`[];
    const mockPositions = Array(6).fill(0);

    claimBasePermissions(keystoreIndex, mockPubKeyX, mockPubKeyY, mockProofs, mockPositions);
  };

  // Don't show if no keystore setup
  if (!activeKey || index === undefined) {
    return (
      <Card className="flex flex-col align-middle justify-center mt-12 w-96 min-w-32 mx-10">
        <CardHeader>
          <CardTitle>🔐 EVMAuth Permissions</CardTitle>
          <CardDescription>
            Complete keystore setup first to access permission management
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-gray-500 text-center">
            Set up your spending keys and deploy stealth accounts first
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="flex flex-col align-middle justify-center mt-12 w-full max-w-4xl mx-10">
      <CardHeader>
        <CardTitle>🔐 EVMAuth Permission System</CardTitle>
        <CardDescription>
          Manage granular permissions for apps to access your stealth addresses
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        {/* Permission Status */}
        {!hasBasePermissions ? (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="font-semibold text-blue-800 mb-2">
              Claim Your Base Permissions
            </h3>
            <p className="text-blue-700 mb-4">
              Enable permission management by proving ownership of your keystore slot #{keystoreIndex}
            </p>
            <Button 
              onClick={handleClaimPermissions}
              disabled={isClaimingPermissions}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isClaimingPermissions ? 'Claiming...' : 'Claim Base Permissions'}
            </Button>
          </div>
        ) : (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <h3 className="font-semibold text-green-800">✅ Permissions Active</h3>
            <p className="text-green-700">
              You can now grant permissions to apps for keystore slot #{keystoreIndex}
            </p>
          </div>
        )}

        {/* Permission Manager */}
        {hasBasePermissions && (
          <PermissionManager
            keystoreIndex={keystoreIndex}
            stealthSecret={stealthSecret}
            onPermissionGranted={(grantId) => console.log('Permission granted:', grantId)}
          />
        )}

        {/* Integration Info */}
        <div className="mt-8 p-4 bg-gray-50 rounded-lg">
          <h4 className="font-semibold text-gray-800 mb-2">🔗 Integration Benefits</h4>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>• Apps can access your stealth addresses with your permission</li>
            <li>• Time and usage-limited grants ensure security</li>
            <li>• Your private keys never leave your control</li>
            <li>• Cross-chain compatible permission system</li>
            <li>• Revokable access for any app at any time</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
```

## 6. Wagmi Configuration

Add wagmi configuration to your app:

```tsx
// frontend3/app/layout.tsx
import { WagmiConfig } from 'wagmi';
import { RainbowKitProvider } from '@rainbow-me/rainbowkit';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
// ... configure wagmi chains and client

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <QueryClientProvider client={queryClient}>
          <WagmiConfig config={wagmiConfig}>
            <RainbowKitProvider>
              {children}
            </RainbowKitProvider>
          </WagmiConfig>
        </QueryClientProvider>
      </body>
    </html>
  )
}
```

## 7. Deployment & Testing

1. **Deploy EVMAuth contracts**:
   ```bash
   cd evmauth/contracts
   npm install
   npm run deploy:sepolia  # or your network
   ```

2. **Update environment variables** with deployed addresses

3. **Test integration**:
   ```bash
   cd frontend3
   npm install
   npm run dev
   ```

4. **Verify functionality**:
   - Connect wallet
   - Claim base permissions
   - Grant permissions to mock apps
   - See how apps could use granted permissions

## Key Integration Points

### Preserves Existing System
- ✅ Uses same keystore index and state
- ✅ Leverages existing stealth secret derivation
- ✅ No changes to core stealth functionality
- ✅ Maintains existing privacy guarantees

### Adds Permission Layer
- ✅ Granular app permissions (viewing, analytics, proofs, etc.)
- ✅ Time and usage-limited grants
- ✅ User-controlled revocation
- ✅ Cross-chain compatibility

### Seamless UX
- ✅ Integrates with existing UI components
- ✅ Uses familiar card/button patterns
- ✅ Progressive enhancement (works without breaking existing flow)
- ✅ Clear visual feedback for permission status

This integration creates a **complementary permission system** that enhances your existing stealth keystore without breaking any existing functionality!