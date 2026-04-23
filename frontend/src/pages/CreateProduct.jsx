import { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Container,
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  MenuItem,
  Alert
} from '@mui/material';

const CreateOrder = () => {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [quantity, setQuantity] = useState(1);

  const [form, setForm] = useState({
    customerName: '',
    email: '',
    phone: '',
    pickupDate: ''
  });

  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  // ✅ Load products
  useEffect(() => {
    const fetchProducts = async () => {
      const res = await axios.get('http://localhost:5000/api/products');
      setProducts(res.data);
    };
    fetchProducts();
  }, []);

  // ✅ Add item to order
  const addItem = () => {
    const product = products.find(p => p._id === selectedProduct);

    if (!product) return;

    const newItem = {
      product: product._id, // ✅ REQUIRED
      name: product.name,
      price: product.price,
      quantity: quantity
    };

    setItems([...items, newItem]);
    setSelectedProduct('');
    setQuantity(1);
  };

  // ✅ Handle input change
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ✅ Submit order
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const orderData = {
        ...form,
        items
      };

      console.log("SENDING ORDER:", orderData); // 👈 debug

      await axios.post('http://localhost:5000/api/orders', orderData);

      alert('Order created successfully ✅');

      // reset form
      setForm({
        customerName: '',
        email: '',
        phone: '',
        pickupDate: ''
      });
      setItems([]);

    } catch (err) {
      console.error(err.response?.data || err.message);
      setError(err.response?.data?.message || 'Failed to create order');
    }
  };

  return (
    <Container maxWidth="md">
      <Box sx={{ mt: 4 }}>
        <Paper sx={{ p: 4 }}>
          <Typography variant="h4">Create Order</Typography>

          {error && <Alert severity="error">{error}</Alert>}

          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Customer Name"
              name="customerName"
              value={form.customerName}
              onChange={handleChange}
              required
              sx={{ mb: 2 }}
            />

            <TextField
              fullWidth
              label="Email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
              sx={{ mb: 2 }}
            />

            <TextField
              fullWidth
              label="Phone"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              required
              sx={{ mb: 2 }}
            />

            <TextField
              fullWidth
              type="date"
              name="pickupDate"
              value={form.pickupDate}
              onChange={handleChange}
              required
              sx={{ mb: 2 }}
            />

            {/* 🔽 Add Product */}
            <Typography variant="h6">Add Items</Typography>

            <TextField
              select
              fullWidth
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
              sx={{ mb: 2 }}
            >
              {products.map((p) => (
                <MenuItem key={p._id} value={p._id}>
                  {p.name} - ${p.price}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              type="number"
              label="Quantity"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              sx={{ mb: 2 }}
            />

            <Button variant="contained" onClick={addItem}>
              Add Item
            </Button>

            {/* 🔽 Items List */}
            <Box sx={{ mt: 2 }}>
              {items.map((item, index) => (
                <Typography key={index}>
                  {item.name} x {item.quantity}
                </Typography>
              ))}
            </Box>

            <Button
              type="submit"
              variant="contained"
              sx={{ mt: 3 }}
            >
              Submit Order
            </Button>
          </form>
        </Paper>
      </Box>
    </Container>
  );
};

export default CreateOrder;