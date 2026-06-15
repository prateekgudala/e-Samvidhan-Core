const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = 3000;

// 🛡️ Middleware
app.use(cors());
app.use(express.json());

// 🗄️ MongoDB Connection
const MONGO_URI = "mongodb+srv://prateek:admin123@cluster0.8aqhgsy.mongodb.net/?appName=Cluster0"; // Local MongoDB

mongoose.connect(MONGO_URI)
  .then(() => console.log('🟢 MongoDB Connection Established!'))
  .catch(err => console.error('❌ MongoDB Connection Failed:', err.message));

// 📝 Define the MongoDB Schema (NoSQL is perfect for unstructured feedback)
const FeedbackSchema = new mongoose.Schema({
  citizenName: String,
  feedbackText: String,
  department: String,
  timestamp: { type: Date, default: Date.now }
});

const Feedback = mongoose.model('Feedback', FeedbackSchema);

// 🟢 THE READ ROUTE (GET)
app.get('/api/feedback', async (req, res) => {
  try {
    const feedbacks = await Feedback.find().sort({ timestamp: -1 });
    res.json(feedbacks);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch feedback" });
  }
});

// 🔵 THE CREATE ROUTE (POST)
app.post('/api/feedback', async (req, res) => {
  try {
    const newFeedback = new Feedback(req.body);
    const savedFeedback = await newFeedback.save();
    console.log("✅ New Feedback Registered!");
    res.status(201).json(savedFeedback);
  } catch (err) {
    res.status(500).json({ error: "Failed to save feedback" });
  }
});

// Start the Engine
app.listen(PORT, () => {
  console.log(`🚀 Node.js Feedback Microservice running on port ${PORT}`);
});