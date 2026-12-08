import { hashPassword } from "../../_lib/crm-auth.js";

export async function onRequestGet() {
  try {
    await hashPassword("nexora-runtime-crypto-probe-only");
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({
      ok: false,
      errorName: error instanceof Error ? error.name : "UnknownError",
      errorMessage: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}
