// SECURITY FIX: Secure permission hooks using commitment-based storage
import { useContractRead, useContractWrite, useAccount, useSignMessage } from 'wagmi';
import { parseAbi } from 'viem';
import { useState, useCallback, useEffect } from 'react';
import { SecureStorageManager, type SecureStorageData, type StealthMetaAddress, type PrivacyGasDeposit } from '../utils/secureStorage';

// SECURE ABIs - Updated for commitment-based functions
const SECURE_STEALTH_PERMISSION_REGISTRY_ABI = parseAbi([
  // SECURE: Claim permissions with commitment proof
  'function claimBasePermissionsSecure(bytes32 keystoreCommitment, bytes zkProof, bytes32 salt) external',
  
  // SECURE: Grant permissions with commitments
  'function grantPermissionSecure(bytes32 appCommitment, uint256[] permissionTypes, uint256 duration, uint256 maxUses, bytes32 keystoreCommitment, bytes32 secretCommitment) external returns (uint256)',
  
  // SECURE: Use permissions with commitment verification
  'function usePermissionSecure(uint256 grantId, bytes appProof, bytes keystoreProof) external returns (bytes32)',
  
  // SECURE: Setup privacy gas with commitments
  'function setupPrivacyGasSecure(bytes32 semaphoreCommitment, bytes32 depositCommitment, bytes32 poolCommitment, bytes32 keystoreCommitment) external',
  
  // SECURE: Use privacy gas with ZK proofs
  'function usePrivacyGasSecure(bytes32 semaphoreCommitment, bytes gasProof, bytes spendingProof, uint256 gasAmount) external returns (bool)',
  
  // SECURE: Read-only commitment verification
  'function isValidCommitment(bytes32 commitment) external view returns (bool)',
  'function isValidSemaphoreCommitment(bytes32 commitment) external view returns (bool)',
  
  // SECURE: Standard ERC1155 functions (for base permission tokens)
  'function balanceOf(address account, uint256 id) external view returns (uint256)',
  'function mint(address to, uint256 id, uint256 amount, bytes data) external'
]);

// Contract addresses for secure implementation
const SECURE_STEALTH_PERMISSION_REGISTRY_ADDRESS = process.env.NEXT_PUBLIC_SECURE_STEALTH_PERMISSION_REGISTRY as `0x${string}`;

export interface SecurePermissionGrant {
  grantId: number;
  keystoreCommitment: string;
  secretCommitment: string;
  appCommitment: string;
  permissionTypes: number[];
  expiresAt: number;
  usesRemaining: number;
  isActive: boolean;
  // NOTE: NO direct addresses or sensitive data stored
}

