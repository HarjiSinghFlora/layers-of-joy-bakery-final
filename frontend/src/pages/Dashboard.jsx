import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { productService, orderService } from '../services/api';
import {
  Container, Grid, Card, CardContent, Typography, Box, CircularProgress,
  Alert, Avatar, Chip, LinearProgress, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Button
} from '@mui/material';
import { Inventory, ShoppingBag, TrendingUp, Warning, People, ArrowForward, CheckCircle } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const StatCard = ({ icon, value, label, color, sub }) => (
  <Card sx={{ border: '1px solid #f0e8e0', transition: 'all 0.2s', '&:hover': { boxShadow: '0 8px 24px rgba(0,0,0,0.1)' } }}>
    <CardContent sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="body2" sx={{ color: '#888', fontWeight: 500, mb: 0.5 }}>{label}</Typography>
          <Typography variant="h4" sx={{ fontWeight: 700, color: '#1a1a1a', fontFamily: '"Playfair Display", serif' }}>{value}</Typography>
          {sub && <Typography variant="caption" sx={{ color: '#aaa' }}>{sub}</Typography>}
        </Box>
        <Avatar sx={{ bgcolor: `${color}15`, width: 48, height: 48 }}>
          <Box sx={{ color, display: 'flex' }}>{icon}</Box>
        </Avatar>
      </Box>
    </CardContent>
  </Card>
);

const statusColors = { pending: '#ff9800', confirmed: '#2196f3', preparing: '#9c27b0', ready: '#4caf50', completed: '#43a047', cancelled: '#f44336' };

