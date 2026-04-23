import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { productService } from '../services/api';
import {
  Container, Box, Typography, TextField, Button, Paper, MenuItem,
  Alert, CircularProgress, Grid, Divider, Avatar, InputAdornment
} from '@mui/material';
import { ArrowBack, Save, AddPhotoAlternate, AttachMoney, Category, Inventory2 } from '@mui/icons-material';
import toast from 'react-hot-toast';

const categories = ['Croissants', 'Cakes', 'Cookies', 'Breads', 'Pastries', 'Muffins'];

const ProductForm = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', description: '', price: '', category: 'Cakes', stockQuantity: '', imageUrl: '', isAvailable: true });
  const isEdit = Boolean(id);

  useEffect(() => {
    if (isEdit) {
      setFetching(true);
      productService.getById(id)
        .then(res => setForm({ name: res.data.name || '', description: res.data.description || '', price: res.data.price || '', category: res.data.category || 'Cakes', stockQuantity: res.data.stockQuantity || '', imageUrl: res.data.imageUrl || '', isAvailable: res.data.isAvailable !== false }))
        .catch(() => setError('Failed to load product'))
        .finally(() => setFetching(false));
    }
  }, [id]);

  if (user?.role !== 'admin') return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
      <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>Access Denied</Typography>
        <Typography sx={{ color: '#888', mb: 3 }}>Only admins can manage products.</Typography>
        <Button variant="contained" onClick={() => navigate('/products')}>Back to Products</Button>
      </Paper>
    </Box>
  );

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (parseFloat(form.price) <= 0) { setError('Price must be greater than 0'); return; }
    if (parseInt(form.stockQuantity) < 0) { setError('Stock quantity cannot be negative'); return; }
    setLoading(true); setError('');
    const payload = { ...form, price: parseFloat(form.price), stockQuantity: parseInt(form.stockQuantity) };
    try {
      if (isEdit) await productService.update(id, payload);
      else await productService.create(payload);
      toast.success(isEdit ? 'Product updated!' : 'Product created!');
      navigate('/products');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save product');
    } finally { setLoading(false); }
  };

  if (fetching) return <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}><CircularProgress sx={{ color: '#c8922a' }} /></Box>;

  return (
    <Box sx={{ bgcolor: '#fdf6ec', minHeight: '100vh', py: 4 }}>
      <Container maxWidth="md">
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
          <Button startIcon={<ArrowBack />} onClick={() => navigate('/products')}
            sx={{ color: '#5c3d2e', '&:hover': { bgcolor: 'rgba(92,61,46,0.08)' } }}>
            Back
          </Button>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, fontFamily: '"Playfair Display", serif' }}>
              {isEdit ? 'Edit Product' : 'New Product'}
            </Typography>
            <Typography variant="body2" sx={{ color: '#888' }}>
              {isEdit ? 'Update product information' : 'Add a new item to your bakery'}
            </Typography>
          </Box>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>}

        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Paper elevation={0} sx={{ p: 4, borderRadius: 3, border: '1px solid #e8ddd0' }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>Product Details</Typography>
              <form onSubmit={handleSubmit}>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: '#4a4a4a' }}>Product Name *</Typography>
                <TextField fullWidth name="name" value={form.name} onChange={handleChange} required placeholder="e.g. Chocolate Croissant" sx={{ mb: 2.5 }} />

                <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: '#4a4a4a' }}>Description *</Typography>
                <TextField fullWidth name="description" value={form.description} onChange={handleChange} required multiline rows={3}
                  placeholder="Describe this product..." sx={{ mb: 2.5 }} />

                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: '#4a4a4a' }}>Price (CAD) *</Typography>
                    <TextField fullWidth name="price" type="number" value={form.price} onChange={handleChange} required
                      inputProps={{ min: 0, step: 0.01 }}
                      InputProps={{ startAdornment: <InputAdornment position="start"><AttachMoney sx={{ color: '#aaa', fontSize: 18 }} /></InputAdornment> }} />
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: '#4a4a4a' }}>Stock Quantity *</Typography>
                    <TextField fullWidth name="stockQuantity" type="number" value={form.stockQuantity} onChange={handleChange} required
                      inputProps={{ min: 0 }}
                      InputProps={{ startAdornment: <InputAdornment position="start"><Inventory2 sx={{ color: '#aaa', fontSize: 18 }} /></InputAdornment> }} />
                  </Grid>
                </Grid>

                <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, mt: 2.5, color: '#4a4a4a' }}>Category *</Typography>
                <TextField fullWidth select name="category" value={form.category} onChange={handleChange} required sx={{ mb: 2.5 }}
                  InputProps={{ startAdornment: <InputAdornment position="start"><Category sx={{ color: '#aaa', fontSize: 18 }} /></InputAdornment> }}>
                  {categories.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                </TextField>

                <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5, color: '#4a4a4a' }}>Image URL</Typography>
                <TextField fullWidth name="imageUrl" value={form.imageUrl} onChange={handleChange}
                  placeholder="https://example.com/image.jpg" sx={{ mb: 3 }}
                  InputProps={{ startAdornment: <InputAdornment position="start"><AddPhotoAlternate sx={{ color: '#aaa', fontSize: 18 }} /></InputAdornment> }} />

                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Button type="submit" variant="contained" startIcon={loading ? <CircularProgress size={16} sx={{ color: '#fff' }} /> : <Save />}
                    disabled={loading} sx={{ px: 4, py: 1.2, borderRadius: 3 }}>
                    {loading ? 'Saving...' : (isEdit ? 'Update Product' : 'Create Product')}
                  </Button>
                  <Button variant="outlined" onClick={() => navigate('/products')}
                    sx={{ px: 3, borderColor: '#e8ddd0', color: '#666' }}>
                    Cancel
                  </Button>
                </Box>
              </form>
            </Paper>
          </Grid>

          {/* Preview */}
          <Grid item xs={12} md={4}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid #e8ddd0', position: 'sticky', top: 20 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Preview</Typography>
              <Box sx={{ borderRadius: 2, overflow: 'hidden', mb: 2, bgcolor: '#f5f5f5', height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {form.imageUrl ? (
                  <img src={form.imageUrl} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={(e) => { e.target.style.display = 'none'; }} />
                ) : (
                  <AddPhotoAlternate sx={{ fontSize: 48, color: '#ddd' }} />
                )}
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>{form.name || 'Product Name'}</Typography>
              <Typography variant="body2" sx={{ color: '#888', mb: 1.5, lineHeight: 1.5 }}>{form.description || 'Description will appear here'}</Typography>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6" sx={{ color: '#c8922a', fontWeight: 700 }}>
                  {form.price ? `$${parseFloat(form.price).toFixed(2)}` : '$0.00'}
                </Typography>
                <Typography variant="caption" sx={{ bgcolor: '#f5e6d0', color: '#a67520', px: 1, py: 0.3, borderRadius: 1, fontWeight: 600 }}>
                  {form.category}
                </Typography>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default ProductForm;
