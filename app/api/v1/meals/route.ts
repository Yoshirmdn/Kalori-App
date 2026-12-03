import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserId } from "@/lib/auth";
import { cleanItems } from "@/lib/meal-items";
import { defaultMealType, isMealType } from "@/utils/meal";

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

    const { items, type } = await req.json().catch(() => ({}));

    const clean = cleanItems(items);
    if (!clean) {
      return NextResponse.json(
        { success: false, status: 400, message: "Data makanan tidak valid" },
        { status: 400 },
      );
    }

    const meal = await prisma.meal.create({
      data: {
        userId,
        type: isMealType(type) ? type : defaultMealType(),
        items: { create: clean },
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
