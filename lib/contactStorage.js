import fs from 'fs';
import path from 'path';
import { connectToDatabase } from './mongodb.js';
import Contact from '../models/Contact.js';

const CONTACTS_FILE = path.join(process.cwd(), 'data', 'contacts.json');

function getLocalContacts() {
  try {
    if (!fs.existsSync(CONTACTS_FILE)) {
      fs.writeFileSync(CONTACTS_FILE, JSON.stringify([], null, 2), 'utf-8');
      return [];
    }
    const data = fs.readFileSync(CONTACTS_FILE, 'utf-8');
    return JSON.parse(data || '[]');
  } catch (err) {
    console.error('Error reading contacts file:', err);
    return [];
  }
}

function saveLocalContacts(contacts) {
  try {
    const dir = path.dirname(CONTACTS_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(CONTACTS_FILE, JSON.stringify(contacts, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving contacts file:', err);
  }
}

export async function saveContact(data) {
  const contactItem = {
    id: `cnt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    name: data.name || '',
    email: data.email || '',
    phone: data.phone || '',
    subject: data.subject || 'सामान्य पूछताछ / सुझाव',
    message: data.message || '',
    status: 'new',
    createdAt: new Date().toISOString(),
  };

  // 1. Guaranteed persistent write to JSON
  const list = getLocalContacts();
  list.unshift(contactItem);
  saveLocalContacts(list);

  // 2. Attempt MongoDB save if available
  try {
    await connectToDatabase();
    await Contact.create(contactItem);
  } catch (dbErr) {
    console.warn('MongoDB contact save skipped/failed (saved to JSON):', dbErr.message);
  }

  return contactItem;
}

export async function getAllContacts() {
  try {
    await connectToDatabase();
    const dbContacts = await Contact.find({}).sort({ createdAt: -1 }).lean();
    if (dbContacts && dbContacts.length > 0) {
      return dbContacts.map(c => ({
        id: c._id?.toString() || c.id,
        name: c.name,
        email: c.email,
        phone: c.phone || '',
        subject: c.subject || '',
        message: c.message,
        status: c.status || 'new',
        createdAt: c.createdAt ? new Date(c.createdAt).toISOString() : new Date().toISOString(),
      }));
    }
  } catch (err) {
    console.warn('MongoDB contacts read failed, falling back to JSON:', err.message);
  }

  return getLocalContacts();
}
