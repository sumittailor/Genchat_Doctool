/* genichat-widget.js
   Simple floating chat widget with GPS support replies + product suggestion.
   Replace PRODUCT_LINK with your real product page.
*/
(function () {
  const PRODUCT_LINK = "https://yourwebsite.com/buy-gps"; // <-- REPLACE with your product page
  const WIDGET_ID = "genichat-widget-v1";

  // Avoid loading twice
  if (document.getElementById(WIDGET_ID)) return;

  /***** Styles *****/
  const css = `
  /* Container */
  #${WIDGET_ID} { font-family: Arial, sans-serif; z-index: 999999; }
  #${WIDGET_ID} .gc-fab { position: fixed; right: 20px; bottom: 20px; width: 64px; height: 64px;
    border-radius: 50%; background: linear-gradient(135deg,#3b82f6,#06b6d4); display:flex;
    align-items:center; justify-content:center; color:#fff; cursor:pointer; box-shadow:0 8px 24px rgba(2,6,23,0.35); }
  #${WIDGET_ID} .gc-fab i { font-size: 28px; transform: translateY(-2px); }
  #${WIDGET_ID} .gc-window { position: fixed; right: 20px; bottom: 96px; width: 340px; max-width: calc(100% - 40px);
    background:#fff; border-radius:12px; box-shadow:0 10px 30px rgba(2,6,23,0.2); overflow:hidden; display:flex; flex-direction:column; }
  #${WIDGET_ID} .gc-header { background: linear-gradient(90deg,#0ea5e9,#3b82f6); color:#fff; padding:12px 14px; display:flex; align-items:center; }
  #${WIDGET_ID} .gc-header .title { font-weight:700; font-size:14px; margin-left:8px; }
  #${WIDGET_ID} .gc-body { padding:12px; height:300px; overflow:auto; background:#f7fbff; }
  #${WIDGET_ID} .gc-input { display:flex; border-top:1px solid #eee; }
  #${WIDGET_ID} .gc-input input { flex:1; padding:10px 12px; border:0; outline:none; font-size:14px; }
  #${WIDGET_ID} .gc-input button { background:#3b82f6; color:#fff; border:0; padding:10px 14px; cursor:pointer; }
  #${WIDGET_ID} .msg { margin-bottom:10px; display:block; clear:both; max-width:80%; word-break:break-word; }
  #${WIDGET_ID} .msg.user { background:#dcf8c6; padding:8px 10px; border-radius:12px 12px 0 12px; float:right; }
  #${WIDGET_ID} .msg.bot { background:#fff; padding:8px 10px; border-radius:12px 12px 12px 0; float:left; box-shadow:0 1px 0 rgba(0,0,0,0.03); }
  #${WIDGET_ID} .gc-footer-note { text-align:center; font-size:12px; color:#6b7280; padding:8px; }
  #${WIDGET_ID} .gc-link { display:inline-block; margin-top:8px; padding:6px 8px; background:#efefef; border-radius:8px; color:#0b5; text-decoration:none;}
  @media (max-width:420px){ #${WIDGET_ID} .gc-window{ width: 92%; right:4%; left:4%; bottom:90px; } }
  `;

  const styleEl = document.createElement("style");
  styleEl.innerHTML = css;
  document.head.appendChild(styleEl);

  /***** Widget HTML *****/
  const container = document.createElement("div");
  container.id = WIDGET_ID;
  container.innerHTML = `
    <div class="gc-fab" title="Open Chat" role="button" aria-label="Open Chat">
      <i>💬</i>
    </div>

    <div class="gc-window" style="display:none" role="dialog" aria-label="GeniChat Window">
      <div class="gc-header">
        <div style="width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,0.15);display:flex;align-items:center;justify-content:center">🤖</div>
        <div class="title">GeniChat — GPS Support</div>
      </div>
      <div class="gc-body" id="${WIDGET_ID}-body"></div>
      <div class="gc-footer-note">Type your problem — e.g. "location not updating"</div>
      <div class="gc-input">
        <input id="${WIDGET_ID}-input" placeholder="Type a message..." aria-label="Message input"/>
        <button id="${WIDGET_ID}-send">Send</button>
      </div>
    </div>
  `;
  document.body.appendChild(container);

  const fab = container.querySelector(".gc-fab");
  const win = container.querySelector(".gc-window");
  const body = container.querySelector(`#${WIDGET_ID}-body`);
  const input = container.querySelector(`#${WIDGET_ID}-input`);
  const sendBtn = container.querySelector(`#${WIDGET_ID}-send`);

  function scrollToBottom() { body.scrollTop = body.scrollHeight; }

  function showWindow() {
    win.style.display = "flex";
    input.focus();
  }
  function hideWindow() { win.style.display = "none"; }

  fab.addEventListener("click", function () {
    if (win.style.display === "none" || win.style.display === "") {
      showWindow();
    } else {
      hideWindow();
    }
  });

  // Allow Enter to send
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      sendMessage();
    }
  });
  sendBtn.addEventListener("click", sendMessage);

  // Basic message render
  function appendMessage(text, who = "bot", options = {}) {
    const el = document.createElement("div");
    el.className = "msg " + (who === "user" ? "user" : "bot");
    el.innerHTML = text;
    body.appendChild(el);
    scrollToBottom();
    return el;
  }

  // Simulate typing then show reply
  function botReplyFor(msg) {
    const reply = genichatReply(msg);
    // reply may be string or html; include product link button automatically if product mentioned by logic
    setTimeout(() => {
      // typing indicator
      const typing = appendMessage("...", "bot");
      setTimeout(() => {
        typing.remove();
        appendMessage(reply, "bot");
      }, 600 + Math.min(1400, reply.length * 8));
    }, 300);
  }

  function sendMessage() {
    const text = input.value.trim();
    if (!text) return;
    appendMessage(escapeHtml(text), "user");
    input.value = "";
    botReplyFor(text);
  }

  // Escape HTML to avoid injection in user messages
  function escapeHtml(s){ return s.replace(/[&<>"']/g, function(m){ return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[m]; }); }

  /***** Chatbot reply logic (GPS-focused) *****/
  function genichatReply(rawMsg) {
    if (!rawMsg) return "कैसी मदद चाहिए? (What can I help with?)";

    const msg = rawMsg.toLowerCase();

    // greeting
    if (/\b(hello|hi|hey|hii|assalam|salam)\b/.test(msg)) {
      return `Hello! मैं GeniChat हूँ — GPS support assistant. आप अपनी problem यहाँ बताएँ।\nIf you'd like, check our tracker: <a class="gc-link" href="${PRODUCT_LINK}" target="_blank">Buy GPS Tracker</a>`;
    }

    // location not updating
    if (msg.includes("not update") || msg.includes("not updating") || msg.includes("location not") || msg.includes("location issue") || msg.includes("location update")) {
      return `यदि GPS location अपडेट नहीं हो रहा है, तो ये step try करें:<br>
      1) Device को open area में रखें (आसमान साफ़ हो).<br>
      2) SIM में data/credit चालू रखें।<br>
      3) Device restart करें और 5 minutes रुकें।<br><br>
      अगर device पुराना/faulty लग रहा है तो नया device ले सकते हैं: <a class="gc-link" href="${PRODUCT_LINK}" target="_blank">Buy GPS Tracker</a>`;
    }

    // offline / disconnect
    if (msg.includes("offline") || msg.includes("disconnect") || msg.includes("not working") || msg.includes("no signal") || msg.includes("disconnecting")) {
      return `GPS offline दिख रहा है? Check करें:<br>
      • SIM validity और data balance<br>
      • Device battery level (low battery बंद कर देता है tracking)<br>
      • Network (2G/3G/4G) coverage<br><br>
      तुरंत replacement चाहिए हो तो देखें: <a class="gc-link" href="${PRODUCT_LINK}" target="_blank">Buy GPS Tracker</a>`;
    }

    // live tracking
    if (msg.includes("live") || msg.includes("real time") || msg.includes("realtime")) {
      return `Real-time tracking के लिए device active और SIM data होना ज़रूरी है। App/Web panel में live view खोलें।<br><br>
      Fastest real-time device यहाँ है: <a class="gc-link" href="${PRODUCT_LINK}" target="_blank">Buy GPS Tracker</a>`;
    }

    // history / playback
    if (msg.includes("history") || msg.includes("playback") || msg.includes("route") || msg.includes("routes")) {
      return `History देखने के लिए app में "History" या "Playback" option खोलें — date range select करें और play दबाएं।<br><br>
      अगर history functionality missing है तो नया tracker देखें: <a class="gc-link" href="${PRODUCT_LINK}" target="_blank">Buy GPS Tracker</a>`;
    }

    // battery
    if (msg.includes("battery") || msg.includes("power") || msg.includes("charging")) {
      return `Battery issue? Check charging port and use original adapter. Battery low होने पर device अक्सर offline दिखेगा।<br><br>
      Replacement tracker with long battery life: <a class="gc-link" href="${PRODUCT_LINK}" target="_blank">Buy GPS Tracker</a>`;
    }

    // ask for more detail by default
    return `मुझे थोड़ी detail बताइये — कौन सा device model है और क्या symptom आ रहा है? (e.g. "location not updating", "device offline", "no history")<br><br>
    अगर आप product देखना चाहें: <a class="gc-link" href="${PRODUCT_LINK}" target="_blank">Buy GPS Tracker</a>`;
  }

  // Initial welcome message
  setTimeout(() => {
    // show a small welcome toast next to the fab (one-time)
    // but do not auto-open the full window — user clicks
    const existingToast = document.querySelector(`#${WIDGET_ID} .gc-welcome`);
    if (!existingToast) {
      const t = document.createElement("div");
      t.className = "gc-welcome";
      t.style.position = "fixed";
      t.style.right = "96px";
      t.style.bottom = "34px";
      t.style.background = "#111827";
      t.style.color = "#fff";
      t.style.padding = "8px 12px";
      t.style.borderRadius = "8px";
      t.style.boxShadow = "0 6px 20px rgba(2,6,23,0.35)";
      t.style.fontSize = "13px";
      t.innerText = "Need help with GPS? Ask me!";
      document.body.appendChild(t);
      setTimeout(() => t.remove(), 6000);
    }
  }, 1200);

  // Optional: Pre-populate bot message when opened first time
  let openedOnce = false;
  fab.addEventListener("click", function () {
    if (!openedOnce) {
      appendMessage(`Hello! मैं GeniChat — बताएं आपकी GPS समस्या क्या है?`, "bot");
      openedOnce = true;
    }
  });

  // Expose a global function (optional) to programmatically open the widget
  window.GeniChat = {
    open: showWindow,
    close: hideWindow,
    productLink: function (url) { if (url) { window.locationProductLink = url; } }
  };

})();
