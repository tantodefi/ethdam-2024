import { useContractRead, useContractWrite, useAccount, useWaitForTransaction } from 'wagmi';
import { parseAbi, keccak256, toBytes } from 'viem';
import { useState, useEffect } from 'react';

// Contract addresses - these will be set after deployment
const STEALTH_PERMISSION_REGISTRY_ADDRESS = process.env.NEXT_PUBLIC_STEALTH_PERMISSION_REGISTRY as `0x${string}`;
const VIEWING_KEY_DERIVATION_ADDRESS = process.env.NEXT_PUBLIC_VIEWING_KEY_DERIVATION as `0x${string}`;
const KEYSTORE_ADDRESS = process.env.NEXT_PUBLIC_KEYSTORE_ADDRESS as `0x${string}`;

// Validate that contract addresses are set
const validateContractAddresses = () => {
  const missing = [];
  if (!STEALTH_PERMISSION_REGISTRY_ADDRESS) missing.push('NEXT_PUBLIC_STEALTH_PERMISSION_REGISTRY');
  if (!VIEWING_KEY_DERIVATION_ADDRESS) missing.push('NEXT_PUBLIC_VIEWING_KEY_DERIVATION');
  if (!KEYSTORE_ADDRESS) missing.push('NEXT_PUBLIC_KEYSTORE_ADDRESS');
  
  if (missing.length > 0) {
    console.error('❌ Missing required environment variables:', missing.join(', '));
    console.error('Please check your .env.local file and ensure all contract addresses are set');
    return false;
  }
  
  // Validate address format
  const addresses = [
    { name: 'STEALTH_PERMISSION_REGISTRY', address: STEALTH_PERMISSION_REGISTRY_ADDRESS },
    { name: 'VIEWING_KEY_DERIVATION', address: VIEWING_KEY_DERIVATION_ADDRESS },
    { name: 'KEYSTORE_ADDRESS', address: KEYSTORE_ADDRESS }
  ];
  
  for (const { name, address } of addresses) {
    if (!address.match(/^0x[a-fA-F0-9]{40}$/)) {
      console.error(`❌ Invalid address format for ${name}:`, address);
      return false;
    }
  }
  
  return true;
};

// Complete ABIs (no placeholders)
const STEALTH_PERMISSION_REGISTRY_ABI = parseAbi([
  'function claimBasePermissions(uint256 keystoreIndex, bytes32 pubKeyX, bytes32 pubKeyY, bytes32[6] proofs, uint8[6] positions) external',
  'function grantViewingPermission(address app, uint256 keystoreIndex, bytes32 stealthSecretHash, uint256 duration, uint256 maxUses) external returns (uint256)',
  'function grantCompositePermission(address app, uint256[] permissionTypes, uint256 keystoreIndex, bytes32 stealthSecretHash, uint256 duration, uint256 maxUses) external returns (uint256)',
  'function revokePermission(uint256 grantId) external',
  'function consumePermissionUse(uint256 grantId) external',
  'function balanceOf(address account, uint256 id) external view returns (uint256)',
  'function hasBasePermissions(address user) external view returns (bool)',
  'function isGrantValid(uint256 grantId) external view returns (bool)',
  'function getAppPermissions(address app) external view returns (uint256[])',
  // Privacy Gas Functions
  'function generateSemaphoreIdentity(uint256 keystoreIndex, bytes32 pubKeyX, bytes32 pubKeyY, bytes32[6] proofs, uint8[6] positions) external returns (bytes32)',
  'function depositToPrivacyPool(address poolContract, bytes32 semaphoreCommitment, bytes depositProof) external payable',
  'function grantGasPermission(address app, uint256 gasLimit, uint256 maxTransactions, uint256 duration, bool allowBatching) external returns (uint256)',
  'function usePrivacyGas(uint256 grantId, uint256 estimatedGas, bytes32 transactionHash) external returns (bool)',
  'function getPrivacyGasDeposit(address user) external view returns (uint256, uint256, address, uint256, bool)',
  'function getGasUsageGrant(uint256 grantId) external view returns (uint256, uint256, uint256, uint256, bool)',
  'function getSemaphoreCommitment(address user) external view returns (bytes32)',
  'function hasActivePrivacyGas(address user) external view returns (bool)',
  'function permissionGrants(uint256) external view returns (bytes32 stealthSecretHash, uint256 keystoreIndex, uint256 expiresAt, uint256 usesRemaining, address grantedTo, address grantedBy, bool isActive)',
  'function compositeGrants(uint256) external view returns (uint256[] permissions, uint256 expiresAt, uint256 usesRemaining, address grantedTo, address grantedBy, bool isActive)',
  'function userHasBasePermission(address, uint256) external view returns (bool)',
  'event PermissionGranted(uint256 indexed grantId, address indexed grantedTo, address indexed grantedBy, uint256 permissionType, uint256 keystoreIndex, uint256 duration, uint256 maxUses)',
  'event PermissionRevoked(uint256 indexed grantId)',
  'event PermissionUsed(uint256 indexed grantId, address indexed user)'
]);

