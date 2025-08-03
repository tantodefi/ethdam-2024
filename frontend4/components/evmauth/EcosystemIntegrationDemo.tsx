'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useAccount } from 'wagmi';

interface DemoScenario {
  id: string;
  title: string;
  description: string;
  beforeIntegration: string[];
  afterIntegration: string[];
  demoAction: string;
  ecosystemBenefit: string;
}

const demoScenarios: DemoScenario[] = [
  {
    id: 'metamask',
    title: '🦊 MetaMask Stealth Address Detection',
    description: 'MetaMask can now automatically detect and manage your stealth addresses',
    beforeIntegration: [
      'MetaMask shows "Unknown Address" for stealth addresses',
      'Users manually track stealth transactions',
      'No privacy indication in wallet UI',
      'Complex manual address derivation needed'
    ],
    afterIntegration: [
      'MetaMask shows "Stealth Address" with privacy badge',
      'Automatic balance aggregation across stealth addresses',
      'Privacy-aware transaction history',
      'One-click stealth address generation'
    ],
    demoAction: 'Connect MetaMask & Auto-Detect Stealth Addresses',
    ecosystemBenefit: 'Native wallet integration without custom extensions'
  },
  {
    id: 'portfolio',
    title: '📊 Portfolio Tracker Integration',
    description: 'DeBank, Zapper, and other portfolio trackers can scan your stealth addresses',
    beforeIntegration: [
      'Portfolio trackers miss stealth address balances',
      'Manual addition of each stealth address required',
      'Incomplete DeFi position tracking',
      'Privacy broken by manual entry'
    ],
    afterIntegration: [
      'Automatic stealth address discovery via ERC-6538',
      'Complete portfolio view including stealth positions',
      'Privacy-preserving balance aggregation',
      'Real-time stealth transaction notifications'
    ],
    demoAction: 'Simulate Portfolio Scan with ERC Standard',
    ecosystemBenefit: 'Complete DeFi portfolio visibility while maintaining privacy'
  },
  {
    id: 'dex',
    title: '🔄 DEX Aggregator Integration',
    description: '1inch, Paraswap can route through stealth addresses seamlessly',
    beforeIntegration: [
      'DEX aggregators cannot detect stealth liquidity',
      'Manual stealth address connection to DEXs',
      'Fragmented liquidity across stealth addresses',
      'Complex privacy-preserving swap flows'
    ],
    afterIntegration: [
      'DEX aggregators auto-discover stealth addresses',
      'Privacy-preserving route optimization',
      'Stealth-to-stealth swap routing',
      'Aggregated liquidity from all stealth positions'
    ],
    demoAction: 'Demo Privacy-Preserving DEX Aggregation',
    ecosystemBenefit: 'Better swap rates through unified stealth liquidity'
  },
  {
    id: 'bridge',
    title: '🌉 Cross-Chain Bridge Integration',
    description: 'Bridges like Hop, Across can work with stealth addresses natively',
    beforeIntegration: [
      'Bridges require explicit stealth address setup',
      'Cross-chain privacy breaks at bridge interfaces',
      'Manual stealth address management per chain',
      'Limited cross-chain stealth support'
    ],
    afterIntegration: [
      'Automatic stealth address bridging',
      'Cross-chain privacy preservation',
      'Unified stealth identity across chains',
      'Stealth-to-stealth cross-chain transfers'
    ],
    demoAction: 'Cross-Chain Stealth Bridge Demo',
    ecosystemBenefit: 'Seamless privacy across all supported chains'
  },
  {
    id: 'developer',
    title: '👩‍💻 Developer Integration',
    description: 'dApp developers can integrate stealth addresses with standard libraries',
    beforeIntegration: [
      'Custom integration required for each dApp',
      'No standard libraries or tools available',
      'High development complexity and cost',
      'Limited developer documentation'
    ],
    afterIntegration: [
      'Standard stealth address SDK integration',
      'Drop-in components for React/Vue apps',
      'Comprehensive developer documentation',
      'One-line stealth address detection'
    ],
    demoAction: 'Show Standard Integration Code',
    ecosystemBenefit: '10x faster development with standard tools'
  }
];

