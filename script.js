"use strict";

let model = null;
let labels = [];
let lastIssue = null;

/* ---------- UI ---------- */
function addMessage(text, type = "bot") {
const chat = document.getElementById("chat");

const div = document.createElement("div");
div.className = "message " + type;
div.innerHTML = text;

chat.appendChild(div);
chat.scrollTop = chat.scrollHeight;
}

function addImage(src) {
const chat = document.getElementById("chat");

const div = document.createElement("div");
div.className = "message user";

const img = document.createElement("img");
img.src = src;

div.appendChild(img);
chat.appendChild(div);
chat.scrollTop = chat.scrollHeight;
}

/* ---------- INIT ---------- */
async function init() {

addMessage("⏳ Loading AI model...");

try {
// Load metadata
const metaRes = await fetch("model/metadata.json");


if (!metaRes.ok) {
  throw new Error("metadata.json not found (check path)");
}

const meta = await metaRes.json();
labels = meta.labels;

addMessage("✅ Metadata loaded");

// Load model
model = await tf.loadLayersModel("model/model.json");

addMessage("✅ Model loaded successfully 🎉");


} catch (err) {
console.error("MODEL ERROR:", err);


addMessage("❌ Failed to load model");
addMessage("⚠️ Check:");
addMessage("1. Are you using Live Server?");
addMessage("2. Is model folder correct?");
addMessage("3. Open console (F12)");
addMessage("Error: " + err.message);


}
}

window.onload = init;

/* ---------- IMAGE ---------- */
document.getElementById("imageUpload").addEventListener("change", function (e) {

const file = e.target.files[0];
if (!file) return;

if (!model) {
addMessage("❌ Model not loaded yet");
return;
}

const url = URL.createObjectURL(file);

addImage(url);
addMessage("🔍 Analyzing image...");

const img = new Image();
img.src = url;

img.onload = async function () {

try {

  const tensor = tf.browser.fromPixels(img)
    .resizeNearestNeighbor([224, 224])
    .toFloat()
    .div(255)
    .expandDims();

  const prediction = model.predict(tensor);
  const scores = await prediction.data();

  const index = scores.indexOf(Math.max(...scores));
  lastIssue = labels[index] || "Unknown";

  addMessage("🧠 Detected: <b>" + lastIssue + "</b>");
  addMessage(getRecommendation(lastIssue));

  tensor.dispose();
  prediction.dispose();

} catch (err) {
  console.error(err);
  addMessage("❌ Error analyzing image");
}


};
});
// Remove intro after animation (backup safety)
setTimeout(() => {
  const intro = document.getElementById("intro");
  if (intro) intro.remove();
}, 3000);

/* ---------- RECOMMEND ---------- */
function getRecommendation(issue) {
const map = {
"Garbage Overflow": "🚮 Report to municipality immediately.",
"Illegal / Open Dumping": "📢 Use Swachh Bharat app.",
"Blocked / Open Drains": "🚱 Needs urgent cleaning.",
"Public Place Pollution": "🌍 Avoid littering.",
"Burning of Waste": "🔥 Stop burning waste.",
"No Issue": "✅ Area looks clean."
};

return map[issue] || "⚠️ No suggestion available.";
}

/* ---------- CHAT ---------- */
function sendMessage() {

const input = document.getElementById("userInput");
const text = input.value.trim();

if (!text) return;

addMessage(text, "user");

let reply;

if (!lastIssue) {
reply = "📷 Upload an image first.";
} else {


const msg = text.toLowerCase();

if (msg.includes("solution")) {
  reply = getRecommendation(lastIssue);
}
else if (msg.includes("why")) {
  reply = lastIssue + " happens due to poor waste management.";
}
else {
  reply = "This image shows " + lastIssue;
}


}

addMessage(reply);
input.value = "";
}
