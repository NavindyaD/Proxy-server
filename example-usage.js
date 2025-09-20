const { testSOCKS5Proxy } = require('./test-client');

console.log('SOCKS5 Proxy Server Example Usage');
console.log('==================================\n');

console.log('1. Start the proxy server:');
console.log('   node proxy.js\n');

console.log('2. In another terminal, run the test client:');
console.log('   node test-client.js\n');

console.log('3. Or use it programmatically:');
console.log('   const { testSOCKS5Proxy } = require("./test-client");');
console.log('   testSOCKS5Proxy();\n');

console.log('4. Check the connection log:');
console.log('   cat connections.log\n');

console.log('Running test client now...\n');

setTimeout(() => {
  testSOCKS5Proxy();
}, 1000);