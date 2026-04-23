const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'my_super_secret_key_2024';

// REGISTER - POST /api/users
router.post('/', async (req, res) => {
    console.log('📝 Registration request:', { name: req.body.name, email: req.body.email });
    
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    try {
        // Check if user exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: 'User already exists' });
        }

        // Hash the password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        
        console.log('Password hashed successfully');

        // Create new user with hashed password
        const user = new User({
            full_name: name,
            email: email,
            password_hash: hashedPassword  // Store the HASHED password
        });
        
        await user.save();
        
        console.log('✅ User created:', email);

        res.status(201).json({
            message: 'User created successfully',
            userId: user._id
        });
    } catch (err) {
        console.error('❌ Registration error:', err);
        res.status(500).json({ error: err.message || 'Server error' });
    }
});

// LOGIN - POST /api/users/login
router.post('/login', async (req, res) => {
    console.log('🔐 Login request for:', req.body.email);
    
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password required' });
    }

    try {
        // Find user by email
        const user = await User.findOne({ email });
        if (!user) {
            console.log('❌ User not found:', email);
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        console.log('User found, comparing passwords...');
        console.log('Stored hash:', user.password_hash);
        
        // Compare the plain text password with the hashed password
        const isValid = await bcrypt.compare(password, user.password_hash);
        
        console.log('Password valid:', isValid);
        
        if (!isValid) {
            console.log('❌ Invalid password for:', email);
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Generate JWT
        const token = jwt.sign(
            { id: user._id, email: user.email, name: user.full_name },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        console.log('✅ Login successful:', email);

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                name: user.full_name,
                email: user.email
            }
        });
    } catch (err) {
        console.error('❌ Login error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET ALL USERS (Protected) - GET /api/users
router.get('/', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'No token provided' });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        console.log('🔑 Token verified for:', decoded.email);

        const users = await User.find({}, '-password_hash');
        
        const formattedUsers = users.map(user => ({
            id: user._id,
            name: user.full_name,
            email: user.email,
            created_at: user.created_at
        }));
        
        res.json(formattedUsers);
    } catch (err) {
        console.error('❌ Token error:', err);
        res.status(401).json({ error: 'Invalid token' });
    }
});

module.exports = router;