export const useSecureStealthPermissions = () => {
  const { address } = useAccount();
  const { signMessage } = useSignMessage();
  
  // Local state for encrypted data
  const [encryptedData, setEncryptedData] = useState<SecureStorageData | null>(null);
  const [keystoreCommitment, setKeystoreCommitment] = useState<string>('');
  const [isInitialized, setIsInitialized] = useState(false);

  // SECURITY: Load encrypted data on component mount
  useEffect(() => {
    if (address && !isInitialized) {
      loadSecureData();
    }
  }, [address, isInitialized]);

  // SECURITY: Load encrypted data from secure storage
  const loadSecureData = useCallback(async () => {
    if (!address) return;

    try {
      // Get user's signature for encryption key
      const message = `Load EVMAuth secure data for ${address}`;
      const signature = await signMessage({ message });
      
      if (signature) {
        const data = await SecureStorageManager.retrieveSecurely(
          address,
          signature
        );
        setEncryptedData(data);
        setIsInitialized(true);
      }
    } catch (error) {
      console.log('No existing secure data found, will create new');
      setIsInitialized(true);
    }
  }, [address, signMessage]);

  // SECURITY: Save encrypted data to secure storage
  const saveSecureData = useCallback(async (data: SecureStorageData) => {
    if (!address) return;

    try {
      const message = `Save EVMAuth secure data for ${address}`;
      const signature = await signMessage({ message });
      
      if (signature) {
        const { commitment, encrypted } = await SecureStorageManager.storeSecurely(
          data,
          signature,
          address
        );
        
        setEncryptedData(data);
        return commitment;
      }
    } catch (error) {
      console.error('Failed to save secure data:', error);
      throw error;
    }
  }, [address, signMessage]);

  // Check if user has valid keystore commitment
  const { data: hasValidCommitment, refetch: refetchCommitment } = useContractRead({
    address: SECURE_STEALTH_PERMISSION_REGISTRY_ADDRESS,
    abi: SECURE_STEALTH_PERMISSION_REGISTRY_ABI,
    functionName: 'isValidCommitment',
    args: keystoreCommitment ? [keystoreCommitment as `0x${string}`] : undefined,
    enabled: !!keystoreCommitment
  });

  // Get base permission balance (still uses standard ERC1155)
  const { data: viewingPermissionBalance } = useContractRead({
    address: SECURE_STEALTH_PERMISSION_REGISTRY_ADDRESS,
    abi: SECURE_STEALTH_PERMISSION_REGISTRY_ABI,
    functionName: 'balanceOf',
    args: address ? [address, 1n] : undefined, // 1 = VIEWING_PERMISSION
    enabled: !!address
  });

  // SECURE: Claim base permissions with commitment
  const { write: claimBasePermissionsSecure, isLoading: isClaimingPermissions } = useContractWrite({
    address: SECURE_STEALTH_PERMISSION_REGISTRY_ADDRESS,
    abi: SECURE_STEALTH_PERMISSION_REGISTRY_ABI,
    functionName: 'claimBasePermissionsSecure'
  });

  // SECURE: Grant permission with commitments
  const { write: grantPermissionSecure, isLoading: isGrantingPermission } = useContractWrite({
    address: SECURE_STEALTH_PERMISSION_REGISTRY_ADDRESS,
    abi: SECURE_STEALTH_PERMISSION_REGISTRY_ABI,
    functionName: 'grantPermissionSecure'
  });

  // SECURE: Setup privacy gas with commitments
  const { write: setupPrivacyGasSecure, isLoading: isSettingUpPrivacyGas } = useContractWrite({
    address: SECURE_STEALTH_PERMISSION_REGISTRY_ADDRESS,
    abi: SECURE_STEALTH_PERMISSION_REGISTRY_ABI,
    functionName: 'setupPrivacyGasSecure'
  });

  // SECURE: Use privacy gas with ZK proofs
  const { write: usePrivacyGasSecure, isLoading: isUsingPrivacyGas } = useContractWrite({
    address: SECURE_STEALTH_PERMISSION_REGISTRY_ADDRESS,
    abi: SECURE_STEALTH_PERMISSION_REGISTRY_ABI,
    functionName: 'usePrivacyGasSecure'
  });

  // HELPER: Initialize keystore commitment securely
  const initializeKeystoreCommitment = useCallback(async (
    keystoreSlot: number,
    publicKeys: { x: string; y: string }
  ) => {
    if (!address) throw new Error('No wallet connected');

    try {
      // Create keystore commitment without revealing slot
      const { commitment, salt } = await SecureStorageManager.createKeystoreCommitment(
        keystoreSlot,
        address
      );

      // Store commitment data securely
      const secureData: SecureStorageData = {
        stealthMetaAddress: {
          viewingPublicKey: publicKeys.x,
          spendingPublicKey: publicKeys.y,
          keystoreSlot,
          createdAt: Date.now()
        },
        permissionSalts: {
          keystore: salt
        },
        encryptedAt: Date.now()
      };

      await saveSecureData(secureData);
      setKeystoreCommitment(commitment);

      return { commitment, salt };
    } catch (error) {
      console.error('Failed to initialize keystore commitment:', error);
      throw error;
    }
  }, [address, saveSecureData]);

  // HELPER: Claim base permissions securely
  const claimBasePermissions = useCallback(async (
    keystoreSlot: number,
    publicKeys: { x: string; y: string },
    zkProof: string
  ) => {
    if (!claimBasePermissionsSecure) throw new Error('Contract write not available');

    try {
      // Initialize keystore commitment
      const { commitment, salt } = await initializeKeystoreCommitment(keystoreSlot, publicKeys);

      // Claim permissions with commitment
      claimBasePermissionsSecure({
        args: [
          commitment as `0x${string}`,
          zkProof as `0x${string}`,
          salt as `0x${string}`
        ]
      });

      return commitment;
    } catch (error) {
      console.error('Failed to claim base permissions:', error);
      throw error;
    }
  }, [claimBasePermissionsSecure, initializeKeystoreCommitment]);

  // HELPER: Grant viewing permission securely
  const grantViewingPermission = useCallback(async (
    appAddress: string,
    duration: number,
    maxUses: number,
    stealthSecret: string
  ) => {
    if (!grantPermissionSecure || !encryptedData?.stealthMetaAddress) {
      throw new Error('Not properly initialized');
    }

    try {
      // Create app commitment for privacy
      const requestId = `viewing-${Date.now()}`;
      const { commitment: appCommitment, salt: appSalt } = await SecureStorageManager.createAppCommitment(
        appAddress,
        requestId
      );

      // Create secret commitment
      const secretSalt = SecureStorageManager.generateSalt();
      const secretCommitment = await SecureStorageManager.generateCommitment(
        { stealthSecret, requestId },
        secretSalt
      );

      // Update stored data with new salts
      const updatedData: SecureStorageData = {
        ...encryptedData,
        permissionSalts: {
          ...encryptedData.permissionSalts,
          [`app-${appAddress}`]: appSalt,
          [`secret-${requestId}`]: secretSalt
        }
      };
      
      await saveSecureData(updatedData);

      // Grant permission with commitments
      grantPermissionSecure({
        args: [
          appCommitment as `0x${string}`,
          [1n], // VIEWING_PERMISSION
          BigInt(duration),
          BigInt(maxUses),
          keystoreCommitment as `0x${string}`,
          secretCommitment as `0x${string}`
        ]
      });

      return { appCommitment, secretCommitment };
    } catch (error) {
      console.error('Failed to grant viewing permission:', error);
      throw error;
    }
  }, [grantPermissionSecure, encryptedData, keystoreCommitment, saveSecureData]);

  // HELPER: Setup privacy gas securely
  const setupPrivacyGas = useCallback(async (
    semaphoreSecret: string,
    depositCoupon: string,
    gasAmount: number,
    poolContract: string
  ) => {
    if (!setupPrivacyGasSecure || !encryptedData?.stealthMetaAddress) {
      throw new Error('Not properly initialized');
    }

    try {
      // Create semaphore commitment
      const { commitment: semaphoreCommitment, salt: semaphoreSalt } = 
        await SecureStorageManager.createSemaphoreCommitment(
          semaphoreSecret,
          encryptedData.stealthMetaAddress.keystoreSlot
        );

      // Create deposit commitment
      const depositSalt = SecureStorageManager.generateSalt();
      const depositCommitment = await SecureStorageManager.generateCommitment(
        { depositCoupon, poolContract, gasAmount },
        depositSalt
      );

      // Create pool commitment
      const poolSalt = SecureStorageManager.generateSalt();
      const poolCommitment = await SecureStorageManager.generateCommitment(
        { poolContract },
        poolSalt
      );

      // Store privacy gas data securely
      const updatedData: SecureStorageData = {
        ...encryptedData,
        privacyGasDeposit: {
          semaphoreSecret,
          depositCoupon,
          gasCreditsAvailable: gasAmount,
          poolContract,
          depositedAt: Date.now()
        },
        permissionSalts: {
          ...encryptedData.permissionSalts,
          semaphore: semaphoreSalt,
          deposit: depositSalt,
          pool: poolSalt
        }
      };

      await saveSecureData(updatedData);

      // Setup privacy gas on-chain with commitments
      setupPrivacyGasSecure({
        args: [
          semaphoreCommitment as `0x${string}`,
          depositCommitment as `0x${string}`,
          poolCommitment as `0x${string}`,
          keystoreCommitment as `0x${string}`
        ]
      });

      return { semaphoreCommitment, depositCommitment, poolCommitment };
    } catch (error) {
      console.error('Failed to setup privacy gas:', error);
      throw error;
    }
  }, [setupPrivacyGasSecure, encryptedData, keystoreCommitment, saveSecureData]);

  // HELPER: Use privacy gas securely
  const usePrivacyGas = useCallback(async (
    gasAmount: number,
    gasProof: string,
    spendingProof: string
  ) => {
    if (!usePrivacyGasSecure || !encryptedData?.privacyGasDeposit) {
      throw new Error('Privacy gas not setup');
    }

    try {
      // Get semaphore commitment from stored data
      const { commitment: semaphoreCommitment } = await SecureStorageManager.createSemaphoreCommitment(
        encryptedData.privacyGasDeposit.semaphoreSecret,
        encryptedData.stealthMetaAddress!.keystoreSlot
      );

      // Use privacy gas with ZK proofs
      usePrivacyGasSecure({
        args: [
          semaphoreCommitment as `0x${string}`,
          gasProof as `0x${string}`,
          spendingProof as `0x${string}`,
          BigInt(gasAmount)
        ]
      });

      return semaphoreCommitment;
    } catch (error) {
      console.error('Failed to use privacy gas:', error);
      throw error;
    }
  }, [usePrivacyGasSecure, encryptedData]);

  // HELPER: Clear all secure data (emergency)
  const clearSecureData = useCallback(() => {
    if (address) {
      SecureStorageManager.clearSecureStorage(address);
      setEncryptedData(null);
      setKeystoreCommitment('');
      setIsInitialized(false);
    }
  }, [address]);

  return {
    // State
    isInitialized,
    encryptedData,
    keystoreCommitment,
    hasValidCommitment,
    viewingPermissionBalance,

    // Actions
    claimBasePermissions,
    grantViewingPermission,
    setupPrivacyGas,
    usePrivacyGas,
    clearSecureData,
    loadSecureData,

    // Loading states
    isClaimingPermissions,
    isGrantingPermission,
    isSettingUpPrivacyGas,
    isUsingPrivacyGas,

    // Refresh functions
    refetchCommitment
  };
};

// Export types
export type { SecurePermissionGrant, SecureStorageData, StealthMetaAddress, PrivacyGasDeposit };