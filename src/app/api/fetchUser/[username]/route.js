import { NextResponse } from "next/server";
import { getUser } from "../../../../lib/db";

export async function GET(req, { params }) {
  const user = getUser(params.username);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
  return NextResponse.json(user);
}
