import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom'; // ⭐ Added for smooth redirection

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const navigate = useNavigate(); // ⭐ Initialize the navigator

  const { email, password } = formData;

  const onChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      // 1. Send data to your Backend
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/auth/login`, formData);
      
      // 2. Save the token so the Dashboard can find it
      localStorage.setItem('token', res.data.token);
      
      console.log('✅ Login successful, token saved.');
      
      // 3. Move to the dashboard automatically
      navigate('/dashboard'); 
    } catch (err) {
      console.error('❌ Login error:', err.response?.data || err.message);
      alert('Login Failed! Please check your email and password.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '100px', fontFamily: 'Arial, sans-serif' }}>
      <h1 style={{ color: '#646cff' }}>SaaS Gateway</h1>
      <p>Please enter your credentials to continue</p>
      
      <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', width: '300px', gap: '15px' }}>
        <input 
          type="email" 
          name="email" 
          placeholder="Email Address" 
          value={email} 
          onChange={onChange} 
          required 
          style={{ padding: '12px', borderRadius: '5px', border: '1px solid #ccc' }} 
        />
        <input 
          type="password" 
          name="password" 
          placeholder="Password" 
          value={password} 
          onChange={onChange} 
          required 
          style={{ padding: '12px', borderRadius: '5px', border: '1px solid #ccc' }} 
        />
        <button 
          type="submit" 
          style={{ 
            padding: '12px', 
            cursor: 'pointer', 
            backgroundColor: '#646cff', 
            color: 'white', 
            border: 'none', 
            borderRadius: '5px',
            fontSize: '16px',
            fontWeight: 'bold'
          }}
        >
          Sign In
        </button>
      </form>
    </div>
  );
};

export default Login;