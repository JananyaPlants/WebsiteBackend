// backend/server.js

const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// POST route to send email
app.post('/api/send-email', async (req, res) => {
  const { from_name, user_email, phone, message } = req.body;

  try {
    // Create transporter using Zoho SMTP
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.zoho.in',
      port: process.env.SMTP_PORT || 465,
      secure: true, // true for 465, false for 587
      auth: {
        user: process.env.SMTP_EMAIL,     // your Zoho email address
        pass: process.env.SMTP_PASSWORD   // your Zoho app password
      }
    });

    const mailOptions = {
      from: `"${from_name}" <${process.env.SMTP_EMAIL}>`, // MUST be your Zoho email
      replyTo: user_email, // so replies go to the user
      to: process.env.RECEIVER_EMAIL,
      subject: `Contact Form Submission from ${from_name}`,
      html: `
        <h3>New Contact Form Submission</h3>
        <p><strong>Name:</strong> ${from_name}</p>
        <p><strong>Email:</strong> ${user_email}</p>
        <p><strong>Phone:</strong> ${phone}</p>
        <p><strong>Message:</strong> ${message}</p>
      `
    };

    await transporter.sendMail(mailOptions);
    res.status(200).json({ success: true, message: "Email sent successfully!" });
  } catch (error) {
    console.error("Email send error:", error);
    res.status(500).json({ success: false, message: "Failed to send email", error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
