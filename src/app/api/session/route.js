import { NextResponse } from "next/server";
import { getGame, setGame } from "@/lib/redis";

export const POST = async (req) => {
  const { action, playerId } = await req.json();
  const data = await getGame();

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
    await setGame(data);
    return NextResponse.json({ token });
  }

  if (action === "release") {
    data.players[playerIndex].sessionToken = null;
    await setGame(data);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Action inconnue" }, { status: 400 });
};
