
const addCardBtn = document.getElementById("addCardBtn");
const inputChoiceModal = document.getElementById("inputChoiceModal");
const chooseTextBtn = document.getElementById("chooseTextBtn");
const chooseImageBtn = document.getElementById("chooseImageBtn");
const cancelChoiceBtn = document.getElementById("cancelChoiceBtn");

const imageInputModal = document.getElementById("imageInputModal");
const imageFileInput = document.getElementById("imageFileInput");
const analyzeImageBtn = document.getElementById("analyzeImageBtn");
const cancelImageBtn = document.getElementById("cancelImageBtn");

const cardForm = document.getElementById("cardForm");
const immatInput = document.getElementById("immat");
const immatAntInput = document.getElementById("immatAnt");
const miseEnCirculationInput = document.getElementById("miseEnCirculation");
const pinValiditeInput = document.getElementById("pinValidite");
const marqueInput = document.getElementById("marque");
const numChassisInput = document.getElementById("numChassis");
const descriptionInput = document.getElementById("description");

const searchInput = document.getElementById("searchInput");
const searchResults = document.getElementById("searchResults");
const logsContainer = document.createElement("div");
logsContainer.className = "logs";
document.body.appendChild(logsContainer);

const statsContainer = document.createElement("div");
statsContainer.className = "stats";
document.body.appendChild(statsContainer);

const systemInfo = document.createElement("div");
systemInfo.className = "system-info";
document.body.appendChild(systemInfo);

const StorageKeyCards = "GreyCardAppCards";
const StorageKeyLogs = "GreyCardAppLogs";
const StorageKeyAnalytics = "GreyCardAppAnalytics";
const StorageKeySystemInfo = "GreyCardAppSystemInfo";

const saveSound = document.getElementById("saveSound");
const clickSound = document.getElementById("clickSound");

function playClick() {
  clickSound.currentTime = 0;
  clickSound.play();
}

function playSave() {
  saveSound.currentTime = 0;
  saveSound.play();
}


searchInput.oninput = e => {
  const query = e.target.value.trim().toLowerCase();
  const cards = loadCards();
  const filtered = query
    ? cards.filter(c =>
        (c.immat && c.immat.toLowerCase().includes(query)) ||
        (c.marque && c.marque.toLowerCase().includes(query))
      )
    : [];
  searchResults.innerHTML = filtered.length
    ? filtered.map(c => `<li>${c.immat} - ${c.marque}</li>`).join("")
    : "<li>no info</li>";
};

window.addEventListener("offline", () => alert("⚠️ check your connection internet"));
window.addEventListener("online", () => console.log("✅ online"));


function loadCards() {
  return JSON.parse(localStorage.getItem(StorageKeyCards) || "[]");
}

function saveCards(cards) {
  localStorage.setItem(StorageKeyCards, JSON.stringify(cards));
}

function logActivity(action) {
  const logs = JSON.parse(localStorage.getItem(StorageKeyLogs) || "[]");
  logs.push({ action, time: new Date().toLocaleString() });
  localStorage.setItem(StorageKeyLogs, JSON.stringify(logs));
  renderLogs();
}

function clearForm() {
  immatInput.value = "";
  immatAntInput.value = "";
  miseEnCirculationInput.value = "";
  pinValiditeInput.value = "";
  marqueInput.value = "";
  numChassisInput.value = "";
  descriptionInput.value = "";
}



function updateAnalytics(confidence) {
  const stats = JSON.parse(localStorage.getItem(StorageKeyAnalytics) || "[]");
  stats.push({ confidence, time: Date.now() });
  localStorage.setItem(StorageKeyAnalytics, JSON.stringify(stats));
  renderStatistics();
}

function renderLogs() {
  const logs = JSON.parse(localStorage.getItem(StorageKeyLogs) || "[]");
  logsContainer.innerHTML = "<h3>سجل النشاط:</h3>";
  logs.slice(-15).reverse().forEach(log => {
    const p = document.createElement("p");
    p.textContent = `${log.time} - ${log.action}`;
    logsContainer.appendChild(p);
  });
}

function renderSystemInfo() {
  const info = JSON.parse(localStorage.getItem(StorageKeySystemInfo) || "{}");
  systemInfo.innerHTML =
    `<h3>معلومات النظام:</h3>
     <p>آخر دخول: ${info.lastLogin || "غير متوفر"}</p>
     <p> : .0.0</p>
     <p></p>`;
}

