/**
 * Integration component to add EVMAuth permissions to the existing stealth keystore frontend
 * This component can be added to the existing frontend3/components/logic/ folder
 */

import React, { useState, useEffect } from 'react';
import { useMain } from '@/components/context/main'; // Existing context
import { useStealthPermissions } from '../hooks/useStealthPermissions';
import { PermissionManager } from '../components/PermissionManager';
import { PermissionGrantList } from '../components/PermissionGrantList';
import { ExamplePortfolioApp } from '../components/ExamplePortfolioApp';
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
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Get the current active key details
  const activeKey = keys.find(key => key.isSet);
  const keystoreIndex = index ? parseInt(index) : 0;

  // Extract stealth secret from the key (this would be derived from the actual private key)
  const stealthSecret = activeKey?.privateKey ? 
    `stealth_secret_${keystoreIndex}` : ''; // Simplified for demo

  const handleClaimPermissions = () => {
    if (!activeKey) {
      alert('Please set up a key in the keystore first');
      return;
    }

    // In a real implementation, you'd need to:
    // 1. Generate merkle proofs for the keystore slot
    // 2. Extract public key coordinates
    // 3. Call claimBasePermissions with proper parameters
    
    // For demo purposes, we'll use mock data
    const mockPubKeyX = '0x' + '1'.repeat(64) as `0x${string}`;
    const mockPubKeyY = '0x' + '2'.repeat(64) as `0x${string}`;
    const mockProofs = Array(6).fill('0x' + '0'.repeat(64)) as `0x${string}`[];
    const mockPositions = Array(6).fill(0);

    claimBasePermissions(
      keystoreIndex,
      mockPubKeyX,
      mockPubKeyY,
      mockProofs,
      mockPositions
    );
  };

  const handlePermissionGranted = () => {
    setRefreshTrigger(prev => prev + 1);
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

        {/* Tab Navigation */}
        {hasBasePermissions && (
          <>
            <div className="flex border-b border-gray-200 mb-6">
              <button
                onClick={() => setActiveTab('permissions')}
                className={`px-4 py-2 font-medium text-sm ${
                  activeTab === 'permissions'
                    ? 'border-b-2 border-blue-500 text-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Grant Permissions
              </button>
              <button
                onClick={() => setActiveTab('grants')}
                className={`px-4 py-2 font-medium text-sm ${
                  activeTab === 'grants'
                    ? 'border-b-2 border-blue-500 text-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Active Grants
              </button>
              <button
                onClick={() => setActiveTab('demo')}
                className={`px-4 py-2 font-medium text-sm ${
                  activeTab === 'demo'
                    ? 'border-b-2 border-blue-500 text-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Demo App
              </button>
            </div>

            {/* Tab Content */}
            {activeTab === 'permissions' && (
              <PermissionManager
                keystoreIndex={keystoreIndex}
                stealthSecret={stealthSecret}
                onPermissionGranted={handlePermissionGranted}
              />
            )}

            {activeTab === 'grants' && (
              <PermissionGrantList refreshTrigger={refreshTrigger} />
            )}

            {activeTab === 'demo' && (
              <div>
                <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-yellow-800 text-sm">
                    <strong>Demo:</strong> This shows how an app like a portfolio tracker 
                    would use your permission grants to scan your stealth addresses.
                  </p>
                </div>
                <ExamplePortfolioApp
                  grantId={6} // Mock grant ID
                  stealthSecret={stealthSecret}
                />
              </div>
            )}
          </>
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