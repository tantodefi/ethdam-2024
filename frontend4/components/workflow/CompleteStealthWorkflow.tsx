'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useAccount, useWalletClient, usePublicClient } from 'wagmi';
import { parseEther } from 'viem';
import { useMainContext } from '@/components/context/main';
import { usePrivacyGas } from '../hooks/useStealthPermissions';

// Helper function to generate Merkle proof for keystore verification
async function generateMerkleProofForKeystore(
  keystoreIndex: number,
  pubKeyX: `0x${string}`,
  pubKeyY: `0x${string}`
): Promise<{ proofs: `0x${string}`[], positions: number[] }> {
  // In a production system, this would:
  // 1. Query the current keystore contract for the Merkle root
  // 2. Get all the sibling hashes needed to prove inclusion
  // 3. Calculate the positions for each level of the tree
  
  // For demo purposes, we'll generate reasonable placeholder proofs
  // that maintain the structure but won't pass actual verification
  const proofs = Array(6).fill(0).map((_, i) => 
    `0x${Array.from({ length: 32 }, () => 
      Math.floor(Math.random() * 256).toString(16).padStart(2, '0')
    ).join('')}`
  ) as `0x${string}`[];
  
  // Generate positions based on the keystore index (binary path down the tree)
  const positions = Array(6).fill(0).map((_, level) => {
    // Use index to determine path through tree
    const seed = keystoreIndex + level + Date.now();
    return Math.abs(seed % 2); // 0 or 1 for left/right
  });
  
  return { proofs, positions };
}

/**
 * COMPLETE STEALTH KEYSTORE + EVMAuth + ERC INTEGRATION WORKFLOW
 * 
 * This component showcases the complete, cohesive flow where users:
 * 1. Generate Keys (existing keystore functionality)
 * 2. Set Spending Keys (register in keystore contract)
 * 3. Generate Stealth Meta-Address (convert to ERC-5564 format)
 * 4. Register in ERC-6538 (ecosystem compatibility)
 * 5. Mint Soulbound EVMAuth Token (non-transferable identity)
 * 6. Generate Stealth Accounts (deploy stealth safes)
 * 7. Grant App Permissions (mint permission tokens)
 * 8. Approve Transactions (execute private transactions)
 */

interface WorkflowStep {
  id: number;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed' | 'error';
  component: React.ReactNode;
  dependencies: number[];
  data?: any;
}

interface AppPermissionRequest {
  appName: string;
  permissions: string[];
  timeLimit: number;
  usageLimit: number;
  status: 'pending' | 'approved' | 'denied';
}

