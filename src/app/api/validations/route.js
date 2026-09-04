import { NextResponse } from "next/server";
import { getGame, setGame } from "@/lib/redis";

export const POST = async (req) => {
  const { action, validationId, playerId, points, actionId, actionText } = await req.json();
  const data = await getGame();
  if (!data.pendingValidations) data.pendingValidations = [];

  if (action === "submit") {
    data.pendingValidations.push({
      id: crypto.randomUUID(),
      playerId,
      actionId,
      actionText,
      submittedAt: new Date().toISOString(),
    });
    data.players = data.players.map((p) =>
      p.id === playerId ? { ...p, actionToken: false } : p
    );
  }

  if (action === "validate") {
    data.pendingValidations = data.pendingValidations.filter((v) => v.id !== validationId);
    data.players = data.players.map((p) =>
      p.id === playerId ? { ...p, score: p.score + points } : p
    );
  }

  if (action === "reject") {
    data.pendingValidations = data.pendingValidations.filter((v) => v.id !== validationId);
  }

  await setGame(data);
  return NextResponse.json({ ok: true });
};
