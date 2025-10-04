const jwt = require('jsonwebtoken');

// Create a test JWT token for the user who has orders
const userId = '68dae3fd47054fe75c651493'; // This user has orders
const secret = 'jeN4zIPRB0AWOkx98JQFnIFefuLcjqwk'; // From server.env

const token = jwt.sign(
  { 
    _id: userId, 
    email: 'test@example.com'
  }, 
  secret, 
  { expiresIn: '1h' }
);

console.log('Generated test token:');
console.log(token);
console.log('\nTest curl command:');
console.log(`curl -X GET "http://localhost:8001/api/orders/user" -H "Content-Type: application/json" -H "Authorization: Bearer ${token}"`);
