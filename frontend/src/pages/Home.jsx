import { Box, Container, Grid, Card, CardContent, Typography, Button, Paper, Avatar, Chip } from '@mui/material';
import { ShoppingBag, Inventory, TrendingUp, RestaurantMenu, ArrowForward, Star, LocalCafe } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import logo from '../assets/logo.png';

const StatCard = ({ icon, value, label, color }) => (
  <Card sx={{ textAlign: 'center', p: 1, border: '1px solid #f0e8e0', transition: 'all 0.2s', '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 8px 24px rgba(200,146,42,0.15)' } }}>
    <CardContent>
      <Avatar sx={{ bgcolor: `${color}15`, mx: 'auto', mb: 1.5, width: 52, height: 52 }}>
        <Box sx={{ color }}>{icon}</Box>
      </Avatar>
      <Typography variant="h4" sx={{ fontWeight: 700, color, fontFamily: '"Playfair Display", serif' }}>{value}</Typography>
      <Typography variant="body2" sx={{ color: '#888', mt: 0.5, fontWeight: 500 }}>{label}</Typography>
    </CardContent>
  </Card>
);

const FeatureCard = ({ icon, title, desc, path, color }) => {
  const navigate = useNavigate();
  return (
    <Card onClick={() => navigate(path)} sx={{
      cursor: 'pointer', border: '1px solid #f0e8e0', height: '100%',
      transition: 'all 0.25s',
      '&:hover': { transform: 'translateY(-6px)', boxShadow: '0 12px 32px rgba(0,0,0,0.1)', borderColor: color }
    }}>
      <CardContent sx={{ p: 3 }}>
        <Avatar sx={{ bgcolor: `${color}15`, width: 52, height: 52, mb: 2 }}>
          <Box sx={{ color, display: 'flex' }}>{icon}</Box>
        </Avatar>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>{title}</Typography>
        <Typography variant="body2" sx={{ color: '#888', mb: 2, lineHeight: 1.6 }}>{desc}</Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color }}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>Open</Typography>
          <ArrowForward sx={{ fontSize: 16 }} />
        </Box>
      </CardContent>
    </Card>
  );
};

