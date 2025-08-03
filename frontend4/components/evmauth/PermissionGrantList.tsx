import React, { useState, useEffect } from 'react';
import { usePermissionGrant, useStealthPermissions } from '../hooks/useStealthPermissions';
import { useAccount } from 'wagmi';

interface PermissionGrantItemProps {
  grantId: number;
  onRevoke?: () => void;
}

const PermissionGrantItem: React.FC<PermissionGrantItemProps> = ({ grantId, onRevoke }) => {
  const { grant, isValid } = usePermissionGrant(grantId);
  const { revokePermission, isRevokingPermission } = useStealthPermissions();

  if (!grant) {
    return <div className="text-gray-500">Loading grant #{grantId}...</div>;
  }

  const handleRevoke = () => {
    revokePermission(grantId);
    onRevoke?.();
  };

  const formatAddress = (addr: string) => 
    `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  const formatTime = (timestamp: number) => 
    new Date(timestamp * 1000).toLocaleString();

  const getStatusColor = () => {
    if (!grant.isActive) return 'text-gray-500';
    if (!isValid) return 'text-red-500';
    if (grant.usesRemaining === 0) return 'text-orange-500';
    return 'text-green-500';
  };

  const getStatusText = () => {
    if (!grant.isActive) return 'Revoked';
    if (!isValid) return 'Expired';
    if (grant.usesRemaining === 0) return 'Used Up';
    return 'Active';
  };

  return (
    <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h4 className="font-semibold text-gray-900">Grant #{grantId}</h4>
          <p className={`text-sm font-medium ${getStatusColor()}`}>
            {getStatusText()}
          </p>
        </div>
        {grant.isActive && isValid && (
          <button
            onClick={handleRevoke}
            disabled={isRevokingPermission}
            className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 disabled:opacity-50"
          >
            {isRevokingPermission ? 'Revoking...' : 'Revoke'}
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <span className="text-gray-600">Granted To:</span>
          <p className="font-mono">{formatAddress(grant.grantedTo)}</p>
        </div>
        <div>
          <span className="text-gray-600">Keystore Index:</span>
          <p>{grant.keystoreIndex}</p>
        </div>
        <div>
          <span className="text-gray-600">Uses Remaining:</span>
          <p>{grant.usesRemaining}</p>
        </div>
        <div>
          <span className="text-gray-600">Expires At:</span>
          <p>{formatTime(grant.expiresAt)}</p>
        </div>
      </div>
    </div>
  );
};

interface PermissionGrantListProps {
  userAddress?: string;
  refreshTrigger?: number;
}

export const PermissionGrantList: React.FC<PermissionGrantListProps> = ({ 
  userAddress, 
  refreshTrigger 
}) => {
  const { address } = useAccount();
  const [grantIds, setGrantIds] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const targetAddress = userAddress || address;

  // In a real implementation, you'd fetch grant IDs from the contract
  // For now, we'll simulate with some mock data
  useEffect(() => {
    const fetchGrantIds = async () => {
      setIsLoading(true);
      // This would be a contract call to get user's granted permissions
      // For demo purposes, we'll use mock data
      await new Promise(resolve => setTimeout(resolve, 1000));
      setGrantIds([6, 7, 8]); // Mock grant IDs
      setIsLoading(false);
    };

    if (targetAddress) {
      fetchGrantIds();
    }
  }, [targetAddress, refreshTrigger]);

  const handleRevokeComplete = () => {
    // Refresh the list after revocation
    // In a real app, you'd refetch from the contract
  };

  if (!targetAddress) {
    return (
      <div className="text-center py-8 text-gray-500">
        Please connect your wallet to view permissions
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p className="text-gray-500 mt-2">Loading permissions...</p>
      </div>
    );
  }

  if (grantIds.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>No permission grants found</p>
        <p className="text-sm mt-2">Grant permissions to apps to see them here</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-gray-900 mb-4">
        Active Permission Grants ({grantIds.length})
      </h3>
      
      {grantIds.map(grantId => (
        <PermissionGrantItem
          key={grantId}
          grantId={grantId}
          onRevoke={handleRevokeComplete}
        />
      ))}
    </div>
  );
};