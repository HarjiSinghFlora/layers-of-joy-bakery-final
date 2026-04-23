import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { productService, orderService } from '../services/api';
import {
  Box, Container, Typography, Button, Paper, TextField, Grid, MenuItem,
  Alert, CircularProgress, InputAdornment, Table, TableBody, TableCell,
  TableHead, TableRow, IconButton, Divider, Chip, Avatar
} from '@mui/material';
import { ArrowBack, Add, Remove, Delete, ShoppingBag, Person, Email, Phone, Event, Notes } from '@mui/icons-material';
import toast from 'react-hot-toast';

const CreateOrder = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');
  const [cart, setCart] = useState([]);
  const [form, setForm] = useState({ customerName: '', customerEmail: '', customerPhone: '', pickupDate: '', notes: '', selectedProduct: '' });

  useEffect(() => {
    productService.getAll()
      .then(res => setProducts(res.data.filter(p => p.isAvailable && p.stockQuantity > 0)))
      .catch(() => toast.error('Failed to load products'))
      .finally(() => setFetching(false));
  }, []);

  const addToCart = () => {
    if (!form.selectedProduct) return;
    const product = products.find(p => p._id === form.selectedProduct);
    if (!product) return;
    const existing = cart.find(i => i.productId === product._id);
    if (existing) {
      if (existing.quantity >= product.stockQuantity) { toast.error('Not enough stock'); return; }
      setCart(cart.map(i => i.productId === product._id ? { ...i, quantity: i.quantity + 1 } : i));
    } else {
      setCart([...cart, { productId: product._id, name: product.name, price: product.price, quantity: 1, maxQty: product.stockQuantity }]);
    }
  };

  const updateQty = (productId, delta) => {
    setCart(cart.map(i => i.productId === productId ? { ...i, quantity: Math.max(1, Math.min(i.quantity + delta, i.maxQty)) } : i).filter(i => i.quantity > 0));
  };

  const removeFromCart = (productId) => setCart(cart.filter(i => i.productId !== productId));

  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const tax = subtotal * 0.13;
  const total = subtotal + tax;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cart.length === 0) { setError('Add at least one item'); return; }
    setLoading(true); setError('');
    try {
      await orderService.create({
        customerName: form.customerName,
        customerEmail: form.customerEmail,
        customerPhone: form.customerPhone,
        pickupDate: form.pickupDate,
        notes: form.notes,
        items: cart.map(i => ({ productId: i.productId, quantity: i.quantity }))
      });
      toast.success('Order created successfully!');
      navigate('/orders');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create order');
    } finally { setLoading(false); }
  };

  return (
    <Box sx={{ bgcolor: '#fdf6ec', minHeight: '100vh', py: 4 }}>
      <Container maxWidth="lg">
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
          <Button startIcon={<ArrowBack />} onClick={() => navigate('/orders')}
            sx={{ color: '#5c3d2e', '&:hover': { bgcolor: 'rgba(92,61,46,0.08)' } }}>
            Back
          </Button>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, fontFamily: '"Playfair Display", serif' }}>New Order</Typography>
            <Typography variant="body2" sx={{ color: '#888' }}>Create a customer order</Typography>
          </Box>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>}

        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            {/* Customer Info */}
            <Grid item xs={12} md={7}>
              <Paper elevation={0} sx={{ p: 4, borderRadius: 3, border: '1px solid #e8ddd0', mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>Customer Information</Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: '#4a4a4a' }}>Full Name *</Typography>
                    <TextField fullWidth required value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                      placeholder="John Doe" size="small"
                      InputProps={{ startAdornment: <InputAdornment position="start"><Person sx={{ color: '#aaa', fontSize: 16 }} /></InputAdornment> }} />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: '#4a4a4a' }}>Email *</Typography>
                    <TextField fullWidth required type="email" value={form.customerEmail} onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                      placeholder="customer@email.com" size="small"
                      InputProps={{ startAdornment: <InputAdornment position="start"><Email sx={{ color: '#aaa', fontSize: 16 }} /></InputAdornment> }} />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: '#4a4a4a' }}>Phone *</Typography>
                    <TextField fullWidth required value={form.customerPhone} onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                      placeholder="(555) 000-0000" size="small"
                      InputProps={{ startAdornment: <InputAdornment position="start"><Phone sx={{ color: '#aaa', fontSize: 16 }} /></InputAdornment> }} />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: '#4a4a4a' }}>Pickup Date *</Typography>
                    <TextField fullWidth required type="date" value={form.pickupDate} onChange={(e) => setForm({ ...form, pickupDate: e.target.value })}
                      size="small" InputLabelProps={{ shrink: true }}
                      inputProps={{ min: new Date().toISOString().split('T')[0] }} />
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: '#4a4a4a' }}>Notes</Typography>
                    <TextField fullWidth multiline rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      placeholder="Special requests or instructions" size="small" />
                  </Grid>
                </Grid>
              </Paper>

              {/* Add Items */}
              <Paper elevation={0} sx={{ p: 4, borderRadius: 3, border: '1px solid #e8ddd0' }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>Add Items</Typography>
                <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                  <TextField select fullWidth value={form.selectedProduct}
                    onChange={(e) => setForm({ ...form, selectedProduct: e.target.value })}
                    label="Select Product" size="small" disabled={fetching}>
                    {products.map(p => (
                      <MenuItem key={p._id} value={p._id}>
                        {p.name} — ${p.price?.toFixed(2)} ({p.stockQuantity} in stock)
                      </MenuItem>
                    ))}
                  </TextField>
                  <Button variant="contained" startIcon={<Add />} onClick={addToCart}
                    disabled={!form.selectedProduct || fetching} sx={{ whiteSpace: 'nowrap', px: 3 }}>
                    Add
                  </Button>
                </Box>

                {cart.length > 0 ? (
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ bgcolor: '#fdf0e0' }}>
                        {['Product', 'Price', 'Qty', 'Subtotal', ''].map(h => (
                          <TableCell key={h} sx={{ fontWeight: 700, fontSize: 12, color: '#888' }}>{h}</TableCell>
                        ))}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {cart.map(item => (
                        <TableRow key={item.productId}>
                          <TableCell sx={{ fontWeight: 600, fontSize: 13 }}>{item.name}</TableCell>
                          <TableCell sx={{ fontSize: 13 }}>${item.price.toFixed(2)}</TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <IconButton size="small" onClick={() => updateQty(item.productId, -1)}><Remove sx={{ fontSize: 14 }} /></IconButton>
                              <Typography sx={{ minWidth: 24, textAlign: 'center', fontWeight: 600, fontSize: 13 }}>{item.quantity}</Typography>
                              <IconButton size="small" onClick={() => updateQty(item.productId, 1)} disabled={item.quantity >= item.maxQty}><Add sx={{ fontSize: 14 }} /></IconButton>
                            </Box>
                          </TableCell>
                          <TableCell sx={{ fontWeight: 700, color: '#c8922a', fontSize: 13 }}>${(item.price * item.quantity).toFixed(2)}</TableCell>
                          <TableCell>
                            <IconButton size="small" color="error" onClick={() => removeFromCart(item.productId)}><Delete sx={{ fontSize: 16 }} /></IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <Box sx={{ textAlign: 'center', py: 4, bgcolor: '#fdf9f4', borderRadius: 2, border: '1px dashed #e8ddd0' }}>
                    <ShoppingBag sx={{ fontSize: 36, color: '#ddd', mb: 1 }} />
                    <Typography variant="body2" sx={{ color: '#aaa' }}>No items added yet</Typography>
                  </Box>
                )}
              </Paper>
            </Grid>

            {/* Order Summary */}
            <Grid item xs={12} md={5}>
              <Paper elevation={0} sx={{ p: 4, borderRadius: 3, border: '1px solid #e8ddd0', position: 'sticky', top: 20 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>Order Summary</Typography>
                {cart.length === 0 ? (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <Typography variant="body2" sx={{ color: '#aaa' }}>Add items to see summary</Typography>
                  </Box>
                ) : (
                  <>
                    <Box sx={{ mb: 3 }}>
                      {cart.map(item => (
                        <Box key={item.productId} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="body2" sx={{ color: '#666' }}>{item.name} × {item.quantity}</Typography>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>${(item.price * item.quantity).toFixed(2)}</Typography>
                        </Box>
                      ))}
                    </Box>
                    <Divider sx={{ mb: 2 }} />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" sx={{ color: '#888' }}>Subtotal</Typography>
                      <Typography variant="body2">${subtotal.toFixed(2)}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                      <Typography variant="body2" sx={{ color: '#888' }}>Tax (13% HST)</Typography>
                      <Typography variant="body2">${tax.toFixed(2)}</Typography>
                    </Box>
                    <Divider sx={{ mb: 2 }} />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                      <Typography variant="h6" sx={{ fontWeight: 700 }}>Total</Typography>
                      <Typography variant="h6" sx={{ fontWeight: 700, color: '#c8922a' }}>${total.toFixed(2)}</Typography>
                    </Box>
                    <Chip label={`${cart.reduce((s, i) => s + i.quantity, 0)} items`} sx={{ mb: 3, bgcolor: '#f5e6d0', color: '#a67520', fontWeight: 600 }} />
                  </>
                )}
                <Button fullWidth type="submit" variant="contained" size="large"
                  disabled={loading || cart.length === 0}
                  sx={{ py: 1.4, borderRadius: 3, fontSize: 15 }}>
                  {loading ? <CircularProgress size={22} sx={{ color: '#fff' }} /> : 'Place Order'}
                </Button>
              </Paper>
            </Grid>
          </Grid>
        </form>
      </Container>
    </Box>
  );
};

export default CreateOrder;
