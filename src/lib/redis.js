import { Redis } from "@upstash/redis";

export const redis = new Redis({
  url: process.env.KV_REST_API_URL,
  token: process.env.KV_REST_API_TOKEN,
});

export const DEFAULT_STATE = {
  players: [],
  gameState: "idle",
  pendingValidations: [],
  dragonParticipants: [],
};

export const getGame = async () => (await redis.get("game")) ?? DEFAULT_STATE;
export const setGame = async (data) => redis.set("game", data);
