'use client';

import { useState } from 'react';
import { parseEther, formatEther } from 'viem';
import { usePrivacyGas, useGasUsageGrant } from '../hooks/useStealthPermissions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';

interface PrivacyGasManagerProps {
  keystoreIndex: number;
  pubKeyX: `0x${string}`;
  pubKeyY: `0x${string}`;
  proofs: `0x${string}`[];
  positions: number[];
}

export default function PrivacyGasManager({ 
  keystoreIndex, 
  pubKeyX, 
  pubKeyY, 
  proofs, 
  positions 
}: PrivacyGasManagerProps) {
  const {
    generateSemaphoreForKeystore,
    depositToPool,
    grantAppGasPermission,
    isGenerating,
    generateSuccess,
    isDepositing,
    depositSuccess,
    isGranting,
    grantSuccess,
    privacyGasDeposit,
    semaphoreCommitment,
    hasActivePrivacyGas,
    isConnected,
    isReady
  } = usePrivacyGas();

  // State for deposit form
  const [depositAmount, setDepositAmount] = useState('0.1');
  const [poolAddress, setPoolAddress] = useState<string>('');
  
  // State for gas permission form
  const [grantAppAddress, setGrantAppAddress] = useState<string>('');
  const [gasLimit, setGasLimit] = useState('100000');
  const [maxTransactions, setMaxTransactions] = useState('10');
  const [duration, setDuration] = useState('3600'); // 1 hour
  const [allowBatching, setAllowBatching] = useState(false);

  // State for UI
  const [activeStep, setActiveStep] = useState<'identity' | 'deposit' | 'grant' | 'complete'>('identity');

  const handleGenerateIdentity = () => {
    generateSemaphoreForKeystore(keystoreIndex, pubKeyX, pubKeyY, proofs, positions);
  };

  const handleDeposit = () => {
    if (!poolAddress) {
      alert('Please enter a privacy pool contract address');
      return;
    }
    
    const depositAmountWei = parseEther(depositAmount);
    const depositProof = '0x'; // Simplified - in production, generate proper proof
    
    depositToPool(poolAddress as `0x${string}`, depositAmountWei, depositProof);
  };

  const handleGrantPermission = () => {
    if (!grantAppAddress) {
      alert('Please enter an app address');
      return;
    }
    
    grantAppGasPermission(
      grantAppAddress as `0x${string}`,
      BigInt(gasLimit),
      parseInt(maxTransactions),
      parseInt(duration),
      allowBatching
    );
  };

  if (!isConnected) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>🔋 Privacy Gas Manager</CardTitle>
          <CardDescription>Connect your wallet to manage privacy gas</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (!isReady) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>🔋 Privacy Gas Manager</CardTitle>
          <CardDescription>Contract addresses not configured</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>🔋 Privacy Gas Manager</CardTitle>
          <CardDescription>
            Deposit ETH to privacy pools and grant gas permissions to apps
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Status Display */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="space-y-2">
              <h4 className="font-medium">Identity Status</h4>
              <Badge variant={semaphoreCommitment ? "default" : "secondary"}>
                {semaphoreCommitment ? "Generated" : "Not Generated"}
              </Badge>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium">Gas Status</h4>
              <Badge variant={hasActivePrivacyGas ? "default" : "secondary"}>
                {hasActivePrivacyGas ? "Active" : "No Deposit"}
              </Badge>
            </div>
          </div>

          {/* Current Deposit Info */}
          {privacyGasDeposit && (
            <div className="bg-gray-50 p-4 rounded-lg mb-6">
              <h4 className="font-medium mb-2">Current Deposit</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Available Credits:</span>
                  <div>{formatEther(privacyGasDeposit[0])} ETH</div>
                </div>
                <div>
                  <span className="text-gray-600">Pool Contract:</span>
                  <div className="font-mono text-xs">{privacyGasDeposit[2]}</div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Step 1: Generate Semaphore Identity */}
      <Card>
        <CardHeader>
          <CardTitle>Step 1: Generate Privacy Identity</CardTitle>
          <CardDescription>
            Create a deterministic Semaphore identity from your keystore
          </CardDescription>
        </CardHeader>
        <CardContent>
          {semaphoreCommitment ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge>✅ Identity Generated</Badge>
              </div>
              <div className="text-sm text-gray-600">
                Commitment: <span className="font-mono">{semaphoreCommitment}</span>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                Generate a privacy identity that allows you to join privacy pools anonymously.
                This identity is derived deterministically from your keystore.
              </p>
              <Button 
                onClick={handleGenerateIdentity}
                disabled={isGenerating}
              >
                {isGenerating ? 'Generating...' : 'Generate Privacy Identity'}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Step 2: Deposit to Privacy Pool */}
      <Card>
        <CardHeader>
          <CardTitle>Step 2: Deposit to Privacy Pool</CardTitle>
          <CardDescription>
            Deposit ETH to a privacy gas pool for anonymous gas sponsorship
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!semaphoreCommitment ? (
            <div className="text-sm text-gray-500">
              Complete Step 1 first to generate your privacy identity
            </div>
          ) : hasActivePrivacyGas ? (
            <div className="flex items-center gap-2">
              <Badge>✅ Deposit Active</Badge>
              <span className="text-sm">You have active privacy gas credits</span>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Privacy Pool Contract Address
                </label>
                <Input
                  placeholder="0x..."
                  value={poolAddress}
                  onChange={(e) => setPoolAddress(e.target.value)}
                />
                <div className="text-xs text-gray-600 mt-1">
                  Address of the external prepaidgas pool contract
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">
                  Deposit Amount (ETH)
                </label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                />
              </div>
              
              <Button 
                onClick={handleDeposit}
                disabled={isDepositing || !poolAddress}
              >
                {isDepositing ? 'Depositing...' : `Deposit ${depositAmount} ETH`}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Step 3: Grant Gas Permissions */}
      <Card>
        <CardHeader>
          <CardTitle>Step 3: Grant Gas Permissions to Apps</CardTitle>
          <CardDescription>
            Allow specific apps to use your privacy gas credits
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!hasActivePrivacyGas ? (
            <div className="text-sm text-gray-500">
              Complete Step 2 first to deposit privacy gas credits
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  App Address
                </label>
                <Input
                  placeholder="0x..."
                  value={grantAppAddress}
                  onChange={(e) => setGrantAppAddress(e.target.value)}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Gas Limit per Transaction
                  </label>
                  <Input
                    type="number"
                    value={gasLimit}
                    onChange={(e) => setGasLimit(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Max Transactions
                  </label>
                  <Input
                    type="number"
                    value={maxTransactions}
                    onChange={(e) => setMaxTransactions(e.target.value)}
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">
                  Duration (seconds)
                </label>
                <Input
                  type="number"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                />
                <div className="text-xs text-gray-600 mt-1">
                  3600 = 1 hour, 86400 = 1 day
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="allowBatching"
                  checked={allowBatching}
                  onChange={(e) => setAllowBatching(e.target.checked)}
                />
                <label htmlFor="allowBatching" className="text-sm">
                  Allow batch transactions
                </label>
              </div>
              
              <Button 
                onClick={handleGrantPermission}
                disabled={isGranting || !grantAppAddress}
              >
                {isGranting ? 'Granting...' : 'Grant Gas Permission'}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Success States */}
      {generateSuccess && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <span className="text-green-600">✅</span>
              <span>Privacy identity generated successfully!</span>
            </div>
          </CardContent>
        </Card>
      )}

      {depositSuccess && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <span className="text-green-600">✅</span>
              <span>Privacy gas deposited successfully!</span>
            </div>
          </CardContent>
        </Card>
      )}

      {grantSuccess && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <span className="text-green-600">✅</span>
              <span>Gas permission granted successfully!</span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}