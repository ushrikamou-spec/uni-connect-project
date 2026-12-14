import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/mongodb";
import { Opportunity } from "../../../models/Opportunity";

export async function GET() {
  try {
    await connectDB();
    const opportunities = await Opportunity.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json({ opportunities });
  } catch (error) {
    console.error("GET /api/opportunities error:", error);
    return NextResponse.json({ error: "Failed to fetch opportunities" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const body = await req.json();
    const created = await Opportunity.create(body);
    return NextResponse.json({ opportunity: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/opportunities error:", error);
    return NextResponse.json({ error: "Failed to create opportunity" }, { status: 500 });
  }
}