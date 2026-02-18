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

form.addEventListener("submit", (e) => {
  e.preventDefault();

  if (!selectedLocation.lat) {
    alert("Please select a valid birth location from suggestions.");
    return;
  }

  const birthData = {
    name: form.elements["name"].value,
    gender: form.elements["gender"].value,
    day: parseInt(form.elements["day"].value),
    month: parseInt(form.elements["month"].value),
    year: parseInt(form.elements["year"].value),
    hour: parseInt(form.elements["hour"].value),
    minute: parseInt(form.elements["minute"].value),
    location: selectedLocation
  };

  console.log("Final Birth Data:", birthData);

  // Later we will send this to backend
});

