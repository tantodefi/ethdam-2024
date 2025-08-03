// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import "./EVMAuthBaseERC1155.sol";

/// @title EVMAuth Expiring ERC1155
/// @notice Adds time-to-live functionality to tokens
contract EVMAuthExpiringERC1155 is EVMAuthBaseERC1155 {
    
    // Token expiration data
    struct ExpirationData {
        uint256 ttl;           // Time to live in seconds
        uint256 expiresAt;     // Timestamp when token expires
    }
    
    mapping(uint256 => ExpirationData) public tokenExpirations;
    mapping(uint256 => mapping(address => uint256)) public tokenMintTime;
    
    // Events
    event TokenExpired(uint256 indexed tokenId, address indexed holder);
    event TTLSet(uint256 indexed tokenId, uint256 ttl);
    
    constructor(address initialAdmin) 
        EVMAuthBaseERC1155(initialAdmin)
    {}
    
    /// @notice Create token with TTL
    function createTokenWithTTL(
        bool active,
        bool burnable,
        bool transferable,
        uint256 ttl
    ) external onlyRole(TOKEN_MANAGER_ROLE) returns (uint256) {
        uint256 tokenId = createToken(active, burnable, transferable);
        
        if (ttl > 0) {
            tokenExpirations[tokenId] = ExpirationData({
                ttl: ttl,
                expiresAt: 0  // Set when minted
            });
            emit TTLSet(tokenId, ttl);
        }
        
        return tokenId;
    }
    
    /// @notice Set TTL for existing token
    function setTTL(uint256 tokenId, uint256 ttl) external onlyRole(TOKEN_MANAGER_ROLE) {
        require(exists(tokenId), "Token does not exist");
        tokenExpirations[tokenId].ttl = ttl;
        emit TTLSet(tokenId, ttl);
    }
    
    /// @notice Override mint to set expiration time
    function mint(
        address to,
        uint256 id,
        uint256 amount,
        bytes memory data
    ) public override {
        super.mint(to, id, amount, data);
        
        if (tokenExpirations[id].ttl > 0) {
            tokenMintTime[id][to] = block.timestamp;
        }
    }
    
    /// @notice Check if token has expired for a holder
    function isExpired(uint256 tokenId, address holder) public view returns (bool) {
        if (tokenExpirations[tokenId].ttl == 0) {
            return false; // No expiration
        }
        
        uint256 mintTime = tokenMintTime[tokenId][holder];
        if (mintTime == 0) {
            return true; // Never minted or already burned
        }
        
        return block.timestamp > mintTime + tokenExpirations[tokenId].ttl;
    }
    
    /// @notice Get expiration timestamp for a holder's token
    function expirationTime(uint256 tokenId, address holder) external view returns (uint256) {
        if (tokenExpirations[tokenId].ttl == 0) {
            return type(uint256).max; // Never expires
        }
        
        uint256 mintTime = tokenMintTime[tokenId][holder];
        if (mintTime == 0) {
            return 0; // Never minted
        }
        
        return mintTime + tokenExpirations[tokenId].ttl;
    }
    
    /// @notice Burn expired tokens
    function burnExpired(address holder, uint256 tokenId) external {
        require(isExpired(tokenId, holder), "Token not expired");
        require(balanceOf(holder, tokenId) > 0, "No tokens to burn");
        
        _burn(holder, tokenId, balanceOf(holder, tokenId));
        tokenMintTime[tokenId][holder] = 0;
        
        emit TokenExpired(tokenId, holder);
    }
    
    /// @notice Override balance check to account for expiration
    function balanceOf(address account, uint256 id) public view override returns (uint256) {
        if (isExpired(id, account)) {
            return 0;
        }
        return super.balanceOf(account, id);
    }
    
    /// @notice Override transfer to check expiration
    function safeTransferFrom(
        address from,
        address to,
        uint256 id,
        uint256 amount,
        bytes memory data
    ) public override {
        require(!isExpired(id, from), "Token expired");
        super.safeTransferFrom(from, to, id, amount, data);
        
        // Update mint time for recipient
        if (tokenExpirations[id].ttl > 0) {
            tokenMintTime[id][to] = block.timestamp;
        }
    }
}