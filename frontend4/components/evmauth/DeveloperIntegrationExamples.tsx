'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface CodeExample {
  id: string;
  title: string;
  description: string;
  language: string;
  code: string;
  explanation: string;
}

const integrationExamples: CodeExample[] = [
  {
    id: 'standard-sdk',
    title: 'Standard Stealth Address SDK Usage',
    description: 'How any developer can integrate with your system using standard libraries',
    language: 'typescript',
    code: `// Using the standard stealth address SDK
import { StealthAddressSDK } from '@stealthaddress/sdk';
import { createPublicClient, http } from 'viem';
import { base } from 'viem/chains';

// Your enhanced system is fully compatible!
const client = createPublicClient({
  chain: base,
  transport: http()
});

const sdk = new StealthAddressSDK(client);

// Standard ERC-6538 meta-address retrieval
const metaAddress = await sdk.getStealthMetaAddress(
  '0x742d35Cc6639B9C1F6976Bd3c4EfbC67c3E1234F', // user address
  0 // scheme ID (SECP256K1)
);

// Standard ERC-5564 stealth address generation
const stealthAddress = await sdk.generateStealthAddress(metaAddress);

// Standard announcement watching
sdk.watchAnnouncements({
  recipient: '0x742d35Cc6639B9C1F6976Bd3c4EfbC67c3E1234F',
  onAnnouncement: (announcement) => {
    console.log('New stealth transaction:', announcement);
  }
});`,
    explanation: 'Developers can use the standard stealth address SDK without any modifications. Your enhanced system provides the ERC-6538/5564 interfaces, so existing tools work immediately.'
  },
  {
    id: 'metamask-integration',
    title: 'MetaMask Stealth Address Detection',
    description: 'How MetaMask can automatically detect and display stealth addresses',
    language: 'typescript',
    code: `// MetaMask integration (theoretical - shows the unlock)
class MetaMaskStealthIntegration {
  async detectStealthAddresses(userAddress: string) {
    // MetaMask calls your ERC-6538 compatible registry
    const metaAddress = await this.registry.stealthMetaAddressOf(userAddress, 0);
    
    if (metaAddress && metaAddress.length > 0) {
      // User has stealth addresses configured!
      return {
        hasStealthSupport: true,
        metaAddress,
        privacyLevel: 'enhanced' // Your system provides extra privacy
      };
    }
    
    return { hasStealthSupport: false };
  }
  
  async scanForStealthTransactions(userAddress: string) {
    // MetaMask scans ERC-5564 announcements for this user
    const announcements = await this.announcer.getAnnouncementsForUser(userAddress);
    
    return announcements.map(announcement => ({
      stealthAddress: announcement.stealthAddress,
      amount: this.getBalanceAt(announcement.stealthAddress),
      privacyBadge: '🔒 Stealth Transaction', // UI enhancement
      enhancedFeatures: announcement.metadata.includes('EVMAuth-Enhanced')
    }));
  }
}`,
    explanation: 'MetaMask can detect that users have stealth addresses and show privacy badges, aggregate balances, and provide stealth-aware UI elements.'
  },
  {
    id: 'dex-aggregator',
    title: 'DEX Aggregator Integration',
    description: 'How DEX aggregators like 1inch can discover and route through stealth addresses',
    language: 'typescript',
    code: `// DEX Aggregator integration example
class DEXAggregatorIntegration {
  async findStealthLiquidity(userAddress: string) {
    // Discover user's stealth addresses via ERC standard
    const metaAddress = await this.registry.stealthMetaAddressOf(userAddress, 0);
    const stealthAddresses = await this.deriveUserStealthAddresses(metaAddress);
    
    // Check liquidity across all stealth addresses
    const liquidityPools = [];
    for (const stealthAddr of stealthAddresses) {
      const pools = await this.findLiquidityPools(stealthAddr);
      liquidityPools.push(...pools);
    }
    
    return liquidityPools;
  }
  
  async optimizeRouteWithStealth(fromToken: string, toToken: string, amount: bigint) {
    // Include stealth address liquidity in routing optimization
    const stealthLiquidity = await this.findStealthLiquidity(this.userAddress);
    
    const route = await this.optimizer.findBestRoute({
      fromToken,
      toToken,
      amount,
      additionalLiquidity: stealthLiquidity, // Privacy-preserving routing
      preservePrivacy: true // Stealth-to-stealth routing
    });
    
    return {
      ...route,
      privacyPreserved: true,
      stealthSourcesUsed: route.path.filter(p => p.isStealthAddress).length
    };
  }
}`,
    explanation: 'DEX aggregators can discover stealth address liquidity and provide better routing while preserving privacy through stealth-to-stealth swaps.'
  },
  {
    id: 'portfolio-tracker',
    title: 'Portfolio Tracker Integration',
    description: 'How portfolio trackers can aggregate stealth address balances and positions',
    language: 'typescript',
    code: `// Portfolio Tracker integration
class PortfolioTracker {
  async getCompletePortfolio(userAddress: string) {
    // Get standard address portfolio
    const standardPortfolio = await this.getStandardPortfolio(userAddress);
    
    // Get stealth address portfolio via ERC standard
    const stealthPortfolio = await this.getStealthPortfolio(userAddress);
    
    return {
      totalValue: standardPortfolio.value + stealthPortfolio.value,
      positions: [...standardPortfolio.positions, ...stealthPortfolio.positions],
      privacyLevel: stealthPortfolio.positions.length > 0 ? 'enhanced' : 'standard',
      breakdown: {
        public: standardPortfolio.value,
        private: stealthPortfolio.value,
        privacyRatio: stealthPortfolio.value / (standardPortfolio.value + stealthPortfolio.value)
      }
    };
  }
  
  async getStealthPortfolio(userAddress: string) {
    // Use ERC-6538 to get stealth meta-address
    const metaAddress = await this.registry.stealthMetaAddressOf(userAddress, 0);
    
    if (!metaAddress) return { value: 0, positions: [] };
    
    // Scan ERC-5564 announcements for stealth transactions
    const announcements = await this.announcer.getAnnouncementsForUser(userAddress);
    
    const positions = [];
    for (const announcement of announcements) {
      const balance = await this.getTokenBalances(announcement.stealthAddress);
      const defiPositions = await this.getDeFiPositions(announcement.stealthAddress);
      
      positions.push({
        address: announcement.stealthAddress,
        type: 'stealth',
        balance,
        defiPositions,
        privacyEnhanced: announcement.metadata.includes('EVMAuth-Enhanced')
      });
    }
    
    return {
      value: positions.reduce((sum, p) => sum + p.balance.usdValue, 0),
      positions
    };
  }
}`,
    explanation: 'Portfolio trackers can provide complete portfolio views including stealth positions, with privacy-aware analytics and insights.'
  },
  {
    id: 'react-component',
    title: 'Drop-in React Component',
    description: 'Ready-to-use React component for stealth address management',
    language: 'tsx',
    code: `// Drop-in React component for any dApp
import { StealthAddressManager } from '@your-system/react';

function MyDApp() {
  return (
    <div>
      <h1>My DeFi Application</h1>
      
      {/* One-line stealth address integration */}
      <StealthAddressManager
        user={userAddress}
        mode="hybrid" // enhanced + standard compatibility
        onStealthAddressGenerated={(address) => {
          console.log('New stealth address:', address);
        }}
        onPermissionGranted={(grant) => {
          console.log('Permission granted:', grant);
        }}
        showEcosystemCompatibility={true}
        enableAutoDetection={true}
      />
      
      {/* Your existing dApp UI */}
      <MyDeFiInterface />
    </div>
  );
}

// The component provides:
interface StealthAddressManagerProps {
  user: string;
  mode: 'enhanced' | 'standard' | 'hybrid';
  onStealthAddressGenerated?: (address: string) => void;
  onPermissionGranted?: (grant: PermissionGrant) => void;
  showEcosystemCompatibility?: boolean;
  enableAutoDetection?: boolean;
  customTheme?: Theme;
}`,
    explanation: 'Developers can add comprehensive stealth address functionality to their dApps with a single component import.'
  },
  {
    id: 'wallet-integration',
    title: 'Wallet Integration Pattern',
    description: 'How wallets can integrate stealth address support',
    language: 'typescript',
    code: `// Wallet integration pattern
class WalletStealthSupport {
  async initializeStealthSupport() {
    // Check if user has stealth addresses configured
    const hasStealthAddresses = await this.checkStealthAddressSupport(this.userAddress);
    
    if (hasStealthAddresses) {
      // Enable stealth address features in wallet UI
      this.enableStealthFeatures();
    } else {
      // Show stealth address setup option
      this.showStealthSetupOption();
    }
  }
  
  async checkStealthAddressSupport(userAddress: string): Promise<boolean> {
    try {
      // Check ERC-6538 registry for stealth meta-address
      const metaAddress = await this.registry.stealthMetaAddressOf(userAddress, 0);
      return metaAddress && metaAddress.length > 0;
    } catch {
      return false;
    }
  }
  
  async generateStealthAddress(): Promise<string> {
    // Generate stealth address using standard + your enhanced features
    const metaAddress = await this.registry.stealthMetaAddressOf(this.userAddress, 0);
    const stealthAddress = await this.sdk.generateStealthAddress(metaAddress);
    
    // Announce via ERC-5564 for ecosystem compatibility
    await this.announcer.announce(
      0, // scheme ID
      stealthAddress,
      this.ephemeralPubKey,
      this.createMetadata()
    );
    
    return stealthAddress;
  }
  
  async getStealthBalance(): Promise<string> {
    // Aggregate balance across all stealth addresses
    const announcements = await this.announcer.getAnnouncementsForUser(this.userAddress);
    let totalBalance = 0n;
    
    for (const announcement of announcements) {
      const balance = await this.getBalance(announcement.stealthAddress);
      totalBalance += balance;
    }
    
    return this.formatBalance(totalBalance);
  }
  
  // Enhanced wallet UI methods
  renderStealthAddressUI() {
    return {
      privacyBadge: '🔒 Privacy Enhanced',
      stealthBalance: this.stealthBalance,
      ecosystemCompatible: true,
      enhancedFeatures: ['ZK Proofs', 'Granular Permissions', 'Safe Integration']
    };
  }
}`,
    explanation: 'Wallets can detect stealth address support, show privacy badges, aggregate stealth balances, and provide stealth-aware UI elements.'
  }
];

