const net = require('net');

const PROXY_HOST = 'localhost';
const PROXY_PORT = 1080;

const WRONG_USERNAME = 'wronguser';
const WRONG_PASSWORD = 'wrongpass';

function testAuthFailure() {
  console.log('Testing authentication failure...');
  console.log(`Using wrong credentials: ${WRONG_USERNAME}:${WRONG_PASSWORD}`);
  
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
        
        const authRequest = Buffer.alloc(3 + WRONG_USERNAME.length + WRONG_PASSWORD.length);
        authRequest[0] = 0x01;
        authRequest[1] = WRONG_USERNAME.length;
        authRequest.write(WRONG_USERNAME, 2);
        authRequest[2 + WRONG_USERNAME.length] = WRONG_PASSWORD.length;
        authRequest.write(WRONG_PASSWORD, 3 + WRONG_USERNAME.length);
        
        client.write(authRequest);
        step = 1;
      }
    } else if (step === 1) {
      if (data[0] === 0x01 && data[1] === 0x00) {
        console.log('❌ ERROR: Authentication should have failed!');
      } else if (data[0] === 0x01 && data[1] === 0x01) {
        console.log('✅ SUCCESS: Authentication correctly failed');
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
  testAuthFailure();
}

module.exports = { testAuthFailure };