const VIEWING_KEY_DERIVATION_ABI = parseAbi([
  'function deriveStealthAddresses(uint256 grantId, bytes32[] randomSecrets, bytes32 stealthSecret) external returns (address[])',
  'function deriveStealthAddressWithProof(uint256 grantId, bytes32 randomSecret, bytes32 stealthSecret, bytes zkProof) external returns (address)',
  'function canDeriveAddresses(uint256 grantId, address app) external view returns (bool)',
  'function batchDeriveStealthAddresses(uint256[] grantIds, bytes32[] randomSecrets, bytes32[] stealthSecrets) external returns (address[])',
  'event StealthAddressDerived(uint256 indexed grantId, address indexed app, address stealthAddress, bytes32 stealthInit)'
]);

const KEYSTORE_ABI = parseAbi([
  'function root() external view returns (bytes32)',
  'function nextFreeSlot() external view returns (uint256)',
  'function getLeaf(uint256 index) external view returns (bytes32)',
  'function getAllLeaves() external view returns (bytes32[])',
  'function verify(bytes32 leaf, bytes32[6] proofs, uint8[6] positions) external view returns (bool)',
  'function computeLeaf(uint256 index, bytes32 pubKeyX, bytes32 pubKeyY) external view returns (bytes32)',
  'function publicKeyToAddress(bytes32 pubKeyX, bytes32 pubKeyY) external pure returns (address)'
]);

// Permission types
export const PERMISSION_TYPES = {
  VIEWING_PERMISSION: 1,
  ANALYTICS_PERMISSION: 2, 
  PROOF_PERMISSION: 3,
  RELAYER_PERMISSION: 4,
  API_PREMIUM: 5
} as const;

export interface PermissionGrant {
  stealthSecretHash: string;
  keystoreIndex: number;
  expiresAt: number;
  usesRemaining: number;
  grantedTo: string;
  grantedBy: string;
  isActive: boolean;
}

export interface CompositeGrant {
  permissions: number[];
  expiresAt: number;
  usesRemaining: number;
  grantedTo: string;
  grantedBy: string;
  isActive: boolean;
}

export const useStealthPermissions = () => {
  const { address } = useAccount();
  const [recentTxHash, setRecentTxHash] = useState<`0x${string}` | undefined>();
  const [error, setError] = useState<string | null>(null);
  
  // Check contract addresses on initialization
  useEffect(() => {
    if (!validateContractAddresses()) {
      setError('Contract addresses not properly configured. Please check your environment variables.');
    }
  }, []);

  // Check if user has base permissions
  const { data: hasBasePermissions, refetch: refetchBasePermissions } = useContractRead({
    address: STEALTH_PERMISSION_REGISTRY_ADDRESS,
    abi: STEALTH_PERMISSION_REGISTRY_ABI,
    functionName: 'hasBasePermissions',
    args: address ? [address] : undefined,
    enabled: !!address && !!STEALTH_PERMISSION_REGISTRY_ADDRESS
  });

  // Get permission balances
  const { data: viewingPermissionBalance } = useContractRead({
    address: STEALTH_PERMISSION_REGISTRY_ADDRESS,
    abi: STEALTH_PERMISSION_REGISTRY_ABI,
    functionName: 'balanceOf',
    args: address ? [address, BigInt(PERMISSION_TYPES.VIEWING_PERMISSION)] : undefined,
    enabled: !!address && !!STEALTH_PERMISSION_REGISTRY_ADDRESS
  });

  // Claim base permissions
  const { 
    data: claimData, 
    write: claimBasePermissions, 
    isLoading: isClaimingPermissions 
  } = useContractWrite({
    address: STEALTH_PERMISSION_REGISTRY_ADDRESS,
    abi: STEALTH_PERMISSION_REGISTRY_ABI,
    functionName: 'claimBasePermissions',
    onSuccess: (data) => setRecentTxHash(data.hash)
  });

  // Grant viewing permission
  const { 
    data: grantViewingData,
    write: grantViewingPermission, 
    isLoading: isGrantingPermission 
  } = useContractWrite({
    address: STEALTH_PERMISSION_REGISTRY_ADDRESS,
    abi: STEALTH_PERMISSION_REGISTRY_ABI,
    functionName: 'grantViewingPermission',
    onSuccess: (data) => setRecentTxHash(data.hash)
  });

  // Grant composite permission
  const { 
    data: grantCompositeData,
    write: grantCompositePermission, 
    isLoading: isGrantingComposite 
  } = useContractWrite({
    address: STEALTH_PERMISSION_REGISTRY_ADDRESS,
    abi: STEALTH_PERMISSION_REGISTRY_ABI,
    functionName: 'grantCompositePermission',
    onSuccess: (data) => setRecentTxHash(data.hash)
  });

  // Revoke permission
  const { 
    data: revokeData,
    write: revokePermission, 
    isLoading: isRevokingPermission 
  } = useContractWrite({
    address: STEALTH_PERMISSION_REGISTRY_ADDRESS,
    abi: STEALTH_PERMISSION_REGISTRY_ABI,
    functionName: 'revokePermission',
    onSuccess: (data) => setRecentTxHash(data.hash)
  });

  // Wait for transaction confirmation
  const { isLoading: isWaitingForTx, isSuccess: txSuccess } = useWaitForTransaction({
    hash: recentTxHash,
    enabled: !!recentTxHash
  });

  // Helper to generate stealth secret hash
  const getStealthSecretHash = (stealthSecret: string): `0x${string}` => {
    return keccak256(toBytes(stealthSecret));
  };

  return {
    // State
    hasBasePermissions: hasBasePermissions as boolean,
    viewingPermissionBalance: viewingPermissionBalance as bigint,
    
    // Actions
    claimBasePermissions: (
      keystoreIndex: number,
      pubKeyX: `0x${string}`,
      pubKeyY: `0x${string}`,
      proofs: readonly `0x${string}`[],
      positions: readonly number[]
    ) => {
      claimBasePermissions?.({
        args: [
          BigInt(keystoreIndex),
          pubKeyX,
          pubKeyY,
          proofs as readonly `0x${string}`[] & { length: 6 },
          positions as readonly number[] & { length: 6 }
        ]
      });
    },

    grantViewingPermission: (
      appAddress: `0x${string}`,
      keystoreIndex: number,
      stealthSecret: string,
      duration: number,
      maxUses: number
    ) => {
      const stealthSecretHash = getStealthSecretHash(stealthSecret);
      grantViewingPermission?.({
        args: [appAddress, BigInt(keystoreIndex), stealthSecretHash, BigInt(duration), BigInt(maxUses)]
      });
    },

    grantCompositePermission: (
      appAddress: `0x${string}`,
      permissionTypes: number[],
      keystoreIndex: number,
      stealthSecret: string,
      duration: number,
      maxUses: number
    ) => {
      const stealthSecretHash = getStealthSecretHash(stealthSecret);
      grantCompositePermission?.({
        args: [
          appAddress, 
          permissionTypes.map(p => BigInt(p)), 
          BigInt(keystoreIndex), 
          stealthSecretHash, 
          BigInt(duration), 
          BigInt(maxUses)
        ]
      });
    },

    revokePermission: (grantId: number) => {
      revokePermission?.({ args: [BigInt(grantId)] });
    },

    // Loading states
    isClaimingPermissions,
    isGrantingPermission,
    isGrantingComposite,
    isRevokingPermission,
    isWaitingForTx,
    txSuccess,

    // Utility
    refetchBasePermissions,
    getStealthSecretHash,
    
    // Contract addresses for reference
    addresses: {
      permissionRegistry: STEALTH_PERMISSION_REGISTRY_ADDRESS,
      viewingKeyDerivation: VIEWING_KEY_DERIVATION_ADDRESS,
      keystore: KEYSTORE_ADDRESS
    }
  };
};