function processExtractedText(text) {
  const immatMatch = text.match(/\d{1,2}\/\d{1,2}\/\d{1,4}/);
  const marqueMatch = text.match(/(?:الماركة|ماركة)\s*[:\-]?\s*(\w+)/i);
  const numChassisMatch = text.match(/(?:رقم الهيكل|الهيكل)\s*[:\-]?\s*(\w+)/i);
  const pinMatch = text.match(/(?:رمز الصلاحية|الصلاحية)\s*[:\-]?\s*(\w+)/i);
  const miseMatch = text.match(/(?:تاريخ الاستعمال|تاريخ الاستخدام)\s*[:\-]?\s*(\d{4}[-/]\d{2}[-/]\d{2})/);

  let confidence = 0;
  if (immatMatch) confidence += 20;
  if (marqueMatch) confidence += 20;
  if (numChassisMatch) confidence += 20;
  if (pinMatch) confidence += 20;
  if (miseMatch) confidence += 20;

  immatInput.value = immatMatch ? immatMatch[0] : "";
  marqueInput.value = marqueMatch ? marqueMatch[1] : "";
  numChassisInput.value = numChassisMatch ? numChassisMatch[1] : "";
  pinValiditeInput.value = pinMatch ? pinMatch[1] : "";
  miseEnCirculationInput.value = miseMatch ? miseMatch[1] : "";
  descriptionInput.value = `${confidence}%`;

  logActivity(`   ${confidence}%`);
  updateAnalytics(confidence);
}

analyzeImageBtn.onclick = () => {
  const file = imageFileInput.files[0];
  if (!file) {
    alert("");
    return;
  }
  playClick();
  const reader = new FileReader();
  reader.onload = e => {
    Tesseract.recognize(e.target.result, 'ara+fra+eng', { logger: m => console.log(m) })
      .then(({ data: { text } }) => {
        processExtractedText(text);
        alert("\u2714");
        imageInputModal.classList.add("hidden");
        cardForm.classList.remove("hidden");
      })
      .catch(err => {
        console.error(err);
        alert("");
      });
  };
  reader.readAsDataURL(file);
};

addCardBtn.onclick = () => {
  playClick();
  inputChoiceModal.classList.remove("hidden");
};

chooseTextBtn.onclick = () => {
  playClick();
  inputChoiceModal.classList.add("hidden");
  cardForm.classList.remove("hidden");
  clearForm();
};

chooseImageBtn.onclick = () => {
  playClick();
  inputChoiceModal.classList.add("hidden");
  imageInputModal.classList.remove("hidden");
  clearForm();
};

cancelChoiceBtn.onclick = () => {
  playClick();
  inputChoiceModal.classList.add("hidden");
};

cancelImageBtn.onclick = () => {
  playClick();
  imageInputModal.classList.add("hidden");
  clearForm();
};

searchInput.oninput = e => {
  const query = e.target.value.trim();
  const cards = loadCards();
  const filtered = query ? cards.filter(c => c.immat.includes(query) || (c.marque && c.marque.includes(query))) : [];
  searchResults.innerHTML = filtered.map(c => `<li>${c.immat} - ${c.marque}</li>`).join("") || "<li>لا توجد نتائج</li>";
};

cardForm.onsubmit = e => {
  e.preventDefault();
  const immat = immatInput.value.trim();

const card = {
  immat: immat,
  immatAnt: immatAntInput.value.trim(),
  miseEnCirculation: miseEnCirculationInput.value,
  pinValidite: pinValiditeInput.value.trim(),
  marque: marqueInput.value.trim(),
  numChassis: numChassisInput.value.trim(),
  description: descriptionInput.value.trim()
};

const cards = loadCards();
const exists = cards.some(c =>
  c.immat === card.immat &&
  c.immatAnt === card.immatAnt &&
  c.miseEnCirculation === card.miseEnCirculation &&
  c.pinValidite === card.pinValidite &&
  c.marque === card.marque &&
  c.numChassis === card.numChassis
);

if (exists) {
  alert("⚠️ this card is already saved");
  return;
}

cards.push(card);
saveCards(cards);

  playSave();
  logActivity("Add");
  alert("CARD SAVED");
  cardForm.reset();
  cardForm.classList.add("hidden");
};


renderStatistics();
renderLogs();
renderSystemInfo();
localStorage.setItem(StorageKeySystemInfo, JSON.stringify({ lastLogin: new Date().toLocaleString() }));
console.log("✅ .");
const consolBtn = document.getElementById("consolBtn");
const consolPanel = document.getElementById("consolPanel");

consolBtn.onclick = () => {
  const cards = loadCards();
  const logs = JSON.parse(localStorage.getItem("GreyCardAppLogs") || "[]");
  const stats = JSON.parse(localStorage.getItem("GreyCardAppAnalytics") || "[]");

  const lastLog = logs.length ? logs[logs.length - 1].action : " ";
  const lastConfidence = stats.length ? stats[stats.length - 1].confidence + "%" : "N/A";

  consolPanel.innerHTML = `
    <h4 style="margin-top:0;"> </h4>
    <p> : ${cards.length}</p>
    <p> : ${lastLog}</p>
    <p>  : ${lastConfidence}</p>
  `;
  
  consolPanel.style.display = consolPanel.style.display === "none" ? "block" : "none";
};


