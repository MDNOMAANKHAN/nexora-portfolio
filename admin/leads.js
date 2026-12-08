const $ = (selector) => document.querySelector(selector);
const state = { page: 1, total: 0, pageSize: 25, leads: [], selected: null, searchTimer: null };
const labels = { new: "New", contacted: "Contacted", qualified: "Qualified", proposal_sent: "Proposal sent", won: "Won", lost: "Lost" };
const text = (value) => String(value ?? "").trim();
const safe = (value) => text(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
const formatDate = (value) => value ? new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "—";
const formatMoney = (value) => text(value) || "Not specified";

async function api(url, options = {}) {
  const response = await fetch(url, { ...options, credentials: "same-origin", cache: "no-store", headers: { "content-type": "application/json", ...(options.headers || {}) } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "The request could not be completed.");
  return data;
}
function notify(message, error = false) { $("#notice").textContent = message; $("#notice").classList.toggle("error", error); }
function renderRows() {
  const body = $("#lead-rows");
  if (!state.leads.length) { body.innerHTML = '<tr><td colspan="6" class="empty">No enquiries match these filters.</td></tr>'; return; }
  body.innerHTML = state.leads.map((lead) => {
    const name = safe(lead.name || "Unnamed enquiry");
    const business = safe(lead.business_name || lead.business || "Individual");
    const phone = safe(lead.phone);
    const service = safe(lead.project_type || lead.business_type || "Website / digital services");
    return '<tr><td><strong>' + name + '</strong><small>' + business + '</small></td><td><a href="tel:' + phone.replace(/[^+\d]/g, "") + '" class="back-link">' + phone + '</a></td><td><strong>' + service + '</strong><small>Budget: ' + safe(formatMoney(lead.budget)) + '</small></td><td>' + safe(formatDate(lead.created_at)) + '</td><td><span class="stage">' + safe(labels[lead.crm_status] || "New") + '</span></td><td><button class="open-lead" type="button" data-id="' + safe(lead.id) + '">View →</button></td></tr>';
  }).join("");
  body.querySelectorAll("[data-id]").forEach((button) => button.addEventListener("click", () => openLead(button.dataset.id)));
}
async function loadLeads() {
  notify("Loading enquiries…");
  const params = new URLSearchParams({ page: String(state.page), status: $("#status-filter").value, q: $("#search").value.trim() });
  try {
    const data = await api("/api/admin/leads?" + params.toString());
    state.leads = data.leads || []; state.total = data.total || 0; state.pageSize = data.pageSize || 25;
    $("#admin-email").textContent = data.admin || "Authorized administrator";
    $("#total-count").textContent = String(state.total);
    $("#new-count").textContent = String(data.stageCounts?.new || 0);
    $("#qualified-count").textContent = String(data.stageCounts?.qualified || 0);
    $("#won-count").textContent = String(data.stageCounts?.won || 0);
    renderRows();
    $("#page-label").textContent = "Page " + state.page + " · " + state.total + " enquiries";
    $("#previous").disabled = state.page <= 1;
    $("#next").disabled = state.page * state.pageSize >= state.total;
    notify(state.total + " enquiry record(s) loaded.");
  } catch (error) {
    if (error.message.toLowerCase().includes("authentication")) { location.replace("/login"); return; }
    state.leads = []; renderRows();
    notify(error.message, true);
  }
}
function openLead(id) {
  const lead = state.leads.find((item) => item.id === id);
  if (!lead) return;
  state.selected = lead;
  $("#dialog-name").textContent = lead.name || "Unnamed enquiry";
  $("#dialog-contact").textContent = [lead.phone, lead.business_name || lead.business].filter(Boolean).join(" · ");
  const details = [
    ["Business", lead.business_name || lead.business], ["Business type", lead.business_type],
    ["Project", lead.project_type], ["Requirement", lead.requirement], ["Features", lead.features],
    ["Budget", lead.budget], ["Timeline", lead.timeline], ["Source", lead.source],
    ["WhatsApp notification", lead.notification_status + (lead.notification_error ? " · " + lead.notification_error : "")]
  ];
  $("#dialog-details").innerHTML = details.map(([label, value]) => '<div><small>' + safe(label) + '</small><p>' + safe(value || "—") + '</p></div>').join("");
  $("#edit-id").value = lead.id; $("#edit-status").value = lead.crm_status || "new";
  $("#edit-notes").value = lead.crm_notes || "";
  $("#edit-followup").value = lead.follow_up_at ? lead.follow_up_at.slice(0, 10) : "";
  $("#edit-message").textContent = "";
  $("#lead-dialog").showModal();
}
$("#lead-edit-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = event.submitter; button.disabled = true;
  $("#edit-message").textContent = "Saving…";
  try {
    await api("/api/admin/leads", { method: "PATCH", body: JSON.stringify({ id: $("#edit-id").value, status: $("#edit-status").value, notes: $("#edit-notes").value, followUpAt: $("#edit-followup").value || null }) });
    $("#edit-message").textContent = "Changes saved.";
    await $("#change-password").addEventListener("click", () => $("#password-dialog").showModal());
$("#password-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = $("#password-submit");
  const next = $("#new-password").value;
  if (next !== $("#confirm-password").value) { $("#password-message").textContent = "The new passwords do not match."; return; }
  button.disabled = true; $("#password-message").textContent = "Updating password…";
  try {
    const response = await api("/api/admin/password", { method: "PATCH", body: JSON.stringify({ currentPassword: $("#current-password").value, newPassword: next }) });
    $("#password-message").textContent = response.message || "Password updated.";
    $("#password-form").reset();
  } catch (error) { $("#password-message").textContent = error.message; }
  finally { button.disabled = false; }
});
$("#logout").addEventListener("click", async () => {
  const button = $("#logout"); button.disabled = true;
  try { await api("/api/admin/logout", { method: "POST", body: "{}" }); }
  finally { location.replace("/login"); }
});
loadLeads();
    const updated = state.leads.find((item) => item.id === $("#edit-id").value);
    if (updated) state.selected = updated;
  } catch (error) { $("#edit-message").textContent = error.message; }
  finally { button.disabled = false; }
});
$("#status-filter").addEventListener("change", () => { state.page = 1; loadLeads(); });
$("#search").addEventListener("input", () => { clearTimeout(state.searchTimer); state.searchTimer = setTimeout(() => { state.page = 1; loadLeads(); }, 300); });
$("#refresh").addEventListener("click", loadLeads);
$("#previous").addEventListener("click", () => { if (state.page > 1) { state.page--; loadLeads(); } });
$("#next").addEventListener("click", () => { if (state.page * state.pageSize < state.total) { state.page++; loadLeads(); } });
loadLeads();
