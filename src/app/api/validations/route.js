import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const filePath = path.join(process.cwd(), "data", "game.json");

export const POST = async (req) => {
  const { action, validationId, playerId, points, actionId, actionText } = await req.json();
  const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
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

  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  return NextResponse.json({ ok: true });
};
