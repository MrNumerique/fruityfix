import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const filePath = path.join(process.cwd(), "data", "screen.json");

export const GET = () => {
  if (!fs.existsSync(filePath)) return NextResponse.json({ current: null });
  const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
  return NextResponse.json(data);
};

export const POST = async (req) => {
  const { playerName, type, text } = await req.json();
  const data = { current: { playerName, type, text, shownAt: new Date().toISOString() } };
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  return NextResponse.json({ ok: true });
};

export const DELETE = () => {
  fs.writeFileSync(filePath, JSON.stringify({ current: null }, null, 2));
  return NextResponse.json({ ok: true });
};
