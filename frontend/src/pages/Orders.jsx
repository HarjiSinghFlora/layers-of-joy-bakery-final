import { useState, useEffect } from 'react';
import {
  Box, Container, Paper, Typography, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip, IconButton, Menu, MenuItem,
  TextField, InputAdornment, Grid, Card, CardContent, CircularProgress,
  Alert, Skeleton, Avatar
} from '@mui/material';
import { Add, Search, MoreVert, CheckCircle, Cancel, LocalShipping, ShoppingBag, TrendingUp, Pending, Done, Kitchen } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { orderService } from '../services/api';
import toast from 'react-hot-toast';

const statusConfig = {
  pending:   { color: '#ff9800', bg: '#fff3e0', label: 'Pending' },
  confirmed: { color: '#2196f3', bg: '#e3f2fd', label: 'Confirmed' },
  preparing: { color: '#9c27b0', bg: '#f3e5f5', label: 'Preparing' },
  ready:     { color: '#4caf50', bg: '#e8f5e9', label: 'Ready' },
  completed: { color: '#43a047', bg: '#e8f5e9', label: 'Completed' },
  cancelled: { color: '#f44336', bg: '#ffebee', label: 'Cancelled' },
};

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const navigate = useNavigate();

  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = async () => {
    try {
      const res = await orderService.getAll();
      setOrders(res.data);
    } catch { toast.error('Failed to load orders'); }
    finally { setLoading(false); }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await orderService.updateStatus(orderId, newStatus);
      toast.success(`Status updated to ${newStatus}`);
      fetchOrders();
    } catch { toast.error('Failed to update status'); }
    setAnchorEl(null);
  };

  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    preparing: orders.filter(o => ['confirmed', 'preparing'].includes(o.status)).length,
    completed: orders.filter(o => o.status === 'completed').length,
    revenue: orders.filter(o => o.status === 'completed').reduce((s, o) => s + o.total, 0),
  };

  const filtered = orders.filter(o => {
    const matchSearch = o.orderNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.customerEmail?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <Box sx={{ bgcolor: '#fdf6ec', minHeight: '100vh', pb: 6 }}>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, fontFamily: '"Playfair Display", serif' }}>Orders</Typography>
            <Typography variant="body2" sx={{ color: '#888', mt: 0.5 }}>{orders.length} total orders</Typography>
          </Box>
          <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/orders/new')} sx={{ borderRadius: 3, px: 3 }}>
            New Order
          </Button>
        </Box>

        {/* Stats */}
        <Grid container spacing={2.5} sx={{ mb: 4 }}>
          {[
            { label: 'Total', value: stats.total, icon: <ShoppingBag />, color: '#5c3d2e' },
            { label: 'Pending', value: stats.pending, icon: <Pending />, color: '#ff9800' },
            { label: 'In Progress', value: stats.preparing, icon: <Kitchen />, color: '#9c27b0' },
            { label: 'Completed', value: stats.completed, icon: <Done />, color: '#4caf50' },
            { label: 'Revenue', value: `$${stats.revenue.toFixed(0)}`, icon: <TrendingUp />, color: '#c8922a' },
          ].map((s, i) => (
            <Grid item xs={6} sm={4} md key={i}>
              <Card sx={{ border: '1px solid #f0e8e0' }}>
                <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar sx={{ bgcolor: `${s.color}15`, width: 38, height: 38 }}>
                      <Box sx={{ color: s.color, display: 'flex', fontSize: 18 }}>{s.icon}</Box>
                    </Avatar>
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 700, color: s.color, lineHeight: 1.2 }}>{s.value}</Typography>
                      <Typography variant="caption" sx={{ color: '#888' }}>{s.label}</Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Filters */}
        <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap', alignItems: 'center' }}>
          <TextField size="small" placeholder="Search orders..." value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)} sx={{ flex: 1, minWidth: 200 }}
            InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ color: '#aaa', fontSize: 18 }} /></InputAdornment> }} />
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {['all', 'pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'].map(s => (
              <Chip key={s} label={s === 'all' ? 'All' : statusConfig[s]?.label || s}
                onClick={() => setStatusFilter(s)} size="small"
                sx={{ cursor: 'pointer', fontWeight: statusFilter === s ? 700 : 500,
                  bgcolor: statusFilter === s ? (s === 'all' ? '#c8922a' : statusConfig[s]?.color) : '#f5e6d0',
                  color: statusFilter === s ? '#fff' : '#888',
                  '&:hover': { opacity: 0.85 } }} />
            ))}
          </Box>
        </Box>

        {loading ? (
          <Paper sx={{ borderRadius: 3, overflow: 'hidden', border: '1px solid #f0e8e0' }}>
            {[...Array(5)].map((_, i) => <Skeleton key={i} height={60} sx={{ m: 1 }} />)}
          </Paper>
        ) : filtered.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 10 }}>
            <ShoppingBag sx={{ fontSize: 64, color: '#ddd', mb: 2 }} />
            <Typography variant="h6" sx={{ color: '#aaa', mb: 1 }}>No orders found</Typography>
            <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/orders/new')}>Create First Order</Button>
          </Box>
        ) : (
          <Paper elevation={0} sx={{ borderRadius: 3, overflow: 'hidden', border: '1px solid #f0e8e0' }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: '#fdf0e0' }}>
                    {['Order #', 'Customer', 'Date', 'Items', 'Total', 'Status', 'Pickup', 'Actions'].map(h => (
                      <TableCell key={h} sx={{ fontWeight: 700, fontSize: 12, color: '#888', borderBottom: '1px solid #f0e8e0', py: 1.5 }}>{h}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filtered.map(order => (
                    <TableRow key={order._id} hover sx={{ '&:hover': { bgcolor: '#fdf9f4' } }}>
                      <TableCell>
                        <Typography sx={{ fontWeight: 700, fontSize: 13, color: '#5c3d2e' }}>{order.orderNumber}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography sx={{ fontWeight: 600, fontSize: 13 }}>{order.customerName}</Typography>
                        <Typography variant="caption" sx={{ color: '#aaa' }}>{order.customerEmail}</Typography>
                      </TableCell>
                      <TableCell sx={{ fontSize: 12, color: '#888' }}>{new Date(order.orderDate).toLocaleDateString()}</TableCell>
                      <TableCell sx={{ fontSize: 13 }}>{order.items?.length || 0} items</TableCell>
                      <TableCell>
                        <Typography sx={{ fontWeight: 700, fontSize: 13, color: '#c8922a' }}>${order.total?.toFixed(2)}</Typography>
                      </TableCell>
                      <TableCell>
                        {statusConfig[order.status] && (
                          <Chip label={statusConfig[order.status].label} size="small"
                            sx={{ bgcolor: statusConfig[order.status].bg, color: statusConfig[order.status].color, fontWeight: 700, fontSize: 11, height: 22 }} />
                        )}
                      </TableCell>
                      <TableCell sx={{ fontSize: 12, color: '#888' }}>{new Date(order.pickupDate).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <IconButton size="small" onClick={(e) => { setAnchorEl(e.currentTarget); setSelectedOrder(order); }}>
                          <MoreVert fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        )}

        <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}
          PaperProps={{ sx: { borderRadius: 2, mt: 1, boxShadow: '0 8px 24px rgba(0,0,0,0.12)', border: '1px solid #f0e8e0', minWidth: 180 } }}>
          {[
            { label: 'Confirm', status: 'confirmed', icon: <CheckCircle fontSize="small" sx={{ color: '#2196f3' }} /> },
            { label: 'Start Preparing', status: 'preparing', icon: <Kitchen fontSize="small" sx={{ color: '#9c27b0' }} /> },
            { label: 'Mark Ready', status: 'ready', icon: <LocalShipping fontSize="small" sx={{ color: '#4caf50' }} /> },
            { label: 'Complete', status: 'completed', icon: <Done fontSize="small" sx={{ color: '#43a047' }} /> },
            { label: 'Cancel', status: 'cancelled', icon: <Cancel fontSize="small" sx={{ color: '#f44336' }} /> },
          ].map(item => (
            <MenuItem key={item.status} onClick={() => handleStatusChange(selectedOrder?._id, item.status)}
              sx={{ gap: 1.5, py: 1.2, fontSize: 14 }}>
              {item.icon} {item.label}
            </MenuItem>
          ))}
        </Menu>
      </Container>
    </Box>
  );
};

export default Orders;
