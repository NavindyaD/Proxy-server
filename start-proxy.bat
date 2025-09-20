@echo off
echo Starting SOCKS5 Proxy Server...
echo ================================
echo.
echo The proxy server will start and stay running.
echo Press Ctrl+C to stop the server.
echo.
echo In another terminal, run your tests:
echo   node test-client.js
echo   node test-ipinfo.js
echo   node test-auth-failure.js
echo.
pause
echo.
node proxy.js
