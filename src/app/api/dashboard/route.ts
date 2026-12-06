import { NextResponse } from "next/server";
import { buildDashboard } from "@/lib/dashboard";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  try {
    const data = await buildDashboard({
      date: searchParams.get("date") ?? undefined,
      station: searchParams.get("station") ?? undefined,
    });
    return NextResponse.json(data, {
      headers: {
        "cache-control": "public, s-maxage=120, stale-while-revalidate=600",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "未能連接香港天文台開放數據。";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
