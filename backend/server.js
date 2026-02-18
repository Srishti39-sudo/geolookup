require("dotenv").config();

const express = require("express");
const axios = require("axios");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3007;

// ============================
// MIDDLEWARE
// ============================
app.use(cors());
app.use(express.json());

// Serve frontend files (l.html, l.js, countries.js, l.css)
app.use(express.static(path.join(__dirname, "..")));

console.log("KEY FROM ENV:", process.env.GEOAPIFY_KEY);

// ============================
// LOCATION AUTOCOMPLETE ROUTE
// ============================
app.get("/api/location", async (req, res) => {
  console.log("Route hit!");

  const query = req.query.query;
  const country = req.query.country; // country code like IN

  if (!query) {
    return res.status(400).json({
      error: "Query parameter is required"
    });
  }

  try {
    console.log("Calling Geoapify...");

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

    console.log("Geoapify responded");

    const results = response.data.features.map((place) => ({
      formatted: place.properties.formatted,
      lat: place.properties.lat,
      lon: place.properties.lon
    }));

    console.log("Sending response...");
    res.json(results);

  } catch (error) {
    console.error("ERROR OCCURRED:", error.message);

    res.status(500).json({
      error: "Failed to fetch location"
    });
  }
});

// ============================
// START SERVER
// ============================
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
