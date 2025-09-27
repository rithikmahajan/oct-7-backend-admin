// Development token setter
// Run this in browser console to set a test token
function setDevToken() {
  // This is a mock token - replace with a real token from your backend
  const mockToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2NzE1OTA4MDE1MjU4ODgzOGUzYmNmOGEiLCJyb2xlIjoiYWRtaW4iLCJpYXQiOjE3Mjk3MzAwMDAsImV4cCI6MTczMjMyMjAwMH0.mock_signature';
  
  localStorage.setItem('authToken', mockToken);
  localStorage.setItem('userData', JSON.stringify({
    userId: '67159080152588838e3bcf8a',
    role: 'admin',
    email: 'admin@yoraa.com'
  }));
  
  console.log('✅ Development token set');
  console.log('Token:', mockToken);
  
  // Reload the page to apply the token
  window.location.reload();
}

// Auto-run if no token exists
if (!localStorage.getItem('authToken')) {
  console.log('No token found, setting development token...');
  setDevToken();
} else {
  console.log('Token already exists:', localStorage.getItem('authToken'));
}
