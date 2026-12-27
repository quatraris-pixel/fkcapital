// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {MemeToken} from "./MemeToken.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title TokenFactory
 * @notice Factory for deploying MemeToken contracts via the Launchpad.
 *         Only the platform (owner) can deploy to prevent abuse.
 */
contract TokenFactory is Ownable {
    event TokenCreated(
        address indexed token,
        address indexed creator,
        string name,
        string symbol,
        uint256 totalSupply
    );

    address[] public allTokens;
    mapping(address => address[]) public tokensByCreator;

    constructor(address owner_) Ownable(owner_) {}

    function createToken(
        string calldata name_,
        string calldata symbol_,
        uint256 totalSupply_,
        uint8 decimals_,
        address creator_
    ) external onlyOwner returns (address) {
        MemeToken token = new MemeToken(
            name_,
            symbol_,
            totalSupply_,
            decimals_,
            creator_
        );

        address tokenAddr = address(token);
        allTokens.push(tokenAddr);
        tokensByCreator[creator_].push(tokenAddr);

        emit TokenCreated(tokenAddr, creator_, name_, symbol_, totalSupply_);
        return tokenAddr;
    }

    function getTokensCount() external view returns (uint256) {
        return allTokens.length;
    }

    function getCreatorTokens(address creator_) external view returns (address[] memory) {
        return tokensByCreator[creator_];
    }
}
