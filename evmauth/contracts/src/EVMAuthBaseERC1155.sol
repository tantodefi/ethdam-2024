// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "./EVMAuthAccessControl.sol";

/// @title EVMAuth Base ERC1155
/// @notice Base ERC1155 functionality with token metadata management
contract EVMAuthBaseERC1155 is ERC1155, EVMAuthAccessControl, ReentrancyGuard {
    
    // Token metadata
    struct TokenMetadata {
        bool active;
        bool burnable;
        bool transferable;
        uint256 createdAt;
    }
    
    mapping(uint256 => TokenMetadata) public tokenMetadata;
    uint256 public nextTokenId = 1;
    
    // Events
    event TokenCreated(uint256 indexed tokenId, bool active, bool burnable, bool transferable);
    event TokenMetadataUpdated(uint256 indexed tokenId, bool active, bool burnable, bool transferable);
    
    constructor(address initialAdmin) 
        ERC1155("https://api.evmauth.io/metadata/{id}.json")
        EVMAuthAccessControl(initialAdmin)
    {}
    
    /// @notice Create a new token type
    function createToken(
        bool active,
        bool burnable,
        bool transferable
    ) public onlyRole(TOKEN_MANAGER_ROLE) returns (uint256) {
        uint256 tokenId = nextTokenId++;
        
        tokenMetadata[tokenId] = TokenMetadata({
            active: active,
            burnable: burnable,
            transferable: transferable,
            createdAt: block.timestamp
        });
        
        emit TokenCreated(tokenId, active, burnable, transferable);
        return tokenId;
    }
    
    /// @notice Update token metadata
    function updateTokenMetadata(
        uint256 tokenId,
        bool active,
        bool burnable,
        bool transferable
    ) external onlyRole(TOKEN_MANAGER_ROLE) {
        require(tokenId < nextTokenId, "Token does not exist");
        
        tokenMetadata[tokenId].active = active;
        tokenMetadata[tokenId].burnable = burnable;
        tokenMetadata[tokenId].transferable = transferable;
        
        emit TokenMetadataUpdated(tokenId, active, burnable, transferable);
    }
    
    /// @notice Mint tokens
    function mint(
        address to,
        uint256 id,
        uint256 amount,
        bytes memory data
    ) external onlyRole(MINTER_ROLE) notBlacklisted(to) {
        require(tokenMetadata[id].active, "Token not active");
        _mint(to, id, amount, data);
    }
    
    /// @notice Batch mint tokens
    function mintBatch(
        address to,
        uint256[] memory ids,
        uint256[] memory amounts,
        bytes memory data
    ) external onlyRole(MINTER_ROLE) notBlacklisted(to) {
        for (uint256 i = 0; i < ids.length; i++) {
            require(tokenMetadata[ids[i]].active, "Token not active");
        }
        _mintBatch(to, ids, amounts, data);
    }
    
    /// @notice Burn tokens
    function burn(
        address from,
        uint256 id,
        uint256 amount
    ) external {
        require(
            from == _msgSender() || isApprovedForAll(from, _msgSender()) || hasRole(BURNER_ROLE, _msgSender()),
            "Caller is not owner nor approved nor burner"
        );
        require(tokenMetadata[id].burnable, "Token not burnable");
        _burn(from, id, amount);
    }
    
    /// @notice Override transfer functions to check transferability
    function safeTransferFrom(
        address from,
        address to,
        uint256 id,
        uint256 amount,
        bytes memory data
    ) public override notBlacklisted(to) {
        require(tokenMetadata[id].transferable, "Token not transferable");
        super.safeTransferFrom(from, to, id, amount, data);
    }
    
    function safeBatchTransferFrom(
        address from,
        address to,
        uint256[] memory ids,
        uint256[] memory amounts,
        bytes memory data
    ) public override notBlacklisted(to) {
        for (uint256 i = 0; i < ids.length; i++) {
            require(tokenMetadata[ids[i]].transferable, "Token not transferable");
        }
        super.safeBatchTransferFrom(from, to, ids, amounts, data);
    }
    
    /// @notice Check if token exists
    function exists(uint256 tokenId) public view returns (bool) {
        return tokenId < nextTokenId;
    }
    
    /// @notice Get token metadata
    function getTokenMetadata(uint256 tokenId) external view returns (TokenMetadata memory) {
        require(exists(tokenId), "Token does not exist");
        return tokenMetadata[tokenId];
    }
    
    /// @notice Support for ERC165
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC1155, AccessControlDefaultAdminRules)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}