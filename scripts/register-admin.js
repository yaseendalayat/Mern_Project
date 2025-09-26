import axios from 'axios';

const registerAdmin = async () => {
  try {
    const response = await axios.post('http://localhost:5000/api/auth/register', {
      email: 'admin@example.com',
      password: 'admin123'
    });
    
    console.log('Admin registered successfully!');
    console.log('Email:', response.data.user.email);
    console.log('Token:', response.data.token);
  } catch (error) {
    console.error('Registration failed:', error.response?.data?.message || error.message);
  }
};

registerAdmin();