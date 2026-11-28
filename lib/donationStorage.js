import fs from 'fs';
import path from 'path';
import { connectToDatabase } from './mongodb.js';
import Donation from '../models/Donation.js';

const DONATIONS_FILE = path.join(process.cwd(), 'data', 'donations.json');

// Ensure data directory and file exist
function getLocalDonations() {
  try {
    if (!fs.existsSync(DONATIONS_FILE)) {
      fs.writeFileSync(DONATIONS_FILE, JSON.stringify([], null, 2), 'utf-8');
      return [];
    }
    const data = fs.readFileSync(DONATIONS_FILE, 'utf-8');
    return JSON.parse(data || '[]');
  } catch (err) {
    console.error('Error reading donations file:', err);
    return [];
  }
}

function saveLocalDonations(donations) {
  try {
    const dir = path.dirname(DONATIONS_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DONATIONS_FILE, JSON.stringify(donations, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving donations file:', err);
  }
}

export async function saveDonation(record) {
  const donationItem = {
    id: record.paymentId || `pay_${Date.now()}`,
    orderId: record.orderId || '',
    paymentId: record.paymentId,
    donorName: record.donorName || 'अनाम साधक',
    donorEmail: record.donorEmail || '',
    donorPhone: record.donorPhone || '',
    amount: Number(record.amount) || 0,
    currency: record.currency || 'INR',
    sankalpa: record.sankalpa || 'Shlokvani Dharma Seva',
    status: record.status || 'captured',
    receipt: record.receipt || '',
    createdAt: record.createdAt || new Date().toISOString(),
  };

  // 1. Save to local JSON file for guaranteed persistence
  const list = getLocalDonations();
  // Avoid duplicate by paymentId
  const existingIdx = list.findIndex(d => d.paymentId === donationItem.paymentId);
  if (existingIdx >= 0) {
    list[existingIdx] = { ...list[existingIdx], ...donationItem };
  } else {
    list.unshift(donationItem);
  }
  saveLocalDonations(list);

  // 2. Attempt MongoDB save if available
  try {
    await connectToDatabase();
    await Donation.findOneAndUpdate(
      { paymentId: donationItem.paymentId },
      donationItem,
      { upsert: true, new: true }
    );
  } catch (dbErr) {
    console.warn('MongoDB donation save skipped/failed (saved to JSON):', dbErr.message);
  }

  return donationItem;
}

export async function getAllDonations() {
  // Try MongoDB first
  try {
    await connectToDatabase();
    const dbDonations = await Donation.find({}).sort({ createdAt: -1 }).lean();
    if (dbDonations && dbDonations.length > 0) {
      return dbDonations.map(d => ({
        id: d.paymentId,
        orderId: d.orderId,
        paymentId: d.paymentId,
        donorName: d.donorName,
        donorEmail: d.donorEmail,
        donorPhone: d.donorPhone,
        amount: d.amount,
        currency: d.currency,
        sankalpa: d.sankalpa,
        status: d.status,
        receipt: d.receipt,
        createdAt: d.createdAt ? new Date(d.createdAt).toISOString() : new Date().toISOString(),
      }));
    }
  } catch (err) {
    console.warn('MongoDB read failed, falling back to JSON:', err.message);
  }

  // Fallback to local JSON file
  return getLocalDonations();
}
