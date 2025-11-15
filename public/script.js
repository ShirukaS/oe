const chat = document.getElementById("chat");
const input = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");
const figureEl = document.getElementById("figure");
const themeToggle = document.getElementById("themeToggle");
const toast = document.getElementById("toast");

let sending = false;

function addMessage(text, who) {
  const div = document.createElement("div");
  div.className = `message ${who}`;
  div.textContent = text;
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
  return div;
}

function addTyping() {
  const wrap = document.createElement("div");
  wrap.className = "message bot";
  wrap.innerHTML = `<div class="typing"><span class="dot"></span><span class="dot"></span><span class="dot"></span></div>`;
  chat.appendChild(wrap);
  chat.scrollTop = chat.scrollHeight;
  return wrap;
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove("show"), 2000);
}

async function sendMessage() {
  const text = input.value.trim();
  if (!text || sending) return;
  sending = true;
  sendBtn.disabled = true;

  addMessage(text, "user");
  input.value = "";

  const typing = addTyping();

  try {
    const res = await fetch("/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: text,
        figure: figureEl.value
      }),
    });

    const data = await res.json();
    typing.remove();
    if (res.ok) {
      addMessage(data.reply, "bot");
    } else if (res.status === 503) {
      addMessage(data.error || "Demek istediğini anlamadım.", "bot");
      // 3 saniye sonra otomatik retry
      setTimeout(() => {
        if (confirm("Tekrar denemek ister misin?")) {
          input.value = text;
          sendMessage();
        }
      }, 3000);
    } else {
      addMessage(data.error || "⚠️ Bir hata oluştu. Tekrar dene.", "bot");
    }
  } catch (e) {
    typing.remove();
    addMessage("❌ Bağlantı hatası. Lütfen tekrar dene.", "bot");
    console.error("Fetch hatası:", e);
  } finally {
    sending = false;
    sendBtn.disabled = false;
  }
}

sendBtn.onclick = sendMessage;
input.addEventListener("keydown", e => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

themeToggle.onclick = () => {
  document.body.classList.toggle("dark");
  themeToggle.textContent = document.body.classList.contains("dark") ? "🌙" : "☀️";
  showToast(document.body.classList.contains("dark") ? "Karanlık tema" : "Aydınlık tema");
};
