const fs = require("fs");
const path = require("path");
const { ethers } = require("hardhat");

async function main() {
  console.log("========================================");
  console.log("DAuth System Status Check");
  console.log("========================================\n");

  // Check if Ganache is running
  try {
    const provider = new ethers.JsonRpcProvider("http://127.0.0.1:7545");
    const network = await provider.getNetwork();
    console.log("✅ Ganache Status: RUNNING");
    console.log(`   Network ID: ${network.chainId}`);
    
    const blockNumber = await provider.getBlockNumber();
    console.log(`   Current Block: ${blockNumber}`);
  } catch (error) {
    console.log("❌ Ganache Status: NOT RUNNING");
    console.log("   Please start Ganache first!");
    return;
  }

  console.log();

  // Check if contract is deployed
  const deploymentFile = path.join(__dirname, "..", "deployments", "ganache_deployment.json");
  if (!fs.existsSync(deploymentFile)) {
    console.log("❌ Contract Status: NOT DEPLOYED");
    console.log("   Run: npm run deploy");
    return;
  }

  const deploymentInfo = JSON.parse(fs.readFileSync(deploymentFile, "utf8"));
  console.log("✅ Contract Status: DEPLOYED");
  console.log(`   Address: ${deploymentInfo.contractAddress}`);
  console.log(`   Deployed: ${deploymentInfo.deploymentTime}`);
  console.log(`   Deployer: ${deploymentInfo.deployer}`);

  console.log();

  // Check contract data
  try {
    const DAuth = await ethers.getContractFactory("DAuth");
    const dauth = DAuth.attach(deploymentInfo.contractAddress);
    
    const totalUsers = await dauth.getTotalUsers();
    const owner = await dauth.owner();
    
    console.log("📊 Contract Data:");
    console.log(`   Total Users: ${totalUsers}`);
    console.log(`   Contract Owner: ${owner}`);
  } catch (error) {
    console.log("⚠️  Contract Data: Unable to fetch");
    console.log(`   Error: ${error.message}`);
  }

  console.log();

  // Check persistence setup
  const ganacheDataDir = path.join(__dirname, "..", "ganache-data");
  if (fs.existsSync(ganacheDataDir)) {
    console.log("✅ Persistence: ENABLED");
    console.log(`   Data Directory: ${ganacheDataDir}`);
  } else {
    console.log("⚠️  Persistence: Directory not found");
    console.log("   If using CLI, data will be created on first run");
  }

  console.log();

  // Check .env file
  const envFile = path.join(__dirname, "..", ".env");
  if (fs.existsSync(envFile)) {
    console.log("✅ Environment: CONFIGURED");
    console.log(`   .env file exists`);
  } else {
    console.log("⚠️  Environment: No .env file");
    console.log("   Copy .env.example to .env if needed");
  }

  console.log("\n========================================");
  console.log("System Ready! 🚀");
  console.log("========================================");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
