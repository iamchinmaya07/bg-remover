const express = require('express');
const multer = require('multer');
const axios = require('axios');
const FormData = require('form-data');
const cors = require('cors');
const rateLimit = require('express-rate-limit');  // npm install express-rate-limit
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// ── 1. CORS ───────────────────────────────────────────────
app.use(cors({ origin: 'http://localhost:5173' }));

// ── 2. RATE LIMITING ──────────────────────────────────────
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,   // 15 minutes
  max: 10,                     // max 10 requests per IP per window
  message: { error: 'Too many requests, please try again later.' }
});
app.use('/remove-bg', limiter);

// ── 3. MULTER — memory storage + validation ───────────────
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },           // 5MB max
  fileFilter: (req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG and WEBP images are allowed'));
    }
  }
});

// ── 4. UPLOADS FOLDER ─────────────────────────────────────
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);
app.use('/uploads', express.static(uploadsDir));

// ── 5. MAIN ROUTE ─────────────────────────────────────────
app.post('/remove-bg', upload.single('image'), async (req, res) => {
  // Guard: no file uploaded
  if (!req.file) {
    return res.status(400).json({ error: 'No image file provided' });
  }

  try {
    const formData = new FormData();
    formData.append('image_file', req.file.buffer, {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
    });
    formData.append('size', 'auto');

    const response = await axios.post(
      'https://api.remove.bg/v1.0/removebg',
      formData,
      {
        headers: {
          ...formData.getHeaders(),
          'X-Api-Key': process.env.REMOVE_BG_API_KEY,
        },
        responseType: 'arraybuffer',
      }
    );

    // Save to disk temporarily
    const filename = `removed_${Date.now()}.png`;
    const outputPath = path.join(uploadsDir, filename);
    fs.writeFileSync(outputPath, response.data);

    // Auto-delete after 5 minutes
    setTimeout(() => {
      if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
    }, 5 * 60 * 1000);

    res.json({
      success: true,
      imageUrl: `http://localhost:${PORT}/uploads/${filename}`,
    });

  } catch (error) {
    // ── remove.bg specific error codes ──
    if (error.response) {
      const status = error.response.status;
      if (status === 402) return res.status(402).json({ error: 'API credit limit reached' });
      if (status === 403) return res.status(403).json({ error: 'Invalid API key' });
      if (status === 429) return res.status(429).json({ error: 'remove.bg rate limit hit' });
    }
    console.error('Error:', error.message);
    res.status(500).json({ error: 'Background removal failed. Please try again.' });
  }
});

// ── 6. GLOBAL ERROR HANDLER ───────────────────────────────
// Catches multer errors (file too large, wrong type) and anything else
app.use((err, req, res, next) => {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'File too large. Maximum size is 5MB.' });
  }
  if (err.message) {
    return res.status(400).json({ error: err.message });
  }
  res.status(500).json({ error: 'Something went wrong' });
});

// ── 7. START ──────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});