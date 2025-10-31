@echo off
echo ========================================
echo Starting DAuth Backend Server
echo ========================================
echo.
echo Make sure Ganache is running on port 7545
echo.
cd backend
echo Starting server...
echo.
node server.js