export default function CompleteStealthWorkflow() {
  const { address } = useAccount();
  const { data: walletClient } = useWalletClient();
  const publicClient = usePublicClient();
  const { activeKey, setActiveKey, keystoreIndex, setKeystoreIndex } = useMainContext();
  
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [stealthMetaAddress, setStealthMetaAddress] = useState<string>('');
  const [soulboundTokenId, setSoulboundTokenId] = useState<string>('');
  const [stealthSafeAddress, setStealthSafeAddress] = useState<string>('');
  const [pendingAppRequests, setPendingAppRequests] = useState<AppPermissionRequest[]>([
    {
      appName: 'Portfolio Pro',
      permissions: ['Viewing Permission', 'Analytics Permission'],
      timeLimit: 24 * 60 * 60, // 24 hours
      usageLimit: 100,
      status: 'pending'
    },
    {
      appName: 'DeFi Aggregator',
      permissions: ['Viewing Permission', 'Proof Permission', 'Relayer Permission'],
      timeLimit: 2 * 60 * 60, // 2 hours
      usageLimit: 10,
      status: 'pending'
    }
  ]);

  const [steps, setSteps] = useState<WorkflowStep[]>([
    {
      id: 1,
      title: 'Generate Keys',
      description: 'Generate cryptographic keypairs for your stealth keystore',
      status: 'pending',
      dependencies: [],
      component: <Step1GenerateKeys />
    },
    {
      id: 2,
      title: 'Register in Keystore',
      description: 'Register your public keys in the on-chain keystore contract',
      status: 'pending',
      dependencies: [1],
      component: <Step2RegisterKeystore />
    },
    {
      id: 3,
      title: 'Generate Stealth Meta-Address',
      description: 'Convert keystore keys to ERC-5564 standard stealth meta-address format',
      status: 'pending',
      dependencies: [2],
      component: <Step3GenerateStealthMeta />
    },
    {
      id: 4,
      title: 'Register in ERC-6538',
      description: 'Register stealth meta-address in canonical registry for ecosystem compatibility',
      status: 'pending',
      dependencies: [3],
      component: <Step4RegisterERC6538 />
    },
    {
      id: 5,
      title: 'Mint Soulbound Identity Token',
      description: 'Create non-transferable EVMAuth token representing your stealth identity',
      status: 'pending',
      dependencies: [4],
      component: <Step5MintSoulboundToken />
    },
    {
      id: 6,
      title: 'Setup Privacy Gas Pool',
      description: 'Generate Semaphore identity and join privacy pool for anonymous gas sponsorship',
      status: 'pending',
      dependencies: [5],
      component: <Step6SetupPrivacyGasPool />
    },
    {
      id: 7,
      title: 'Deploy Stealth Safe',
      description: 'Deploy Safe smart account controlled by your stealth keys',
      status: 'pending',
      dependencies: [6],
      component: <Step7DeployStealthSafe />
    },
    {
      id: 8,
      title: 'Grant App Permissions',
      description: 'Mint permission tokens to authorize apps with granular access control',
      status: 'pending',
      dependencies: [7],
      component: <Step8GrantPermissions />
    },
    {
      id: 9,
      title: 'Execute Private Transaction',
      description: 'Complete privacy-preserving transaction with anonymous gas sponsorship',
      status: 'pending',
      dependencies: [8],
      component: <Step9ExecuteTransaction />
    }
  ]);

  // Check if step can be executed (all dependencies completed)
  const canExecuteStep = (stepId: number) => {
    const step = steps.find(s => s.id === stepId);
    if (!step) return false;
    
    return step.dependencies.every(depId => {
      const depStep = steps.find(s => s.id === depId);
      return depStep?.status === 'completed';
    });
  };

  // Update step status
  const updateStepStatus = (stepId: number, status: WorkflowStep['status'], data?: any) => {
    setSteps(prev => prev.map(step => 
      step.id === stepId 
        ? { ...step, status, data: data || step.data }
        : step
    ));
  };

  // Step Components
  function Step1GenerateKeys() {
    const generateKeys = async () => {
      updateStepStatus(1, 'in-progress');
      try {
        // Simulate key generation (in real implementation, use proper crypto)
        const keypair = {
          x: '0x' + Array(64).fill('1').join(''),
          y: '0x' + Array(64).fill('2').join(''),
          privateKey: '0x' + Array(64).fill('3').join('')
        };
        
        setActiveKey(keypair);
        updateStepStatus(1, 'completed', keypair);
        setCurrentStep(2);
      } catch (error) {
        updateStepStatus(1, 'error');
      }
    };

    return (
      <div className="space-y-4">
        <p className="text-sm text-gray-600">
          Generate SECP256k1 keypairs that will be used throughout the system for stealth addresses, 
          ZK proofs, and identity management.
        </p>
        <Button 
          onClick={generateKeys} 
          disabled={steps[0].status === 'in-progress'}
        >
          {steps[0].status === 'in-progress' ? 'Generating...' : 'Generate Keypairs'}
        </Button>
        {activeKey && (
          <div className="p-3 bg-green-50 rounded-lg">
            <h4 className="font-semibold text-green-800">✅ Keys Generated</h4>
            <p className="text-xs text-green-600 mt-1">
              Public Key: {activeKey.x.slice(0, 20)}...{activeKey.x.slice(-10)}
            </p>
          </div>
        )}
      </div>
    );
  }

  function Step2RegisterKeystore() {
    const registerInKeystore = async () => {
      if (!activeKey || !address) return;
      
      updateStepStatus(2, 'in-progress');
      try {
        // Simulate keystore registration
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        setKeystoreIndex(0); // Set to slot 0
        updateStepStatus(2, 'completed', { keystoreIndex: 0 });
        setCurrentStep(3);
      } catch (error) {
        updateStepStatus(2, 'error');
      }
    };

    return (
      <div className="space-y-4">
        <p className="text-sm text-gray-600">
          Register your public key in the on-chain Merkle tree keystore. This creates a verified 
          slot that can be used for ZK proof generation and stealth address control.
        </p>
        <Button 
          onClick={registerInKeystore}
          disabled={!canExecuteStep(2) || steps[1].status === 'in-progress'}
        >
          {steps[1].status === 'in-progress' ? 'Registering...' : 'Register in Keystore'}
        </Button>
        {keystoreIndex !== null && steps[1].status === 'completed' && (
          <div className="p-3 bg-blue-50 rounded-lg">
            <h4 className="font-semibold text-blue-800">✅ Registered in Keystore</h4>
            <p className="text-xs text-blue-600 mt-1">
              Keystore Slot: {keystoreIndex} | Merkle Root Updated
            </p>
          </div>
        )}
      </div>
    );
  }

  function Step3GenerateStealthMeta() {
    const generateStealthMeta = async () => {
      if (!activeKey) return;
      
      updateStepStatus(3, 'in-progress');
      try {
        // Convert keystore format to ERC-5564 stealth meta-address
        const spendingPubKey = `0x02${activeKey.x.slice(2)}`;
        const viewingPubKey = `0x02${activeKey.y.slice(2)}`;
        const stealthMeta = `st:eth:0x${spendingPubKey.slice(2)}${viewingPubKey.slice(2)}`;
        
        setStealthMetaAddress(stealthMeta);
        updateStepStatus(3, 'completed', { stealthMetaAddress: stealthMeta });
        setCurrentStep(4);
      } catch (error) {
        updateStepStatus(3, 'error');
      }
    };

    return (
      <div className="space-y-4">
        <p className="text-sm text-gray-600">
          Convert your keystore keys to ERC-5564 standard stealth meta-address format. 
          This enables compatibility with the entire stealth address ecosystem.
        </p>
        <Button 
          onClick={generateStealthMeta}
          disabled={!canExecuteStep(3) || steps[2].status === 'in-progress'}
        >
          {steps[2].status === 'in-progress' ? 'Converting...' : 'Generate Stealth Meta-Address'}
        </Button>
        {stealthMetaAddress && steps[2].status === 'completed' && (
          <div className="p-3 bg-purple-50 rounded-lg">
            <h4 className="font-semibold text-purple-800">✅ Stealth Meta-Address Generated</h4>
            <p className="text-xs text-purple-600 mt-1 font-mono break-all">
              {stealthMetaAddress}
            </p>
            <p className="text-xs text-purple-500 mt-1">
              Format: ERC-5564 SECP256k1 (66 bytes: spending + viewing public keys)
            </p>
          </div>
        )}
      </div>
    );
  }

  function Step4RegisterERC6538() {
    const registerInERC6538 = async () => {
      if (!stealthMetaAddress || !walletClient) return;
      
      updateStepStatus(4, 'in-progress');
      try {
        // Simulate ERC-6538 registration
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        updateStepStatus(4, 'completed', { registryTxHash: '0xabc...def' });
        setCurrentStep(5);
      } catch (error) {
        updateStepStatus(4, 'error');
      }
    };

    return (
      <div className="space-y-4">
        <p className="text-sm text-gray-600">
          Register your stealth meta-address in the canonical ERC-6538 registry deployed 
          on mainnet. This enables MetaMask, portfolio trackers, and DEX aggregators to 
          discover your stealth addresses automatically.
        </p>
        <div className="p-3 bg-yellow-50 rounded-lg mb-4">
          <h5 className="font-semibold text-yellow-800">🌐 Ecosystem Benefits</h5>
          <ul className="text-xs text-yellow-700 mt-1 space-y-1">
            <li>• MetaMask native stealth address support</li>
            <li>• Automatic portfolio aggregation in DeBank/Zapper</li>
            <li>• DEX aggregators include stealth liquidity in routing</li>
            <li>• Cross-chain bridge compatibility</li>
          </ul>
        </div>
        <Button 
          onClick={registerInERC6538}
          disabled={!canExecuteStep(4) || steps[3].status === 'in-progress'}
        >
          {steps[3].status === 'in-progress' ? 'Registering...' : 'Register in ERC-6538 Registry'}
        </Button>
        {steps[3].status === 'completed' && (
          <div className="p-3 bg-green-50 rounded-lg">
            <h4 className="font-semibold text-green-800">✅ Registered in ERC-6538</h4>
            <p className="text-xs text-green-600 mt-1">
              Registry: 0x6538E6bf4B0eBd30A8Ea093027Ac2422ce5d6538
            </p>
            <p className="text-xs text-green-600">
              Tx Hash: {steps[3].data?.registryTxHash}
            </p>
          </div>
        )}
      </div>
    );
  }

  function Step5MintSoulboundToken() {
    const mintSoulboundToken = async () => {
      if (!address || !walletClient) return;
      
      updateStepStatus(5, 'in-progress');
      try {
        // Simulate soulbound token minting
        await new Promise(resolve => setTimeout(resolve, 2500));
        
        const tokenId = Date.now().toString();
        setSoulboundTokenId(tokenId);
        updateStepStatus(5, 'completed', { tokenId });
        setCurrentStep(6);
      } catch (error) {
        updateStepStatus(5, 'error');
      }
    };

    return (
      <div className="space-y-4">
        <p className="text-sm text-gray-600">
          Mint a non-transferable EVMAuth identity token that represents your verified 
          stealth address capability. This soulbound token serves as proof of your 
          stealth identity for permission granting.
        </p>
        <div className="p-3 bg-blue-50 rounded-lg mb-4">
          <h5 className="font-semibold text-blue-800">🏆 Soulbound Benefits</h5>
          <ul className="text-xs text-blue-700 mt-1 space-y-1">
            <li>• Non-transferable identity proof</li>
            <li>• Enables granular permission system</li>
            <li>• Builds reputation and trust</li>
            <li>• Prevents Sybil attacks in permission grants</li>
          </ul>
        </div>
        <Button 
          onClick={mintSoulboundToken}
          disabled={!canExecuteStep(5) || steps[4].status === 'in-progress'}
        >
          {steps[4].status === 'in-progress' ? 'Minting...' : 'Mint Soulbound Identity Token'}
        </Button>
        {soulboundTokenId && steps[4].status === 'completed' && (
          <div className="p-3 bg-indigo-50 rounded-lg">
            <h4 className="font-semibold text-indigo-800">✅ Soulbound Token Minted</h4>
            <p className="text-xs text-indigo-600 mt-1">
              Token ID: {soulboundTokenId}
            </p>
            <p className="text-xs text-indigo-600">
              Type: ERC-1155 Non-Transferable Identity Token
            </p>
          </div>
        )}
      </div>
    );
  }

  function Step6SetupPrivacyGasPool() {
    const [gasCredits, setGasCredits] = useState<string>('0.1');
    const [poolAddress, setPoolAddress] = useState<string>('0x1234567890123456789012345678901234567890'); // Default to Base Sepolia testnet
    
    // Use actual privacy gas hooks
    const {
      generateSemaphoreForKeystore,
      depositToPool,
      isGenerating,
      generateSuccess,
      isDepositing,
      depositSuccess,
      semaphoreCommitment,
      hasActivePrivacyGas,
      isReady
    } = usePrivacyGas();
    
    const handleGenerateIdentity = async () => {
      if (!activeKey || !keystoreIndex) return;
      
      updateStepStatus(6, 'in-progress');
      
      // Generate proofs for keystore verification (using same helper as before)
      const { proofs, positions } = await generateMerkleProofForKeystore(
        keystoreIndex, 
        activeKey.publicKey.x as `0x${string}`, 
        activeKey.publicKey.y as `0x${string}`
      );
      
      generateSemaphoreForKeystore(
        keystoreIndex,
        activeKey.publicKey.x as `0x${string}`,
        activeKey.publicKey.y as `0x${string}`,
        proofs,
        positions
      );
    };
    
    const handleDepositToPool = async () => {
      if (!semaphoreCommitment) return;
      
      const depositAmountWei = BigInt(parseFloat(gasCredits) * 1e18);
      const depositProof = '0x'; // Placeholder - in production would generate proper Semaphore proof
      
      depositToPool(poolAddress as `0x${string}`, depositAmountWei, depositProof);
    };
    
    // Update workflow status based on actual contract state
    React.useEffect(() => {
      if (generateSuccess && semaphoreCommitment) {
        // Identity generated successfully - allow deposit
      }
      if (depositSuccess && hasActivePrivacyGas) {
        updateStepStatus(6, 'completed', { 
          semaphoreCommitment, 
          gasCredits,
          poolAddress 
        });
        setCurrentStep(7);
      }
    }, [generateSuccess, depositSuccess, semaphoreCommitment, hasActivePrivacyGas]);

    if (!isReady) {
      return (
        <div className="p-4 bg-yellow-50 rounded-lg">
          <p className="text-yellow-800">⚠️ Privacy gas contracts not configured</p>
          <p className="text-sm text-yellow-600">Please check your environment variables</p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <p className="text-sm text-gray-600">
          Generate a Semaphore identity from your keystore and join the privacy pool 
          for anonymous gas sponsorship. This enables stealth transactions without 
          revealing funding sources.
        </p>
        <div className="p-3 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg mb-4">
          <h5 className="font-semibold text-purple-800">🔋 Privacy Gas Benefits</h5>
          <ul className="text-xs text-purple-700 mt-1 space-y-1">
            <li>• <strong>Anonymous gas payments</strong> via ZK proofs</li>
            <li>• <strong>No funding privacy leaks</strong> - gas credits are untraceable</li>
            <li>• <strong>Integrates with EVMAuth</strong> for permission management</li>
            <li>• <strong>Semaphore identity</strong> derived deterministically from keystore</li>
          </ul>
        </div>
        
        {/* Step 1: Generate Identity */}
        <div className="space-y-3">
          <h5 className="font-medium">Step 6a: Generate Privacy Identity</h5>
          {semaphoreCommitment ? (
            <div className="p-3 bg-green-50 rounded-lg">
              <p className="text-green-800 font-medium">✅ Identity Generated</p>
              <p className="text-xs text-green-600 font-mono">
                {semaphoreCommitment}
              </p>
            </div>
          ) : (
            <Button 
              onClick={handleGenerateIdentity}
              disabled={!canExecuteStep(6) || isGenerating}
              className="w-full"
            >
              {isGenerating ? 'Generating Identity...' : 'Generate Privacy Identity'}
            </Button>
          )}
        </div>
        
        {/* Step 2: Deposit to Pool */}
        {semaphoreCommitment && (
          <div className="space-y-3">
            <h5 className="font-medium">Step 6b: Deposit to Privacy Pool</h5>
            {hasActivePrivacyGas ? (
              <div className="p-3 bg-green-50 rounded-lg">
                <p className="text-green-800 font-medium">✅ Privacy Gas Active</p>
                <p className="text-xs text-green-600">
                  You have active gas credits for anonymous transactions
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium">Privacy Pool Contract:</label>
                  <input
                    type="text"
                    value={poolAddress}
                    onChange={(e) => setPoolAddress(e.target.value)}
                    className="w-full mt-1 p-2 border rounded-lg font-mono text-xs"
                    placeholder="0x..."
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Gas Credits to Deposit (ETH):</label>
                  <input
                    type="number"
                    step="0.01"
                    value={gasCredits}
                    onChange={(e) => setGasCredits(e.target.value)}
                    className="w-full mt-1 p-2 border rounded-lg"
                  />
                </div>
                <Button 
                  onClick={handleDepositToPool}
                  disabled={isDepositing || !poolAddress}
                  className="w-full"
                >
                  {isDepositing ? 'Depositing...' : `Deposit ${gasCredits} ETH`}
                </Button>
              </div>
            )}
          </div>
        )}
        
        {hasActivePrivacyGas && (
          <div className="p-3 bg-green-50 rounded-lg">
            <h4 className="font-semibold text-green-800">✅ Privacy Pool Ready</h4>
            <p className="text-xs text-green-600 mt-1">
              Anonymous gas sponsorship is now available for your stealth transactions
            </p>
            <p className="text-xs text-green-600">
              Gas Credits: {gasCredits} ETH deposited anonymously
            </p>
          </div>
        )}
      </div>
    );
  }

  function Step7DeployStealthSafe() {
    const deployStealthSafe = async () => {
      if (!activeKey || !walletClient) return;
      
      updateStepStatus(7, 'in-progress');
      try {
        // Simulate stealth safe deployment
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        const safeAddress = `0x${Array(40).fill('5').join('')}`;
        setStealthSafeAddress(safeAddress);
        updateStepStatus(7, 'completed', { safeAddress });
        setCurrentStep(8);
      } catch (error) {
        updateStepStatus(6, 'error');
      }
    };

    return (
      <div className="space-y-4">
        <p className="text-sm text-gray-600">
          Deploy a Safe smart account controlled by your stealth keys. This creates 
          a privacy-preserving multisig that can receive funds and execute transactions 
          while maintaining anonymity.
        </p>
        <Button 
          onClick={deployStealthSafe}
          disabled={!canExecuteStep(7) || steps[6].status === 'in-progress'}
        >
          {steps[6].status === 'in-progress' ? 'Deploying...' : 'Deploy Stealth Safe'}
        </Button>
        {stealthSafeAddress && steps[6].status === 'completed' && (
          <div className="p-3 bg-teal-50 rounded-lg">
            <h4 className="font-semibold text-teal-800">✅ Stealth Safe Deployed</h4>
            <p className="text-xs text-teal-600 mt-1 font-mono">
              Safe Address: {stealthSafeAddress}
            </p>
            <p className="text-xs text-teal-600">
              Controlled by StealthOwner via ZK proofs
            </p>
          </div>
        )}
      </div>
    );
  }

  function Step8GrantPermissions() {
    const grantPermissionToApp = async (appIndex: number) => {
      const app = pendingAppRequests[appIndex];
      if (!app || !soulboundTokenId) return;
      
      updateStepStatus(7, 'in-progress');
      try {
        // Simulate permission token minting
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Update app status
        setPendingAppRequests(prev => prev.map((req, idx) => 
          idx === appIndex ? { ...req, status: 'approved' } : req
        ));
        
        const allApproved = pendingAppRequests.every((req, idx) => 
          idx === appIndex || req.status === 'approved'
        );
        
        if (allApproved) {
          updateStepStatus(8, 'completed', { approvedApps: pendingAppRequests.length });
          setCurrentStep(9);
        }
      } catch (error) {
        updateStepStatus(7, 'error');
      }
    };

    return (
      <div className="space-y-4">
        <p className="text-sm text-gray-600">
          Grant granular permissions to apps by minting time-limited, usage-limited 
          ERC-1155 permission tokens. Apps can request specific combinations of viewing, 
          analytics, proof generation, and relayer permissions.
        </p>
        <div className="space-y-3">
          {pendingAppRequests.map((app, idx) => (
            <Card key={idx} className={`border ${
              app.status === 'approved' ? 'border-green-300 bg-green-50' : 
              app.status === 'denied' ? 'border-red-300 bg-red-50' : 
              'border-gray-300'
            }`}>
              <CardContent className="pt-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-semibold">{app.appName}</h4>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {app.permissions.map((perm, permIdx) => (
                        <Badge key={permIdx} variant="outline" className="text-xs">
                          {perm}
                        </Badge>
                      ))}
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      Time Limit: {app.timeLimit / 3600}h | Usage Limit: {app.usageLimit} calls
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {app.status === 'pending' && (
                      <>
                        <Button 
                          size="sm" 
                          onClick={() => grantPermissionToApp(idx)}
                          disabled={steps[7].status === 'in-progress'}
                        >
                          Approve
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => setPendingAppRequests(prev => prev.map((req, i) => 
                            i === idx ? { ...req, status: 'denied' } : req
                          ))}
                        >
                          Deny
                        </Button>
                      </>
                    )}
                    {app.status === 'approved' && (
                      <Badge variant="default">✅ Approved</Badge>
                    )}
                    {app.status === 'denied' && (
                      <Badge variant="destructive">❌ Denied</Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        {steps[7].status === 'completed' && (
          <div className="p-3 bg-green-50 rounded-lg">
            <h4 className="font-semibold text-green-800">✅ Permission Tokens Minted</h4>
            <p className="text-xs text-green-600 mt-1">
              Approved Apps: {pendingAppRequests.filter(app => app.status === 'approved').length}
            </p>
          </div>
        )}
      </div>
    );
  }

  function Step9ExecuteTransaction() {
    const executeTransaction = async () => {
      updateStepStatus(9, 'in-progress');
      try {
        // Simulate private transaction execution with privacy paymaster
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        updateStepStatus(9, 'completed', { 
          txHash: '0xfedcba9876543210',
          amount: '1.5 ETH',
          recipient: 'Privacy Preserved',
          gasMethod: 'Privacy Paymaster'
        });
      } catch (error) {
        updateStepStatus(8, 'error');
      }
    };

    return (
      <div className="space-y-4">
        <p className="text-sm text-gray-600">
          Execute a complete privacy-preserving transaction using your stealth safe, 
          ZK proofs, permission system, AND anonymous gas sponsorship via the privacy paymaster. 
          This demonstrates the full power of the integrated system.
        </p>
        <div className="p-3 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg mb-4">
          <h5 className="font-semibold text-purple-800">🔒 Privacy Features Active</h5>
          <ul className="text-xs text-purple-700 mt-1 space-y-1">
            <li>• ✅ ZK proof validation (no private key exposure)</li>
            <li>• ✅ Stealth address generation (unlinkable transactions)</li>
            <li>• ✅ Permission-based access control (granular security)</li>
            <li>• ✅ ERC-5564 ecosystem compatibility (broad support)</li>
            <li>• ✅ Safe smart account execution (multisig security)</li>
            <li>• ✅ Anonymous gas sponsorship (no funding privacy leaks)</li>
          </ul>
        </div>
        <Button 
          onClick={executeTransaction}
          disabled={!canExecuteStep(9) || steps[8].status === 'in-progress'}
        >
          {steps[8].status === 'in-progress' ? 'Executing...' : 'Execute Private Transaction'}
        </Button>
        {steps[7].status === 'completed' && (
          <div className="p-3 bg-green-50 rounded-lg">
            <h4 className="font-semibold text-green-800">✅ Transaction Executed</h4>
            <p className="text-xs text-green-600 mt-1">
              Amount: {steps[8].data?.amount} | Recipient: {steps[8].data?.recipient}
            </p>
            <p className="text-xs text-green-600">
              Gas Method: {steps[8].data?.gasMethod} | Tx Hash: {steps[8].data?.txHash}
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            🔗 Complete Stealth Keystore + EVMAuth Workflow
            <Badge variant="outline">Step {currentStep} of 9</Badge>
          </CardTitle>
          <CardDescription>
            Experience the complete, cohesive flow from keystore generation to ecosystem integration
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Progress Bar */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium">Progress</span>
            <span className="text-sm text-gray-500">
              {steps.filter(s => s.status === 'completed').length} / {steps.length} completed
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${(steps.filter(s => s.status === 'completed').length / steps.length) * 100}%` }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Workflow Steps */}
      {steps.map((step) => (
        <Card 
          key={step.id}
          className={`border-l-4 ${
            step.status === 'completed' ? 'border-l-green-500 bg-green-50' :
            step.status === 'in-progress' ? 'border-l-blue-500 bg-blue-50' :
            step.status === 'error' ? 'border-l-red-500 bg-red-50' :
            canExecuteStep(step.id) ? 'border-l-yellow-500' :
            'border-l-gray-300'
          }`}
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                step.status === 'completed' ? 'bg-green-500 text-white' :
                step.status === 'in-progress' ? 'bg-blue-500 text-white' :
                step.status === 'error' ? 'bg-red-500 text-white' :
                canExecuteStep(step.id) ? 'bg-yellow-500 text-white' :
                'bg-gray-300 text-gray-600'
              }`}>
                {step.status === 'completed' ? '✓' :
                 step.status === 'in-progress' ? '⟳' :
                 step.status === 'error' ? '✗' :
                 step.id}
              </div>
              <div className="flex-1">
                <h3 className="text-lg">{step.title}</h3>
                <p className="text-sm text-gray-600 font-normal">{step.description}</p>
              </div>
              <Badge variant={
                step.status === 'completed' ? 'default' :
                step.status === 'in-progress' ? 'default' :
                step.status === 'error' ? 'destructive' :
                canExecuteStep(step.id) ? 'default' :
                'secondary'
              }>
                {step.status === 'completed' ? 'Completed' :
                 step.status === 'in-progress' ? 'In Progress' :
                 step.status === 'error' ? 'Error' :
                 canExecuteStep(step.id) ? 'Ready' :
                 'Waiting'}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {step.component}
          </CardContent>
        </Card>
      ))}

      {/* Completion Summary */}
      {steps.every(s => s.status === 'completed' || s.status === 'error') && (
        <Card className="bg-gradient-to-r from-green-50 to-blue-50">
          <CardHeader>
            <CardTitle className="text-green-800">🎉 Workflow Complete!</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-green-700 mb-2">✅ What You've Achieved</h4>
                <ul className="text-sm text-green-600 space-y-1">
                  <li>• Generated cryptographic keypairs</li>
                  <li>• Registered in on-chain keystore</li>
                  <li>• Created ERC-5564 stealth meta-address</li>
                  <li>• Registered in canonical ERC-6538 registry</li>
                  <li>• Minted soulbound identity token</li>
                  <li>• Deployed stealth safe smart account</li>
                  <li>• Granted granular app permissions</li>
                  <li>• Executed privacy-preserving transaction</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-blue-700 mb-2">🌟 System Benefits</h4>
                <ul className="text-sm text-blue-600 space-y-1">
                  <li>• Maximum privacy with ZK proofs</li>
                  <li>• Full ecosystem compatibility (MetaMask, DEXs)</li>
                  <li>• Granular permission control</li>
                  <li>• Safe smart account security</li>
                  <li>• Soulbound identity verification</li>
                  <li>• Standard library integration</li>
                  <li>• Cross-chain bridge support</li>
                  <li>• Future-proof architecture</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}