import fs from "fs";
import path from "path";
import { statePath } from "@/lib/statePaths";

const filePath = statePath("screen.json");

export const readScreen = () => {
  if (!fs.existsSync(filePath)) return { current: null };
  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
};

export const writeScreen = (data) => {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2));
  fs.renameSync(tmpPath, filePath);
};

export const setScreenResult = (playerId, result, matches = () => true) => {
  const { current } = readScreen();
  if (!current || current.playerId !== playerId || !matches(current)) return false;
  writeScreen({ current: { ...current, result } });
  return true;
};
