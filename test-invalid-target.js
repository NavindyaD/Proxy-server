const net = require('net');

const PROXY_HOST = 'localhost';
const PROXY_PORT = 1080;
const PROXY_USERNAME = 'proxyuser';
const PROXY_PASSWORD = 'proxypass';

const INVALID_HOST = '192.168.1.999';
const INVALID_PORT = 9999;

function testInvalidTarget() {
  console.log('Testing invalid target connection...');
  console.log(`Target: ${INVALID_HOST}:${INVALID_PORT}`);
  
  const client = net.createConnection({ host: PROXY_HOST, port: PROXY_PORT }, () => {
    console.log('Connected to proxy server');
    
    const handshake = Buffer.from([0x05, 0x01, 0x02]);
    client.write(handshake);
  });

  let step = 0;

  client.on('data', (data) => {
    console.log(`Step ${step} - Received:`, data.toString('hex'));
    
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
      }
    } else if (step === 1) {
      if (data[0] === 0x01 && data[1] === 0x00) {
        console.log('Authentication successful');
        
        const connectRequest = Buffer.alloc(7 + INVALID_HOST.length);
        connectRequest[0] = 0x05;
        connectRequest[1] = 0x01;
        connectRequest[2] = 0x00;
        connectRequest[3] = 0x03;
        connectRequest[4] = INVALID_HOST.length;
        connectRequest.write(INVALID_HOST, 5);
        connectRequest.writeUInt16BE(INVALID_PORT, 5 + INVALID_HOST.length);
        
        client.write(connectRequest);
        step = 2;
      }
    } else if (step === 2) {
      if (data[0] === 0x05 && data[1] === 0x00) {
        console.log('❌ ERROR: Connection should have failed!');
      } else if (data[0] === 0x05 && data[1] === 0x01) {
        console.log('✅ SUCCESS: Connection correctly failed');
      } else {
        console.log('❓ Unexpected response:', data.toString('hex'));
      }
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
  testInvalidTarget();
}

module.exports = { testInvalidTarget };