import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserId } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const userId = await getUserId(req);
    if (!userId) {
      return NextResponse.json(
        { success: false, status: 401, message: "Unauthorized!" },
        { status: 401 },
      );
    }

    const meals = await prisma.meal.findMany({
      where: { userId },
      include: { items: true },
      orderBy: { eatenAt: "desc" },
      take: 50,
    });

    return NextResponse.json(
      { success: true, status: 200, message: "Success", data: meals },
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

export async function POST(req: NextRequest) {
  try {
    const userId = await getUserId(req);
    if (!userId) {
      return NextResponse.json(
        { success: false, status: 401, message: "Unauthorized!" },
        { status: 401 },
      );
    }

    const { items } = await req.json().catch(() => ({}));
    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, status: 400, message: "items wajib diisi" },
        { status: 400 },
      );
    }

    const meal = await prisma.meal.create({
      data: {
        userId,
        items: {
          create: items.map((i: any) => ({
            name: i.name,
            grams: i.grams,
            calories: i.calories,
            proteinG: i.protein_g,
            fatG: i.fat_g,
            carbsG: i.carbs_g ?? 0,
            confidence: i.confidence,
          })),
        },
      },
      include: { items: true },
    });

    return NextResponse.json(
      { success: true, status: 200, message: "Meal tersimpan", data: meal },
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
