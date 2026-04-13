const { Router } = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { JWT_SECRET, JWT_EXPIRY } = require("../config");
const { validateBody, required, isEmail, minLength } = require("../middleware/validate");

const router = Router();

function signToken(user) {
  return jwt.sign({ user_id: user._id, email: user.email }, JWT_SECRET, {
    expiresIn: JWT_EXPIRY,
  });
}

// POST /auth/register
router.post(
  "/register",
  validateBody({
    name: [required],
    email: [required, isEmail],
    password: [required, minLength(6)],
  }),
  async (req, res) => {
    try {
      const { name, email, password } = req.body;

      const existing = await User.findOne({ email: email.toLowerCase() });
      if (existing) {
        return res.status(400).json({ error: "validation failed", fields: { email: "email already in use" } });
      }

      const user = await User.create({ name, email, password });
      const token = signToken(user);

      res.status(201).json({ token, user });
    } catch (err) {
      console.error("Register error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

// POST /auth/login
router.post(
  "/login",
  validateBody({
    email: [required, isEmail],
    password: [required],
  }),
  async (req, res) => {
    try {
      const { email, password } = req.body;

      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user || !(await user.comparePassword(password))) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      const token = signToken(user);
      res.json({ token, user });
    } catch (err) {
      console.error("Login error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

module.exports = router;
