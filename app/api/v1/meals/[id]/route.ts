import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserId } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const userId = await getUserId(req);
    if (!userId) {
      return NextResponse.json(
        { success: false, status: 401, message: "Unauthorized!" },
        { status: 401 },
      );
    }

    const { id } = await params;
    const meal = await prisma.meal.findFirst({
      where: { id, userId }, // userId ikut dicek, supaya tidak bisa baca punya orang lain
      include: { items: true },
    });

    if (!meal) {
      return NextResponse.json(
        { success: false, status: 404, message: "Meal tidak ditemukan" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { success: true, status: 200, message: "Success", data: meal },
      { status: 200 },
    );
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { success: false, status: 500, message: "Internal server error" },
      { status: 500 },
    );
  }
}
