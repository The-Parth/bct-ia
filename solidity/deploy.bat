@echo off
echo ========================================
echo Compiling and Deploying DAuth Contract
echo ========================================
echo.
echo Step 1: Cleaning previous builds...
call npx hardhat clean
echo.
echo Step 2: Compiling smart contracts...
call npm run compile
if %ERRORLEVEL% NEQ 0 (
    echo Compilation failed!
    pause
    exit /b 1
)
echo.
echo Step 3: Deploying to Ganache...
call npm run deploy
if %ERRORLEVEL% NEQ 0 (
    echo Deployment failed! Make sure Ganache is running.
    pause
    exit /b 1
)
echo.
echo ========================================
echo Deployment successful!
echo ========================================
echo Check the deployments folder for contract details.
echo.
pause
