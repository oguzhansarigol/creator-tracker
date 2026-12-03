import { NextResponse } from "next/server";
import type { Video } from "@/lib/types";
import { readVideos, writeVideos } from "@/lib/serverStore";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await readVideos();
  if (data === undefined) return NextResponse.json({ sync: false });
  return NextResponse.json({ sync: true, videos: data });
}

export async function PUT(req: Request) {
  let videos: Video[];
  try {
    const body = await req.json();
    videos = body?.videos;
    if (!Array.isArray(videos)) throw new Error("bad request");
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const ok = await writeVideos(videos);
  return NextResponse.json({ ok });
}
