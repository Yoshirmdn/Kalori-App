import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserId } from "@/lib/auth";
import { cleanItems } from "@/lib/meal-items";
import { isMealType } from "@/utils/meal";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, { params }: Ctx) {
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

export async function PATCH(req: NextRequest, { params }: Ctx) {
  try {
    const userId = await getUserId(req);
    if (!userId) {
      return NextResponse.json(
        { success: false, status: 401, message: "Unauthorized!" },
        { status: 401 },
      );
    }

    const { id } = await params;
    const exists = await prisma.meal.findFirst({
      where: { id, userId },
      select: { id: true },
    });
    if (!exists) {
      return NextResponse.json(
        { success: false, status: 404, message: "Meal tidak ditemukan" },
        { status: 404 },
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

    // ganti seluruh item dalam satu transaksi
    const [, meal] = await prisma.$transaction([
      prisma.mealItem.deleteMany({ where: { mealId: id } }),
      prisma.meal.update({
        where: { id },
        data: {
          ...(isMealType(type) ? { type } : {}),
          items: { create: clean },
        },
        include: { items: true },
      }),
    ]);

    return NextResponse.json(
      { success: true, status: 200, message: "Meal diperbarui", data: meal },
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

export async function DELETE(req: NextRequest, { params }: Ctx) {
  try {
    const userId = await getUserId(req);
    if (!userId) {
      return NextResponse.json(
        { success: false, status: 401, message: "Unauthorized!" },
        { status: 401 },
      );
    }

    const { id } = await params;
    const result = await prisma.meal.deleteMany({ where: { id, userId } });

    if (result.count === 0) {
      return NextResponse.json(
        { success: false, status: 404, message: "Meal tidak ditemukan" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { success: true, status: 200, message: "Meal dihapus" },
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
