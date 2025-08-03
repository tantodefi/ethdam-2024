// SECURITY FIX: Client-side encryption for sensitive data
import { webcrypto } from 'crypto';

// Use Web Crypto API for secure encryption
const crypto = typeof window !== 'undefined' ? window.crypto : webcrypto;

export interface StealthMetaAddress {
  viewingPublicKey: string;
  spendingPublicKey: string;
  keystoreSlot: number;
  createdAt: number;
}

export interface PrivacyGasDeposit {
  semaphoreSecret: string;
  depositCoupon: string;
  gasCreditsAvailable: number;
  poolContract: string;
  depositedAt: number;
}

export interface SecureStorageData {
  stealthMetaAddress?: StealthMetaAddress;
  privacyGasDeposit?: PrivacyGasDeposit;
  permissionSalts: Record<string, string>;
  encryptedAt: number;
}

export class SecureStorageManager {
  private static readonly ALGORITHM = 'AES-GCM';
  private static readonly KEY_LENGTH = 256;
  private static readonly IV_LENGTH = 12;

  /**
   * SECURITY: Generate encryption key from user's wallet signature
   * This ensures only the user can decrypt their data
   */
  static async generateEncryptionKey(signature: string): Promise<CryptoKey> {
    const encoder = new TextEncoder();
    const data = encoder.encode(signature);
    
    // Use PBKDF2 to derive key from signature
    const baseKey = await crypto.subtle.importKey(
      'raw',
      data,
      'PBKDF2',
      false,
      ['deriveKey']
    );

    const salt = encoder.encode('evmauth-secure-storage-v1');
    
    return await crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: salt,
        iterations: 100000,
        hash: 'SHA-256'
      },
      baseKey,
      {
        name: this.ALGORITHM,
        length: this.KEY_LENGTH
      },
      false,
      ['encrypt', 'decrypt']
    );
  }

  /**
   * SECURITY: Encrypt sensitive data before storing
   */
  static async encryptData(
    data: SecureStorageData,
    encryptionKey: CryptoKey
  ): Promise<string> {
    const encoder = new TextEncoder();
    const iv = crypto.getRandomValues(new Uint8Array(this.IV_LENGTH));
    
    const encryptedData = await crypto.subtle.encrypt(
      {
        name: this.ALGORITHM,
        iv: iv
      },
      encryptionKey,
      encoder.encode(JSON.stringify(data))
    );

    // Combine IV and encrypted data
    const result = new Uint8Array(iv.length + encryptedData.byteLength);
    result.set(iv);
    result.set(new Uint8Array(encryptedData), iv.length);

    // Return as base64 string
    return btoa(String.fromCharCode(...result));
  }

  /**
   * SECURITY: Decrypt data with user's key
   */
  static async decryptData(
    encryptedString: string,
    encryptionKey: CryptoKey
  ): Promise<SecureStorageData> {
    const encryptedData = Uint8Array.from(
      atob(encryptedString),
      c => c.charCodeAt(0)
    );

    // Extract IV and encrypted content
    const iv = encryptedData.slice(0, this.IV_LENGTH);
    const data = encryptedData.slice(this.IV_LENGTH);

    const decryptedData = await crypto.subtle.decrypt(
      {
        name: this.ALGORITHM,
        iv: iv
      },
      encryptionKey,
      data
    );

    const decoder = new TextDecoder();
    return JSON.parse(decoder.decode(decryptedData));
  }

  /**
   * SECURITY: Generate commitment hash for on-chain storage
   */
  static generateCommitment(data: any, salt: string): string {
    const encoder = new TextEncoder();
    const dataString = JSON.stringify(data) + salt;
    const dataArray = encoder.encode(dataString);
    
    return crypto.subtle.digest('SHA-256', dataArray).then(hash => {
      return Array.from(new Uint8Array(hash))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
    });
  }

  /**
   * SECURITY: Store encrypted data in IPFS/local storage
   */
  static async storeSecurely(
    data: SecureStorageData,
    userSignature: string,
    storageKey: string
  ): Promise<{ commitment: string; encrypted: string }> {
    // Generate encryption key from user signature
    const encryptionKey = await this.generateEncryptionKey(userSignature);
    
    // Encrypt the data
    const encrypted = await this.encryptData(data, encryptionKey);
    
    // Generate commitment for on-chain verification
    const salt = crypto.getRandomValues(new Uint8Array(32));
    const saltHex = Array.from(salt, b => b.toString(16).padStart(2, '0')).join('');
    const commitment = await this.generateCommitment(data, saltHex);
    
    // Store encrypted data (could be IPFS, user device, etc.)
    if (typeof window !== 'undefined') {
      localStorage.setItem(`evmauth-secure-${storageKey}`, encrypted);
      localStorage.setItem(`evmauth-salt-${storageKey}`, saltHex);
    }
    
    return { commitment, encrypted };
  }

  /**
   * SECURITY: Retrieve and decrypt data
   */
  static async retrieveSecurely(
    storageKey: string,
    userSignature: string,
    expectedCommitment?: string
  ): Promise<SecureStorageData> {
    if (typeof window === 'undefined') {
      throw new Error('Storage not available in this environment');
    }

    const encrypted = localStorage.getItem(`evmauth-secure-${storageKey}`);
    const salt = localStorage.getItem(`evmauth-salt-${storageKey}`);
    
    if (!encrypted || !salt) {
      throw new Error('No stored data found');
    }

    // Generate decryption key
    const encryptionKey = await this.generateEncryptionKey(userSignature);
    
    // Decrypt data
    const data = await this.decryptData(encrypted, encryptionKey);
    
    // Verify integrity if commitment provided
    if (expectedCommitment) {
      const actualCommitment = await this.generateCommitment(data, salt);
      if (actualCommitment !== expectedCommitment) {
        throw new Error('Data integrity check failed - possible tampering');
      }
    }
    
    return data;
  }

  /**
   * SECURITY: Clear sensitive data from storage
   */
  static clearSecureStorage(storageKey: string): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(`evmauth-secure-${storageKey}`);
      localStorage.removeItem(`evmauth-salt-${storageKey}`);
    }
  }

  /**
   * SECURITY: Generate random salt for commitments
   */
  static generateSalt(): string {
    const salt = crypto.getRandomValues(new Uint8Array(32));
    return Array.from(salt, b => b.toString(16).padStart(2, '0')).join('');
  }

  /**
   * UTILITY: Create keystore commitment without revealing slot
   */
  static async createKeystoreCommitment(
    keystoreSlot: number,
    userAddress: string,
    timestamp?: number
  ): Promise<{ commitment: string; salt: string }> {
    const salt = this.generateSalt();
    const ts = timestamp || Date.now();
    
    const commitment = await this.generateCommitment({
      keystoreSlot,
      userAddress,
      timestamp: ts
    }, salt);
    
    return { commitment, salt };
  }

  /**
   * UTILITY: Create app commitment for anonymous permission granting
   */
  static async createAppCommitment(
    appAddress: string,
    requestId: string
  ): Promise<{ commitment: string; salt: string }> {
    const salt = this.generateSalt();
    
    const commitment = await this.generateCommitment({
      appAddress,
      requestId,
      timestamp: Date.now()
    }, salt);
    
    return { commitment, salt };
  }

  /**
   * UTILITY: Create semaphore commitment for privacy gas
   */
  static async createSemaphoreCommitment(
    semaphoreSecret: string,
    keystoreSlot: number
  ): Promise<{ commitment: string; salt: string }> {
    const salt = this.generateSalt();
    
    const commitment = await this.generateCommitment({
      semaphoreSecret,
      keystoreSlot,
      timestamp: Date.now()
    }, salt);
    
    return { commitment, salt };
  }
}

// Export types for use in other components
export type { StealthMetaAddress, PrivacyGasDeposit, SecureStorageData };