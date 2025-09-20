@echo off
echo Testing SOCKS5 Proxy with curl
echo ================================
echo.
echo Make sure the proxy server is running: node proxy.js
echo.
pause
echo.
echo Testing HTTP request through proxy...
curl --socks5 proxyuser:proxypass@localhost:1080 http://httpbin.org/ip
echo.
echo.
echo Testing HTTPS request to ipinfo.io through proxy...
curl --socks5 proxyuser:proxypass@localhost:1080 https://ipinfo.io
echo.
echo.
echo Test completed!
pause
