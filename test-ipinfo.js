const net = require('net');

const PROXY_HOST = 'localhost';
const PROXY_PORT = 1080;
const PROXY_USERNAME = 'proxyuser';
const PROXY_PASSWORD = 'proxypass';

const TARGET_HOST = 'ipinfo.io';
const TARGET_PORT = 443;

function testIpInfo() {
  console.log('🌐 Testing SOCKS5 Proxy with ipinfo.io');
  console.log('=====================================');
  console.log(`Proxy: ${PROXY_HOST}:${PROXY_PORT}`);
  console.log(`Target: https://${TARGET_HOST}`);
  console.log(`Credentials: ${PROXY_USERNAME}:${PROXY_PASSWORD}\n`);
  
  const client = net.createConnection({ host: PROXY_HOST, port: PROXY_PORT }, () => {
    console.log('✅ Connected to SOCKS5 proxy server');
    
    const handshake = Buffer.from([0x05, 0x01, 0x02]);
    client.write(handshake);
    console.log('📤 Sent SOCKS5 handshake');
  });

  let step = 0;

  client.on('data', (data) => {
    console.log(`📥 Step ${step} - Received ${data.length} bytes`);
    
    if (step === 0) {
      if (data[0] === 0x05 && data[1] === 0x02) {
        console.log('✅ Proxy selected username/password authentication');
        
        const authRequest = Buffer.alloc(3 + PROXY_USERNAME.length + PROXY_PASSWORD.length);
        authRequest[0] = 0x01;
        authRequest[1] = PROXY_USERNAME.length;
        authRequest.write(PROXY_USERNAME, 2);
        authRequest[2 + PROXY_USERNAME.length] = PROXY_PASSWORD.length;
        authRequest.write(PROXY_PASSWORD, 3 + PROXY_USERNAME.length);
        
        client.write(authRequest);
        console.log('📤 Sent authentication credentials');
        step = 1;
      } else {
        console.error('❌ Authentication method not accepted');
        client.end();
      }
    } else if (step === 1) {
      if (data[0] === 0x01 && data[1] === 0x00) {
        console.log('✅ Authentication successful');
        
        const connectRequest = Buffer.alloc(7 + TARGET_HOST.length);
        connectRequest[0] = 0x05;
        connectRequest[1] = 0x01;
        connectRequest[2] = 0x00;
        connectRequest[3] = 0x03;
        connectRequest[4] = TARGET_HOST.length;
        connectRequest.write(TARGET_HOST, 5);
        connectRequest.writeUInt16BE(TARGET_PORT, 5 + TARGET_HOST.length);
        
        client.write(connectRequest);
        console.log(`📤 Sent connection request to ${TARGET_HOST}:${TARGET_PORT}`);
        step = 2;
      } else {
        console.error('❌ Authentication failed');
        client.end();
      }
    } else if (step === 2) {
      if (data[0] === 0x05 && data[1] === 0x00) {
        console.log('✅ Connection to ipinfo.io established!');
        
        const httpsRequest = `GET / HTTP/1.1\r\nHost: ${TARGET_HOST}\r\nConnection: close\r\nUser-Agent: SOCKS5-Proxy-Test/1.0\r\n\r\n`;
        client.write(httpsRequest);
        console.log('📤 Sent HTTPS request to ipinfo.io');
        step = 3;
      } else {
        console.error('❌ Connection to ipinfo.io failed');
        client.end();
      }
    } else if (step === 3) {
      console.log('📥 Received HTTPS response from ipinfo.io:');
      console.log('='.repeat(50));
      
      const response = data.toString();
      console.log(response);
      
      const ipMatch = response.match(/"ip":\s*"([^"]+)"/);
      if (ipMatch) {
        console.log('='.repeat(50));
        console.log(`🎯 Your public IP through the proxy: ${ipMatch[1]}`);
      }
      
      console.log('='.repeat(50));
      client.end();
    }
  });

  client.on('close', () => {
    console.log('\n🔚 Connection closed');
    console.log('✅ Test completed successfully!');
  });

  client.on('error', (error) => {
    console.error('❌ Client error:', error.message);
  });
}

if (require.main === module) {
  console.log('Make sure the SOCKS5 proxy server is running: node proxy.js\n');
  setTimeout(() => {
    testIpInfo();
  }, 1000);
}

module.exports = { testIpInfo };