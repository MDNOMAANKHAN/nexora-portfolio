import { renderPublishedSite } from "../../_lib/published-site.js";
export async function onRequestGet({ env, params }) {
  return renderPublishedSite(env, params.slug, params.page || []);
}