export default function EcosystemIntegrationDemo() {
  const { address } = useAccount();
  const [selectedScenario, setSelectedScenario] = useState<string>('metamask');
  const [demoStep, setDemoStep] = useState<number>(0);
  const [isRunningDemo, setIsRunningDemo] = useState<boolean>(false);
  const [simulatedData, setSimulatedData] = useState<any>({});

  const currentScenario = demoScenarios.find(s => s.id === selectedScenario);

  const runDemo = async (scenarioId: string) => {
    setIsRunningDemo(true);
    setDemoStep(0);

    // Simulate different integration scenarios
    switch (scenarioId) {
      case 'metamask':
        await simulateMetaMaskIntegration();
        break;
      case 'portfolio':
        await simulatePortfolioTracking();
        break;
      case 'dex':
        await simulateDEXAggregation();
        break;
      case 'bridge':
        await simulateCrossChainBridge();
        break;
      case 'developer':
        await showDeveloperIntegration();
        break;
    }

    setIsRunningDemo(false);
  };

  const simulateMetaMaskIntegration = async () => {
    const steps = [
      { step: 1, message: "📡 Broadcasting stealth meta-address to ERC-6538 registry...", data: null },
      { step: 2, message: "🔍 MetaMask detecting stealth addresses via standard interface...", data: {
        detectedAddresses: 3,
        totalBalance: "2.45 ETH"
      }},
      { step: 3, message: "🦊 MetaMask UI updated with stealth address support...", data: {
        walletView: "Privacy-enabled wallet with stealth addresses visible"
      }},
      { step: 4, message: "✅ Complete! MetaMask now natively supports your stealth addresses", data: null }
    ];

    for (const stepData of steps) {
      setDemoStep(stepData.step);
      setSimulatedData(stepData.data);
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  };

  const simulatePortfolioTracking = async () => {
    const steps = [
      { step: 1, message: "📊 DeBank scanning for stealth addresses using ERC standard..." },
      { step: 2, message: "🔍 Discovered 5 stealth addresses with DeFi positions..." },
      { step: 3, message: "💰 Aggregating balances: 12.5 ETH + 25,000 USDC + LP tokens..." },
      { step: 4, message: "✅ Complete portfolio view with privacy preserved!" }
    ];

    for (let i = 0; i < steps.length; i++) {
      setDemoStep(i + 1);
      setSimulatedData({ message: steps[i].message });
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  };

  const simulateDEXAggregation = async () => {
    const steps = [
      { step: 1, message: "🔄 1inch discovering stealth address liquidity..." },
      { step: 2, message: "📈 Optimizing routes across 3 stealth addresses..." },
      { step: 3, message: "🎯 Best rate found: 0.2% better than standard routing..." },
      { step: 4, message: "✅ Privacy-preserving swap executed with optimal pricing!" }
    ];

    for (let i = 0; i < steps.length; i++) {
      setDemoStep(i + 1);
      setSimulatedData({ message: steps[i].message });
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  };

  const simulateCrossChainBridge = async () => {
    const steps = [
      { step: 1, message: "🌉 Hop Protocol detecting stealth addresses on Ethereum..." },
      { step: 2, message: "🔗 Generating stealth address on Arbitrum..." },
      { step: 3, message: "🚀 Bridging 1.5 ETH with privacy preserved..." },
      { step: 4, message: "✅ Cross-chain stealth transfer complete!" }
    ];

    for (let i = 0; i < steps.length; i++) {
      setDemoStep(i + 1);
      setSimulatedData({ message: steps[i].message });
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  };

  const showDeveloperIntegration = async () => {
    const codeExamples = [
      {
        step: 1,
        code: `// Before: Custom integration required
const stealthSystem = new CustomStealthSystem();
const addresses = await stealthSystem.complexSetup();`
      },
      {
        step: 2,
        code: `// After: Standard SDK integration
import { StealthAddressSDK } from '@stealthaddress/sdk';
const sdk = new StealthAddressSDK();`
      },
      {
        step: 3,
        code: `// One-line stealth address detection
const stealthAddresses = await sdk.getStealthAddresses(userAddress);
const balance = await sdk.getTotalBalance(stealthAddresses);`
      },
      {
        step: 4,
        code: `// Drop-in React component
<StealthAddressManager 
  user={address} 
  onAddressGenerated={handleNewAddress}
/>`
      }
    ];

    for (let i = 0; i < codeExamples.length; i++) {
      setDemoStep(i + 1);
      setSimulatedData({ code: codeExamples[i].code });
      await new Promise(resolve => setTimeout(resolve, 3000));
    }
  };

  if (!currentScenario) return null;

  return (
    <div className="w-full max-w-6xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            🌟 Ecosystem Integration Unlock Demos
            <Badge variant="outline">Live Examples</Badge>
          </CardTitle>
          <CardDescription>
            See exactly how ERC standard integration improves real user experiences
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Scenario Selection */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {demoScenarios.map((scenario) => (
          <Card
            key={scenario.id}
            className={`cursor-pointer transition-all hover:shadow-md ${
              selectedScenario === scenario.id ? 'ring-2 ring-blue-500 bg-blue-50' : ''
            }`}
            onClick={() => setSelectedScenario(scenario.id)}
          >
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">{scenario.title}</CardTitle>
              <CardDescription className="text-sm">
                {scenario.description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                size="sm"
                variant={selectedScenario === scenario.id ? "default" : "outline"}
                className="w-full"
                onClick={(e) => {
                  e.stopPropagation();
                  runDemo(scenario.id);
                }}
                disabled={isRunningDemo}
              >
                {isRunningDemo && selectedScenario === scenario.id 
                  ? "Running Demo..." 
                  : "Run Demo"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Demo Results */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Before vs After */}
        <Card>
          <CardHeader>
            <CardTitle>📊 Before vs After Integration</CardTitle>
            <CardDescription>{currentScenario.title}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-red-700 mb-2">❌ Before Integration:</h4>
                <ul className="space-y-1 text-sm">
                  {currentScenario.beforeIntegration.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-red-500 mt-0.5">•</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-green-700 mb-2">✅ After Integration:</h4>
                <ul className="space-y-1 text-sm">
                  {currentScenario.afterIntegration.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-green-500 mt-0.5">•</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Live Demo Area */}
        <Card>
          <CardHeader>
            <CardTitle>🎮 Live Demo: {currentScenario.title}</CardTitle>
            <CardDescription>
              Real-time simulation of ecosystem integration
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isRunningDemo && selectedScenario === currentScenario.id ? (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
                  <span className="text-sm">Step {demoStep}/4</span>
                </div>
                
                {simulatedData && (
                  <div className="bg-gray-100 p-4 rounded-lg">
                    {simulatedData.message && (
                      <div className="text-sm mb-2">{simulatedData.message}</div>
                    )}
                    {simulatedData.code && (
                      <pre className="text-xs bg-black text-green-400 p-3 rounded overflow-x-auto">
                        <code>{simulatedData.code}</code>
                      </pre>
                    )}
                    {simulatedData.detectedAddresses && (
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>Addresses: {simulatedData.detectedAddresses}</div>
                        <div>Balance: {simulatedData.totalBalance}</div>
                      </div>
                    )}
                  </div>
                )}
                
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${(demoStep / 4) * 100}%` }}
                  ></div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="text-4xl mb-4">🎬</div>
                <p className="text-gray-600 mb-4">
                  Click "Run Demo" on any scenario to see the integration in action
                </p>
                <Button 
                  onClick={() => runDemo(currentScenario.id)}
                  disabled={isRunningDemo}
                >
                  {currentScenario.demoAction}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Ecosystem Benefit Summary */}
      <Card className="bg-gradient-to-r from-green-50 to-blue-50">
        <CardHeader>
          <CardTitle className="text-green-800">🚀 Key Ecosystem Benefit</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-lg font-medium text-green-700 mb-2">
            {currentScenario.ecosystemBenefit}
          </div>
          <div className="text-sm text-green-600">
            This integration unlocks immediate value for users while preserving all your enhanced privacy features.
            Your system becomes the "enhanced stealth address standard" that others can build upon.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}