import fs from "fs";
import path from "path";
import { statePath } from "@/lib/statePaths";

const filePath = statePath("game.json");

const EMPTY_GAME = {
  players: [],
  gameState: "idle",
  pendingValidations: [],
  dragonParticipants: [],
  dragonQuestions: [],
  dragonCurrent: null,
  dragonAsked: [],
  dragonHits: [],
  dragonOutcome: null,
};

export const readGame = () => {
  if (!fs.existsSync(filePath)) return { ...EMPTY_GAME };
  return { ...EMPTY_GAME, ...JSON.parse(fs.readFileSync(filePath, "utf-8")) };
};

export const writeGame = (data) => {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2));
  fs.renameSync(tmpPath, filePath);
};
