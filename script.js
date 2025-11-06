const symptomList = document.getElementById("symptom-list");
const search = document.getElementById("search");
const analyzeBtn = document.getElementById("analyze");
let allSymptoms = [];

// Fetch all symptoms from Flask backend
fetch("/api/symptoms")
  .then(res => res.json())
  .then(data => {
    allSymptoms = data;
    renderSymptoms(allSymptoms);
  });

// Render symptoms with checkboxes
function renderSymptoms(list) {
  symptomList.innerHTML = "";
  list.forEach(sym => {
    const label = document.createElement("label");
    label.style.display = "block";
    label.innerHTML = `<input type="checkbox" value="${sym}"> ${sym}`;
    symptomList.appendChild(label);
  });
}

// 🔍 Live search filter
search.addEventListener("input", e => {
  const q = e.target.value.toLowerCase();
  const filtered = allSymptoms.filter(s => s.toLowerCase().includes(q));
  renderSymptoms(filtered);
});

// 🧠 Analyze button click
analyzeBtn.addEventListener("click", async () => {
  const checked = [...document.querySelectorAll("input[type=checkbox]:checked")]
    .map(cb => cb.value);

  if (checked.length === 0) {
    alert("⚠️ Please select at least one symptom");
    return;
  }

  // Fetch diagnosis from backend
  const res = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ selected: checked })
  });

  const data = await res.json();
  const diagnosis = data.diagnosis || "No result found.";

  // Show popup with the diagnosis
  showPopup(diagnosis);
});

// 💬 Popup display function
function showPopup(diagnosis) {
  let popup = document.createElement("div");
  popup.className = "popup active";
  popup.innerHTML = `
    <div class="popup-content">
      <h2>🧬 AI Analysis Result</h2>
      <p>Possible Diagnosis:</p>
      <strong style="color:#00ffcc">${diagnosis}</strong>
      <br><br>
      <button id="closePopup">Close</button>
    </div>
  `;

  document.body.appendChild(popup);

  document.getElementById("closePopup").onclick = () => {
    popup.classList.remove("active");
    setTimeout(() => popup.remove(), 300);
  };
}
