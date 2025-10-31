const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  // Read the latest deployment
  const deploymentsDir = path.join(__dirname, "..", "deployments");
  const deploymentFile = path.join(deploymentsDir, "ganache_deployment.json");

  if (!fs.existsSync(deploymentFile)) {
    console.error("No deployment found. Please deploy the contract first.");
    process.exit(1);
  }

  const deploymentInfo = JSON.parse(fs.readFileSync(deploymentFile, "utf8"));
  console.log("Loaded deployment from:", deploymentFile);
  console.log("Contract Address:", deploymentInfo.contractAddress);

  // Get the contract
  const DAuth = await hre.ethers.getContractFactory("DAuth");
  const dauth = DAuth.attach(deploymentInfo.contractAddress);

  // Get signer
  const [owner] = await hre.ethers.getSigners();
  console.log("\nInteracting with contract as:", owner.address);

  // Example: Create a test user
  console.log("\nCreating test user...");
  
  const testUser = {
    username: "testuser1",
    email: "test@example.com",
    password: hre.ethers.keccak256(hre.ethers.toUtf8Bytes("securePassword123")), // Hashed password
    phone: "+1234567890",
    address: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8" // Example address
  };

  try {
    const tx = await dauth.createUser(
      testUser.username,
      testUser.email,
      testUser.password,
      testUser.phone,
      testUser.address
    );
    
    await tx.wait();
    console.log("User created successfully!");
    console.log("Transaction hash:", tx.hash);

    // Verify user exists
    console.log("\nVerifying user...");
    const isUser = await dauth.isUserOfAddressCheck(testUser.address);
    console.log("User exists for address:", isUser);

    // Get user info
    const userInfo = await dauth.getUserByUsername(testUser.username);
    console.log("\nUser Information:");
    console.log("  Username:", userInfo[0]);
    console.log("  Email:", userInfo[1]);
    console.log("  Phone:", userInfo[2]);
    console.log("  Address:", userInfo[3]);
    console.log("  Created At:", new Date(Number(userInfo[4]) * 1000).toISOString());

    // Validate credentials
    console.log("\nValidating credentials...");
    const isValid = await dauth.validate(testUser.username, testUser.password);
    console.log("Credentials valid:", isValid);

    // Get total users
    const totalUsers = await dauth.getTotalUsers();
    console.log("\nTotal registered users:", totalUsers.toString());

  } catch (error) {
    if (error.message.includes("User already exists")) {
      console.log("User already exists. Fetching existing user info...");
      
      // Get user info
      const userInfo = await dauth.getUserByUsername(testUser.username);
      console.log("\nExisting User Information:");
      console.log("  Username:", userInfo[0]);
      console.log("  Email:", userInfo[1]);
      console.log("  Phone:", userInfo[2]);
      console.log("  Address:", userInfo[3]);
      console.log("  Created At:", new Date(Number(userInfo[4]) * 1000).toISOString());
    } else {
      console.error("Error:", error.message);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
