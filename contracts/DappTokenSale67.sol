pragma solidity ^0.4.24;

import "./DappToken67.sol";

contract DappTokenSale67{

    address admin;
    DappToken67 public tokenContract;
    uint256 public tokenPrice;
    uint256 public tokensSold;

    event Sell(address _buyer, uint256 _amount);

    function DappTokenSale67(DappToken67 _tokenContract, uint256 _tokenPrice) public{
        //Assign an admin
        admin = msg.sender;

        //Token contract
        tokenContract = _tokenContract;

        //Token Price
        tokenPrice = _tokenPrice;
    }

    //multiply
    function multiply(uint x, uint y) internal pure returns (uint z)
    {
        require( y==0 || (z=x*y) / y==x);
    }

    //Buy Tokens
    function buyTokens(uint256 _numberOfTokens) public payable{

        //Require that value is equal to tokens
        require(msg.value == multiply(_numberOfTokens, tokenPrice));

        //Require that the contract has enough tokens
        require(tokenContract.balanceOf(this) >= _numberOfTokens);

        //Require that a transfer is successful
        require(tokenContract.transfer(msg.sender, _numberOfTokens));

        //Keep track of tokensSold
        tokensSold += _numberOfTokens;
        
        //Trigger Sell Event
        emit Sell(msg.sender, _numberOfTokens);
    }

    //Ending Token DappTokenSale67
    function endSale() public{
        //Require admin
        require(msg.sender==admin);
        
        //Transfer remaining dapp tokens to admin
        require(tokenContract.transfer(admin, tokenContract.balanceOf(this)));
        
        //Destroy contract
        selfdestruct(admin);
    
    }
}