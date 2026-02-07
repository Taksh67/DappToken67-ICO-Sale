const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Starting deployment...");

  // Connect to Ganache
  const provider = new ethers.JsonRpcProvider("http://127.0.0.1:7545");
  
  // Get the first account from Ganache (it should have ETH)
  const signer = await provider.getSigner(0);  // Get signer by index, not account address
  
  console.log("Using account:", await signer.getAddress());
  console.log("Account balance:", ethers.formatEther(await provider.getBalance(await signer.getAddress())), "ETH");

  // Read contract artifacts
  const DappToken67Artifact = JSON.parse(
    fs.readFileSync(path.join(__dirname, "../artifacts/contracts/DappToken67.sol/DappToken67.json"))
  );
  
  const DappTokenSale67Artifact = JSON.parse(
    fs.readFileSync(path.join(__dirname, "../artifacts/contracts/DappTokenSale67.sol/DappTokenSale67.json"))
  );

  // Deploy DappToken67 with initial supply of 1,000,000 tokens
  console.log("Deploying DappToken67...");
  const DappToken67Factory = new ethers.ContractFactory(
    DappToken67Artifact.abi, 
    DappToken67Artifact.bytecode, 
    signer
  );
  
  const dappToken = await DappToken67Factory.deploy(1000000);
  await dappToken.waitForDeployment();
  const dappTokenAddress = await dappToken.getAddress();
  console.log("DappToken67 deployed to:", dappTokenAddress);

  // Deploy DappTokenSale67
  console.log("Deploying DappTokenSale67...");
  
  // Token price is 0.001 Ether (in wei)
  const tokenPrice = ethers.parseEther("0.001");
  
  const DappTokenSale67Factory = new ethers.ContractFactory(
    DappTokenSale67Artifact.abi,
    DappTokenSale67Artifact.bytecode,
    signer
  );
  
  const tokenSale = await DappTokenSale67Factory.deploy(dappTokenAddress, tokenPrice);
  await tokenSale.waitForDeployment();
  const tokenSaleAddress = await tokenSale.getAddress();
  console.log("DappTokenSale67 deployed to:", tokenSaleAddress);

  // Transfer 750,000 tokens to the sale contract
  console.log("Transferring tokens to sale contract...");
  const transferTx = await dappToken.transfer(tokenSaleAddress, 750000);
  await transferTx.wait();
  console.log("Transferred 750,000 tokens to sale contract");

  console.log("\nDeployment Summary:");
  console.log("==================");
  console.log("DappToken67 Address:", dappTokenAddress);
  console.log("DappTokenSale67 Address:", tokenSaleAddress);
  console.log("Token Price:", ethers.formatEther(tokenPrice), "ETH");
  console.log("Tokens available for sale: 750,000");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });