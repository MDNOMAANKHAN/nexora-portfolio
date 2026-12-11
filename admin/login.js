const form = document.querySelector("#login-form");
const button = document.querySelector("#submit");
const message = document.querySelector("#message");
async function checkSession() {
  try {
    const response = await fetch("/api/admin/session", { credentials: "same-origin", cache: "no-store" });
    if (response.ok) location.replace("/admin/leads.html");
  } catch {}
}
form.addEventListener("submit", async (event) => {
  event.preventDefault(); button.disabled = true; message.textContent = "Signing in…";
  try {
    const response = await fetch("/api/admin/login", {
      method: "POST", credentials: "same-origin", cache: "no-store",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: document.querySelector("#email").value, password: document.querySelector("#password").value })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error([data.error || "Sign-in failed.", data.diagnostic ? "Diagnostic: " + data.diagnostic.stage + " (" + data.diagnostic.errorName + ")." : ""].filter(Boolean).join(" "));
    location.replace("/admin/leads.html");
  } catch (error) { message.textContent = error.message; button.disabled = false; }
});
checkSession();
