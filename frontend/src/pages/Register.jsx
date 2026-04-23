import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Box, Typography, TextField, Button, Paper, Alert, CircularProgress, InputAdornment, IconButton, MenuItem, Divider } from '@mui/material';
import { Visibility, VisibilityOff, Email, Lock, Person, Badge } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import logo from '../assets/logo.png';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', role: 'staff' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { register } = useAuth();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) { setError('Passwords do not match'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setLoading(true); setError('');
    const success = await register({ name: form.name, email: form.email, password: form.password, role: form.role });
    if (success) navigate('/dashboard');
    setLoading(false);
  };

  return (
    <Box sx={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #fdf6ec 0%, #f5e6d0 100%)', p: 2
    }}>
      <Box sx={{ width: '100%', maxWidth: 480 }}>
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <img src={logo} alt="Logo" style={{ width: 72, height: 72, borderRadius: '50%', objectFit: 'cover', boxShadow: '0 4px 16px rgba(200,146,42,0.3)' }} />
          <Typography variant="h4" sx={{ mt: 2, fontFamily: '"Playfair Display", serif', fontWeight: 700, color: '#1a1a1a' }}>
            Create Account
          </Typography>
          <Typography variant="body2" sx={{ color: '#888', mt: 0.5 }}>
            Join Layers of Joy Bakery Team
          </Typography>
        </Box>

        <Paper elevation={0} sx={{ p: 4, borderRadius: 4, border: '1px solid #e8ddd0', bgcolor: '#fff' }}>
          {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>}

          <form onSubmit={handleSubmit}>
            <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: '#4a4a4a' }}>Full Name</Typography>
            <TextField fullWidth name="name" placeholder="Your full name" value={form.name} onChange={handleChange} required sx={{ mb: 2 }}
              InputProps={{ startAdornment: <InputAdornment position="start"><Person sx={{ color: '#aaa', fontSize: 18 }} /></InputAdornment> }} />

            <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: '#4a4a4a' }}>Email Address</Typography>
            <TextField fullWidth name="email" type="email" placeholder="you@example.com" value={form.email} onChange={handleChange} required sx={{ mb: 2 }}
              InputProps={{ startAdornment: <InputAdornment position="start"><Email sx={{ color: '#aaa', fontSize: 18 }} /></InputAdornment> }} />

            <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: '#4a4a4a' }}>Role</Typography>
            <TextField fullWidth select name="role" value={form.role} onChange={handleChange} sx={{ mb: 2 }}
              InputProps={{ startAdornment: <InputAdornment position="start"><Badge sx={{ color: '#aaa', fontSize: 18 }} /></InputAdornment> }}>
              <MenuItem value="staff">Staff</MenuItem>
              <MenuItem value="admin">Admin</MenuItem>
            </TextField>

            <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: '#4a4a4a' }}>Password</Typography>
            <TextField fullWidth name="password" type={showPassword ? 'text' : 'password'} placeholder="Min. 6 characters" value={form.password} onChange={handleChange} required sx={{ mb: 2 }}
              InputProps={{
                startAdornment: <InputAdornment position="start"><Lock sx={{ color: '#aaa', fontSize: 18 }} /></InputAdornment>,
                endAdornment: <InputAdornment position="end"><IconButton onClick={() => setShowPassword(!showPassword)} edge="end" size="small">{showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}</IconButton></InputAdornment>
              }} />

            <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: '#4a4a4a' }}>Confirm Password</Typography>
            <TextField fullWidth name="confirmPassword" type="password" placeholder="Re-enter your password" value={form.confirmPassword} onChange={handleChange} required sx={{ mb: 3 }}
              InputProps={{ startAdornment: <InputAdornment position="start"><Lock sx={{ color: '#aaa', fontSize: 18 }} /></InputAdornment> }} />

            <Button fullWidth type="submit" variant="contained" size="large" disabled={loading} sx={{ py: 1.4, fontSize: 15, borderRadius: 3 }}>
              {loading ? <CircularProgress size={22} sx={{ color: '#fff' }} /> : 'Create Account'}
            </Button>
          </form>

          <Divider sx={{ my: 3 }}><Typography variant="caption" sx={{ color: '#aaa' }}>OR</Typography></Divider>
          <Typography variant="body2" align="center" sx={{ color: '#666' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#c8922a', fontWeight: 600 }}>Sign in</Link>
          </Typography>
        </Paper>
      </Box>
    </Box>
  );
};

export default Register;
