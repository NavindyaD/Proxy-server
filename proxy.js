const net = require('net');
const fs = require('fs');
const path = require('path');

const configPath = path.join(__dirname, 'config.json');
let config = {
  port: process.env.PROXY_PORT || 1080,
  auth: {
    username: process.env.PROXY_USERNAME || 'proxyuser',
    password: process.env.PROXY_PASSWORD || 'proxypass'
  }
};

if (fs.existsSync(configPath)) {
  try {
    const fileConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    config = { ...config, ...fileConfig };
  } catch (error) {
    console.error('Error loading config file:', error.message);
  }
}

const SOCKS_VERSION = 0x05;
const AUTH_METHOD_NONE = 0x00;
const AUTH_METHOD_USERNAME_PASSWORD = 0x02;
const AUTH_METHOD_NO_ACCEPTABLE = 0xFF;
const CMD_CONNECT = 0x01;
const ADDR_TYPE_IPV4 = 0x01;
const ADDR_TYPE_DOMAIN = 0x03;
const REPLY_SUCCESS = 0x00;
const REPLY_GENERAL_FAILURE = 0x01;

function logConnection(sourceIP, destinationHost, destinationPort, status = 'SUCCESS') {
  const timestamp = new Date().toISOString();
  const logMessage = `${timestamp} - ${status} - Source: ${sourceIP}, Destination: ${destinationHost}:${destinationPort}\n`;
  
  console.log(logMessage.trim());
  
  try {
    fs.appendFileSync('connections.log', logMessage);
  } catch (error) {
    console.error('Error writing to log file:', error.message);
  }
}

function handleAuthentication(clientSocket, data) {
  if (data[0] !== SOCKS_VERSION) {
    clientSocket.end();
    return false;
  }

  const nMethods = data[1];
  const methods = data.slice(2, 2 + nMethods);

  if (!methods.includes(AUTH_METHOD_USERNAME_PASSWORD)) {
    clientSocket.write(Buffer.from([SOCKS_VERSION, AUTH_METHOD_NO_ACCEPTABLE]));
    clientSocket.end();
    return false;
  }

  clientSocket.write(Buffer.from([SOCKS_VERSION, AUTH_METHOD_USERNAME_PASSWORD]));

  clientSocket.once('data', (authData) => {
    if (authData[0] !== 0x01) {
      clientSocket.end();
      return;
    }

    const uLen = authData[1];
    const username = authData.slice(2, 2 + uLen).toString();
    const pLen = authData[2 + uLen];
    const password = authData.slice(3 + uLen, 3 + uLen + pLen).toString();

    if (username === config.auth.username && password === config.auth.password) {
      clientSocket.write(Buffer.from([0x01, 0x00]));
      
      clientSocket.once('data', (requestData) => {
        handleConnectionRequest(clientSocket, requestData);
      });
    } else {
      clientSocket.write(Buffer.from([0x01, 0x01]));
      logConnection(clientSocket.remoteAddress, 'AUTH_FAILED', 0, 'AUTH_FAILED');
      clientSocket.end();
    }
  });

  return true;
}

function handleConnectionRequest(clientSocket, data) {
  if (data[0] !== SOCKS_VERSION || data[1] !== CMD_CONNECT || data[2] !== 0x00) {
    clientSocket.end();
    return;
  }

  let address;
  let port;
  const addressType = data[3];

  if (addressType === ADDR_TYPE_IPV4) {
    address = data.slice(4, 8).join('.');
    port = data.readUInt16BE(8);
  } else if (addressType === ADDR_TYPE_DOMAIN) {
    const domainLength = data[4];
    address = data.slice(5, 5 + domainLength).toString();
    port = data.readUInt16BE(5 + domainLength);
  } else {
    clientSocket.end();
    return;
  }

  console.log(`Connecting to ${address}:${port}...`);

  const remoteSocket = net.createConnection({ host: address, port: port }, () => {
    const response = Buffer.alloc(10);
    response[0] = SOCKS_VERSION;
    response[1] = REPLY_SUCCESS;
    response[2] = 0x00;
    response[3] = ADDR_TYPE_IPV4;
    response.writeUInt32BE(0, 4);
    response.writeUInt16BE(0, 8);
    
    clientSocket.write(response);
    
    logConnection(clientSocket.remoteAddress, address, port, 'SUCCESS');
    
    clientSocket.pipe(remoteSocket);
    remoteSocket.pipe(clientSocket);
  });

  remoteSocket.on('error', (error) => {
    console.error(`Connection error to ${address}:${port}:`, error.message);
    
    const response = Buffer.alloc(10);
    response[0] = SOCKS_VERSION;
    response[1] = REPLY_GENERAL_FAILURE;
    response[2] = 0x00;
    response[3] = ADDR_TYPE_IPV4;
    response.writeUInt32BE(0, 4);
    response.writeUInt16BE(0, 8);
    
    clientSocket.write(response);
    logConnection(clientSocket.remoteAddress, address, port, 'FAILED');
    clientSocket.end();
  });

  clientSocket.on('close', () => {
    remoteSocket.end();
  });

  remoteSocket.on('close', () => {
    clientSocket.end();
  });
}

function handleClient(clientSocket) {
  console.log(`New client connected from ${clientSocket.remoteAddress}:${clientSocket.remotePort}`);
  
  clientSocket.once('data', (data) => {
    handleAuthentication(clientSocket, data);
  });

  clientSocket.on('close', () => {
    console.log(`Client ${clientSocket.remoteAddress}:${clientSocket.remotePort} disconnected`);
  });

  clientSocket.on('error', (error) => {
    console.error(`Client error:`, error.message);
  });
}

const server = net.createServer(handleClient);

server.on('error', (error) => {
  console.error('Server error:', error.message);
  process.exit(1);
});

server.listen(config.port, () => {
  console.log('='.repeat(50));
  console.log('SOCKS5 Proxy Server Started');
  console.log('='.repeat(50));
  console.log(`Listening on port: ${config.port}`);
  console.log(`Authentication: ${config.auth.username}:${config.auth.password}`);
  console.log(`Log file: connections.log`);
  console.log('='.repeat(50));
  console.log('Ready to accept connections...\n');
});

process.on('SIGINT', () => {
  console.log('\nShutting down proxy server...');
  server.close(() => {
    console.log('Server closed.');
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  console.log('\nShutting down proxy server...');
  server.close(() => {
    console.log('Server closed.');
    process.exit(0);
  });
});