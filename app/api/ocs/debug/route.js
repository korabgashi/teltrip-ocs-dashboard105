import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ ok: true, routes: ["/api/ocs/list-subscribers (POST)", "/dashboard"] });
}