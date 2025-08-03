'use client';

import { useState, useEffect } from 'react';
import { useAccount, useConnect, useDisconnect } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Shield, Eye, TrendingUp, Clock, Users, AlertCircle, Settings, Zap } from 'lucide-react';
import { PermissionManager } from '../components/PermissionManager';
import { useStealthPermissions, useKeystoreIntegration } from '../hooks/useStealthPermissions';

interface PermissionRequest {
  id: string;
  appName: string;
  permissions: string[];
  duration: string;
  maxUses: number;
  reason: string;
}

interface StealthAccount {
  address: string;
  balance: string;
  tokenCount: number;
  lastActivity: Date;
}

export default function EVMAuthDemoApp() {
  const { address, isConnected } = useAccount();
  const [activeTab, setActiveTab] = useState<'demo' | 'permissions' | 'integration'>('demo');
  const [permissionGrants, setPermissionGrants] = useState<PermissionRequest[]>([]);
  const [stealthAccounts, setStealthAccounts] = useState<StealthAccount[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResults, setScanResults] = useState<any>(null);

  const { hasBasePermissions, claimBasePermissions, isClaimingPermissions } = useStealthPermissions();
  const { isReady, keystoreRoot } = useKeystoreIntegration();

  // Mock permission requests for demo
  const mockPermissionRequests: PermissionRequest[] = [
    {
      id: '1',
      appName: 'Portfolio Tracker Pro',
      permissions: ['Viewing Permission', 'Analytics Permission'],
      duration: '24 hours',
      maxUses: 100,
      reason: 'Track your stealth address portfolio and generate analytics reports'
    },
    {
      id: '2', 
      appName: 'DeFi Aggregator',
      permissions: ['Viewing Permission', 'Proof Permission', 'Relayer Permission'],
      duration: '2 hours',
      maxUses: 10,
      reason: 'Execute private swaps and yield farming across stealth addresses'
    },
    {
      id: '3',
      appName: 'Privacy Analytics Dashboard',
      permissions: ['Viewing Permission', 'Analytics Permission', 'API Premium'],
      duration: '1 week',
      maxUses: 1000,
      reason: 'Comprehensive privacy analytics and insights for your stealth transactions'
    }
  ];

  const handleGrantPermission = (requestId: string) => {
    const request = mockPermissionRequests.find(r => r.id === requestId);
    if (request) {
      setPermissionGrants([...permissionGrants, request]);
      console.log('Granted permission to:', request.appName);
    }
  };

  const handleScanPortfolio = async () => {
    setIsScanning(true);
    
    // Simulate scanning stealth addresses
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    const mockAccounts: StealthAccount[] = [
      {
        address: '0x1234567890123456789012345678901234567890',
        balance: '2.45',
        tokenCount: 3,
        lastActivity: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      },
      {
        address: '0x2345678901234567890123456789012345678901',
        balance: '0.89',
        tokenCount: 1,
        lastActivity: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
      },
      {
        address: '0x3456789012345678901234567890123456789012',
        balance: '5.12',
        tokenCount: 7,
        lastActivity: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
      }
    ];

    setStealthAccounts(mockAccounts);
    setScanResults({
      totalBalance: mockAccounts.reduce((sum, acc) => sum + parseFloat(acc.balance), 0),
      totalTokens: mockAccounts.reduce((sum, acc) => sum + acc.tokenCount, 0),
      activeAccounts: mockAccounts.length
    });
    
    setIsScanning(false);
  };

  const handleClaimPermissions = () => {
    // Mock claim with placeholder data
    const mockPubKeyX = '0x' + '1'.repeat(64) as `0x${string}`;
    const mockPubKeyY = '0x' + '2'.repeat(64) as `0x${string}`;
    const mockProofs = Array(6).fill('0x' + '0'.repeat(64)) as `0x${string}`[];
    const mockPositions = Array(6).fill(0);

    claimBasePermissions(0, mockPubKeyX, mockPubKeyY, mockProofs, mockPositions);
  };

  const formatAddress = (addr: string) => `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Shield className="h-12 w-12 text-blue-600 mr-3" />
            <h1 className="text-4xl font-bold text-gray-900">EVMAuth Stealth Permissions</h1>
          </div>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Complementary permission system for the stealth keystore - enabling secure, granular access control for apps without compromising privacy
          </p>
        </div>

        {/* System Status */}
        <div className="max-w-4xl mx-auto mb-8">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center">
                <div className={`w-3 h-3 rounded-full mr-3 ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <div>
                  <p className="text-sm text-gray-600">Wallet</p>
                  <p className="font-medium">
                    {isConnected ? formatAddress(address!) : 'Not Connected'}
                  </p>
                </div>
              </div>
              <div className="flex items-center">
                <div className={`w-3 h-3 rounded-full mr-3 ${isReady ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                <div>
                  <p className="text-sm text-gray-600">Contracts</p>
                  <p className="font-medium">{isReady ? 'Ready' : 'Not Deployed'}</p>
                </div>
              </div>
              <div className="flex items-center">
                <div className={`w-3 h-3 rounded-full mr-3 ${hasBasePermissions ? 'bg-green-500' : 'bg-orange-500'}`}></div>
                <div>
                  <p className="text-sm text-gray-600">Permissions</p>
                  <p className="font-medium">{hasBasePermissions ? 'Active' : 'Pending'}</p>
                </div>
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <ConnectButton />
            </div>
          </div>
        </div>

        {isConnected ? (
          <div className="max-w-6xl mx-auto">
            
            {/* Tab Navigation */}
            <div className="bg-white rounded-lg shadow-lg mb-8">
              <div className="flex border-b border-gray-200">
                <button
                  onClick={() => setActiveTab('demo')}
                  className={`flex items-center px-6 py-4 font-medium text-sm ${
                    activeTab === 'demo'
                      ? 'border-b-2 border-blue-500 text-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Demo App Experience
                </button>
                <button
                  onClick={() => setActiveTab('permissions')}
                  className={`flex items-center px-6 py-4 font-medium text-sm ${
                    activeTab === 'permissions'
                      ? 'border-b-2 border-blue-500 text-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Permission Management
                </button>
                <button
                  onClick={() => setActiveTab('integration')}
                  className={`flex items-center px-6 py-4 font-medium text-sm ${
                    activeTab === 'integration'
                      ? 'border-b-2 border-blue-500 text-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Zap className="h-4 w-4 mr-2" />
                  Keystore Integration
                </button>
              </div>
            </div>

            {/* Tab Content */}
            {activeTab === 'demo' && (
              <div className="space-y-8">
                
                {/* Base Permissions Check */}
                {!hasBasePermissions && (
                  <div className="bg-white rounded-lg shadow-lg p-6">
                    <div className="flex items-center mb-4">
                      <AlertCircle className="h-6 w-6 text-orange-500 mr-2" />
                      <h2 className="text-2xl font-semibold">Setup Required</h2>
                    </div>
                    <p className="text-gray-600 mb-4">
                      To use the permission system, you need to first claim your base permissions by proving ownership of a keystore slot.
                    </p>
                    <button
                      onClick={handleClaimPermissions}
                      disabled={isClaimingPermissions}
                      className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                    >
                      {isClaimingPermissions ? 'Claiming...' : 'Claim Base Permissions'}
                    </button>
                  </div>
                )}
                
                {/* Permission Requests */}
                <div className="bg-white rounded-lg shadow-lg p-6">
                  <div className="flex items-center mb-6">
                    <AlertCircle className="h-6 w-6 text-orange-500 mr-2" />
                    <h2 className="text-2xl font-semibold">Incoming Permission Requests</h2>
                  </div>
                  
                  <div className="grid gap-4">
                    {mockPermissionRequests.filter(req => !permissionGrants.find(g => g.id === req.id)).map(request => (
                      <div key={request.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-900">{request.appName}</h3>
                            <p className="text-gray-600 mb-3">{request.reason}</p>
                            
                            <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                              <div>
                                <span className="text-gray-500">Permissions:</span>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {request.permissions.map(perm => (
                                    <span key={perm} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                                      {perm}
                                    </span>
                                  ))}
                                </div>
                              </div>
                              <div>
                                <span className="text-gray-500">Duration:</span>
                                <p className="font-medium">{request.duration}</p>
                                <span className="text-gray-500">Max Uses:</span>
                                <p className="font-medium">{request.maxUses}</p>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleGrantPermission(request.id)}
                              disabled={!hasBasePermissions}
                              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50"
                            >
                              Grant
                            </button>
                            <button className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700">
                              Deny
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                    
                    {mockPermissionRequests.every(req => permissionGrants.find(g => g.id === req.id)) && (
                      <p className="text-gray-500 text-center py-4">No pending permission requests</p>
                    )}
                  </div>
                </div>

                {/* Active Permissions */}
                {permissionGrants.length > 0 && (
                  <div className="bg-white rounded-lg shadow-lg p-6">
                    <div className="flex items-center mb-6">
                      <Eye className="h-6 w-6 text-green-500 mr-2" />
                      <h2 className="text-2xl font-semibold">Active Permissions</h2>
                    </div>
                    
                    <div className="grid gap-4">
                      {permissionGrants.map(grant => (
                        <div key={grant.id} className="border border-green-200 bg-green-50 rounded-lg p-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="text-lg font-semibold text-green-900">{grant.appName}</h3>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {grant.permissions.map(perm => (
                                  <span key={perm} className="bg-green-200 text-green-800 px-2 py-1 rounded text-xs">
                                    {perm}
                                  </span>
                                ))}
                              </div>
                              <p className="text-green-700 text-sm mt-2">
                                Valid for {grant.duration} • {grant.maxUses} uses remaining
                              </p>
                            </div>
                            <button className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700">
                              Revoke
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Portfolio Scanner */}
                {permissionGrants.length > 0 && (
                  <div className="bg-white rounded-lg shadow-lg p-6">
                    <div className="flex items-center mb-6">
                      <TrendingUp className="h-6 w-6 text-blue-500 mr-2" />
                      <h2 className="text-2xl font-semibold">Portfolio Scanner Demo</h2>
                    </div>
                    
                    <div className="text-center mb-6">
                      <button
                        onClick={handleScanPortfolio}
                        disabled={isScanning}
                        className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium"
                      >
                        {isScanning ? 'Scanning Stealth Addresses...' : 'Scan Portfolio'}
                      </button>
                    </div>

                    {scanResults && (
                      <div>
                        {/* Summary Cards */}
                        <div className="grid grid-cols-3 gap-4 mb-6">
                          <div className="bg-gradient-to-r from-green-400 to-green-600 text-white p-4 rounded-lg text-center">
                            <p className="text-2xl font-bold">{scanResults.totalBalance.toFixed(4)}</p>
                            <p className="text-green-100">Total ETH</p>
                          </div>
                          <div className="bg-gradient-to-r from-blue-400 to-blue-600 text-white p-4 rounded-lg text-center">
                            <p className="text-2xl font-bold">{scanResults.activeAccounts}</p>
                            <p className="text-blue-100">Stealth Accounts</p>
                          </div>
                          <div className="bg-gradient-to-r from-purple-400 to-purple-600 text-white p-4 rounded-lg text-center">
                            <p className="text-2xl font-bold">{scanResults.totalTokens}</p>
                            <p className="text-purple-100">Token Types</p>
                          </div>
                        </div>

                        {/* Account Details */}
                        <div className="space-y-3">
                          <h3 className="text-lg font-semibold mb-3">Stealth Accounts</h3>
                          {stealthAccounts.map((account, index) => (
                            <div key={account.address} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                              <div className="flex justify-between items-center">
                                <div>
                                  <p className="font-mono text-sm text-gray-700">{formatAddress(account.address)}</p>
                                  <p className="text-xs text-gray-500">
                                    Last activity: {account.lastActivity.toLocaleDateString()}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <p className="font-semibold">{account.balance} ETH</p>
                                  <p className="text-sm text-gray-500">{account.tokenCount} tokens</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

              </div>
            )}

            {activeTab === 'permissions' && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <PermissionManager
                  keystoreIndex={0}
                  stealthSecret="demo_stealth_secret"
                  onPermissionGranted={(grantId) => console.log('Permission granted:', grantId)}
                />
              </div>
            )}

            {activeTab === 'integration' && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-2xl font-bold mb-6">Keystore Integration Status</h2>
                
                <div className="space-y-4">
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h3 className="font-semibold text-gray-800 mb-2">Integration Points</h3>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>✅ Uses existing keystore index for permissions</li>
                      <li>✅ Leverages stealth secret derivation from original system</li>
                      <li>✅ Maintains same privacy guarantees</li>
                      <li>✅ No changes to core stealth functionality</li>
                      <li>✅ Adds permission layer without breaking existing system</li>
                    </ul>
                  </div>
                  
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <h3 className="font-semibold text-blue-800 mb-2">Deployment Status</h3>
                    <p className="text-blue-700 text-sm">
                      Keystore Root: {keystoreRoot ? formatAddress(keystoreRoot) : 'Not connected'}
                    </p>
                    <p className="text-blue-700 text-sm">
                      System Ready: {isReady ? 'Yes' : 'No - deploy contracts first'}
                    </p>
                  </div>
                  
                  <div className="p-4 bg-green-50 rounded-lg">
                    <h3 className="font-semibold text-green-800 mb-2">Next Steps</h3>
                    <ol className="text-sm text-green-700 space-y-1">
                      <li>1. Deploy EVMAuth contracts to your network</li>
                      <li>2. Update environment variables with contract addresses</li>
                      <li>3. Integrate permission components into existing frontend</li>
                      <li>4. Test with example apps</li>
                      <li>5. Enable app ecosystem to use permission system</li>
                    </ol>
                  </div>
                </div>
              </div>
            )}

            {/* Privacy Notice */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mt-8">
              <div className="flex items-center mb-3">
                <Shield className="h-5 w-5 text-yellow-600 mr-2" />
                <h3 className="text-lg font-semibold text-yellow-800">Privacy & Security</h3>
              </div>
              <div className="text-yellow-700 text-sm space-y-2">
                <p>• <strong>Your private keys never leave your control</strong> - Apps only get viewing permissions you explicitly grant</p>
                <p>• <strong>Time & usage limited grants</strong> - All permissions automatically expire for maximum security</p>
                <p>• <strong>Granular control</strong> - Choose exactly what each app can access (viewing, analytics, proofs, etc.)</p>
                <p>• <strong>Revokable anytime</strong> - You can instantly revoke any app's access to your stealth addresses</p>
                <p>• <strong>Preserves existing privacy</strong> - The original keystore system remains unchanged and secure</p>
              </div>
            </div>

          </div>
        ) : (
          <div className="max-w-2xl mx-auto text-center">
            <div className="bg-white rounded-lg shadow-lg p-8">
              <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">Connect Your Wallet</h2>
              <p className="text-gray-600 mb-6">
                Connect your wallet to demonstrate the EVMAuth permission system for stealth address management.
              </p>
              <ConnectButton />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}