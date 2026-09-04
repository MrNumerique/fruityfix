import { NextResponse } from "next/server";
import { getGame, setGame } from "@/lib/redis";

export const POST = async (req) => {
  const { playerId, points } = await req.json();
  const data = await getGame();

  data.players = data.players.map((p) =>
    p.id === playerId ? { ...p, score: p.score + points } : p
  );

  await setGame(data);
  return NextResponse.json({ ok: true });
};
