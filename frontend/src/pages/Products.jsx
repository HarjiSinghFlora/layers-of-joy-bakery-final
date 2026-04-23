import { useState, useEffect } from 'react';
import {
  Box, Container, Grid, Card, CardMedia, CardContent, CardActions, Typography, Button,
  TextField, InputAdornment, Chip, FormControl, InputLabel, Select, MenuItem, Pagination,
  Fab, Tooltip, Alert, CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions,
  IconButton, Skeleton
} from '@mui/material';
import { Search, Add, Edit, Delete, Warning, Close, Inventory } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { productService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const categories = ['all', 'Croissants', 'Cakes', 'Cookies', 'Breads', 'Pastries', 'Muffins'];

const ProductCard = ({ product, isAdmin, onEdit, onDelete }) => (
  <Card sx={{
    height: '100%', display: 'flex', flexDirection: 'column',
    border: '1px solid #f0e8e0', transition: 'all 0.25s',
    '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 12px 32px rgba(0,0,0,0.1)' }
  }}>
    <Box sx={{ position: 'relative' }}>
      <CardMedia
        component="img" height="180"
        image={product.imageUrl || `https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80`}
        alt={product.name} sx={{ objectFit: 'cover' }}
        onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80'; }}
      />
      {product.stockQuantity < 5 && (
        <Chip icon={<Warning sx={{ fontSize: '14px !important' }} />} label="Low Stock"
          size="small" color="warning"
          sx={{ position: 'absolute', top: 10, left: 10, fontWeight: 600, fontSize: 11 }} />
      )}
      {!product.isAvailable && (
        <Chip label="Unavailable" size="small" color="error"
          sx={{ position: 'absolute', top: 10, right: 10, fontWeight: 600, fontSize: 11 }} />
      )}
    </Box>
    <CardContent sx={{ flexGrow: 1, p: 2.5 }}>
      <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5, fontSize: '1rem' }} noWrap>{product.name}</Typography>
      <Typography variant="body2" sx={{ color: '#888', mb: 2, lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
        {product.description}
      </Typography>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, color: '#c8922a' }}>${product.price?.toFixed(2)}</Typography>
        <Chip label={product.category} size="small" sx={{ bgcolor: '#f5e6d0', color: '#a67520', fontWeight: 600, fontSize: 11 }} />
      </Box>
      <Typography variant="caption" sx={{ color: '#aaa', fontWeight: 500 }}>
        Stock: {product.stockQuantity} units
      </Typography>
    </CardContent>
    {isAdmin && (
      <CardActions sx={{ p: 2, pt: 0, gap: 1 }}>
        <Button size="small" variant="outlined" startIcon={<Edit sx={{ fontSize: 14 }} />} onClick={() => onEdit(product._id)}
          sx={{ flex: 1, fontSize: 12, borderColor: '#e8ddd0', color: '#5c3d2e', '&:hover': { borderColor: '#c8922a', color: '#c8922a' } }}>
          Edit
        </Button>
        <Button size="small" variant="outlined" color="error" startIcon={<Delete sx={{ fontSize: 14 }} />} onClick={() => onDelete(product)}
          sx={{ flex: 1, fontSize: 12 }}>
          Delete
        </Button>
      </CardActions>
    )}
  </Card>
);

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('all');
  const [page, setPage] = useState(1);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, product: null });
  const [deleting, setDeleting] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === 'admin';
  const ITEMS_PER_PAGE = 8;

  useEffect(() => { fetchProducts(); }, []);

  const fetchProducts = async () => {
    try {
      const res = await productService.getAll();
      setProducts(res.data);
    } catch { toast.error('Failed to load products'); }
    finally { setLoading(false); }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await productService.delete(deleteDialog.product._id);
      toast.success('Product deleted successfully');
      setDeleteDialog({ open: false, product: null });
      fetchProducts();
    } catch { toast.error('Failed to delete product'); }
    finally { setDeleting(false); }
  };

  const filtered = products.filter(p => {
    const matchSearch = p.name?.toLowerCase().includes(searchTerm.toLowerCase()) || p.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCat = category === 'all' || p.category === category;
    return matchSearch && matchCat;
  });
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  return (
    <Box sx={{ bgcolor: '#fdf6ec', minHeight: '100vh', pb: 8 }}>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, fontFamily: '"Playfair Display", serif' }}>Products</Typography>
            <Typography variant="body2" sx={{ color: '#888', mt: 0.5 }}>{products.length} total products</Typography>
          </Box>
          {isAdmin && (
            <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/products/new')} sx={{ borderRadius: 3, px: 3 }}>
              Add Product
            </Button>
          )}
        </Box>

        {/* Filters */}
        <Box sx={{ display: 'flex', gap: 2, mb: 4, flexWrap: 'wrap' }}>
          <TextField
            placeholder="Search products..." value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
            sx={{ flex: 1, minWidth: 200 }}
            InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ color: '#aaa', fontSize: 18 }} /></InputAdornment> }}
            size="small"
          />
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>Category</InputLabel>
            <Select value={category} label="Category" onChange={(e) => { setCategory(e.target.value); setPage(1); }}>
              {categories.map(c => <MenuItem key={c} value={c}>{c === 'all' ? 'All Categories' : c}</MenuItem>)}
            </Select>
          </FormControl>
        </Box>

        {/* Category chips */}
        <Box sx={{ display: 'flex', gap: 1, mb: 3, flexWrap: 'wrap' }}>
          {categories.map(c => (
            <Chip key={c} label={c === 'all' ? 'All' : c} onClick={() => { setCategory(c); setPage(1); }}
              sx={{ cursor: 'pointer', fontWeight: category === c ? 700 : 500, bgcolor: category === c ? '#c8922a' : '#f5e6d0', color: category === c ? '#fff' : '#a67520', '&:hover': { bgcolor: category === c ? '#a67520' : '#e8d5b5' } }} />
          ))}
        </Box>

        {loading ? (
          <Grid container spacing={3}>
            {[...Array(8)].map((_, i) => <Grid item xs={12} sm={6} md={3} key={i}><Skeleton variant="rounded" height={320} /></Grid>)}
          </Grid>
        ) : paginated.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 10 }}>
            <Inventory sx={{ fontSize: 64, color: '#ddd', mb: 2 }} />
            <Typography variant="h6" sx={{ color: '#aaa', mb: 1 }}>No products found</Typography>
            {isAdmin && <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/products/new')}>Add First Product</Button>}
          </Box>
        ) : (
          <Grid container spacing={3}>
            {paginated.map(product => (
              <Grid item xs={12} sm={6} md={3} key={product._id}>
                <ProductCard product={product} isAdmin={isAdmin}
                  onEdit={(id) => navigate(`/products/edit/${id}`)}
                  onDelete={(p) => setDeleteDialog({ open: true, product: p })} />
              </Grid>
            ))}
          </Grid>
        )}

        {filtered.length > ITEMS_PER_PAGE && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}>
            <Pagination count={Math.ceil(filtered.length / ITEMS_PER_PAGE)} page={page}
              onChange={(_, v) => setPage(v)}
              sx={{ '& .MuiPaginationItem-root.Mui-selected': { bgcolor: '#c8922a', color: '#fff' } }} />
          </Box>
        )}
      </Container>

      {isAdmin && (
        <Tooltip title="Add Product" placement="left">
          <Fab color="primary" sx={{ position: 'fixed', bottom: 24, right: 24, display: { xs: 'flex', md: 'none' }, bgcolor: '#c8922a' }}
            onClick={() => navigate('/products/new')}>
            <Add />
          </Fab>
        </Tooltip>
      )}

      {/* Delete Dialog */}
      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, product: null })} PaperProps={{ sx: { borderRadius: 3, p: 1 } }}>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          Delete Product
          <IconButton size="small" onClick={() => setDeleteDialog({ open: false, product: null })}><Close fontSize="small" /></IconButton>
        </DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete <strong>{deleteDialog.product?.name}</strong>? This action cannot be undone.</Typography>
        </DialogContent>
        <DialogActions sx={{ pb: 2, px: 3, gap: 1 }}>
          <Button onClick={() => setDeleteDialog({ open: false, product: null })} variant="outlined" sx={{ borderColor: '#e8ddd0', color: '#666' }}>Cancel</Button>
          <Button onClick={confirmDelete} variant="contained" color="error" disabled={deleting}>
            {deleting ? <CircularProgress size={18} sx={{ color: '#fff' }} /> : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Products;
