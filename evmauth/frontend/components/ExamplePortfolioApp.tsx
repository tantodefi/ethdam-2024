import React, { useState } from 'react';
import { useViewingKeyDerivation, usePermissionGrant } from '../hooks/useStealthPermissions';
import { generatePrivateKey, formatEther } from 'viem';
import { usePublicClient } from 'wagmi';

interface ExamplePortfolioAppProps {
  grantId: number;
  stealthSecret: string;
}

export const ExamplePortfolioApp: React.FC<ExamplePortfolioAppProps> = ({
  grantId,
  stealthSecret
}) => {
  const publicClient = usePublicClient();
  const { deriveStealthAddresses, isDeriving } = useViewingKeyDerivation();
  const { grant, isValid } = usePermissionGrant(grantId);
  
  const [derivedAddresses, setDerivedAddresses] = useState<string[]>([]);
  const [portfolioData, setPortfolioData] = useState<any[]>([]);
  const [isScanning, setIsScanning] = useState(false);

  // Random secrets are generated dynamically in handleDeriveAddresses

  const handleDeriveAddresses = async () => {
    if (!grant || !isValid) {
      alert('Grant is not valid');
      return;
    }

    try {
      setIsScanning(true);
      
      // Generate random secrets for address derivation
      const randomSecrets = [
        generatePrivateKey(),
        generatePrivateKey(),
        generatePrivateKey()
      ];
      
      // Call the actual ViewingKeyDerivation contract
      const derivedAddresses = await deriveStealthAddresses(
        grantId,
        randomSecrets,
        stealthSecret
      );
      
      setDerivedAddresses(derivedAddresses);
      
      // Scan the actual blockchain for portfolio data
      const portfolioPromises = derivedAddresses.map(async (address: string) => {
        try {
          // Get ETH balance from the blockchain
          const balance = await publicClient?.getBalance({ address: address as `0x${string}` });
          const ethBalance = balance ? formatEther(balance) : '0';
          
          // Get transaction count as proxy for activity
          const txCount = await publicClient?.getTransactionCount({ address: address as `0x${string}` });
          
          // Get latest block to estimate last activity
          const latestBlock = await publicClient?.getBlock();
          const estimatedLastActivity = latestBlock ? new Date(Number(latestBlock.timestamp) * 1000) : new Date();
          
          return {
            address,
            ethBalance: parseFloat(ethBalance).toFixed(4),
            tokenCount: txCount || 0,
            lastActivity: estimatedLastActivity
          };
        } catch (error) {
          console.error(`Error scanning address ${address}:`, error);
          return {
            address,
            ethBalance: '0.0000',
            tokenCount: 0,
            lastActivity: new Date()
          };
        }
      });
      
      const portfolioData = await Promise.all(portfolioPromises);
      setPortfolioData(portfolioData);
      setIsScanning(false);
    } catch (error) {
      console.error('Error deriving addresses:', error);
      setIsScanning(false);
    }
  };

  const formatAddress = (addr: string) => `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  if (!grant) {
    return <div className="text-red-500">Invalid grant ID</div>;
  }

  if (!isValid) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <h3 className="text-red-800 font-semibold">Grant Expired or Invalid</h3>
        <p className="text-red-700">This permission grant is no longer valid.</p>
      </div>
    );
  }

  return (
    <div className="bg-white shadow-lg rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Portfolio Tracker Demo</h2>
        <div className="bg-blue-100 px-3 py-1 rounded-full">
          <span className="text-blue-800 text-sm font-medium">
            Uses: {grant.usesRemaining} remaining
          </span>
        </div>
      </div>

      {/* Grant Info */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <h3 className="font-semibold text-gray-800 mb-2">Permission Grant Info</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Grant ID:</span>
            <p className="font-mono">#{grantId}</p>
          </div>
          <div>
            <span className="text-gray-600">Keystore Index:</span>
            <p>{grant.keystoreIndex}</p>
          </div>
          <div>
            <span className="text-gray-600">Expires:</span>
            <p>{new Date(grant.expiresAt * 1000).toLocaleString()}</p>
          </div>
          <div>
            <span className="text-gray-600">Status:</span>
            <p className="text-green-600">Active</p>
          </div>
        </div>
      </div>

      {/* Scan Button */}
      <div className="mb-6">
        <button
          onClick={handleDeriveAddresses}
          disabled={isDeriving || isScanning}
          className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium"
        >
          {isScanning ? 'Scanning Portfolio...' : 'Scan Stealth Portfolio'}
        </button>
      </div>

      {/* Results */}
      {derivedAddresses.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Portfolio Summary</h3>
          
          {/* Summary Stats */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-green-800">
                {portfolioData.reduce((sum, item) => sum + parseFloat(item.ethBalance), 0).toFixed(4)}
              </p>
              <p className="text-green-600 text-sm">Total ETH</p>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-blue-800">{derivedAddresses.length}</p>
              <p className="text-blue-600 text-sm">Stealth Accounts</p>
            </div>
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-purple-800">
                {portfolioData.reduce((sum, item) => sum + item.tokenCount, 0)}
              </p>
              <p className="text-purple-600 text-sm">Token Types</p>
            </div>
          </div>

          {/* Detailed View */}
          <div className="space-y-3">
            <h4 className="font-semibold text-gray-800">Stealth Accounts</h4>
            {portfolioData.map((account, index) => (
              <div key={account.address} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-mono text-sm text-gray-700">
                      {formatAddress(account.address)}
                    </p>
                    <p className="text-sm text-gray-500">
                      Last activity: {account.lastActivity.toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{account.ethBalance} ETH</p>
                    <p className="text-sm text-gray-500">{account.tokenCount} tokens</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Privacy Note */}
          <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h4 className="font-semibold text-yellow-800">🔒 Privacy Protected</h4>
            <p className="text-yellow-700 text-sm mt-1">
              This app can only see your stealth addresses with your explicit permission. 
              Your private keys remain secure and under your control.
            </p>
          </div>
        </div>
      )}

      {/* Instructions */}
      {derivedAddresses.length === 0 && (
        <div className="bg-gray-50 rounded-lg p-6">
          <h3 className="font-semibold text-gray-800 mb-3">How This Works</h3>
          <div className="space-y-2 text-sm text-gray-600">
            <p>• This demo app has permission to derive your stealth addresses</p>
            <p>• It uses your viewing key to scan all your stealth accounts</p>
            <p>• Your private keys are never shared - only viewing access is granted</p>
            <p>• You can revoke this permission at any time</p>
          </div>
        </div>
      )}
    </div>
  );
};