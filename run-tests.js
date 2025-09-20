const { testSOCKS5Proxy } = require('./test-client');
const { testAuthFailure } = require('./test-auth-failure');
const { testInvalidTarget } = require('./test-invalid-target');
const { runLoadTest } = require('./test-load');

async function runAllTests() {
  console.log('🧪 SOCKS5 Proxy Server Test Suite');
  console.log('==================================\n');
  
  console.log('Make sure the proxy server is running: node proxy.js\n');
  
  console.log('Press Enter when the proxy server is running...');
  await new Promise(resolve => {
    process.stdin.once('data', () => resolve());
  });
  
  console.log('\n🚀 Starting tests...\n');
  
  console.log('Test 1: Basic SOCKS5 Connection');
  console.log('-'.repeat(40));
  try {
    await new Promise((resolve) => {
      setTimeout(() => {
        testSOCKS5Proxy();
        setTimeout(resolve, 3000);
      }, 1000);
    });
    console.log('✅ Basic connection test completed\n');
  } catch (error) {
    console.log('❌ Basic connection test failed:', error.message, '\n');
  }
  
  console.log('Test 2: Authentication Failure');
  console.log('-'.repeat(40));
  try {
    await new Promise((resolve) => {
      setTimeout(() => {
        testAuthFailure();
        setTimeout(resolve, 2000);
      }, 1000);
    });
    console.log('✅ Authentication failure test completed\n');
  } catch (error) {
    console.log('❌ Authentication failure test failed:', error.message, '\n');
  }
  
  console.log('Test 3: Invalid Target Connection');
  console.log('-'.repeat(40));
  try {
    await new Promise((resolve) => {
      setTimeout(() => {
        testInvalidTarget();
        setTimeout(resolve, 2000);
      }, 1000);
    });
    console.log('✅ Invalid target test completed\n');
  } catch (error) {
    console.log('❌ Invalid target test failed:', error.message, '\n');
  }
  
  console.log('Test 4: Load Test (3 concurrent connections)');
  console.log('-'.repeat(40));
  try {
    await runLoadTest(3, 200);
    console.log('✅ Load test completed\n');
  } catch (error) {
    console.log('❌ Load test failed:', error.message, '\n');
  }
  
  console.log('🎉 All tests completed!');
  console.log('\nCheck the connections.log file for detailed logs.');
  console.log('You can also run individual tests:');
  console.log('  node test-client.js        # Basic test');
  console.log('  node test-auth-failure.js  # Auth failure test');
  console.log('  node test-invalid-target.js # Invalid target test');
  console.log('  node test-load.js [num]    # Load test');
  
  process.exit(0);
}

if (require.main === module) {
  runAllTests().catch(console.error);
}

module.exports = { runAllTests };