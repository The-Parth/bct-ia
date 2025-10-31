@echo off
echo ========================================
echo DAuth Hardhat Project - Setup Guide
echo ========================================
echo.
echo This project implements a Blockchain-Based Decentralized User Identity Verification System
echo.
echo Step 1: Ensure Ganache is running
echo ---------------------------------
echo Please make sure Ganache is running on http://127.0.0.1:7545
echo.
echo For GUI: Open Ganache and create/open a workspace
echo For CLI: ganache --database.dbPath ./ganache-data --chain.networkId 1337 --server.port 7545
echo.
echo Step 2: Compile the smart contract
echo ---------------------------------
echo Run: npm run compile
echo.
echo Step 3: Deploy to Ganache
echo ---------------------------------
echo Run: npm run deploy
echo.
echo Step 4: Interact with the contract
echo ---------------------------------
echo Run: npx hardhat run scripts/interact.js --network ganache
echo.
echo Step 5: Run tests (optional)
echo ---------------------------------
echo Run: npm test
echo.
echo ========================================
echo For detailed Ganache persistence setup, see GANACHE_SETUP.md
echo ========================================
pause
