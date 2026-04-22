const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Student = require('../models/Student');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Register a new student
// POST /api/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, course } = req.body;

    // Validate input
    if (!name || !email || !password || !course) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    // Check if student already exists
    const existingStudent = await Student.findOne({ email });
    if (existingStudent) {
      return res.status(400).json({ message: 'Student with this email already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new student
    const newStudent = new Student({
      name,
      email,
      password: hashedPassword,
      course
    });

    const savedStudent = await newStudent.save();
    
    res.status(201).json({
      message: 'Student registered successfully',
      student: { id: savedStudent._id, name: savedStudent.name, email: savedStudent.email, course: savedStudent.course }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// Login student
// POST /api/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    // Check if student exists
    const student = await Student.findOne({ email });
    if (!student) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Compare passwords
    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Create JWT token
    const token = jwt.sign({ id: student._id }, process.env.JWT_SECRET, { expiresIn: '1d' });

    res.json({
      message: 'Login successful',
      token,
      student: { id: student._id, name: student.name, email: student.email, course: student.course }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// Update password
// PUT /api/update-password
router.put('/update-password', authMiddleware, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ message: 'Please provide both old and new passwords' });
    }

    const student = await Student.findById(req.studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Verify old password
    const isMatch = await bcrypt.compare(oldPassword, student.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Incorrect old password' });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update password
    student.password = hashedPassword;
    await student.save();

    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error during password update' });
  }
});

// Update course
// PUT /api/update-course
router.put('/update-course', authMiddleware, async (req, res) => {
  try {
    const { course } = req.body;

    if (!course) {
      return res.status(400).json({ message: 'Please provide a new course' });
    }

    const student = await Student.findById(req.studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Update course
    student.course = course;
    await student.save();

    res.json({
      message: 'Course updated successfully',
      student: { id: student._id, name: student.name, email: student.email, course: student.course }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error during course update' });
  }
});

// Get current student profile
// GET /api/me
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const student = await Student.findById(req.studentId).select('-password');
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json({ student });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