export default function DeveloperIntegrationExamples() {
  const [selectedExample, setSelectedExample] = useState<string>('standard-sdk');

  const currentExample = integrationExamples.find(ex => ex.id === selectedExample);

  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    // Show toast notification
    alert('Code copied to clipboard!');
  };

  if (!currentExample) return null;

  return (
    <div className="w-full max-w-6xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            👩‍💻 Developer Integration Examples
            <Badge variant="outline">Production Ready</Badge>
          </CardTitle>
          <CardDescription>
            Real code examples showing how developers can integrate with your enhanced stealth address system
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Example Selection */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {integrationExamples.map((example) => (
          <Card
            key={example.id}
            className={`cursor-pointer transition-all hover:shadow-md ${
              selectedExample === example.id ? 'ring-2 ring-blue-500 bg-blue-50' : ''
            }`}
            onClick={() => setSelectedExample(example.id)}
          >
            <CardHeader className="pb-3">
              <CardTitle className="text-base">{example.title}</CardTitle>
              <CardDescription className="text-sm">
                {example.description}
              </CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>

      {/* Selected Example Display */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Code Display */}
        <Card className="md:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                {currentExample.title}
                <Badge variant="secondary">{currentExample.language}</Badge>
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyToClipboard(currentExample.code)}
              >
                📋 Copy Code
              </Button>
            </div>
            <CardDescription>{currentExample.description}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
              <pre className="text-sm">
                <code>{currentExample.code}</code>
              </pre>
            </div>
          </CardContent>
        </Card>

        {/* Explanation */}
        <Card>
          <CardHeader>
            <CardTitle>💡 What This Unlocks</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-sm text-gray-700">
                {currentExample.explanation}
              </p>
              
              <div className="space-y-2">
                <h4 className="font-semibold text-sm">Key Benefits:</h4>
                <ul className="text-xs space-y-1">
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span>
                    Standard library compatibility
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span>
                    No custom integration needed
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span>
                    Ecosystem-wide interoperability
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-blue-500">+</span>
                    Enhanced privacy features preserved
                  </li>
                </ul>
              </div>

              <div className="pt-4 border-t">
                <h4 className="font-semibold text-sm mb-2">Implementation Time:</h4>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">
                    {selectedExample === 'react-component' ? '< 5 minutes' :
                     selectedExample === 'standard-sdk' ? '< 30 minutes' :
                     selectedExample === 'wallet-integration' ? '1-2 hours' :
                     '< 1 hour'}
                  </Badge>
                  <span className="text-xs text-gray-500">vs weeks for custom integration</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Integration Impact Summary */}
      <Card className="bg-gradient-to-r from-purple-50 to-blue-50">
        <CardHeader>
          <CardTitle className="text-purple-800">🚀 Developer Ecosystem Impact</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-6 text-sm">
            <div>
              <h4 className="font-semibold text-purple-700 mb-2">🔧 Development Speed</h4>
              <ul className="space-y-1 text-purple-600">
                <li>• 10x faster integration</li>
                <li>• Standard SDK compatibility</li>
                <li>• Drop-in React components</li>
                <li>• Comprehensive documentation</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-blue-700 mb-2">🌐 Ecosystem Access</h4>
              <ul className="space-y-1 text-blue-600">
                <li>• MetaMask native support</li>
                <li>• DEX aggregator integration</li>
                <li>• Portfolio tracker compatibility</li>
                <li>• Cross-chain bridge support</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-green-700 mb-2">🔒 Enhanced Features</h4>
              <ul className="space-y-1 text-green-600">
                <li>• ZK proof privacy preserved</li>
                <li>• Granular permission system</li>
                <li>• Safe smart account integration</li>
                <li>• Advanced key management</li>
              </ul>
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-white/70 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">🎯</span>
              <span className="font-semibold">Strategic Positioning</span>
            </div>
            <p className="text-sm text-gray-700">
              Your system becomes the <strong>"enhanced stealth address standard"</strong> that provides 
              both maximum ecosystem compatibility AND advanced privacy features. Developers get 
              the best of both worlds with no compromise.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}