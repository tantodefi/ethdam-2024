'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAccount } from 'wagmi';

interface CompatibilityMode {
  mode: 'enhanced' | 'standard' | 'hybrid';
  title: string;
  description: string;
  features: string[];
  ecosystemAccess: string[];
}

const compatibilityModes: Record<string, CompatibilityMode> = {
  enhanced: {
    mode: 'enhanced',
    title: '🚀 Enhanced Mode',
    description: 'Full EVMAuth features with advanced privacy and permissions',
    features: [
      'ZK Proof Privacy',
      '5 Granular Permission Types',
      'Safe Smart Account Integration',
      'Time/Usage Limited Access',
      'Advanced Key Rotation'
    ],
    ecosystemAccess: [
      'Your Advanced dApps',
      'Custom Integrations',
      'Premium Features'
    ]
  },
  standard: {
    mode: 'standard',
    title: '📋 Standard Mode',
    description: 'ERC-5564/6538 compatible for broad ecosystem access',
    features: [
      'ERC-5564 Stealth Addresses',
      'ERC-6538 Meta-Address Registry',
      'Standard Wallet Support',
      'Cross-Protocol Compatibility',
      'Ecosystem Tool Integration'
    ],
    ecosystemAccess: [
      'MetaMask Integration',
      'Standard Stealth Wallets',
      'DEX Aggregators',
      'Cross-Chain Bridges',
      'Analytics Tools'
    ]
  },
  hybrid: {
    mode: 'hybrid',
    title: '🌟 Hybrid Mode',
    description: 'Best of both worlds - Enhanced features + Standard compatibility',
    features: [
      'All Enhanced Features',
      'ERC Standard Compliance',
      'Dual Address Generation',
      'Smart Ecosystem Detection',
      'Seamless Mode Switching'
    ],
    ecosystemAccess: [
      'Everything from Enhanced',
      'Everything from Standard',
      'Automatic Protocol Detection',
      'Migration Assistance'
    ]
  }
};

export default function StandardCompatibilityToggle() {
  const { address } = useAccount();
  const [selectedMode, setSelectedMode] = useState<'enhanced' | 'standard' | 'hybrid'>('hybrid');
  const [ecosystemApps, setEcosystemApps] = useState<Array<{name: string, compatible: boolean, url?: string}>>([]);

  useEffect(() => {
    // Simulate detecting ecosystem apps that could integrate
    setEcosystemApps([
      { name: 'MetaMask', compatible: selectedMode !== 'enhanced', url: 'https://metamask.io' },
      { name: 'Rainbow Wallet', compatible: selectedMode !== 'enhanced' },
      { name: '1inch Aggregator', compatible: selectedMode !== 'enhanced', url: 'https://1inch.io' },
      { name: 'Umbra Protocol', compatible: selectedMode !== 'enhanced', url: 'https://umbra.cash' },
      { name: 'Tornado Cash', compatible: selectedMode !== 'enhanced' },
      { name: 'Privacy Pools', compatible: selectedMode !== 'enhanced' },
      { name: 'Aztec Connect', compatible: selectedMode !== 'enhanced' },
      { name: 'Your Enhanced dApps', compatible: selectedMode !== 'standard' }
    ]);
  }, [selectedMode]);

  const currentMode = compatibilityModes[selectedMode];

  return (
    <div className="w-full max-w-4xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            🔄 Ecosystem Compatibility Mode
            <Badge variant="outline" className="ml-2">
              {currentMode.title}
            </Badge>
          </CardTitle>
          <CardDescription>
            Choose how your stealth addresses interact with the broader ecosystem
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          
          {/* Mode Selection */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Object.values(compatibilityModes).map((mode) => (
              <Card 
                key={mode.mode}
                className={`cursor-pointer transition-all hover:shadow-md ${
                  selectedMode === mode.mode ? 'ring-2 ring-blue-500 bg-blue-50' : ''
                }`}
                onClick={() => setSelectedMode(mode.mode)}
              >
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">{mode.title}</CardTitle>
                  <CardDescription className="text-sm">
                    {mode.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <h4 className="font-semibold text-sm">Key Features:</h4>
                    <ul className="text-xs space-y-1">
                      {mode.features.slice(0, 3).map((feature, idx) => (
                        <li key={idx} className="flex items-center gap-1">
                          <span className="text-green-500">✓</span>
                          {feature}
                        </li>
                      ))}
                      {mode.features.length > 3 && (
                        <li className="text-gray-500 text-xs">
                          +{mode.features.length - 3} more features
                        </li>
                      )}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Current Mode Details */}
          <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {currentMode.title} - Active Configuration
              </CardTitle>
              <CardDescription>{currentMode.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-3">🚀 Available Features:</h4>
                  <div className="space-y-1">
                    {currentMode.features.map((feature, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-sm">
                        <span className="text-green-500">✓</span>
                        {feature}
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-3">🌐 Ecosystem Access:</h4>
                  <div className="space-y-1">
                    {currentMode.ecosystemAccess.map((access, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-sm">
                        <span className="text-blue-500">🔗</span>
                        {access}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Ecosystem Compatibility Status */}
          <Card>
            <CardHeader>
              <CardTitle>🔗 Compatible Applications & Protocols</CardTitle>
              <CardDescription>
                Applications that can integrate with your stealth addresses in {currentMode.title}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {ecosystemApps.map((app, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-lg border text-center ${
                      app.compatible 
                        ? 'bg-green-50 border-green-200' 
                        : 'bg-gray-50 border-gray-200 opacity-50'
                    }`}
                  >
                    <div className="font-medium text-sm mb-1">{app.name}</div>
                    <Badge 
                      variant={app.compatible ? "default" : "secondary"}
                      className="text-xs"
                    >
                      {app.compatible ? '✓ Compatible' : '✗ Not Available'}
                    </Badge>
                    {app.url && app.compatible && (
                      <div className="mt-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="text-xs h-6"
                          onClick={(e) => {
                            e.stopPropagation();
                            window.open(app.url, '_blank');
                          }}
                        >
                          Connect
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button 
              onClick={() => {
                // Save mode preference
                localStorage.setItem('stealthAddressMode', selectedMode);
                alert(`Switched to ${currentMode.title}! Your stealth address generation will now use this mode.`);
              }}
              className="flex-1"
            >
              Apply {currentMode.title}
            </Button>
            <Button 
              variant="outline"
              onClick={() => {
                // Show integration examples
                alert('Integration examples would be shown here for developers!');
              }}
            >
              View Integration Examples
            </Button>
          </div>

          {/* Developer Preview */}
          {selectedMode === 'hybrid' && (
            <Card className="bg-yellow-50 border-yellow-200">
              <CardHeader>
                <CardTitle className="text-yellow-800">💡 Developer Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-yellow-700 space-y-2">
                  <p>
                    <strong>Hybrid Mode</strong> allows your stealth addresses to work with both:
                  </p>
                  <ul className="list-disc pl-5 space-y-1">
                    <li><strong>Standard ERC tools</strong> like MetaMask stealth address detection</li>
                    <li><strong>Enhanced dApps</strong> that understand your advanced permission system</li>
                    <li><strong>Automatic detection</strong> of what protocol/app is requesting access</li>
                    <li><strong>Seamless UX</strong> - users don't need to think about compatibility</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  );
}