@echo off
echo ========================================
echo DAuth System Status Check
echo ========================================
echo.
call npm run status
echo.
echo ========================================
echo Commands Available:
echo ========================================
echo.
echo npm run status    - Check system status
echo npm run compile   - Compile contracts
echo npm run deploy    - Deploy to Ganache
echo npm run interact  - Interact with contract
echo npm run test      - Run test suite
echo.
echo ========================================
pause
