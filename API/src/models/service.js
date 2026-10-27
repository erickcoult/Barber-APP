const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const service = new Schema({
    salonId: {
        type: mongoose.Types.ObjectId,
        ref: 'Salon',
        required: true,
    },
    title: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    commission: {           //in %
        type: Number,
        required: true,
        min: 0,
        max: 100
    },
    duration: {           // in Min
        type: Date,
        required: true
    },
    recurrence: {
        type: Number,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    status: {
    type: String,
    required: true,
    enum: ['A', 'I', 'D'],    // Active, inactive, Deleted
    default: 'A'
},
    createdAt: { 
        type: Date,
        default: Date.now,
    }
});

module.exports= mongoose.model('Service', service);