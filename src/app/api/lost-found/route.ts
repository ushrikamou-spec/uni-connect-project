import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectDB } from "../../../lib/mongodb";
import { LostFound } from "../../../models/LostFound";
import { SESSION_COOKIE, verifySessionToken } from "../../../lib/auth";

const SAMPLE_ITEMS = [
  {
    type: "found",
    title: "NSU Student ID Card (221XXXX042)",
    category: "ID Card",
    location: "SAC 3rd Floor Lounge",
    date: "2026-12-12",
    description: "Found a blue lanyard with an NSU Student ID card near the study tables.",
    reporterName: "Rafiul Islam",
    reporterId: "2221543042",
    contactInfo: "01711-000000",
    ownerUserId: "sample-student-1",
    ownerRole: "student",
    status: "Open",
  },
  {
    type: "found",
    title: "Apple AirPods Pro Case",
    category: "Electronics",
    location: "NAC 504",
    date: "2026-12-10",
    description: "Kept with me for 3 days, nobody claimed yet. Deposited at Main Gate Security Desk.",
    reporterName: "Tasnim Akter",
    reporterId: "2211890042",
    contactInfo: "tasnim.akter@northsouth.edu",
    ownerUserId: "sample-student-2",
    ownerRole: "student",
    status: "Handed Over to NSU Office",
    officeLocation: "NSU Main Gate Security / Lost & Found Desk",
    handedOverAt: new Date(),
  },
  {
    type: "lost",
    title: "Black Casio Scientific Calculator (fx-991EX)",
    category: "Electronics",
    location: "LIB 4th Floor Quiet Zone",
    date: "2026-12-13",
    description: "Left on desk after CSE299 group meeting. Has a small sticker on the back.",
    reporterName: "Nafis Sadik",
    reporterId: "2311234042",
    contactInfo: "01812-345678",
    ownerUserId: "sample-student-3",
    ownerRole: "student",
    status: "Open",
  },
];

async function getCurrentSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  return await verifySessionToken(token);
}

export async function GET() {
  try {
    await connectDB();
    const session = await getCurrentSession();

    let items = await LostFound.find().sort({ createdAt: -1 }).lean();

    if (items.length === 0) {
      await LostFound.insertMany(SAMPLE_ITEMS);
      items = await LostFound.find().sort({ createdAt: -1 }).lean();
    }

    const enrichedItems = items.map((item: any) => ({
      ...item,
      isOwner: Boolean(
        session?.userId &&
          item.ownerUserId &&
          String(item.ownerUserId) === String(session.userId)
      ),
    }));

    return NextResponse.json({
      items: enrichedItems,
      currentUser: session
        ? { userId: session.userId, role: session.role, name: session.name }
        : null,
    });
  } catch (error) {
    console.error("GET /api/lost-found error:", error);
    return NextResponse.json({ error: "Failed to load items" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const session = await getCurrentSession();

    if (!session) {
      return NextResponse.json(
        { error: "Please log in first to publish a report." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const created = await LostFound.create({
      ...body,
      reporterName: body.reporterName || session.name,
      ownerUserId: session.userId,
      ownerRole: session.role,
    });

    return NextResponse.json(
      { item: { ...created.toObject(), isOwner: true } },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/lost-found error:", error);
    return NextResponse.json({ error: "Failed to create post" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    await connectDB();
    const session = await getCurrentSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id, status, officeLocation } = await req.json();
    const existing = await LostFound.findById(id);

    if (!existing) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    // Strict server-side ownership verification using uc_session JWT
    if (String(existing.ownerUserId) !== String(session.userId)) {
      return NextResponse.json(
        { error: "Forbidden: Only the creator of this post can update its status." },
        { status: 403 }
      );
    }

    const updateFields: Record<string, any> = { status };
    if (status === "Handed Over to NSU Office") {
      updateFields.officeLocation =
        officeLocation || "NSU Main Gate Security / Proctor's Office";
      updateFields.handedOverAt = new Date();
    }

    const updated = await LostFound.findByIdAndUpdate(id, updateFields, {
      new: true,
    }).lean();

    return NextResponse.json({
      item: { ...updated, isOwner: true },
    });
  } catch (error) {
    console.error("PATCH /api/lost-found error:", error);
    return NextResponse.json({ error: "Failed to update status" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    await connectDB();
    const session = await getCurrentSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await req.json();
    const existing = await LostFound.findById(id);

    if (!existing) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    // Strict server-side ownership verification using uc_session JWT
    if (String(existing.ownerUserId) !== String(session.userId)) {
      return NextResponse.json(
        { error: "Forbidden: Only the creator of this post can delete it." },
        { status: 403 }
      );
    }

    await LostFound.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/lost-found error:", error);
    return NextResponse.json({ error: "Failed to delete post" }, { status: 500 });
  }
}