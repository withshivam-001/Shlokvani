import mongoose from 'mongoose';

const DonationSchema = new mongoose.Schema({
  orderId: {
    type: String,
    required: true,
    index: true,
  },
  paymentId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  donorName: {
    type: String,
    required: true,
    trim: true,
  },
  donorEmail: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
  },
  donorPhone: {
    type: String,
    default: '',
    trim: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  currency: {
    type: String,
    default: 'INR',
  },
  sankalpa: {
    type: String,
    default: 'Shlokvani Dharma Seva',
  },
  status: {
    type: String,
    default: 'captured', // captured | refunded | failed
  },
  receipt: {
    type: String,
    default: '',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.Donation || mongoose.model('Donation', DonationSchema);
