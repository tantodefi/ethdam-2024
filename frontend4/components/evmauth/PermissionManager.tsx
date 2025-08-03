import React, { useState } from 'react';
import { useStealthPermissions } from '../hooks/useStealthPermissions';
import { useAccount } from 'wagmi';
import { PERMISSION_TYPES } from '../hooks/useStealthPermissions';

interface PermissionManagerProps {
  keystoreIndex: number;
  stealthSecret: string;
  onPermissionGranted?: (grantId: number) => void;
}

export const PermissionManager: React.FC<PermissionManagerProps> = ({
  keystoreIndex,
  stealthSecret,
  onPermissionGranted
}) => {
  const { address } = useAccount();
  const {
    hasBasePermissions,
    viewingPermissionBalance,
    grantViewingPermission,
    grantCompositePermission,
    isClaimingPermissions,
    isGrantingPermission,
    isGrantingComposite
  } = useStealthPermissions();

  const [appAddress, setAppAddress] = useState<string>('');
  const [duration, setDuration] = useState<number>(3600); // 1 hour default
  const [maxUses, setMaxUses] = useState<number>(10);
  const [selectedPermissions, setSelectedPermissions] = useState<number[]>([PERMISSION_TYPES.VIEWING_PERMISSION]);

  const handleGrantViewing = () => {
    if (!appAddress) {
      alert('Please enter an app address');
      return;
    }

    grantViewingPermission(
      appAddress as `0x${string}`,
      keystoreIndex,
      stealthSecret,
      duration,
      maxUses
    );
  };

  const handleGrantComposite = () => {
    if (!appAddress) {
      alert('Please enter an app address');
      return;
    }

    grantCompositePermission(
      appAddress as `0x${string}`,
      selectedPermissions,
      keystoreIndex,
      stealthSecret,
      duration,
      maxUses
    );
  };

  const permissionNames = {
    [PERMISSION_TYPES.VIEWING_PERMISSION]: 'Viewing Permission',
    [PERMISSION_TYPES.ANALYTICS_PERMISSION]: 'Analytics Permission',
    [PERMISSION_TYPES.PROOF_PERMISSION]: 'Proof Permission',
    [PERMISSION_TYPES.RELAYER_PERMISSION]: 'Relayer Permission',
    [PERMISSION_TYPES.API_PREMIUM]: 'API Premium'
  };

  if (!address) {
    return <div className="text-red-500">Please connect your wallet</div>;
  }

  if (!hasBasePermissions) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-yellow-800 mb-2">
          Base Permissions Required
        </h3>
        <p className="text-yellow-700 mb-4">
          You need to claim base permissions first by proving ownership of your keystore slot.
        </p>
        <button
          className="bg-yellow-600 text-white px-4 py-2 rounded hover:bg-yellow-700 disabled:opacity-50"
          disabled={isClaimingPermissions}
        >
          {isClaimingPermissions ? 'Claiming...' : 'Claim Base Permissions'}
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white shadow-lg rounded-lg p-6">
      <h2 className="text-2xl font-bold mb-6">Permission Manager</h2>
      
      {/* Permission Status */}
      <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded">
        <h3 className="font-semibold text-green-800">Your Permissions</h3>
        <p className="text-green-700">
          Viewing Permission Balance: {viewingPermissionBalance?.toString() || '0'}
        </p>
        <p className="text-green-700">
          Keystore Index: {keystoreIndex}
        </p>
      </div>

      {/* Grant Permission Form */}
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            App Address
          </label>
          <input
            type="text"
            value={appAddress}
            onChange={(e) => setAppAddress(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="0x..."
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Duration (seconds)
            </label>
            <input
              type="number"
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Max Uses
            </label>
            <input
              type="number"
              value={maxUses}
              onChange={(e) => setMaxUses(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Permission Type Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Permission Types
          </label>
          <div className="space-y-2">
            {Object.entries(permissionNames).map(([id, name]) => (
              <label key={id} className="flex items-center">
                <input
                  type="checkbox"
                  checked={selectedPermissions.includes(Number(id))}
                  onChange={(e) => {
                    const permId = Number(id);
                    if (e.target.checked) {
                      setSelectedPermissions([...selectedPermissions, permId]);
                    } else {
                      setSelectedPermissions(selectedPermissions.filter(p => p !== permId));
                    }
                  }}
                  className="mr-2"
                />
                {name}
              </label>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-4">
          <button
            onClick={handleGrantViewing}
            disabled={isGrantingPermission || selectedPermissions.length === 0}
            className="flex-1 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {isGrantingPermission ? 'Granting...' : 'Grant Viewing Permission'}
          </button>

          {selectedPermissions.length > 1 && (
            <button
              onClick={handleGrantComposite}
              disabled={isGrantingComposite}
              className="flex-1 bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 disabled:opacity-50"
            >
              {isGrantingComposite ? 'Granting...' : 'Grant Composite Permission'}
            </button>
          )}
        </div>
      </div>

      {/* Help Text */}
      <div className="mt-6 p-4 bg-gray-50 rounded">
        <h4 className="font-semibold text-gray-800">How it works:</h4>
        <ul className="text-sm text-gray-600 mt-2 space-y-1">
          <li>• Apps need permission grants to derive your stealth addresses</li>
          <li>• Grants are time-limited and usage-limited for security</li>
          <li>• You can revoke permissions at any time</li>
          <li>• Apps never get access to your private keys</li>
        </ul>
      </div>
    </div>
  );
};