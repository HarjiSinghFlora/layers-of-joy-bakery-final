import { useState } from 'react';
import {
  AppBar, Toolbar, Typography, Button, IconButton, Avatar, Menu, MenuItem,
  Box, Drawer, List, ListItem, ListItemIcon, ListItemText, Divider,
  useMediaQuery, useTheme, Chip
} from '@mui/material';
import {
  Menu as MenuIcon, Home, Inventory, ShoppingBag, Dashboard,
  Logout, Person, RestaurantMenu, Close, KeyboardArrowDown
} from '@mui/icons-material';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import logo from '../assets/logo.png';

const navLinks = [
  { text: 'Home', icon: <Home fontSize="small" />, path: '/', public: true },
  { text: 'Menu', icon: <RestaurantMenu fontSize="small" />, path: '/menu', public: true },
  { text: 'Products', icon: <Inventory fontSize="small" />, path: '/products', public: false },
  { text: 'Orders', icon: <ShoppingBag fontSize="small" />, path: '/orders', public: false },
  { text: 'Dashboard', icon: <Dashboard fontSize="small" />, path: '/dashboard', public: false },
];

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [anchorEl, setAnchorEl] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const visibleLinks = navLinks.filter(l => l.public || isAuthenticated);
  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    setAnchorEl(null);
    logout();
    navigate('/login');
  };

  const drawer = (
    <Box sx={{ width: 280, height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{
        p: 3,
        background: 'linear-gradient(135deg, #c8922a 0%, #a67520 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <img src={logo} alt="Logo" style={{ height: 42, width: 42, borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(255,255,255,0.6)' }} />
          <Box>
            <Typography variant="subtitle1" sx={{ color: '#fff', fontWeight: 700, lineHeight: 1.2 }}>Layers of Joy</Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)' }}>Bakery Management</Typography>
          </Box>
        </Box>
        <IconButton onClick={() => setDrawerOpen(false)} sx={{ color: '#fff' }}><Close /></IconButton>
      </Box>

      {isAuthenticated && (
        <Box sx={{ px: 3, py: 2, bgcolor: '#fdf6ec', borderBottom: '1px solid #e8ddd0', display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar sx={{ bgcolor: '#c8922a', width: 36, height: 36, fontSize: 14, fontWeight: 700 }}>
            {user?.name?.charAt(0)?.toUpperCase()}
          </Avatar>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 600, color: '#1a1a1a' }}>{user?.name}</Typography>
            <Chip label={user?.role} size="small" sx={{ height: 18, fontSize: 10, bgcolor: user?.role === 'admin' ? '#c8922a' : '#5c3d2e', color: '#fff', mt: 0.3 }} />
          </Box>
        </Box>
      )}

      <List sx={{ flex: 1, pt: 1 }}>
        {visibleLinks.map((item) => (
          <ListItem
            button
            key={item.text}
            onClick={() => { navigate(item.path); setDrawerOpen(false); }}
            sx={{
              mx: 1, borderRadius: 2, mb: 0.5,
              bgcolor: isActive(item.path) ? 'rgba(200,146,42,0.12)' : 'transparent',
              color: isActive(item.path) ? '#c8922a' : '#4a4a4a',
              '&:hover': { bgcolor: 'rgba(200,146,42,0.08)', color: '#c8922a' },
              '& .MuiListItemIcon-root': { color: 'inherit', minWidth: 36 }
            }}
          >
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.text} primaryTypographyProps={{ fontSize: 14, fontWeight: isActive(item.path) ? 600 : 500 }} />
          </ListItem>
        ))}
      </List>

      <Divider />
      <Box sx={{ p: 2 }}>
        {isAuthenticated ? (
          <Button fullWidth variant="outlined" startIcon={<Logout />} onClick={handleLogout}
            sx={{ borderColor: '#e8ddd0', color: '#5c3d2e', '&:hover': { borderColor: '#c8922a', color: '#c8922a' } }}>
            Logout
          </Button>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Button fullWidth variant="outlined" onClick={() => { navigate('/login'); setDrawerOpen(false); }}>Login</Button>
            <Button fullWidth variant="contained" onClick={() => { navigate('/register'); setDrawerOpen(false); }}>Register</Button>
          </Box>
        )}
      </Box>
    </Box>
  );

  return (
    <>
      <AppBar position="sticky" elevation={0} sx={{
        background: 'rgba(255,255,255,0.97)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid #e8ddd0',
        color: '#1a1a1a'
      }}>
        <Toolbar sx={{ px: { xs: 2, md: 4 }, minHeight: { xs: 64, md: 70 } }}>
          {isMobile && (
            <IconButton edge="start" onClick={() => setDrawerOpen(true)} sx={{ mr: 1, color: '#5c3d2e' }}>
              <MenuIcon />
            </IconButton>
          )}

          <Box
            sx={{ display: 'flex', alignItems: 'center', gap: 1.5, cursor: 'pointer', flexGrow: { xs: 1, md: 0 }, mr: { md: 4 } }}
            onClick={() => navigate('/')}
          >
            <img src={logo} alt="Logo" style={{ height: 40, width: 40, borderRadius: '50%', objectFit: 'cover' }} />
            <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1a1a1a', lineHeight: 1.1, fontFamily: '"Playfair Display", serif' }}>
                Layers of Joy
              </Typography>
              <Typography variant="caption" sx={{ color: '#888', lineHeight: 1 }}>Bakery Management</Typography>
            </Box>
          </Box>

          {!isMobile && (
            <Box sx={{ display: 'flex', gap: 0.5, flex: 1 }}>
              {visibleLinks.map((item) => (
                <Button
                  key={item.text}
                  onClick={() => navigate(item.path)}
                  startIcon={item.icon}
                  sx={{
                    color: isActive(item.path) ? '#c8922a' : '#4a4a4a',
                    bgcolor: isActive(item.path) ? 'rgba(200,146,42,0.1)' : 'transparent',
                    px: 2, py: 1, borderRadius: 2,
                    fontWeight: isActive(item.path) ? 600 : 500,
                    fontSize: 13,
                    '&:hover': { bgcolor: 'rgba(200,146,42,0.08)', color: '#c8922a' }
                  }}
                >
                  {item.text}
                </Button>
              ))}
            </Box>
          )}

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 'auto' }}>
            {!isAuthenticated && !isMobile && (
              <>
                <Button variant="outlined" onClick={() => navigate('/login')}
                  sx={{ borderColor: '#e8ddd0', color: '#5c3d2e', '&:hover': { borderColor: '#c8922a', color: '#c8922a' }, py: 0.8 }}>
                  Login
                </Button>
                <Button variant="contained" onClick={() => navigate('/register')} sx={{ py: 0.8 }}>
                  Register
                </Button>
              </>
            )}
            {isAuthenticated && (
              <>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer', px: 1.5, py: 0.8, borderRadius: 3, '&:hover': { bgcolor: 'rgba(200,146,42,0.08)' } }}
                  onClick={(e) => setAnchorEl(e.currentTarget)}>
                  <Avatar sx={{ bgcolor: '#c8922a', width: 34, height: 34, fontSize: 13, fontWeight: 700 }}>
                    {user?.name?.charAt(0)?.toUpperCase()}
                  </Avatar>
                  {!isMobile && (
                    <Box sx={{ display: { xs: 'none', md: 'block' } }}>
                      <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.2, color: '#1a1a1a' }}>{user?.name}</Typography>
                      <Typography variant="caption" sx={{ color: '#888', textTransform: 'capitalize' }}>{user?.role}</Typography>
                    </Box>
                  )}
                  <KeyboardArrowDown sx={{ fontSize: 18, color: '#888' }} />
                </Box>
                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={() => setAnchorEl(null)}
                  PaperProps={{ sx: { borderRadius: 2, mt: 1, minWidth: 200, boxShadow: '0 8px 24px rgba(0,0,0,0.12)', border: '1px solid #e8ddd0' } }}
                >
                  <Box sx={{ px: 2, py: 1.5, borderBottom: '1px solid #f0e8e0' }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{user?.name}</Typography>
                    <Typography variant="caption" sx={{ color: '#888' }}>{user?.email}</Typography>
                  </Box>
                  <MenuItem onClick={() => { setAnchorEl(null); navigate('/dashboard'); }} sx={{ gap: 1.5, py: 1.2 }}>
                    <Dashboard fontSize="small" sx={{ color: '#888' }} /> Dashboard
                  </MenuItem>
                  <Divider />
                  <MenuItem onClick={handleLogout} sx={{ gap: 1.5, py: 1.2, color: '#e53935' }}>
                    <Logout fontSize="small" /> Logout
                  </MenuItem>
                </Menu>
              </>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}
        PaperProps={{ sx: { width: 280 } }}>
        {drawer}
      </Drawer>
    </>
  );
};

export default Navbar;
