require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const axios = require("axios");
const cors = require("cors");
const path = require("path");

const connectDB = require("./config/db");
const User = require("./config/userModel");

const app = express();
const PORT = 3007;

// ============================
// CONNECT DATABASE
// ============================
connectDB();

// ============================
// MIDDLEWARE (MUST COME BEFORE ROUTES)
// ============================
app.use(cors());
app.use(express.json());

// Serve frontend files
app.use(express.static(path.join(__dirname, "..")));

// ============================
// SAVE USER ROUTE
// ============================
app.post("/save-user", async (req, res) => {
  try {
    console.log("BODY RECEIVED:", req.body);

    const { name, gender, birthDate, birthTime, birthPlace } = req.body;

    if (!name || !birthDate || !birthTime || !birthPlace) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields"
      });
    }

    const newUser = new User({
      name,
      gender,
      birthDate,
      birthTime,
      birthPlace
    });

    const savedUser = await newUser.save();

    console.log("User saved successfully ✅");

    res.status(201).json({
      success: true,
      message: "User saved successfully",
      data: savedUser
    });

  } catch (error) {
    console.error("SAVE USER ERROR:", error);
    res.status(500).json({
      success: false,
      error: "Failed to save user"
    });
  }
});

// ============================
// LOCATION AUTOCOMPLETE ROUTE
// ============================
app.get("/api/location", async (req, res) => {
  const query = req.query.query;
  const country = req.query.country;

  if (!query) {
    return res.status(400).json({
      error: "Query parameter is required"
    });
  }

  try {
    const response = await axios.get(
      "https://api.geoapify.com/v1/geocode/autocomplete",
      {
        params: {
          text: query,
          apiKey: process.env.GEOAPIFY_KEY,
          limit: 5,
          filter: country
            ? `countrycode:${country.toLowerCase()}`
            : undefined
        }
      }
    );

    const results = response.data.features.map((place) => ({
      formatted: place.properties.formatted,
      lat: place.properties.lat,
      lon: place.properties.lon
    }));

    res.json(results);

  } catch (error) {
    console.error("LOCATION ERROR:", error.message);
    res.status(500).json({
      error: "Failed to fetch location"
    });
  }
});

// ============================
// CHECK USERS ROUTE (DEBUG)
// ============================
app.get("/check-users", async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: "Error fetching users" });
  }
});

// ============================
// START SERVER
// ============================
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});