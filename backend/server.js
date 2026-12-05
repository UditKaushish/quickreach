const express = require("express");
const nodemailer = require("nodemailer");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware
app.use(express.json());
app.use(cors()); // Allow frontend requests

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 254;
const MAX_MESSAGE_LENGTH = 5000;

// Returns a list of problems with a contact-form submission (empty when valid).
function validateContactForm(body) {
  const errors = [];
  const { name, email, message } = body || {};

  if (typeof name !== "string" || name.trim() === "") {
    errors.push("Name is required.");
  } else if (name.trim().length > MAX_NAME_LENGTH) {
    errors.push(`Name must be at most ${MAX_NAME_LENGTH} characters.`);
  }

  if (typeof email !== "string" || email.trim() === "") {
    errors.push("Email is required.");
  } else if (email.trim().length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email.trim())) {
    errors.push("Email must be a valid email address.");
  }

  if (typeof message !== "string" || message.trim() === "") {
    errors.push("Message is required.");
  } else if (message.trim().length > MAX_MESSAGE_LENGTH) {
    errors.push(`Message must be at most ${MAX_MESSAGE_LENGTH} characters.`);
  }

  return errors;
}

// Contact Form Route
app.post("/send-email", async (req, res) => {
  const errors = validateContactForm(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: errors.join(" "), errors });
  }

  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.error("Cannot send email: EMAIL_USER and EMAIL_PASS are not set (see .env.example).");
    return res.status(503).json({ success: false, message: "Email service is not configured." });
  }

  const name = req.body.name.trim();
  const email = req.body.email.trim();
  const message = req.body.message.trim();

  try {
    // Nodemailer Transporter
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER, // Your email
        pass: process.env.EMAIL_PASS, // App password (not your Gmail password)
      },
    });

    // Email Content
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: "uditwork28@gmail.com", // Receiver's email
      subject: "New Contact Form Submission",
      text: `Name: ${name}\nEmail: ${email}\nMessage: ${message}`,
    };

    // Send Email
    await transporter.sendMail(mailOptions);
    res.status(200).json({ success: true, message: "Email sent successfully!" });
  } catch (error) {
    console.error("Error sending email:", error);
    res.status(500).json({ success: false, message: "Failed to send email." });
  }
});

// Malformed or oversized request bodies get a JSON error instead of an HTML stack trace
app.use((err, req, res, next) => {
  if (err && err.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "Request body must be valid JSON." });
  }
  if (err && err.type === "entity.too.large") {
    return res.status(413).json({ success: false, message: "Request body is too large." });
  }
  next(err);
});

// Start Server
// Default is 5001 because macOS reserves port 5000 for the AirPlay Receiver.
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn("EMAIL_USER / EMAIL_PASS are not set. POST /send-email will respond with 503 until they are configured (see .env.example).");
  }
});
