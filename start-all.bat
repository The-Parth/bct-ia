@echo off
echo ========================================
echo DAuth Complete System Startup
echo ========================================
echo.
echo This will start all components:
echo 1. Ganache (Blockchain)
echo 2. Backend Server
echo 3. Frontend
echo.
echo Starting Ganache...
start "Ganache" cmd /k "cd solidity && ganache --database.dbPath ./ganache-data --chain.networkId 1337 --server.port 7545 --wallet.totalAccounts 10"
echo.
timeout /t 5 /nobreak
echo.
echo Starting Backend Server...
start "Backend Server" cmd /k "cd backend && npm start"
echo.
timeout /t 3 /nobreak
echo.
echo Opening Frontend...
cd frontend
start index.html
echo.
echo ========================================
echo All services started!
echo ========================================
echo.
echo Ganache: Running on port 7545
echo Backend: http://localhost:3000
echo Frontend: Opened in browser
echo.
echo Press any key to exit this window...
echo (Services will continue running)
pause >nul
