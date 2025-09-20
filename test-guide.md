# SOCKS5 Proxy Testing Guide

## 🚀 Quick Start Testing

### Method 1: Basic Test (Recommended)
```bash
# Terminal 1: Start the proxy server
node proxy.js

# Terminal 2: Run the test client
node test-client.js
```

**Expected Output:**
- Proxy server shows connection logs
- Test client successfully connects and receives HTTP response
- Connection logged to `connections.log`

## 🧪 Advanced Testing Methods

### Method 2: Test Authentication Failure
Create a test with wrong credentials:

```bash
# Set wrong credentials
export PROXY_USERNAME=wronguser
export PROXY_PASSWORD=wrongpass
node test-client.js
```

### Method 3: Test Different Targets
Modify `test-client.js` to test different destinations:

```javascript
// Change these lines in test-client.js
const TARGET_HOST = 'google.com';
const TARGET_PORT = 80;
```

### Method 4: Test with curl (if available)
```bash
# Test HTTP request through proxy
curl --socks5 proxyuser:proxypass@localhost:1080 http://httpbin.org/ip

# Test HTTPS request through proxy
curl --socks5 proxyuser:proxypass@localhost:1080 https://httpbin.org/ip
```

### Method 5: Test with wget (if available)
```bash
wget --proxy=on --socks5=proxyuser:proxypass@localhost:1080 http://httpbin.org/ip
```

### Method 6: Test with Node.js HTTP Client
```javascript
const http = require('http');
const { SocksClient } = require('socks'); // npm install socks

// Create connection through SOCKS5 proxy
const options = {
  proxy: {
    host: 'localhost',
    port: 1080,
    type: 5,
    userId: 'proxyuser',
    password: 'proxypass'
  },
  command: 'connect',
  destination: {
    host: 'httpbin.org',
    port: 80
  }
};

SocksClient.createConnection(options).then(info => {
  // Use info.socket for HTTP requests
});
```

## 🔍 Verification Steps

### 1. Check Server Logs
Look for these messages in the proxy server output:
```
==================================================
SOCKS5 Proxy Server Started
==================================================
Listening on port: 1080
Authentication: proxyuser:proxypass
Log file: connections.log
==================================================
Ready to accept connections...
```

### 2. Check Connection Logs
View `connections.log` file:
```bash
# Windows
type connections.log

# Linux/Mac
cat connections.log
```

Expected format:
```
2025-09-20T05:51:57.492Z - SUCCESS - Source: ::1, Destination: httpbin.org:80
```

### 3. Test Different Scenarios

#### Test 1: Successful Connection
- ✅ Client connects
- ✅ Authentication succeeds
- ✅ Target connection established
- ✅ Data tunneled successfully

#### Test 2: Authentication Failure
- ✅ Client connects
- ❌ Authentication fails
- ✅ Connection rejected

#### Test 3: Invalid Target
- ✅ Client connects
- ✅ Authentication succeeds
- ❌ Target connection fails
- ✅ Error response sent

#### Test 4: Multiple Concurrent Connections
Run multiple test clients simultaneously to test concurrency.

## 🐛 Troubleshooting

### Common Issues:

1. **"Connection refused"**
   - Proxy server not running
   - Wrong port number
   - Firewall blocking connection

2. **"Authentication failed"**
   - Wrong username/password
   - Check config.json or environment variables

3. **"Target connection failed"**
   - Target host unreachable
   - Target port closed
   - DNS resolution issues

4. **"No response from proxy"**
   - Proxy server crashed
   - Check server logs for errors

### Debug Commands:
```bash
# Check if proxy is listening
netstat -an | findstr :1080

# Test basic connectivity
telnet localhost 1080

# Check process
tasklist | findstr node
```

## 📊 Performance Testing

### Load Testing
Create multiple concurrent connections to test performance:

```javascript
// Create multiple test clients
for (let i = 0; i < 10; i++) {
  setTimeout(() => {
    testSOCKS5Proxy();
  }, i * 100);
}
```

### Memory Usage
Monitor memory usage during testing:
```bash
# Windows
tasklist /FI "IMAGENAME eq node.exe" /FO TABLE

# Linux/Mac
ps aux | grep node
```

## 🔒 Security Testing

### Test Authentication Bypass
Try connecting without authentication:
```javascript
// Modify test-client.js to skip auth
const handshake = Buffer.from([0x05, 0x01, 0x00]); // No auth method
```

### Test Invalid Protocol
Send malformed SOCKS5 requests to test error handling.

## 📈 Monitoring

### Real-time Log Monitoring
```bash
# Windows
Get-Content connections.log -Wait

# Linux/Mac
tail -f connections.log
```

### Network Monitoring
Use tools like Wireshark to monitor SOCKS5 protocol traffic.
