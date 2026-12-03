(() => {
  "use strict";

  const root = document.getElementById("nexora-ai-chat");
  if (!root) return;

  const toggle = root.querySelector(".nexora-ai-toggle");
  const panel = root.querySelector(".nexora-ai-panel");
  const close = root.querySelector(".nexora-ai-close");
  const form = root.querySelector(".nexora-ai-form");
  const input = root.querySelector(".nexora-ai-input");
  const messagesEl = root.querySelector(".nexora-ai-messages");
  const suggestions = root.querySelector(".nexora-ai-suggestions");
  const whatsapp = root.querySelector(".nexora-ai-whatsapp");
  const status = root.querySelector(".nexora-ai-status");

  const history = [];
  let busy = false;

  const quickQuestions = [
    "What services does Nexora offer?",
    "How much does a website cost?",
    "How do I start a project?"
  ];
  const serviceSuggestions = [
    "I need a business website",
    "I need a custom web application",
    "I need an online booking system",
    "I want to redesign my website"
  ];

  function openChat() {
    panel.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Close Nexora AI chat");
    input.focus();
  }

  function closeChat() {
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open Nexora AI chat");
    toggle.focus();
  }

  function addMessage(role, text, save = true) {
    const item = document.createElement("div");
    item.className = "nexora-ai-message " + (role === "user" ? "is-user" : "is-assistant");
    item.setAttribute("role", "listitem");
    const bubble = document.createElement("p");
    bubble.textContent = text;
    item.appendChild(bubble);
    messagesEl.appendChild(item);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    if (save && (role === "user" || role === "assistant")) {
      history.push({ role, content: text });
      if (history.length > 10) history.splice(0, history.length - 10);
    }
  }

  function setBusy(value) {
    busy = value;
    const send = form.querySelector("button[type='submit']");
    send.disabled = value;
    input.disabled = value;
    root.classList.toggle("is-loading", value);
    status.textContent = value ? "Nexora AI is thinking…" : "Usually replies in a few seconds";
  }

  async function ask(question) {
    const text = String(question || "").trim();
    if (!text || busy || text.length > 1200) return;

    addMessage("user", text);
    input.value = "";
    suggestions.hidden = true;
    setBusy(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-10) })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "The assistant is temporarily unavailable.");
      if (typeof data.reply !== "string" || !data.reply.trim()) {
        throw new Error("I couldn't prepare a reply. Please try again.");
      }
      addMessage("assistant", data.reply.trim());
    } catch (error) {
      addMessage("assistant", error.message || "Something went wrong. Please try again or contact us on WhatsApp.", false);
    } finally {
      setBusy(false);
      input.focus();
    }
  }

  function buildWhatsAppUrl() {
    const transcript = history.slice(-6).map((item) =>
      (item.role === "user" ? "Visitor" : "Nexora AI") + ": " + item.content
    ).join("\n");
    const message = [
      "Hi Nexora Technologies, I'd like to discuss a project.",
      "",
      transcript ? "Chat summary:" : "",
      transcript
    ].filter(Boolean).join("\n");
    return "https://wa.me/917330804540?text=" + encodeURIComponent(message);
  }

  function addSuggestionGroup(label, questions) {
    const heading = document.createElement("span");
    heading.className = "nexora-ai-suggestion-label";
    heading.textContent = label;
    suggestions.appendChild(heading);
    questions.forEach((question) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "nexora-ai-chip";
      button.textContent = question;
      button.addEventListener("click", () => ask(question));
      suggestions.appendChild(button);
    });
  }

  addSuggestionGroup("COMMON QUESTIONS", quickQuestions);
  addSuggestionGroup("FIND A SERVICE", serviceSuggestions);

  toggle.addEventListener("click", () => panel.hidden ? openChat() : closeChat());
  close.addEventListener("click", closeChat);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    ask(input.value);
  });
  whatsapp.addEventListener("click", () => {
    whatsapp.href = buildWhatsAppUrl();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) closeChat();
  });
})();
