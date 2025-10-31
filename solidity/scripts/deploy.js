const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Starting DAuth deployment to Ganache...");

  // Get the deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  // Get account balance
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(balance), "ETH");

  // Deploy DAuth contract
  console.log("\nDeploying DAuth contract...");
  const DAuth = await hre.ethers.getContractFactory("DAuth");
  const dauth = await DAuth.deploy();

  await dauth.waitForDeployment();
  const dauthAddress = await dauth.getAddress();

  console.log("DAuth contract deployed to:", dauthAddress);
  console.log("Contract owner:", await dauth.owner());

  // Save deployment information
  const deploymentInfo = {
    network: hre.network.name,
    contractAddress: dauthAddress,
    deployer: deployer.address,
    deploymentTime: new Date().toISOString(),
    blockNumber: await hre.ethers.provider.getBlockNumber(),
    chainId: (await hre.ethers.provider.getNetwork()).chainId.toString()
  };

  // Create deployments directory if it doesn't exist
  const deploymentsDir = path.join(__dirname, "..", "deployments");
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true });
  }

  // Save deployment info to file
  const deploymentFile = path.join(deploymentsDir, `${hre.network.name}_deployment.json`);
  fs.writeFileSync(deploymentFile, JSON.stringify(deploymentInfo, null, 2));
  console.log("\nDeployment info saved to:", deploymentFile);

  // Save contract ABI
  const artifactPath = path.join(__dirname, "..", "artifacts", "contracts", "DAuth.sol", "DAuth.json");
  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
  const abiFile = path.join(deploymentsDir, "DAuth_ABI.json");
  fs.writeFileSync(abiFile, JSON.stringify(artifact.abi, null, 2));
  console.log("Contract ABI saved to:", abiFile);

  // Create a comprehensive deployment record
  const deploymentRecord = {
    ...deploymentInfo,
    abi: artifact.abi,
    bytecode: artifact.bytecode
  };
  
  const recordFile = path.join(deploymentsDir, `deployment_record_${Date.now()}.json`);
  fs.writeFileSync(recordFile, JSON.stringify(deploymentRecord, null, 2));
  console.log("Complete deployment record saved to:", recordFile);

  // Display summary
  console.log("\n========================================");
  console.log("DEPLOYMENT SUMMARY");
  console.log("========================================");
  console.log("Network:", hre.network.name);
  console.log("Contract Address:", dauthAddress);
  console.log("Deployer:", deployer.address);
  console.log("Chain ID:", deploymentInfo.chainId);
  console.log("Block Number:", deploymentInfo.blockNumber);
  console.log("========================================");
  console.log("\nDeployment completed successfully!");
  console.log("\nTo interact with the contract, use:");
  console.log(`  Contract Address: ${dauthAddress}`);
  console.log(`  Network: ${hre.network.name}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