export const useViewingKeyDerivation = () => {
  const [recentTxHash, setRecentTxHash] = useState<`0x${string}` | undefined>();

  const { 
    data: deriveData,
    write: deriveStealthAddresses, 
    isLoading: isDeriving 
  } = useContractWrite({
    address: VIEWING_KEY_DERIVATION_ADDRESS,
    abi: VIEWING_KEY_DERIVATION_ABI,
    functionName: 'deriveStealthAddresses',
    onSuccess: (data) => setRecentTxHash(data.hash)
  });

  const { 
    data: deriveWithProofData,
    write: deriveStealthAddressWithProof, 
    isLoading: isDerivingWithProof 
  } = useContractWrite({
    address: VIEWING_KEY_DERIVATION_ADDRESS,
    abi: VIEWING_KEY_DERIVATION_ABI,
    functionName: 'deriveStealthAddressWithProof',
    onSuccess: (data) => setRecentTxHash(data.hash)
  });

  const { isLoading: isWaitingForTx, isSuccess: txSuccess } = useWaitForTransaction({
    hash: recentTxHash,
    enabled: !!recentTxHash
  });

  return {
    deriveStealthAddresses: (
      grantId: number,
      randomSecrets: `0x${string}`[],
      stealthSecret: string
    ) => {
      deriveStealthAddresses?.({
        args: [BigInt(grantId), randomSecrets, stealthSecret as `0x${string}`]
      });
    },

    deriveStealthAddressWithProof: (
      grantId: number,
      randomSecret: `0x${string}`,
      stealthSecret: string,
      zkProof: `0x${string}`
    ) => {
      deriveStealthAddressWithProof?.({
        args: [BigInt(grantId), randomSecret, stealthSecret as `0x${string}`, zkProof]
      });
    },

    isDeriving,
    isDerivingWithProof,
    isWaitingForTx,
    txSuccess
  };
};

export const usePermissionGrant = (grantId: number) => {
  const { data: grantData, refetch } = useContractRead({
    address: STEALTH_PERMISSION_REGISTRY_ADDRESS,
    abi: STEALTH_PERMISSION_REGISTRY_ABI,
    functionName: 'permissionGrants',
    args: [BigInt(grantId)],
    enabled: grantId > 0 && !!STEALTH_PERMISSION_REGISTRY_ADDRESS
  });

  const { data: isValid } = useContractRead({
    address: STEALTH_PERMISSION_REGISTRY_ADDRESS,
    abi: STEALTH_PERMISSION_REGISTRY_ABI,
    functionName: 'isGrantValid',
    args: [BigInt(grantId)],
    enabled: grantId > 0 && !!STEALTH_PERMISSION_REGISTRY_ADDRESS
  });

  const grant: PermissionGrant | null = grantData ? {
    stealthSecretHash: grantData[0],
    keystoreIndex: Number(grantData[1]),
    expiresAt: Number(grantData[2]),
    usesRemaining: Number(grantData[3]),
    grantedTo: grantData[4],
    grantedBy: grantData[5],
    isActive: grantData[6]
  } : null;

  return {
    grant,
    isValid: isValid as boolean,
    refetch
  };
};

