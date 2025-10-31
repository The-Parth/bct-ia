@echo off
echo ========================================
echo Starting DAuth Development Environment
echo ========================================
echo.
echo Checking if Ganache CLI is installed...
where ganache >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Ganache CLI not found. Installing globally...
    call npm install -g ganache
)
echo.
echo Starting Ganache with persistent storage...
echo Data will be stored in: ./ganache-data
echo.
echo Press Ctrl+C to stop Ganache
echo ========================================
echo.
ganache --database.dbPath ./ganache-data --chain.networkId 1337 --server.port 7545 --wallet.totalAccounts 10
