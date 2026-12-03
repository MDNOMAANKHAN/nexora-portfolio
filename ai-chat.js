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
  const lead = { active: false, step: 0, details: {} };
  const leadQuestions = [
    { key: "name", label: "Your name", prompt: "Great. What name should our team use when contacting you?" },
    { key: "business", label: "Business name", prompt: "Thanks. What is your business or organisation called? If you are still starting out, you can say “Not decided”." },
    { key: "project", label: "Project type", prompt: "What would you like help with — a business website, custom web application, booking system, redesign, or something else?" },
    { key: "goals", label: "Project goals", prompt: "What should the website or application help you achieve? Mention any important pages or features." },
    { key: "timeframe", label: "Preferred timeframe", prompt: "When would you ideally like to get started? You can also say “Flexible” or “Not decided”." }
  ];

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
      if (history.length > 20) history.splice(0, history.length - 20);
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

  function startLeadEnquiry() {
    if (busy || lead.active) return;
    lead.active = true;
    lead.step = 0;
    lead.details = {};
    suggestions.hidden = true;
    addMessage("assistant", "Absolutely — I can prepare a project enquiry for the Nexora team. I’ll ask five short questions. Your answers will only be placed in a WhatsApp draft for you to review; nothing is sent automatically.\n\n" + leadQuestions[0].prompt);
    input.placeholder = "Type your answer…";
    input.focus();
  }

  function collectLeadAnswer(answer) {
    const question = leadQuestions[lead.step];
    const value = String(answer || "").trim();
    if (!value) return;
    lead.details[question.key] = value;
    addMessage("user", value);
    lead.step += 1;

    if (lead.step < leadQuestions.length) {
      addMessage("assistant", leadQuestions[lead.step].prompt);
      input.focus();
      return;
    }

    lead.active = false;
    const summary = leadQuestions.map((item) => item.label + ": " + (lead.details[item.key] || "Not provided")).join("\n");
    addMessage("assistant", "Thanks — your project enquiry is prepared. Here’s what will be shared with Nexora:\n\n" + summary + "\n\nTap “Continue on WhatsApp” below to review the message and send it to our team. You can still edit it in WhatsApp before sending.");
    whatsapp.href = buildWhatsAppUrl();
    whatsapp.textContent = "Review enquiry on WhatsApp ↗";
    input.placeholder = "Ask another question…";
  }

  async function ask(question) {
    const text = String(question || "").trim();
    if (!text || busy || text.length > 1200) return;
    if (lead.active) {
      input.value = "";
      collectLeadAnswer(text);
      return;
    }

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
    const transcript = history.slice(-10).map((item) =>
      (item.role === "user" ? "Visitor" : "Nexora AI") + ": " + item.content
    ).join("\n");
    const leadSummary = Object.keys(lead.details).length
      ? "\n\nPROJECT ENQUIRY\n" + leadQuestions.map((item) =>
          item.label + ": " + (lead.details[item.key] || "Not provided")
        ).join("\n")
      : "";
    const message = [
      "Hi Nexora Technologies, I'd like to discuss a project.",
      leadSummary,
      transcript ? "\nChat summary:\n" + transcript : ""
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
  const leadButton = document.createElement("button");
  leadButton.type = "button";
  leadButton.className = "nexora-ai-chip";
  leadButton.textContent = "Prepare a project enquiry";
  leadButton.addEventListener("click", startLeadEnquiry);
  suggestions.appendChild(leadButton);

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
