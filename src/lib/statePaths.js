import path from "path";

const STATE_DIR = process.env.STATE_DIR || path.join(process.cwd(), "data");

export const statePath = (fileName) => path.join(STATE_DIR, fileName);
