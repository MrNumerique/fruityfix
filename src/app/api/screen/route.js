import { NextResponse } from "next/server";
import { readScreen, writeScreen, setScreenResult } from "@/lib/screenFile";

export const GET = () => NextResponse.json(readScreen());

export const POST = async (req) => {
  const { playerId, playerName, type, text, answers, actionId } = await req.json();
  writeScreen({
    current: { playerId, playerName, type, text, answers, actionId, result: null, shownAt: new Date().toISOString() },
  });
  return NextResponse.json({ ok: true });
};

export const PATCH = async (req) => {
  const { playerId, result } = await req.json();
  const updated = setScreenResult(playerId, result);
  return NextResponse.json({ ok: updated });
};

export const DELETE = () => {
  writeScreen({ current: null });
  return NextResponse.json({ ok: true });
};
