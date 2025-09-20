# SOCKS5 Proxy Server

A simple SOCKS5 proxy server implementation in Node.js with username/password authentication and connection logging.

## Features

- ✅ SOCKS5 protocol support
- ✅ Username/password authentication
- ✅ TCP connection forwarding (tunneling)
- ✅ Connection logging (source IP, destination host/port)
- ✅ Configurable listening port and credentials
- ✅ Environment variable and config file support

## Installation

1. Clone or download this project
2. Make sure you have Node.js installed (version 14 or higher)
3. No additional dependencies required - uses only Node.js standard libraries

## Configuration

### Environment Variables

```bash
export PROXY_PORT=1080
export PROXY_USERNAME=myuser
export PROXY_PASSWORD=mypass
```

### Config File

Create a `config.json` file in the project directory:

```json
{
  "port": 1080,
  "auth": {
    "username": "proxyuser",
    "password": "proxypass"
  }
}
```

**Default Configuration:**
- Port: 1080
- Username: proxyuser
- Password: proxypass

## Usage

### Start the Proxy Server

```bash
# Using npm
npm start

# Or directly with node
node proxy.js
```

The server will start and display:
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

### Test the Proxy

#### Method 1: Using the included test client

```bash
node test-client.js
```

This will:
1. Connect to the proxy server
2. Authenticate with username/password
3. Request a connection to httpbin.org:80
4. Send an HTTP request through the proxy
5. Display the response

#### Method 2: Using curl (if available)

```bash
# Test HTTP request through proxy
curl --socks5 proxyuser:proxypass@localhost:1080 http://httpbin.org/ip

# Test HTTPS request through proxy (as requested in assessment)
curl --socks5 proxyuser:proxypass@localhost:1080 https://ipinfo.io
```

#### Method 3: Test with ipinfo.io (Assessment Example)

```bash
# Start the proxy server
node proxy.js

# In another terminal, test with ipinfo.io
curl --socks5 proxyuser:proxypass@localhost:1080 https://ipinfo.io
```

Expected output:
```json
{
  "ip": "YOUR_PUBLIC_IP",
  "city": "Your City",
  "region": "Your Region",
  "country": "Your Country",
  "loc": "lat,lng",
  "org": "Your ISP",
  "postal": "Postal Code",
  "timezone": "Your Timezone"
}
```

## SOCKS5 Protocol Implementation

This implementation supports the core SOCKS5 protocol features:

### Authentication Methods
- Username/Password authentication (RFC 1929)

### Commands
- CONNECT (TCP connection forwarding)

### Address Types
- IPv4 addresses
- Domain names

### Connection Flow
1. Client sends handshake with supported authentication methods
2. Server selects username/password authentication
3. Client sends credentials
4. Server validates credentials
5. Client sends connection request with target host/port
6. Server establishes connection to target
7. Data is tunneled bidirectionally between client and target

## Logging

All connections are logged to both console and `connections.log` file with:
- Timestamp
- Source IP address
- Destination host and port
- Connection status (SUCCESS/FAILED/AUTH_FAILED)

Example log entry:
```
2024-01-15T10:30:45.123Z - SUCCESS - Source: 127.0.0.1, Destination: httpbin.org:80
```

## Security Notes

- This is a basic implementation for educational purposes
- In production, consider:
  - Stronger authentication mechanisms
  - Access control lists
  - Rate limiting
  - SSL/TLS encryption
  - Input validation and sanitization

## Limitations

- Only supports TCP connections (no UDP)
- No IPv6 support
- Basic error handling
- Single-threaded (Node.js event loop)

## Troubleshooting

### Connection Refused
- Check if the proxy server is running
- Verify the port is not blocked by firewall
- Ensure no other service is using the same port

### Authentication Failed
- Verify username/password in config or environment variables
- Check that the client is sending correct credentials

### Target Connection Failed
- Ensure the target host is reachable
- Check if the target port is open
- Verify DNS resolution for domain names

## Reflection

### What I Had to Learn

This project required me to dive deep into the SOCKS5 protocol specification (RFC 1928) and understand the authentication mechanism (RFC 1929). I had to learn the binary protocol format, including how to parse SOCKS5 handshakes, authentication requests, and connection requests. The most challenging aspect was understanding the byte-level protocol details - how each field is positioned in the request/response buffers, the different address types (IPv4 vs domain names), and the proper error handling for various failure scenarios. I also had to learn Node.js networking APIs, particularly the `net` module for creating TCP servers and clients, and how to properly handle bidirectional data piping between sockets.

### How I Approached Debugging

My debugging approach was systematic and methodical. I started by implementing the basic SOCKS5 handshake and used hex dumps to verify the exact bytes being sent and received. I created comprehensive test scripts for different scenarios (successful connections, authentication failures, invalid targets) to isolate issues. When the initial implementation didn't work, I used Wireshark to capture and analyze the actual SOCKS5 protocol traffic, comparing it against the RFC specification. I also implemented extensive logging throughout the connection flow to trace exactly where failures occurred. The key insight was that SOCKS5 is a stateful protocol where each step must be completed correctly before proceeding to the next.

### What I Would Improve If Given More Time

Given more time, I would implement several enhancements: **Security improvements** including rate limiting, connection timeouts, and input validation to prevent buffer overflow attacks. **Performance optimizations** such as connection pooling, keep-alive support, and better memory management for high-concurrency scenarios. **Protocol completeness** by adding IPv6 support, UDP ASSOCIATE command, and proper BIND command implementation. **Monitoring and observability** with metrics collection, health check endpoints, and structured logging with correlation IDs. **Configuration management** with hot-reloading of config files and support for multiple authentication backends. **Error handling** with more granular error codes and better error messages for troubleshooting. Finally, I would add comprehensive unit tests and integration tests to ensure reliability and maintainability.

## License

MIT License
