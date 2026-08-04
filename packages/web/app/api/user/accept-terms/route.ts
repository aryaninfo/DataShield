import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function POST() {
  const session = await auth();

  if (!session?.user?.id) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    await db.user.update({
      where: { id: session.user.id },
      data: { termsAccepted: true },
    });

    return new NextResponse("Terms accepted successfully", { status: 200 });
  } catch (error) {
    console.error("Error accepting terms:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}