# DAuth - Quick Reference Guide

## 🚀 Quick Start (Windows)

### Option A: Using Ganache GUI (Easiest for persistence)

1. **Download and install Ganache**: https://trufflesuite.com/ganache/
2. **Create a workspace**:
   - Open Ganache
   - Click "New Workspace"
   - Name it "DAuth Development"
   - Set Server: 127.0.0.1:7545, Network ID: 1337
   - Click "Save Workspace"
3. **Deploy contract**:
   ```cmd
   deploy.bat
   ```

### Option B: Using Ganache CLI (Command line)

1. **Start Ganache with persistence**:
   ```cmd
   start-ganache.bat
   ```
   *(This runs Ganache in the current terminal - keep it open)*

2. **In a NEW terminal, deploy**:
   ```cmd
   cd c:\Parth\block\solidity
   deploy.bat
   ```

## 📋 Common Commands

### Compile Contract
```cmd
npm run compile
```

### Deploy to Ganache
```cmd
npm run deploy
```

### Run Tests
```cmd
npm test
```

### Interact with Deployed Contract
```cmd
npx hardhat run scripts/interact.js --network ganache
```

### Clean Build Artifacts
```cmd
npx hardhat clean
```

## 🔑 Important Files After Deployment

- `deployments/ganache_deployment.json` - Contract address and deployment info
- `deployments/DAuth_ABI.json` - Contract ABI for frontend integration
- `deployments/deployment_record_[timestamp].json` - Complete deployment record

## 🧪 Contract Functions

### Owner-Only Functions
- `createUser(username, email, password, phone, address)` - Create new user
- `transferOwnership(newOwner)` - Transfer contract ownership

### Public View Functions
- `validate(username, password)` - Validate user credentials
- `isUserOfAddressCheck(address)` - Check if address has a user
- `getUserByUsername(username)` - Get user info by username
- `getUserByAddress(address)` - Get user info by address
- `getUsernameByAddress(address)` - Get username for an address
- `getTotalUsers()` - Get total registered users

## 💡 Usage Example in JavaScript

```javascript
const { ethers } = require("hardhat");

// Get deployed contract
const deploymentInfo = require("./deployments/ganache_deployment.json");
const DAuth = await ethers.getContractFactory("DAuth");
const dauth = DAuth.attach(deploymentInfo.contractAddress);

// Hash a password
const password = ethers.keccak256(ethers.toUtf8Bytes("myPassword123"));

// Create a user (only owner can do this)
await dauth.createUser(
  "john_doe",
  "john@example.com",
  password,
  "+1234567890",
  "0x70997970C51812dc3A010C7d01b50e0d17dc79C8"
);

// Validate credentials
const isValid = await dauth.validate("john_doe", password);
console.log("Valid:", isValid);

// Check if address has a user
const hasUser = await dauth.isUserOfAddressCheck("0x70997970C51812dc3A010C7d01b50e0d17dc79C8");
console.log("Has user:", hasUser);
```

## 🔐 Security Notes

1. **Always hash passwords** before passing to contract:
   ```javascript
   const hashedPassword = ethers.keccak256(ethers.toUtf8Bytes("password"));
   ```

2. **Never commit private keys** to version control

3. **Only contract owner** can create users (admin privilege)

4. **Each address** can only be registered once

## 🗂️ Data Persistence

### Ganache GUI
- Data automatically persists in workspace
- Location: `%APPDATA%\Ganache\workspaces\`
- Just reopen the same workspace to continue

### Ganache CLI
- Data stored in `./ganache-data` folder
- Always use the same folder to maintain history
- Start with: `start-ganache.bat`

## 🐛 Troubleshooting

### "Error: Cannot find module './deployments/ganache_deployment.json'"
**Fix**: Deploy the contract first with `npm run deploy`

### "Error: network does not support ENS"
**Fix**: This is normal, ignore it. ENS is not needed for local development.

### "Error: Transaction reverted"
**Fix**: Check if you're calling a function that requires owner privileges

### Ganache shows "Invalid JSON RPC response"
**Fix**: 
1. Check if Ganache is running
2. Verify URL is `http://127.0.0.1:7545`
3. Check network ID is 1337

### Contract not found after restart
**Fix**: 
1. Ensure you're using a saved Ganache workspace
2. Check if the contract address in `deployments/` matches Ganache

## 📚 Additional Resources

- Full documentation: `README.md`
- Ganache setup guide: `GANACHE_SETUP.md`
- Smart contract: `contracts/DAuth.sol`
- Tests: `test/DAuth.test.js`

## 🎯 Project Structure

```
solidity/
├── contracts/
│   └── DAuth.sol              # Main smart contract
├── scripts/
│   ├── deploy.js              # Deployment script
│   └── interact.js            # Example interactions
├── test/
│   └── DAuth.test.js          # Unit tests
├── deployments/               # Deployment records
├── ganache-data/              # Blockchain persistence (CLI)
├── hardhat.config.js          # Hardhat configuration
├── deploy.bat                 # Quick deploy script
└── start-ganache.bat          # Start Ganache CLI
```

## 🎨 Integration with Frontend

1. Copy `deployments/DAuth_ABI.json` to your frontend project
2. Copy contract address from `deployments/ganache_deployment.json`
3. Use Web3.js or Ethers.js to interact:

```javascript
import { ethers } from 'ethers';
import DAuthABI from './DAuth_ABI.json';

const provider = new ethers.providers.Web3Provider(window.ethereum);
const signer = provider.getSigner();
const contract = new ethers.Contract(CONTRACT_ADDRESS, DAuthABI, signer);

// Now use contract.validate(), contract.getUserByAddress(), etc.
```

## 📞 Support

For issues or questions:
1. Check `GANACHE_SETUP.md` for detailed setup
2. Review test files for usage examples
3. Inspect `scripts/interact.js` for interaction patterns

---

**Happy Building! 🚀**
