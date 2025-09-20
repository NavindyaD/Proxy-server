const net = require('net');

const PROXY_HOST = 'localhost';
const PROXY_PORT = 1080;
const PROXY_USERNAME = 'proxyuser';
const PROXY_PASSWORD = 'proxypass';

const TARGET_HOST = 'httpbin.org';
const TARGET_PORT = 80;

function testSOCKS5Proxy() {
  console.log(`Connecting to SOCKS5 proxy at ${PROXY_HOST}:${PROXY_PORT}`);
  console.log(`Target: ${TARGET_HOST}:${TARGET_PORT}`);
  
  const client = net.createConnection({ host: PROXY_HOST, port: PROXY_PORT }, () => {
    console.log('Connected to proxy server');
    
    const handshake = Buffer.from([0x05, 0x01, 0x02]);
    client.write(handshake);
  });

  let step = 0;

  client.on('data', (data) => {
    console.log(`Received data (step ${step}):`, data.toString('hex'));
    
    if (step === 0) {
      if (data[0] === 0x05 && data[1] === 0x02) {
        console.log('Proxy selected username/password authentication');
        
        const authRequest = Buffer.alloc(3 + PROXY_USERNAME.length + PROXY_PASSWORD.length);
        authRequest[0] = 0x01;
        authRequest[1] = PROXY_USERNAME.length;
        authRequest.write(PROXY_USERNAME, 2);
        authRequest[2 + PROXY_USERNAME.length] = PROXY_PASSWORD.length;
        authRequest.write(PROXY_PASSWORD, 3 + PROXY_USERNAME.length);
        
        client.write(authRequest);
        step = 1;
      } else {
        console.error('Authentication method not accepted');
        client.end();
      }
    } else if (step === 1) {
      if (data[0] === 0x01 && data[1] === 0x00) {
        console.log('Authentication successful');
        
        const connectRequest = Buffer.alloc(7 + TARGET_HOST.length);
        connectRequest[0] = 0x05;
        connectRequest[1] = 0x01;
        connectRequest[2] = 0x00;
        connectRequest[3] = 0x03;
        connectRequest[4] = TARGET_HOST.length;
        connectRequest.write(TARGET_HOST, 5);
        connectRequest.writeUInt16BE(TARGET_PORT, 5 + TARGET_HOST.length);
        
        client.write(connectRequest);
        step = 2;
      } else {
        console.error('Authentication failed');
        client.end();
      }
    } else if (step === 2) {
      if (data[0] === 0x05 && data[1] === 0x00) {
        console.log('Connection to target established!');
        
        const httpRequest = `GET /ip HTTP/1.1\r\nHost: ${TARGET_HOST}\r\nConnection: close\r\n\r\n`;
        client.write(httpRequest);
        step = 3;
      } else {
        console.error('Connection to target failed');
        client.end();
      }
    } else if (step === 3) {
      console.log('HTTP Response:');
      console.log(data.toString());
      client.end();
    }
  });

  client.on('close', () => {
    console.log('Connection closed');
  });

  client.on('error', (error) => {
    console.error('Client error:', error.message);
  });
}

if (require.main === module) {
  testSOCKS5Proxy();
}

module.exports = { testSOCKS5Proxy };