import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const filePath = path.join(process.cwd(), "data", "drawn.json");

const readData = () => (fs.existsSync(filePath) ? JSON.parse(fs.readFileSync(filePath, "utf-8")) : {});
const writeData = (data) => fs.writeFileSync(filePath, JSON.stringify(data, null, 2));

export const GET = (req) => {
  const playerId = req.nextUrl.searchParams.get("playerId");
  const entry = readData()[playerId] ?? {};
  return NextResponse.json({ questions: entry.questions ?? [], actions: entry.actions ?? [], vraiFaux: entry.vraiFaux ?? [] });
};

export const POST = async (req) => {
  const { playerId, type, id } = await req.json();
  if (!playerId || !id || !["questions", "actions", "vraiFaux"].includes(type)) {
    return NextResponse.json({ error: "Paramètres invalides" }, { status: 400 });
  }
  const data = readData();
  const entry = data[playerId] ?? { questions: [], actions: [] };
  entry[type] = [...new Set([...(entry[type] ?? []), id])];
  data[playerId] = entry;
  writeData(data);
  return NextResponse.json({ ok: true });
};

export const DELETE = () => {
  writeData({});
  return NextResponse.json({ ok: true });
};
