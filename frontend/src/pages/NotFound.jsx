import { Box, Typography, Button, Container } from '@mui/material';
import { Home, ArrowBack } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const NotFound = () => {
  const navigate = useNavigate();
  return (
    <Box sx={{ bgcolor: '#fdf6ec', minHeight: '100vh', display: 'flex', alignItems: 'center' }}>
      <Container maxWidth="sm" sx={{ textAlign: 'center', py: 8 }}>
        <Typography variant="h1" sx={{ fontFamily: '"Playfair Display", serif', fontWeight: 900, fontSize: { xs: 80, md: 120 }, color: '#e8ddd0', lineHeight: 1 }}>
          404
        </Typography>
        <Typography variant="h4" sx={{ fontWeight: 700, fontFamily: '"Playfair Display", serif', mt: 2, mb: 1.5 }}>
          Page Not Found
        </Typography>
        <Typography variant="body1" sx={{ color: '#888', mb: 5, lineHeight: 1.8 }}>
          Looks like this page is as elusive as the perfect croissant. Let's get you back on track!
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Button variant="contained" startIcon={<Home />} onClick={() => navigate('/')} sx={{ px: 4, py: 1.3, borderRadius: 3 }}>
            Go Home
          </Button>
          <Button variant="outlined" startIcon={<ArrowBack />} onClick={() => navigate(-1)}
            sx={{ px: 4, py: 1.3, borderRadius: 3, borderColor: '#e8ddd0', color: '#5c3d2e', '&:hover': { borderColor: '#c8922a', color: '#c8922a' } }}>
            Go Back
          </Button>
        </Box>
      </Container>
    </Box>
  );
};

export default NotFound;
