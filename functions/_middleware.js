export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.hostname.toLowerCase() === "app.nexoratechnologies.website") {
    if (url.pathname === "/" || url.pathname === "/login") url.pathname = "/admin/login.html";
    else if (url.pathname === "/dashboard") url.pathname = "/admin/leads.html";
    return context.next({ request: new Request(url.toString(), context.request) });
  }
  return context.next();
}
