const net = require('net');

const PROXY_HOST = 'localhost';
const PROXY_PORT = 1080;
const PROXY_USERNAME = 'proxyuser';
const PROXY_PASSWORD = 'proxypass';

const TARGET_HOST = 'httpbin.org';
const TARGET_PORT = 80;

function createTestConnection(connectionId) {
  return new Promise((resolve, reject) => {
    const client = net.createConnection({ host: PROXY_HOST, port: PROXY_PORT }, () => {
      console.log(`Connection ${connectionId}: Connected to proxy`);
      
      const handshake = Buffer.from([0x05, 0x01, 0x02]);
      client.write(handshake);
    });

    let step = 0;
    let startTime = Date.now();

    client.on('data', (data) => {
      if (step === 0) {
        if (data[0] === 0x05 && data[1] === 0x02) {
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
        }
      } else if (step === 2) {
        if (data[0] === 0x05 && data[1] === 0x00) {
          const duration = Date.now() - startTime;
          console.log(`Connection ${connectionId}: SUCCESS (${duration}ms)`);
          
          const httpRequest = `GET /ip HTTP/1.1\r\nHost: ${TARGET_HOST}\r\nConnection: close\r\n\r\n`;
          client.write(httpRequest);
          step = 3;
        }
      } else if (step === 3) {
        const duration = Date.now() - startTime;
        console.log(`Connection ${connectionId}: HTTP response received (${duration}ms total)`);
        client.end();
        resolve({ connectionId, duration, success: true });
      }
    });

    client.on('close', () => {
      if (step < 3) {
        const duration = Date.now() - startTime;
        console.log(`Connection ${connectionId}: FAILED (${duration}ms)`);
        resolve({ connectionId, duration, success: false });
      }
    });

    client.on('error', (error) => {
      const duration = Date.now() - startTime;
      console.log(`Connection ${connectionId}: ERROR - ${error.message} (${duration}ms)`);
      resolve({ connectionId, duration, success: false, error: error.message });
    });
  });
}

async function runLoadTest(numConnections = 5, delayMs = 100) {
  console.log(`Starting load test with ${numConnections} connections...`);
  console.log(`Delay between connections: ${delayMs}ms\n`);
  
  const startTime = Date.now();
  const promises = [];
  
  for (let i = 1; i <= numConnections; i++) {
    setTimeout(() => {
      promises.push(createTestConnection(i));
    }, (i - 1) * delayMs);
  }
  
  const results = await Promise.all(promises);
  const totalTime = Date.now() - startTime;
  
  const successful = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;
  const avgDuration = results.reduce((sum, r) => sum + r.duration, 0) / results.length;
  
  console.log('\n' + '='.repeat(50));
  console.log('LOAD TEST RESULTS');
  console.log('='.repeat(50));
  console.log(`Total connections: ${numConnections}`);
  console.log(`Successful: ${successful}`);
  console.log(`Failed: ${failed}`);
  console.log(`Success rate: ${((successful / numConnections) * 100).toFixed(1)}%`);
  console.log(`Total time: ${totalTime}ms`);
  console.log(`Average connection time: ${avgDuration.toFixed(1)}ms`);
  console.log('='.repeat(50));
}

if (require.main === module) {
  const numConnections = process.argv[2] ? parseInt(process.argv[2]) : 5;
  const delay = process.argv[3] ? parseInt(process.argv[3]) : 100;
  
  runLoadTest(numConnections, delay).catch(console.error);
}

module.exports = { runLoadTest, createTestConnection };