const Home = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const features = [
    { icon: <Inventory />, title: 'Product Management', desc: 'Manage your bakery items, pricing, stock, and categories all in one place.', path: '/products', color: '#c8922a' },
    { icon: <ShoppingBag />, title: 'Order Management', desc: 'Track customer orders, update statuses, and manage pickups efficiently.', path: '/orders', color: '#5c3d2e' },
    { icon: <TrendingUp />, title: 'Analytics Dashboard', desc: 'Get insights on your orders, revenue, and inventory at a glance.', path: '/dashboard', color: '#2e7d32' },
    { icon: <RestaurantMenu />, title: 'Menu', desc: 'Browse all available bakery products and categories.', path: '/menu', color: '#c2185b' },
  ];

  return (
    <Box sx={{ bgcolor: '#fdf6ec', flex: 1 }}>
      {/* Hero */}
      <Box sx={{
        background: 'linear-gradient(135deg, #5c3d2e 0%, #3d2519 50%, #1a0f0a 100%)',
        color: '#fff', py: { xs: 8, md: 12 }, position: 'relative', overflow: 'hidden'
      }}>
        <Box sx={{ position: 'absolute', top: -100, right: -100, width: 400, height: 400, borderRadius: '50%', bgcolor: 'rgba(200,146,42,0.08)', pointerEvents: 'none' }} />
        <Box sx={{ position: 'absolute', bottom: -80, left: -80, width: 300, height: 300, borderRadius: '50%', bgcolor: 'rgba(200,146,42,0.05)', pointerEvents: 'none' }} />
        <Container maxWidth="lg">
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} md={7}>
              <Chip label="🥐 Bakery Management System" size="small" sx={{ bgcolor: 'rgba(200,146,42,0.2)', color: '#e8b84b', mb: 3, fontWeight: 600 }} />
              <Typography variant="h2" sx={{ fontFamily: '"Playfair Display", serif', fontWeight: 700, lineHeight: 1.2, mb: 2 }}>
                {isAuthenticated ? `Welcome back,` : 'Managing Your'}
              </Typography>
              {isAuthenticated ? (
                <Typography variant="h2" sx={{ fontFamily: '"Playfair Display", serif', fontWeight: 700, lineHeight: 1.2, mb: 2, color: '#e8b84b' }}>
                  {user?.name?.split(' ')[0]}! 👋
                </Typography>
              ) : (
                <Typography variant="h2" sx={{ fontFamily: '"Playfair Display", serif', fontWeight: 700, lineHeight: 1.2, mb: 2, color: '#e8b84b' }}>
                  Bakery Made Simple
                </Typography>
              )}
              <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.75)', mb: 4, lineHeight: 1.8, maxWidth: 520 }}>
                A complete bakery management platform for tracking products, orders, inventory, and team operations — all in one beautiful interface.
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                {isAuthenticated ? (
                  <>
                    <Button variant="contained" size="large" onClick={() => navigate('/dashboard')} sx={{ bgcolor: '#c8922a', '&:hover': { bgcolor: '#a67520' }, px: 3 }}>
                      Go to Dashboard
                    </Button>
                    <Button variant="outlined" size="large" onClick={() => navigate('/products')} sx={{ borderColor: 'rgba(255,255,255,0.3)', color: '#fff', '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.05)' }, px: 3 }}>
                      View Products
                    </Button>
                  </>
                ) : (
                  <>
                    <Button variant="contained" size="large" onClick={() => navigate('/register')} sx={{ bgcolor: '#c8922a', '&:hover': { bgcolor: '#a67520' }, px: 3 }}>
                      Get Started Free
                    </Button>
                    <Button variant="outlined" size="large" onClick={() => navigate('/login')} sx={{ borderColor: 'rgba(255,255,255,0.3)', color: '#fff', '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.05)' }, px: 3 }}>
                      Sign In
                    </Button>
                  </>
                )}
              </Box>
            </Grid>
            <Grid item xs={12} md={5} sx={{ textAlign: 'center', display: { xs: 'none', md: 'block' } }}>
              <Box sx={{
                width: 260, height: 260, borderRadius: '50%', bgcolor: 'rgba(200,146,42,0.15)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', mx: 'auto',
                border: '3px solid rgba(200,146,42,0.3)'
              }}>
                <img src={logo} alt="Logo" style={{ width: 200, height: 200, borderRadius: '50%', objectFit: 'cover' }} />
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Stats */}
      <Container maxWidth="lg" sx={{ mt: -4, position: 'relative', zIndex: 10 }}>
        <Grid container spacing={3}>
          {[
            { icon: <LocalCafe />, value: '6', label: 'Product Categories', color: '#c8922a' },
            { icon: <Star />, value: '100%', label: 'Fresh Daily', color: '#5c3d2e' },
            { icon: <ShoppingBag />, value: '24/7', label: 'Order Management', color: '#2e7d32' },
            { icon: <Inventory />, value: 'Live', label: 'Stock Tracking', color: '#c2185b' },
          ].map((s, i) => <Grid item xs={6} md={3} key={i}><StatCard {...s} /></Grid>)}
        </Grid>
      </Container>

      {/* Features */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Typography variant="h3" sx={{ fontFamily: '"Playfair Display", serif', fontWeight: 700, mb: 1.5 }}>
            Everything You Need
          </Typography>
          <Typography variant="body1" sx={{ color: '#888', maxWidth: 500, mx: 'auto', lineHeight: 1.8 }}>
            A complete suite of tools to manage your bakery operations from a single dashboard.
          </Typography>
        </Box>
        <Grid container spacing={3}>
          {features.map((f, i) => <Grid item xs={12} sm={6} md={3} key={i}><FeatureCard {...f} /></Grid>)}
        </Grid>
      </Container>

      {/* CTA */}
      {!isAuthenticated && (
        <Box sx={{ py: 8, bgcolor: '#fff', borderTop: '1px solid #e8ddd0', borderBottom: '1px solid #e8ddd0' }}>
          <Container maxWidth="sm" sx={{ textAlign: 'center' }}>
            <Typography variant="h4" sx={{ fontFamily: '"Playfair Display", serif', fontWeight: 700, mb: 2 }}>
              Ready to Get Started?
            </Typography>
            <Typography variant="body1" sx={{ color: '#888', mb: 4, lineHeight: 1.8 }}>
              Join Layers of Joy today and streamline your bakery operations.
            </Typography>
            <Button variant="contained" size="large" onClick={() => navigate('/register')} sx={{ px: 5, py: 1.5, borderRadius: 3, fontSize: 15 }}>
              Create Free Account
            </Button>
          </Container>
        </Box>
      )}
    </Box>
  );
};

export default Home;
