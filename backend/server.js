const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());


const User = require("./models/User");
const Note = require("./models/Note");

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.log("MongoDB connection error:", err));

// Basic route to test
app.get("/", (req, res) => {
  res.send("Server is running...");
});

// Register new user
app.post("/adduser", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "User already exists!" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const newUser = new User({ name, email, password: hashedPassword });
    await newUser.save();

    res.status(201).json({ message: "User registered successfully!" });
  } catch (error) {
    res.status(500).json({ error: "" + error.message });
  }
});

// Login user
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: "User not found!" });

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: "Invalid password!" });

    // Create token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || "your_secret_key", { 
      expiresIn: "1h" 
    });

    res.json({ 
      message: "✅ Login successful!", 
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    res.status(500).json({ error: "❌ " + error.message });
  }
});

// Protected route example (optional)
app.get("/profile", authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: "❌ " + error.message });
  }
});

// Middleware to authenticate token
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: "Access token required" });
  }

  jwt.verify(token, process.env.JWT_SECRET || "your_secret_key", (err, user) => {
    if (err) {
      return res.status(403).json({ error: "Invalid or expired token" });
    }
    req.user = user;
    next();
  });
}

// Add Note (only if user is logged in)
app.post("/addnote", authenticateToken, async (req, res) => {
  try {
    const { title, content, isPublic } = req.body;

    if (!title || !content) {
      return res.status(400).json({ error: "Both title and content are required!" });
    }

    // The logged-in user's ID is in req.user.id (from token)
    const newNote = new Note({
      title,
      content,
      user: req.user.id,
      isPublic: isPublic || false
    });

    await newNote.save();
    res.status(201).json({ message: "✅ Note added successfully!", note: newNote });

  } catch (error) {
    console.error("❌ Error adding note:", error);
    res.status(500).json({ error: "Failed to add note" });
  }
});

// Get all notes of the logged-in user
app.get("/notes", authenticateToken, async (req, res) => {
  try {
    const notes = await Note.find({ user: req.user.id })
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    console.log('Notes with populated user:', JSON.stringify(notes, null, 2));
    res.status(200).json({ message: "✅ Notes fetched successfully!", notes });
  } catch (error) {
    console.error("❌ Error fetching notes:", error);
    res.status(500).json({ error: "Failed to fetch notes" });
  }
});

// Get public notes for home page
app.get("/public-notes", async (req, res) => {
  try {
    const publicNotes = await Note.find({ isPublic: true })
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .limit(20);
    res.status(200).json({ message: "✅ Public notes fetched successfully!", notes: publicNotes });
  } catch (error) {
    console.error("❌ Error fetching public notes:", error);
    res.status(500).json({ error: "Failed to fetch public notes" });
  }
});

// Get user stats
app.get("/user-stats", authenticateToken, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const totalNotes = await Note.countDocuments({ user: req.user.id });
    const createdToday = await Note.countDocuments({ 
      user: req.user.id, 
      createdAt: { $gte: today, $lt: tomorrow } 
    });
    const updatedToday = await Note.countDocuments({ 
      user: req.user.id, 
      updatedAt: { $gte: today, $lt: tomorrow },
      createdAt: { $lt: today }
    });

    res.status(200).json({ 
      message: "✅ Stats fetched successfully!", 
      stats: {
        total: totalNotes,
        created: createdToday,
        updated: updatedToday
      }
    });
  } catch (error) {
    console.error("❌ Error fetching stats:", error);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

// Update a note (only the owner can edit)
app.put("/note/:id", authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, isPublic } = req.body;

    // Check if note exists and belongs to the user
    const note = await Note.findOne({ _id: id, user: req.user.id });
    if (!note) {
      return res.status(404).json({ error: "Note not found or access denied!" });
    }

    // Update fields
    note.title = title || note.title;
    note.content = content || note.content;
    note.isPublic = isPublic !== undefined ? isPublic : note.isPublic;
    note.updatedAt = new Date();

    await note.save();
    res.status(200).json({ message: "✅ Note updated successfully!", note });
  } catch (error) {
    console.error("❌ Error updating note:", error);
    res.status(500).json({ error: "Failed to update note" });
  }
});

// 🗑 DELETE a note (only the logged-in user can delete their own notes)
app.delete("/note/:id", authenticateToken, async (req, res) => {
  try {
    const note = await Note.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id, // ensures only owner can delete
    });

    if (!note) {
      return res.status(404).json({ error: "❌ Note not found or unauthorized" });
    }

    res.json({ message: "✅ Note deleted successfully!" });
  } catch (error) {
    console.error("❌ Error deleting note:", error);
    res.status(500).json({ error: "Failed to delete note" });
  }
});




// Test endpoint to check user population
app.get("/test-populate", authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const notes = await Note.find({ user: req.user.id }).populate('user', 'name email');
    res.json({ 
      currentUser: user,
      notesWithUser: notes,
      message: "Check if populate is working"
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});