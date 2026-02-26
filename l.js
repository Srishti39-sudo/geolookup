// ===============================
// POPULATE COUNTRY DROPDOWN
// ===============================

const countrySelect = document.getElementById("countrySelect");

for (const code in countryList) {
  const option = document.createElement("option");
  option.value = code;
  option.textContent = countryList[code];
  countrySelect.appendChild(option);
}

// ===============================
// STATE
// ===============================

let selectedLocation = {
  lat: null,
  lon: null,
  timezone: null
};

// ===============================
// DOM
// ===============================

const birthPlaceInput = document.getElementById("birthPlace");
const suggestionsBox = document.getElementById("suggestionsBox");
const form = document.getElementById("kundliForm");


// ===============================
// POPULATE DATE & TIME DROPDOWNS
// ===============================

document.addEventListener("DOMContentLoaded", () => {

  const daySelect = document.querySelector("select[name='day']");
  const monthSelect = document.querySelector("select[name='month']");
  const yearSelect = document.querySelector("select[name='year']");
  const hourSelect = document.querySelector("select[name='hour']");
  const minuteSelect = document.querySelector("select[name='minute']");

  // Days
  for (let i = 1; i <= 31; i++) {
    const option = document.createElement("option");
    option.value = i;
    option.textContent = i;
    daySelect.appendChild(option);
  }

  // Months
  for (let i = 1; i <= 12; i++) {
    const option = document.createElement("option");
    option.value = i;
    option.textContent = i;
    monthSelect.appendChild(option);
  }

  // Years
  for (let i = 1950; i <= 2025; i++) {
    const option = document.createElement("option");
    option.value = i;
    option.textContent = i;
    yearSelect.appendChild(option);
  }

  // Hours
  for (let i = 0; i <= 23; i++) {
    const option = document.createElement("option");
    option.value = i;
    option.textContent = i.toString().padStart(2, "0");
    hourSelect.appendChild(option);
  }

  // Minutes
  for (let i = 0; i <= 59; i++) {
    const option = document.createElement("option");
    option.value = i;
    option.textContent = i.toString().padStart(2, "0");
    minuteSelect.appendChild(option);
  }

});








// ===============================
// AUTOCOMPLETE
// ===============================

birthPlaceInput.addEventListener("input", async (e) => {
  const query = e.target.value.trim();
  const countryCode = countrySelect.value;

  if (query.length < 3) {
    suggestionsBox.innerHTML = "";
    return;
  }

  try {
    const res = await fetch(
      `http://localhost:3007/api/location?query=${query}&country=${countryCode}`
    );

    if (!res.ok) {
      throw new Error("Failed to fetch locations");
    }

    const data = await res.json();

    renderSuggestions(data);
  } catch (err) {
    console.error("Error fetching locations:", err);
    suggestionsBox.innerHTML = "";
  }
});

// ===============================
// RENDER SUGGESTIONS
// ===============================

function renderSuggestions(locations) {
  suggestionsBox.innerHTML = "";

  if (!locations || locations.length === 0) {
    return;
  }

  locations.forEach((place) => {
    const div = document.createElement("div");
    div.classList.add("suggestion-item");

    div.innerHTML = `
      <strong>${place.formatted.split(",")[0]}</strong>
      <small style="display:block;color:gray;">
        ${place.formatted}
      </small>
    `;

    div.addEventListener("click", () => {
      birthPlaceInput.value = place.formatted;

      selectedLocation.lat = place.lat;
      selectedLocation.lon = place.lon;

      suggestionsBox.innerHTML = "";
    });

    suggestionsBox.appendChild(div);
  });
}

// ===============================
// CLOSE DROPDOWN IF CLICK OUTSIDE
// ===============================

document.addEventListener("click", (e) => {
  if (!e.target.closest(".location-input-wrapper")) {
    suggestionsBox.innerHTML = "";
  }
});

// ===============================
// FORM SUBMIT
// ===============================

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  if (!selectedLocation.lat) {
    alert("Please select a valid birth location from suggestions.");
    return;
  }

  const birthDate = `${form.elements["year"].value}-${form.elements["month"].value}-${form.elements["day"].value}`;
  const birthTime = `${form.elements["hour"].value}:${form.elements["minute"].value}`;

  const userData = {
    name: form.elements["name"].value,
    gender: form.elements["gender"].value,
    birthDate,
    birthTime,
    birthPlace: birthPlaceInput.value
  };

  try {
    const res = await fetch("/save-user", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(userData)
    });

    const data = await res.json();

    if (res.ok) {
      alert("Data saved successfully 💾");
      console.log(data);
      form.reset();
    } else {
      alert("Failed to save data");
    }

  } catch (err) {
    console.error("Error saving user:", err);
    alert("Server error");
  }
});

  