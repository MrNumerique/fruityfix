import { NextResponse } from "next/server";
import { readGame, writeGame } from "@/lib/gameFile";

const EDITABLE_FIELDS = ["name", "characterName", "difficulty", "actionCategories", "questionToken", "actionToken", "vraiFauxToken"];

const pick = (fields) =>
  Object.fromEntries(Object.entries(fields ?? {}).filter(([key]) => EDITABLE_FIELDS.includes(key)));

const updatePlayers = (data, ids, update) => ({
  ...data,
  players: data.players.map((p) => (ids.includes(p.id) ? update(p) : p)),
});

const OPERATIONS = {
  addPlayer: (data, { name }) => ({
    ...data,
    players: [...data.players, { id: crypto.randomUUID(), name, score: 0 }],
  }),

  deletePlayer: (data, { id }) => ({
    ...data,
    players: data.players.filter((p) => p.id !== id),
  }),

  updatePlayer: (data, { id, fields }) => updatePlayers(data, [id], (p) => ({ ...p, ...pick(fields) })),

  adjustScore: (data, { id, delta }) => updatePlayers(data, [id], (p) => ({ ...p, score: p.score + delta })),

  setGameState: (data, { value }) => ({
    ...data,
    gameState: value,
    dragonParticipants: value === "dragon" ? [] : data.dragonParticipants,
  }),

  validateAction: (data, { validationId, playerId, points }) => ({
    ...updatePlayers(data, [playerId], (p) => ({ ...p, score: p.score + points })),
    pendingValidations: data.pendingValidations.filter((v) => v.id !== validationId),
  }),

  rejectAction: (data, { validationId }) => ({
    ...data,
    pendingValidations: data.pendingValidations.filter((v) => v.id !== validationId),
  }),

  startDragon: (data, { participants }) => ({
    ...data,
    gameState: "dragon",
    dragonParticipants: participants,
  }),

  joinDragon: (data, { playerId }) => ({
    ...data,
    dragonParticipants: [...new Set([...data.dragonParticipants, playerId])],
  }),

  resolveDragon: (data, { outcome, pointsLost, participants }) => {
    const finalParticipants = participants ?? data.dragonParticipants;
    const next = outcome === "defeat"
      ? updatePlayers(data, finalParticipants, (p) => ({ ...p, score: Math.max(0, p.score - pointsLost) }))
      : data;
    return { ...next, gameState: "over", dragonParticipants: finalParticipants };
  },

  reset: () => ({ players: [], gameState: "idle", pendingValidations: [], dragonParticipants: [] }),
};

export const GET = () => NextResponse.json(readGame());

export const POST = async (req) => {
  const { op, ...params } = await req.json();
  const operation = OPERATIONS[op];
  if (!operation) return NextResponse.json({ error: "Opération inconnue" }, { status: 400 });

  const next = operation(readGame(), params);
  writeGame(next);
  return NextResponse.json(next);
};
