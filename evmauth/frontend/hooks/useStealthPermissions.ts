import { useContractRead, useContractWrite, useAccount } from 'wagmi';
import { parseAbi } from 'viem';

// ABIs for the contracts
const STEALTH_PERMISSION_REGISTRY_ABI = parseAbi([
  'function claimBasePermissions(uint256 keystoreIndex, bytes32 pubKeyX, bytes32 pubKeyY, bytes32[6] proofs, uint8[6] positions) external',
  'function grantViewingPermission(address app, uint256 keystoreIndex, bytes32 stealthSecretHash, uint256 duration, uint256 maxUses) external returns (uint256)',
  'function grantCompositePermission(address app, uint256[] permissionTypes, uint256 keystoreIndex, bytes32 stealthSecretHash, uint256 duration, uint256 maxUses) external returns (uint256)',
  'function revokePermission(uint256 grantId) external',
  'function balanceOf(address account, uint256 id) external view returns (uint256)',
  'function hasBasePermissions(address user) external view returns (bool)',
  'function isGrantValid(uint256 grantId) external view returns (bool)',
  'function getAppPermissions(address app) external view returns (uint256[])',
  'function permissionGrants(uint256) external view returns (bytes32 stealthSecretHash, uint256 keystoreIndex, uint256 expiresAt, uint256 usesRemaining, address grantedTo, address grantedBy, bool isActive)'
]);

const VIEWING_KEY_DERIVATION_ABI = parseAbi([
  'function deriveStealthAddresses(uint256 grantId, bytes32[] randomSecrets, bytes32 stealthSecret) external returns (address[])',
  'function deriveStealthAddressWithProof(uint256 grantId, bytes32 randomSecret, bytes32 stealthSecret, bytes zkProof) external returns (address)',
  'function canDeriveAddresses(uint256 grantId, address app) external view returns (bool)'
]);

// Contract addresses (these would be set after deployment)
const STEALTH_PERMISSION_REGISTRY_ADDRESS = process.env.NEXT_PUBLIC_STEALTH_PERMISSION_REGISTRY as `0x${string}`;
const VIEWING_KEY_DERIVATION_ADDRESS = process.env.NEXT_PUBLIC_VIEWING_KEY_DERIVATION as `0x${string}`;

export interface PermissionGrant {
  stealthSecretHash: string;
  keystoreIndex: number;
  expiresAt: number;
  usesRemaining: number;
  grantedTo: string;
  grantedBy: string;
  isActive: boolean;
}

export const useStealthPermissions = () => {
  const { address } = useAccount();

  // Check if user has base permissions
  const { data: hasBasePermissions, refetch: refetchBasePermissions } = useContractRead({
    address: STEALTH_PERMISSION_REGISTRY_ADDRESS,
    abi: STEALTH_PERMISSION_REGISTRY_ABI,
    functionName: 'hasBasePermissions',
    args: address ? [address] : undefined,
    enabled: !!address
  });

  // Get viewing permission balance
  const { data: viewingPermissionBalance } = useContractRead({
    address: STEALTH_PERMISSION_REGISTRY_ADDRESS,
    abi: STEALTH_PERMISSION_REGISTRY_ABI,
    functionName: 'balanceOf',
    args: address ? [address, 1n] : undefined, // 1 = VIEWING_PERMISSION
    enabled: !!address
  });

  // Claim base permissions
  const { write: claimBasePermissions, isLoading: isClaimingPermissions } = useContractWrite({
    address: STEALTH_PERMISSION_REGISTRY_ADDRESS,
    abi: STEALTH_PERMISSION_REGISTRY_ABI,
    functionName: 'claimBasePermissions'
  });

  // Grant viewing permission
  const { write: grantViewingPermission, isLoading: isGrantingPermission } = useContractWrite({
    address: STEALTH_PERMISSION_REGISTRY_ADDRESS,
    abi: STEALTH_PERMISSION_REGISTRY_ABI,
    functionName: 'grantViewingPermission'
  });

  // Grant composite permission
  const { write: grantCompositePermission, isLoading: isGrantingComposite } = useContractWrite({
    address: STEALTH_PERMISSION_REGISTRY_ADDRESS,
    abi: STEALTH_PERMISSION_REGISTRY_ABI,
    functionName: 'grantCompositePermission'
  });

  // Revoke permission
  const { write: revokePermission, isLoading: isRevokingPermission } = useContractWrite({
    address: STEALTH_PERMISSION_REGISTRY_ADDRESS,
    abi: STEALTH_PERMISSION_REGISTRY_ABI,
    functionName: 'revokePermission'
  });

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
      stealthSecretHash: `0x${string}`,
      duration: number,
      maxUses: number
    ) => {
      grantViewingPermission?.({
        args: [appAddress, BigInt(keystoreIndex), stealthSecretHash, BigInt(duration), BigInt(maxUses)]
      });
    },

    grantCompositePermission: (
      appAddress: `0x${string}`,
      permissionTypes: number[],
      keystoreIndex: number,
      stealthSecretHash: `0x${string}`,
      duration: number,
      maxUses: number
    ) => {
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

    // Utility
    refetchBasePermissions
  };
};

export const useViewingKeyDerivation = () => {
  const { write: deriveStealthAddresses, isLoading: isDeriving } = useContractWrite({
    address: VIEWING_KEY_DERIVATION_ADDRESS,
    abi: VIEWING_KEY_DERIVATION_ABI,
    functionName: 'deriveStealthAddresses'
  });

  const { write: deriveStealthAddressWithProof, isLoading: isDerivingWithProof } = useContractWrite({
    address: VIEWING_KEY_DERIVATION_ADDRESS,
    abi: VIEWING_KEY_DERIVATION_ABI,
    functionName: 'deriveStealthAddressWithProof'
  });

  return {
    deriveStealthAddresses: (
      grantId: number,
      randomSecrets: `0x${string}`[],
      stealthSecret: `0x${string}`
    ) => {
      deriveStealthAddresses?.({
        args: [BigInt(grantId), randomSecrets, stealthSecret]
      });
    },

    deriveStealthAddressWithProof: (
      grantId: number,
      randomSecret: `0x${string}`,
      stealthSecret: `0x${string}`,
      zkProof: `0x${string}`
    ) => {
      deriveStealthAddressWithProof?.({
        args: [BigInt(grantId), randomSecret, stealthSecret, zkProof]
      });
    },

    isDeriving,
    isDerivingWithProof
  };
};

export const usePermissionGrant = (grantId: number) => {
  const { data: grantData, refetch } = useContractRead({
    address: STEALTH_PERMISSION_REGISTRY_ADDRESS,
    abi: STEALTH_PERMISSION_REGISTRY_ABI,
    functionName: 'permissionGrants',
    args: [BigInt(grantId)],
    enabled: grantId > 0
  });

  const { data: isValid } = useContractRead({
    address: STEALTH_PERMISSION_REGISTRY_ADDRESS,
    abi: STEALTH_PERMISSION_REGISTRY_ABI,
    functionName: 'isGrantValid',
    args: [BigInt(grantId)],
    enabled: grantId > 0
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