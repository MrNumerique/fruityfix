import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const filePath = path.join(process.cwd(), "data", "game.json");

const readData = () => JSON.parse(fs.readFileSync(filePath, "utf-8"));
const writeData = (data) => fs.writeFileSync(filePath, JSON.stringify(data, null, 2));

export const POST = async (req) => {
  const { action, playerId } = await req.json();

  const data = readData();
  const playerIndex = data.players.findIndex((p) => p.id === playerId);

  if (playerIndex === -1) {
    return NextResponse.json({ error: "Joueur introuvable" }, { status: 404 });
  }

  if (action === "claim") {
    const player = data.players[playerIndex];
    if (player.sessionToken) {
      return NextResponse.json({ error: "Slot déjà pris" }, { status: 409 });
    }
    const token = crypto.randomUUID();
    data.players[playerIndex].sessionToken = token;
    writeData(data);
    return NextResponse.json({ token });
  }

  if (action === "release") {
    data.players[playerIndex].sessionToken = null;
    writeData(data);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Action inconnue" }, { status: 400 });
};
