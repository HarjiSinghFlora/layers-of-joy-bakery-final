import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Box, Typography, TextField, Button, Paper, Alert, CircularProgress, Divider, InputAdornment, IconButton } from '@mui/material';
import { Visibility, VisibilityOff, Email, Lock } from '@mui/icons-material';
import logo from '../assets/logo.png';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const success = await login(email, password);
    if (success) navigate('/dashboard');
    else setError('Invalid email or password. Please try again.');
    setLoading(false);
  };

  return (
    <Box sx={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #fdf6ec 0%, #f5e6d0 100%)',
      p: 2
    }}>
      <Box sx={{ width: '100%', maxWidth: 440 }}>
        {/* Logo */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <img src={logo} alt="Logo" style={{ width: 72, height: 72, borderRadius: '50%', objectFit: 'cover', boxShadow: '0 4px 16px rgba(200,146,42,0.3)' }} />
          <Typography variant="h4" sx={{ mt: 2, fontFamily: '"Playfair Display", serif', fontWeight: 700, color: '#1a1a1a' }}>
            Welcome Back
          </Typography>
          <Typography variant="body2" sx={{ color: '#888', mt: 0.5 }}>
            Sign in to Layers of Joy Bakery
          </Typography>
        </Box>

        <Paper elevation={0} sx={{ p: 4, borderRadius: 4, border: '1px solid #e8ddd0', bgcolor: '#fff' }}>
          {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>}

          <form onSubmit={handleSubmit}>
            <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: '#4a4a4a' }}>Email Address</Typography>
            <TextField
              fullWidth
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              sx={{ mb: 2 }}
              InputProps={{
                startAdornment: <InputAdornment position="start"><Email sx={{ color: '#aaa', fontSize: 18 }} /></InputAdornment>
              }}
            />

            <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: '#4a4a4a' }}>Password</Typography>
            <TextField
              fullWidth
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              sx={{ mb: 3 }}
              InputProps={{
                startAdornment: <InputAdornment position="start"><Lock sx={{ color: '#aaa', fontSize: 18 }} /></InputAdornment>,
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" size="small">
                      {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />

            <Button fullWidth type="submit" variant="contained" size="large" disabled={loading}
              sx={{ py: 1.4, fontSize: 15, borderRadius: 3 }}>
              {loading ? <CircularProgress size={22} sx={{ color: '#fff' }} /> : 'Sign In'}
            </Button>
          </form>

          <Divider sx={{ my: 3 }}>
            <Typography variant="caption" sx={{ color: '#aaa' }}>OR</Typography>
          </Divider>

          <Typography variant="body2" align="center" sx={{ color: '#666' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: '#c8922a', fontWeight: 600 }}>
              Create one
            </Link>
          </Typography>
        </Paper>

        <Typography variant="caption" align="center" display="block" sx={{ color: '#aaa', mt: 3 }}>
          © 2025 Layers of Joy Bakery. All rights reserved.
        </Typography>
      </Box>
    </Box>
  );
};

export default Login;
