import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const dir = path.join(process.cwd(), "data", "questions");

export const GET = () => {
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));
  const questions = files.flatMap((file) =>
    JSON.parse(fs.readFileSync(path.join(dir, file), "utf-8"))
  );
  return NextResponse.json(questions);
};
