import { NextResponse } from "next/server";
import { createUser } from "../../../../lib/db";

export async function POST(req) {
  try {
    const body = await req.json();
    const user = createUser(body);
    return NextResponse.json(user);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