// Hook for integration with existing keystore system
export const useKeystoreIntegration = () => {
  const { address } = useAccount();

  // Get keystore root
  const { data: keystoreRoot } = useContractRead({
    address: KEYSTORE_ADDRESS,
    abi: KEYSTORE_ABI,
    functionName: 'root',
    enabled: !!KEYSTORE_ADDRESS
  });

  // Get next free slot
  const { data: nextFreeSlot } = useContractRead({
    address: KEYSTORE_ADDRESS,
    abi: KEYSTORE_ABI,
    functionName: 'nextFreeSlot',
    enabled: !!KEYSTORE_ADDRESS
  });

  // Get all leaves
  const { data: allLeaves } = useContractRead({
    address: KEYSTORE_ADDRESS,
    abi: KEYSTORE_ABI,
    functionName: 'getAllLeaves',
    enabled: !!KEYSTORE_ADDRESS
  });

  return {
    keystoreRoot: keystoreRoot as `0x${string}`,
    nextFreeSlot: nextFreeSlot as number,
    allLeaves: allLeaves as `0x${string}`[],
    isConnected: !!address,
    isReady: !!KEYSTORE_ADDRESS && !!STEALTH_PERMISSION_REGISTRY_ADDRESS
  };
};

// ====================================
// PRIVACY GAS HOOKS
// ====================================

