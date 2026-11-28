import nodemailer from 'nodemailer';
import fs from 'fs';
import path from 'path';

const LOG_FILE = path.join(process.cwd(), 'data', 'notifications.log');

// Log email event locally so no notification is ever lost
function logNotification(type, payload, status, error = null) {
  try {
    const dir = path.dirname(LOG_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const logEntry = `[${new Date().toISOString()}] TYPE: ${type} | STATUS: ${status} ${error ? `| ERROR: ${error}` : ''}\nPAYLOAD: ${JSON.stringify(payload)}\n----------------------------------------------------\n`;
    fs.appendFileSync(LOG_FILE, logEntry, 'utf-8');
  } catch (err) {
    console.error('Failed to write notification log:', err);
  }
}

// Get admin notification recipient
export function getAdminEmail() {
  return process.env.ADMIN_NOTIFICATION_EMAIL || 
         process.env.ADMIN_EMAILS?.split(',')[0]?.trim() || 
         '2k24.mca2413945@gmail.com';
}

// Create Nodemailer Transporter
function getTransporter() {
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    return null;
  }

  // If using standard Gmail SMTP
  if (user.endsWith('@gmail.com') && !host) {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
    });
  }

  // Custom SMTP server
  return nodemailer.createTransport({
    host: host || 'smtp.gmail.com',
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

/**
 * 1. Send Donation Alert to Admin
 */
export async function sendDonationAlert(donation) {
  const adminEmail = getAdminEmail();
  const subject = `🕉️ Shlokvani: नया दान प्राप्त हुआ (₹${donation.amount}) - ${donation.donorName}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #fed7aa; border-radius: 16px; background-color: #fffaf5;">
      <div style="text-align: center; margin-bottom: 20px;">
        <span style="font-size: 28px; color: #ea580c;">🕉️ श्लोकवाणी (Shlokvani)</span>
        <h2 style="color: #9a3412; margin-top: 8px;">धर्म सेवा दान सूचना</h2>
      </div>

      <div style="background-color: #ffffff; padding: 20px; border-radius: 12px; border: 1px solid #ffedd5;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr>
            <td style="padding: 8px 0; color: #64748b;">दान राशि:</td>
            <td style="padding: 8px 0; font-weight: bold; color: #16a34a; font-size: 18px;">₹${donation.amount} INR</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #64748b;">दाता का नाम:</td>
            <td style="padding: 8px 0; font-weight: bold; color: #1e293b;">${donation.donorName}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #64748b;">ईमेल (Email):</td>
            <td style="padding: 8px 0; color: #0284c7;">${donation.donorEmail}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #64748b;">फ़ोन (Phone):</td>
            <td style="padding: 8px 0; color: #1e293b;">${donation.donorPhone || 'उपलब्ध नहीं'}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #64748b;">Razorpay Payment ID:</td>
            <td style="padding: 8px 0; font-family: monospace; color: #475569;">${donation.paymentId}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #64748b;">संकल्प / उद्देश्य:</td>
            <td style="padding: 8px 0; font-style: italic; color: #b45309;">${donation.sankalpa || 'Shlokvani Seva'}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #64748b;">समय (Timestamp):</td>
            <td style="padding: 8px 0; color: #64748b;">${new Date(donation.createdAt || Date.now()).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</td>
          </tr>
        </table>
      </div>

      <p style="font-size: 12px; color: #94a3b8; text-align: center; margin-top: 20px;">
        यह सूचना Shlokvani प्लेटफॉर्म द्वारा स्वचालित रूप से भेजी गई है।
      </p>
    </div>
  `;

  const transporter = getTransporter();
  if (!transporter) {
    console.log(`[Email Notification Skipped - SMTP not configured]: Donation ₹${donation.amount} from ${donation.donorName}`);
    logNotification('DONATION', donation, 'LOGGED_NO_SMTP');
    return { success: true, logged: true };
  }

  try {
    await transporter.sendMail({
      from: `"Shlokvani Platform" <${process.env.SMTP_USER}>`,
      to: adminEmail,
      subject,
      html,
    });
    logNotification('DONATION', donation, 'SENT');
    return { success: true };
  } catch (err) {
    console.error('Failed to send donation email alert:', err);
    logNotification('DONATION', donation, 'FAILED', err.message);
    return { success: false, error: err.message };
  }
}

/**
 * 2. Send Contact Form Submission Alert to Admin
 */
export async function sendContactAlert(contact) {
  const adminEmail = getAdminEmail();
  const subject = `📩 Shlokvani: नया संदेश/सुझाव प्राप्त हुआ - ${contact.name}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #f8fafc;">
      <div style="text-align: center; margin-bottom: 20px;">
        <span style="font-size: 26px; color: #ea580c;">🕉️ श्लोकवाणी (Shlokvani)</span>
        <h2 style="color: #1e293b; margin-top: 8px;">सम्पर्क एवं सुझाव संदेश</h2>
      </div>

      <div style="background-color: #ffffff; padding: 20px; border-radius: 12px; border: 1px solid #e2e8f0;">
        <p style="margin: 0 0 10px 0;"><strong>नाम:</strong> ${contact.name}</p>
        <p style="margin: 0 0 10px 0;"><strong>ईमेल:</strong> <a href="mailto:${contact.email}">${contact.email}</a></p>
        ${contact.phone ? `<p style="margin: 0 0 10px 0;"><strong>फ़ोन:</strong> ${contact.phone}</p>` : ''}
        ${contact.subject ? `<p style="margin: 0 0 10px 0;"><strong>विषय:</strong> ${contact.subject}</p>` : ''}
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 15px 0;" />
        <p style="margin: 0 0 5px 0; color: #64748b; font-size: 13px;">संदेश सामग्री:</p>
        <div style="background-color: #f1f5f9; padding: 12px; border-radius: 8px; font-size: 14px; color: #334155; white-space: pre-wrap;">${contact.message}</div>
      </div>

      <p style="font-size: 12px; color: #94a3b8; text-align: center; margin-top: 20px;">
        संदेश समय: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
      </p>
    </div>
  `;

  const transporter = getTransporter();
  if (!transporter) {
    console.log(`[Email Notification Skipped - SMTP not configured]: Contact from ${contact.name} (${contact.email})`);
    logNotification('CONTACT', contact, 'LOGGED_NO_SMTP');
    return { success: true, logged: true };
  }

  try {
    await transporter.sendMail({
      from: `"Shlokvani Platform" <${process.env.SMTP_USER}>`,
      to: adminEmail,
      subject,
      html,
    });
    logNotification('CONTACT', contact, 'SENT');
    return { success: true };
  } catch (err) {
    console.error('Failed to send contact email alert:', err);
    logNotification('CONTACT', contact, 'FAILED', err.message);
    return { success: false, error: err.message };
  }
}

/**
 * 3. Send User Login / Sign-up Alert to Admin
 */
export async function sendUserLoginAlert(user) {
  const adminEmail = getAdminEmail();
  const isNew = user.isNewUser ? 'नया पंजीकरण (New Sign-up)' : 'साधक लॉगिन (User Logged In)';
  const subject = `👤 Shlokvani: ${isNew} - ${user.name || user.email}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e0e7ff; border-radius: 16px; background-color: #f5f3ff;">
      <div style="text-align: center; margin-bottom: 20px;">
        <span style="font-size: 26px; color: #ea580c;">🕉️ श्लोकवाणी (Shlokvani)</span>
        <h2 style="color: #4338ca; margin-top: 8px;">${isNew}</h2>
      </div>

      <div style="background-color: #ffffff; padding: 20px; border-radius: 12px; border: 1px solid #e0e7ff;">
        <p style="margin: 0 0 10px 0;"><strong>नाम:</strong> ${user.name || 'साधक'}</p>
        <p style="margin: 0 0 10px 0;"><strong>ईमेल:</strong> ${user.email}</p>
        <p style="margin: 0 0 10px 0;"><strong>User ID:</strong> <code style="background: #f1f5f9; padding: 2px 6px; border-radius: 4px;">${user.id || user.userId || 'N/A'}</code></p>
        <p style="margin: 0;"><strong>लॉगिन समय:</strong> ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>
      </div>

      <p style="font-size: 12px; color: #94a3b8; text-align: center; margin-top: 20px;">
        Shlokvani Security & Activity Monitor
      </p>
    </div>
  `;

  const transporter = getTransporter();
  if (!transporter) {
    console.log(`[Email Notification Skipped - SMTP not configured]: User login ${user.email}`);
    logNotification('USER_LOGIN', user, 'LOGGED_NO_SMTP');
    return { success: true, logged: true };
  }

  try {
    await transporter.sendMail({
      from: `"Shlokvani Security" <${process.env.SMTP_USER}>`,
      to: adminEmail,
      subject,
      html,
    });
    logNotification('USER_LOGIN', user, 'SENT');
    return { success: true };
  } catch (err) {
    console.error('Failed to send user login email alert:', err);
    logNotification('USER_LOGIN', user, 'FAILED', err.message);
    return { success: false, error: err.message };
  }
}
