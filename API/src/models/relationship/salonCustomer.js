const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const salonCustomer = new Schema({
    salonId: {
            type: Schema.Types.ObjectId,
            ref: 'Salon',
            required: true,
        },
    
    customerId: {
            type: Schema.Types.ObjectId,
            ref: 'Customer',
            required: true,
        },
    
    status: {
        type: String,
        required: true,
        enum: ['A', 'I'],    // Active and inactive
        default: 'A'
    },

    createdAt: {            
        type: Date,
        default: Date.now,
    }
});

module.exports= mongoose.model('SalonCustomer', salonCustomer);