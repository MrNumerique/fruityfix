import { NextResponse } from "next/server";
import { getGame, setGame } from "@/lib/redis";

export const GET = async () => {
  const data = await getGame();
  return NextResponse.json(data);
};

export const POST = async (req) => {
  const body = await req.json();
  await setGame(body);
  return NextResponse.json({ ok: true });
};
