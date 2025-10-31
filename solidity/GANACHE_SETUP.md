# Ganache Persistence Guide

## Option 1: Using Ganache GUI with Workspaces (Recommended)

### Setup Steps:

1. **Open Ganache GUI**
2. **Create/Configure Workspace**:
   - Click "New Workspace" or edit existing
   - Give it a name (e.g., "DAuth Development")
   - Go to "Server" tab:
     - Set HOSTNAME: 127.0.0.1
     - Set PORT NUMBER: 7545
     - Set NETWORK ID: 1337
   - Go to "Accounts & Keys" tab:
     - Set TOTAL ACCOUNTS TO GENERATE: 10 (or as needed)
     - You can use a specific MNEMONIC to get same accounts every time
   - Go to "Chain" tab:
     - Enable "Automine" for instant transactions
   - Click "Save Workspace"

3. **Data Persistence**:
   - Ganache GUI automatically saves workspace data in:
     - Windows: `%APPDATA%\Ganache\workspaces\`
     - macOS: `~/Library/Application Support/Ganache/workspaces/`
     - Linux: `~/.config/Ganache/workspaces/`
   - All transactions, contracts, and state are preserved
   - Simply restart the same workspace to continue

### Advantages:
- Visual interface
- Automatic persistence
- Easy to inspect transactions and blocks
- Built-in log viewer

## Option 2: Using Ganache CLI with Database

### Installation:
```bash
npm install -g ganache
```

### Start with Persistence:
```bash
ganache --database.dbPath ./ganache-data --chain.networkId 1337 --server.port 7545 --wallet.totalAccounts 10
```

### Parameters Explained:
- `--database.dbPath ./ganache-data`: Directory to store blockchain data
- `--chain.networkId 1337`: Network ID (must match hardhat.config.js)
- `--server.port 7545`: Port number
- `--wallet.totalAccounts 10`: Number of accounts to generate

### With Fixed Accounts (using mnemonic):
```bash
ganache --database.dbPath ./ganache-data --chain.networkId 1337 --server.port 7545 --wallet.mnemonic "your twelve word mnemonic phrase goes here for deterministic accounts"
```

### Advantages:
- Lightweight
- Command-line friendly
- Scriptable
- Good for CI/CD

## Option 3: Using Hardhat Network with JSON-RPC

If you want to run a persistent Hardhat node:

```bash
npx hardhat node
```

Then update `hardhat.config.js` to connect to it:
```javascript
localhost: {
  url: "http://127.0.0.1:8545"
}
```

**Note**: Hardhat node doesn't persist by default, but you can use forking for similar behavior.

## Updating Private Keys in hardhat.config.js

After setting up Ganache, update the private keys in `hardhat.config.js`:

1. In Ganache GUI: Click on the key icon next to any account to see its private key
2. In Ganache CLI: Private keys are displayed when starting
3. Copy the private keys and update `hardhat.config.js`:

```javascript
networks: {
  ganache: {
    url: "http://127.0.0.1:7545",
    accounts: [
      "0xYOUR_PRIVATE_KEY_1",
      "0xYOUR_PRIVATE_KEY_2",
      // Add more as needed
    ],
    chainId: 1337
  }
}
```

**⚠️ Security Warning**: Never commit real private keys to version control!

## Verifying Persistence

After restarting Ganache:

1. Check if deployment still exists:
```bash
npx hardhat run scripts/interact.js --network ganache
```

2. The contract should still be at the same address
3. User data should be preserved

## Troubleshooting

### Issue: "Cannot find deployment file"
**Solution**: Contract needs to be redeployed after fresh Ganache start if workspace wasn't saved

### Issue: "Invalid address" or "Contract not found"
**Solution**: Ganache blockchain was reset. Redeploy contract.

### Issue: "Nonce too high"
**Solution**: Ganache reset but hardhat cached old nonce. Clear cache:
```bash
npx hardhat clean
```

## Recommended Workflow

1. **First Time Setup**:
   - Create Ganache workspace
   - Save workspace with meaningful name
   - Deploy contract
   - Note down contract address

2. **Daily Development**:
   - Open existing Ganache workspace
   - Contract and data persist automatically
   - Continue development

3. **Testing**:
   - Use separate workspace for testing
   - Can reset test workspace without affecting development

## Backup Strategy

**Important**: Always backup your workspace data!

For Ganache GUI:
- Backup the entire workspace folder
- Export account keys and mnemonic

For Ganache CLI:
- Backup `./ganache-data` directory
- Save mnemonic phrase securely

## Quick Start Commands

```bash
# Install dependencies
npm install

# Start Ganache (CLI method with persistence)
ganache --database.dbPath ./ganache-data --chain.networkId 1337 --server.port 7545

# In another terminal:
# Compile contracts
npm run compile

# Deploy to Ganache
npm run deploy

# Interact with contract
npx hardhat run scripts/interact.js --network ganache
```

Your blockchain history will now persist across restarts! 🎉
