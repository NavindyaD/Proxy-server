@echo off
echo SOCKS5 Proxy Test Suite
echo =======================
echo.
echo Make sure the proxy server is running first!
echo Run: start-proxy.bat in another terminal
echo.
pause
echo.
echo Running all tests...
echo.
echo 1. Basic functionality test...
node test-client.js
echo.
echo 2. ipinfo.io test...
node test-ipinfo.js
echo.
echo 3. Authentication failure test...
node test-auth-failure.js
echo.
echo 4. Invalid target test...
node test-invalid-target.js
echo.
echo All tests completed!
echo Check connections.log for detailed logs.
pause
