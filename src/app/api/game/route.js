import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { readGame, writeGame } from "@/lib/gameFile";
import { setScreenResult } from "@/lib/screenFile";

const EDITABLE_FIELDS = ["name", "characterName", "difficulty", "actionCategories", "questionToken", "actionToken", "vraiFauxToken"];

const pick = (fields) =>
  Object.fromEntries(Object.entries(fields ?? {}).filter(([key]) => EDITABLE_FIELDS.includes(key)));

const updatePlayers = (data, ids, update) => ({
  ...data,
  players: data.players.map((p) => (ids.includes(p.id) ? update(p) : p)),
});

const BURGER_PATH = path.join(process.cwd(), "data", "dragon", "burger.json");
const BURGER_SIZE = 20;
const BURGER_BRISE_THEME = 3;

const shuffle = (list) => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const drawBurger = () => {
  const bank = JSON.parse(fs.readFileSync(BURGER_PATH, "utf-8"));
  const briseTheme = shuffle(bank.filter((q) => q.theme === "brise-theme")).slice(0, BURGER_BRISE_THEME);
  const numerique = shuffle(bank.filter((q) => q.theme !== "brise-theme")).slice(0, BURGER_SIZE - briseTheme.length);
  const drawn = shuffle([...numerique, ...briseTheme]);
  const firstNumerique = drawn.findIndex((q) => q.theme !== "brise-theme");
  if (firstNumerique > 0) [drawn[0], drawn[firstNumerique]] = [drawn[firstNumerique], drawn[0]];
  return drawn;
};

const DRAGON_RESET = { dragonQuestions: [], dragonCurrent: null, dragonAsked: [], dragonHits: [], dragonOutcome: null };

const OPERATIONS = {
  addPlayer: (data, { name }) => ({
    ...data,
    players: [...data.players, { id: crypto.randomUUID(), name, score: 0 }],
  }),

  deletePlayer: (data, { id }) => ({
    ...data,
    players: data.players.filter((p) => p.id !== id),
    pendingValidations: data.pendingValidations.filter((v) => v.playerId !== id),
    dragonParticipants: data.dragonParticipants.filter((playerId) => playerId !== id),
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
    ...DRAGON_RESET,
    gameState: "dragon",
    dragonParticipants: participants,
    dragonQuestions: drawBurger(),
  }),

  showDragonQuestion: (data, { index }) => ({
    ...data,
    dragonCurrent: index,
    dragonAsked: [...new Set([...data.dragonAsked, index])],
  }),

  setDragonHit: (data, { index, hit }) => {
    const others = (data.dragonHits ?? []).filter((i) => i !== index);
    return { ...data, dragonHits: hit ? [...others, index] : others };
  },

  joinDragon: (data, { playerId }) => ({
    ...data,
    dragonParticipants: [...new Set([...data.dragonParticipants, playerId])],
  }),

  resolveDragon: (data, { outcome, pointsLost, participants }) => {
    const finalParticipants = participants ?? data.dragonParticipants;
    const next = outcome === "defeat"
      ? updatePlayers(data, finalParticipants, (p) => ({ ...p, score: Math.max(0, p.score - pointsLost) }))
      : data;
    return {
      ...next,
      gameState: "over",
      dragonParticipants: finalParticipants,
      dragonCurrent: null,
      dragonOutcome: data.gameState === "dragon" ? outcome : null,
    };
  },

  reset: () => ({ players: [], gameState: "idle", pendingValidations: [], dragonParticipants: [], ...DRAGON_RESET }),
};

const showValidationOnScreen = (op, { validationId, points }, previous) => {
  if (op !== "validateAction" && op !== "rejectAction") return;
  const validation = previous.pendingValidations.find((v) => v.id === validationId);
  if (!validation) return;
  const result = op === "validateAction" ? { status: "validated", points } : { status: "rejected" };
  setScreenResult(validation.playerId, result, (current) => current.type === "action" && current.actionId === validation.actionId);
};

export const GET = () => NextResponse.json(readGame());

export const POST = async (req) => {
  const { op, ...params } = await req.json();
  const operation = OPERATIONS[op];
  if (!operation) return NextResponse.json({ error: "Opération inconnue" }, { status: 400 });

  const previous = readGame();
  const next = operation(previous, params);
  writeGame(next);
  showValidationOnScreen(op, params, previous);
  return NextResponse.json(next);
};
