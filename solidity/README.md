# DAuth - Blockchain Based Decentralized User Identity Verification System

A Hardhat project implementing a decentralized authentication system based on blockchain technology.

## Overview

DAuth is a decentralized identity verification system that allows users to authenticate themselves without relying on centralized authentication providers. The system uses Ethereum blockchain to store user credentials securely and enables trustless authentication.

## Features

- **Trustless Authentication**: Authentication verified by all participating nodes
- **Password-less Login**: Uses cryptographic signatures for authentication
- **One Account**: Single account for multiple services
- **No Credential Storage**: Third-party services don't store user credentials
- **Immutable Records**: Transaction logs stored immutably on blockchain
- **Flexible Authentication**: Multiple authentication methods supported

## Smart Contract Functions

### Main Functions

1. **createUser()**: Create a new user with username, email, password (hashed), phone, and public address
2. **validate()**: Validate user credentials using username and password
3. **isUserOfAddressCheck()**: Check if a user exists for a given address
4. **getUserByUsername()**: Retrieve user information by username
5. **getUserByAddress()**: Retrieve user information by address
6. **getTotalUsers()**: Get total number of registered users

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Ganache (for local blockchain)

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start Ganache:
   - Open Ganache application
   - Create a new workspace or use Quickstart
   - Configure RPC Server to run on `http://127.0.0.1:7545`
   - **Important**: To persist blockchain data between sessions:
     - Go to Settings > Workspace
     - Set a workspace name
     - Save the workspace
     - Ganache will now save blockchain state to disk

## Configuration

The project is configured to work with Ganache out of the box. Key configurations in `hardhat.config.js`:

- Network: Ganache
- URL: `http://127.0.0.1:7545`
- Chain ID: 1337

### Persisting Blockchain History

To ensure blockchain history persists even after Ganache stops:

1. **Use Ganache Workspaces**:
   - In Ganache, go to Workspaces
   - Create a new workspace with a name
   - Link your project's `truffle-config.js` or `hardhat.config.js`
   - Save workspace - this saves blockchain state to `~/.ganache/workspaces/`

2. **Alternative: Use Ganache CLI with Database Path**:
```bash
ganache-cli --db ./ganache-data --networkId 1337 --port 7545
```

The `--db` flag specifies where to persist blockchain data.

## Usage

### Compile Contracts

```bash
npm run compile
```

### Deploy to Ganache

Make sure Ganache is running, then:

```bash
npm run deploy
```

This will:
- Deploy the DAuth contract to your local Ganache network
- Save deployment information to `deployments/ganache_deployment.json`
- Save contract ABI to `deployments/DAuth_ABI.json`
- Create a timestamped deployment record

### Run Tests

```bash
npm test
```

### Interact with Deployed Contract

```bash
npx hardhat run scripts/interact.js --network ganache
```

This script will:
- Load the deployed contract
- Create a test user
- Verify the user
- Validate credentials
- Display user information

## Project Structure

```
solidity/
├── contracts/
│   └── DAuth.sol           # Main smart contract
├── scripts/
│   ├── deploy.js           # Deployment script
│   └── interact.js         # Interaction examples
├── test/
│   └── DAuth.test.js       # Contract tests
├── deployments/            # Deployment records (created after deploy)
├── hardhat.config.js       # Hardhat configuration
└── package.json            # Project dependencies
```

## Deployment Information

After deployment, you'll find:
- `deployments/ganache_deployment.json`: Contains contract address and deployment details
- `deployments/DAuth_ABI.json`: Contract ABI for frontend integration
- `deployments/deployment_record_[timestamp].json`: Complete deployment record including bytecode

## Security Considerations

1. **Password Hashing**: Always hash passwords using Keccak-256 before storing
2. **Owner Privileges**: Only the contract owner can create users
3. **Address Validation**: Each address can only be registered once
4. **View Functions**: Validation functions don't consume gas

## Integration with Frontend

To integrate with a web application:

1. Import the contract ABI from `deployments/DAuth_ABI.json`
2. Use the contract address from `deployments/ganache_deployment.json`
3. Connect using Web3.js or Ethers.js
4. Integrate with MetaMask for user authentication

Example:
```javascript
const contractAddress = "YOUR_CONTRACT_ADDRESS";
const contractABI = require("./deployments/DAuth_ABI.json");
const contract = new ethers.Contract(contractAddress, contractABI, signer);
```

## Research Paper Reference

This implementation is based on the research paper:
"Blockchain Based Decentralized User Identity Verification System"
by Kavita A. Sultanpure et al.

## License

MIT
