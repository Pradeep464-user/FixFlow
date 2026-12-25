
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true
    },

    password: {
        type: String,
        required: true
    },

    role: {
        type: String,
        enum: ['customer', 'admin', 'technician'],
        default: 'customer'
    },

    approvalStatus: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'approved'
    },

    // Common profile details
    phone: {
        type: String,
        default: ''
    },

    address: {
        house: { type: String, default: '' },
        street: { type: String, default: '' },
        area: { type: String, default: '' },
        city: { type: String, default: '' },
        pincode: { type: String, default: '' }
    },

    // Technician-specific details
    experience: {
        type: Number,
        default: 0,
        min: 0
    },

    skills: {
        type: [String],
        default: []
    },

    availability: {
        type: Boolean,
        default: true
    }

}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
