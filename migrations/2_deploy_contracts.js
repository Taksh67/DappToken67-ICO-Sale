var DappToken67 = artifacts.require("./DappToken67.sol");
var DappTokenSale67 = artifacts.require("./DappTokenSale67.sol");

module.exports = function(deployer) {
  deployer.deploy(DappToken67, 1000000).then(function() {
    // Token price is 0.001 Ether
    var tokenPrice = 1000000000000000;
    return deployer.deploy(DappTokenSale67, DappToken67.address, tokenPrice);
  }).then(function() {
    // Transfer tokens to the token sale contract
    return DappToken67.deployed().then(function(tokenInstance) {
      return tokenInstance.transfer(DappTokenSale67.address, 750000);
    });
  });
};
