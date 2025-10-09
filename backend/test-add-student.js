const fetch = require('node-fetch');

async function testAddStudent() {
  try {
    const response = await fetch('http://localhost:3000/api/students', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: "Test Student",
        branch: "rama_murthinagar", 
        course: "Karate",
        age: 25,
        email: "test@example.com",
        phone: "9876543210",
        belt_level: "White"
      })
    });
    
    const data = await response.json();
    console.log('Response:', data);
  } catch (error) {
    console.error('Error:', error);
  }
}

testAddStudent();