const Dashboard = () => {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pRes, oRes] = await Promise.all([productService.getAll(), orderService.getAll()]);
        setProducts(pRes.data);
        setOrders(oRes.data);
      } catch (err) {
        setError('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}><CircularProgress sx={{ color: '#c8922a' }} /></Box>;

  const totalRevenue = orders.filter(o => o.status === 'completed').reduce((s, o) => s + o.total, 0);
  const pendingOrders = orders.filter(o => o.status === 'pending').length;
  const lowStockItems = products.filter(p => p.stockQuantity < 5);
  const recentOrders = [...orders].sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate)).slice(0, 5);
  const categoryData = ['Croissants','Cakes','Cookies','Breads','Pastries','Muffins'].map(cat => ({
    name: cat, count: products.filter(p => p.category === cat).length
  })).filter(c => c.count > 0);

  return (
    <Box sx={{ bgcolor: '#fdf6ec', minHeight: '100vh' }}>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 700, fontFamily: '"Playfair Display", serif' }}>Dashboard</Typography>
          <Typography variant="body2" sx={{ color: '#888', mt: 0.5 }}>Welcome back, {user?.name} — here's what's happening today.</Typography>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>}

        {/* Stats */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={6} md={3}><StatCard icon={<Inventory />} value={products.length} label="Total Products" color="#c8922a" /></Grid>
          <Grid item xs={6} md={3}><StatCard icon={<ShoppingBag />} value={orders.length} label="Total Orders" color="#5c3d2e" sub={`${pendingOrders} pending`} /></Grid>
          <Grid item xs={6} md={3}><StatCard icon={<TrendingUp />} value={`$${totalRevenue.toFixed(0)}`} label="Revenue" color="#2e7d32" sub="From completed orders" /></Grid>
          <Grid item xs={6} md={3}><StatCard icon={<Warning />} value={lowStockItems.length} label="Low Stock" color="#f44336" sub="Under 5 units" /></Grid>
        </Grid>

        <Grid container spacing={3}>
          {/* Recent Orders */}
          <Grid item xs={12} lg={8}>
            <Card sx={{ border: '1px solid #f0e8e0' }}>
              <Box sx={{ p: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f0e8e0' }}>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>Recent Orders</Typography>
                <Button endIcon={<ArrowForward />} onClick={() => navigate('/orders')} sx={{ color: '#c8922a', fontWeight: 600, fontSize: 13 }}>View All</Button>
              </Box>
              {recentOrders.length === 0 ? (
                <Box sx={{ p: 4, textAlign: 'center' }}>
                  <ShoppingBag sx={{ fontSize: 48, color: '#ddd', mb: 1 }} />
                  <Typography variant="body2" sx={{ color: '#aaa' }}>No orders yet</Typography>
                </Box>
              ) : (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ bgcolor: '#fdf6ec' }}>
                        {['Order #', 'Customer', 'Total', 'Status', 'Date'].map(h => (
                          <TableCell key={h} sx={{ fontWeight: 600, fontSize: 12, color: '#888', borderBottom: '1px solid #f0e8e0' }}>{h}</TableCell>
                        ))}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {recentOrders.map(order => (
                        <TableRow key={order._id} hover>
                          <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>{order.orderNumber}</TableCell>
                          <TableCell sx={{ fontSize: 13 }}>{order.customerName}</TableCell>
                          <TableCell sx={{ fontWeight: 600, color: '#c8922a', fontSize: 13 }}>${order.total?.toFixed(2)}</TableCell>
                          <TableCell>
                            <Chip label={order.status} size="small" sx={{ bgcolor: `${statusColors[order.status]}18`, color: statusColors[order.status], fontWeight: 600, fontSize: 11, height: 22 }} />
                          </TableCell>
                          <TableCell sx={{ fontSize: 12, color: '#888' }}>{new Date(order.orderDate).toLocaleDateString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Card>
          </Grid>

          {/* Sidebar */}
          <Grid item xs={12} lg={4}>
            {/* Inventory by Category */}
            <Card sx={{ border: '1px solid #f0e8e0', mb: 3 }}>
              <Box sx={{ p: 3, borderBottom: '1px solid #f0e8e0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>Inventory Overview</Typography>
                <Button endIcon={<ArrowForward />} onClick={() => navigate('/products')} sx={{ color: '#c8922a', fontWeight: 600, fontSize: 13 }}>Manage</Button>
              </Box>
              <Box sx={{ p: 3 }}>
                {categoryData.length === 0 ? (
                  <Typography variant="body2" sx={{ color: '#aaa', textAlign: 'center' }}>No products yet</Typography>
                ) : (
                  categoryData.map(cat => (
                    <Box key={cat.name} sx={{ mb: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>{cat.name}</Typography>
                        <Typography variant="body2" sx={{ color: '#888' }}>{cat.count}</Typography>
                      </Box>
                      <LinearProgress variant="determinate" value={(cat.count / products.length) * 100}
                        sx={{ height: 6, borderRadius: 3, bgcolor: '#f0e8e0', '& .MuiLinearProgress-bar': { bgcolor: '#c8922a', borderRadius: 3 } }} />
                    </Box>
                  ))
                )}
              </Box>
            </Card>

            {/* Low Stock Alert */}
            {lowStockItems.length > 0 && (
              <Card sx={{ border: '1px solid #ffcdd2', bgcolor: '#fff5f5' }}>
                <Box sx={{ p: 3, borderBottom: '1px solid #ffcdd2' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Warning sx={{ color: '#f44336', fontSize: 18 }} />
                    <Typography variant="h6" sx={{ fontWeight: 700, color: '#f44336' }}>Low Stock Alert</Typography>
                  </Box>
                </Box>
                <Box sx={{ p: 2 }}>
                  {lowStockItems.slice(0, 4).map(p => (
                    <Box key={p._id} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1, borderBottom: '1px solid #ffcdd2' }}>
                      <Typography variant="body2" sx={{ fontWeight: 500 }} noWrap>{p.name}</Typography>
                      <Chip label={`${p.stockQuantity} left`} size="small" sx={{ bgcolor: '#ffcdd2', color: '#c62828', fontSize: 11, height: 20, fontWeight: 600 }} />
                    </Box>
                  ))}
                </Box>
              </Card>
            )}
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default Dashboard;
