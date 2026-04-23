const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    full_name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password_hash: {
        type: String,
        required: true
    },
    role: {
        type: String,
        default: 'staff'
    },
    created_at: {
        type: Date,
        default: Date.now
    }
});

// NO pre-save middleware - we'll hash in the route instead

const User = mongoose.model('User', userSchema);

module.exports = User;