export const usePrivacyGas = () => {
  const { address } = useAccount();
  const isReady = validateContractAddresses();

  // Generate Semaphore Identity
  const { write: generateSemaphoreIdentity, data: generateData, isLoading: isGenerating } = useContractWrite({
    address: STEALTH_PERMISSION_REGISTRY_ADDRESS,
    abi: STEALTH_PERMISSION_REGISTRY_ABI,
    functionName: 'generateSemaphoreIdentity',
  });

  const { isLoading: isWaitingForGenerate, isSuccess: generateSuccess } = useWaitForTransaction({
    hash: generateData?.hash,
  });

  // Deposit to Privacy Pool
  const { write: depositToPrivacyPool, data: depositData, isLoading: isDepositing } = useContractWrite({
    address: STEALTH_PERMISSION_REGISTRY_ADDRESS,
    abi: STEALTH_PERMISSION_REGISTRY_ABI,
    functionName: 'depositToPrivacyPool',
  });

  const { isLoading: isWaitingForDeposit, isSuccess: depositSuccess } = useWaitForTransaction({
    hash: depositData?.hash,
  });

  // Grant Gas Permission
  const { write: grantGasPermission, data: grantData, isLoading: isGranting } = useContractWrite({
    address: STEALTH_PERMISSION_REGISTRY_ADDRESS,
    abi: STEALTH_PERMISSION_REGISTRY_ABI,
    functionName: 'grantGasPermission',
  });

  const { isLoading: isWaitingForGrant, isSuccess: grantSuccess } = useWaitForTransaction({
    hash: grantData?.hash,
  });

  // Use Privacy Gas
  const { write: usePrivacyGas, data: useGasData, isLoading: isUsingGas } = useContractWrite({
    address: STEALTH_PERMISSION_REGISTRY_ADDRESS,
    abi: STEALTH_PERMISSION_REGISTRY_ABI,
    functionName: 'usePrivacyGas',
  });

  const { isLoading: isWaitingForUseGas, isSuccess: useGasSuccess } = useWaitForTransaction({
    hash: useGasData?.hash,
  });

  // Read Functions
  const { data: privacyGasDeposit } = useContractRead({
    address: STEALTH_PERMISSION_REGISTRY_ADDRESS,
    abi: STEALTH_PERMISSION_REGISTRY_ABI,
    functionName: 'getPrivacyGasDeposit',
    args: [address!],
    enabled: !!address && isReady,
  });

  const { data: semaphoreCommitment } = useContractRead({
    address: STEALTH_PERMISSION_REGISTRY_ADDRESS,
    abi: STEALTH_PERMISSION_REGISTRY_ABI,
    functionName: 'getSemaphoreCommitment',
    args: [address!],
    enabled: !!address && isReady,
  });

  const { data: hasActivePrivacyGas } = useContractRead({
    address: STEALTH_PERMISSION_REGISTRY_ADDRESS,
    abi: STEALTH_PERMISSION_REGISTRY_ABI,
    functionName: 'hasActivePrivacyGas',
    args: [address!],
    enabled: !!address && isReady,
  });

  // Helper Functions
  const generateSemaphoreForKeystore = (
    keystoreIndex: number,
    pubKeyX: `0x${string}`,
    pubKeyY: `0x${string}`,
    proofs: `0x${string}`[],
    positions: number[]
  ) => {
    if (!isReady) {
      console.error('Contract addresses not configured');
      return;
    }

    generateSemaphoreIdentity({
      args: [
        BigInt(keystoreIndex),
        pubKeyX,
        pubKeyY,
        proofs as [string, string, string, string, string, string],
        positions as [number, number, number, number, number, number]
      ]
    });
  };

  const depositToPool = (
    poolContractAddress: `0x${string}`,
    depositAmount: bigint,
    depositProof: `0x${string}`
  ) => {
    if (!isReady || !semaphoreCommitment) {
      console.error('Semaphore identity not generated or contracts not ready');
      return;
    }

    depositToPrivacyPool({
      args: [poolContractAddress, semaphoreCommitment as `0x${string}`, depositProof],
      value: depositAmount
    });
  };

  const grantAppGasPermission = (
    appAddress: `0x${string}`,
    gasLimit: bigint,
    maxTransactions: number,
    durationSeconds: number,
    allowBatching: boolean = false
  ) => {
    if (!isReady) {
      console.error('Contract addresses not configured');
      return;
    }

    grantGasPermission({
      args: [
        appAddress,
        gasLimit,
        BigInt(maxTransactions),
        BigInt(durationSeconds),
        allowBatching
      ]
    });
  };

  const spendPrivacyGas = (
    grantId: bigint,
    estimatedGas: bigint,
    transactionHash: `0x${string}`
  ) => {
    if (!isReady) {
      console.error('Contract addresses not configured');
      return;
    }

    usePrivacyGas({
      args: [grantId, estimatedGas, transactionHash]
    });
  };

  return {
    // Actions
    generateSemaphoreForKeystore,
    depositToPool,
    grantAppGasPermission,
    spendPrivacyGas,
    
    // Status
    isGenerating: isGenerating || isWaitingForGenerate,
    generateSuccess,
    isDepositing: isDepositing || isWaitingForDeposit,
    depositSuccess,
    isGranting: isGranting || isWaitingForGrant,
    grantSuccess,
    isUsingGas: isUsingGas || isWaitingForUseGas,
    useGasSuccess,
    
    // Data
    privacyGasDeposit: privacyGasDeposit as [bigint, bigint, string, bigint, boolean] | undefined,
    semaphoreCommitment: semaphoreCommitment as `0x${string}` | undefined,
    hasActivePrivacyGas: hasActivePrivacyGas as boolean | undefined,
    
    // Connection
    isConnected: !!address,
    isReady
  };
};

// Hook for reading gas usage grant details
export const useGasUsageGrant = (grantId: bigint | undefined) => {
  const isReady = validateContractAddresses();

  const { data: gasUsageGrant } = useContractRead({
    address: STEALTH_PERMISSION_REGISTRY_ADDRESS,
    abi: STEALTH_PERMISSION_REGISTRY_ABI,
    functionName: 'getGasUsageGrant',
    args: [grantId!],
    enabled: !!grantId && isReady,
  });

  return {
    gasUsageGrant: gasUsageGrant as [bigint, bigint, bigint, bigint, boolean] | undefined,
    isReady
  };
};