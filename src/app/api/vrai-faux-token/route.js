import { NextResponse } from "next/server";
import { readGame, writeGame } from "@/lib/gameFile";

export const POST = async (req) => {
  const { playerId, value } = await req.json();
  const data = readGame();

  data.players = data.players.map((p) =>
    p.id === playerId ? { ...p, vraiFauxToken: value } : p
  );

  writeGame(data);
  return NextResponse.json({ ok: true });
};
