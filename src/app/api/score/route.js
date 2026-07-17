import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const filePath = path.join(process.cwd(), "data", "game.json");

export const POST = async (req) => {
  const { playerId, points } = await req.json();
  const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));

  data.players = data.players.map((p) =>
    p.id === playerId ? { ...p, score: p.score + points } : p
  );

  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  return NextResponse.json({ ok: true });
};
