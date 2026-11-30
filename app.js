const chat = document.getElementById("chat");
const messagesEl = document.getElementById("messages");
const welcome = document.getElementById("welcome");
const form = document.getElementById("composer");
const promptBox = document.getElementById("prompt");
const sendBtn = document.getElementById("sendBtn");
const newChatBtn = document.getElementById("newChat");
const sidebar = document.querySelector(".sidebar");
let history = [];

function addMessage(role, content) {
  welcome.hidden = true;
  const row = document.createElement("div");
  row.className = `message ${role}`;
  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = role === "user" ? "شما" : "✦";
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = content;
  row.append(avatar, bubble);
  messagesEl.appendChild(row);
  chat.scrollTop = chat.scrollHeight;
  return bubble;
}

async function sendMessage(text) {
  const clean = text.trim();
  if (!clean || sendBtn.disabled) return;
  addMessage("user", clean);
  history.push({ role: "user", content: clean });
  history = history.slice(-12);
  promptBox.value = "";
  promptBox.style.height = "auto";
  sendBtn.disabled = true;
  const answerBubble = addMessage("assistant", "در حال فکر کردن…");

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "خطای نامشخص");
    answerBubble.textContent = data.reply;
    history.push({ role: "assistant", content: data.reply });
    history = history.slice(-12);
  } catch (err) {
    answerBubble.textContent = `خطا: ${err.message}`;
    history.pop();
  } finally {
    sendBtn.disabled = false;
    promptBox.focus();
    chat.scrollTop = chat.scrollHeight;
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  sendMessage(promptBox.value);
});
promptBox.addEventListener("input", () => {
  promptBox.style.height = "auto";
  promptBox.style.height = Math.min(promptBox.scrollHeight, 150) + "px";
});
promptBox.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    form.requestSubmit();
  }
});
document.querySelectorAll(".suggestion").forEach((btn) => {
  btn.addEventListener("click", () => sendMessage(btn.textContent));
});
newChatBtn.addEventListener("click", () => {
  history = [];
  messagesEl.replaceChildren();
  welcome.hidden = false;
  sidebar.classList.remove("open");
});
document.getElementById("menuBtn").addEventListener("click", () => {
  sidebar.classList.toggle("open");
});