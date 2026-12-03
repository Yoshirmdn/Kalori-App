import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserId } from "@/lib/auth";
import { shiftDate, todayWIB } from "@/utils/date";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const validDate = (d: unknown): d is string => {
  if (typeof d !== "string" || !DATE_RE.test(d)) return false;
  const t = Date.parse(`${d}T00:00:00Z`);
  return Number.isFinite(t) && new Date(t).toISOString().slice(0, 10) === d;
};

export async function GET(req: NextRequest) {
  try {
    const userId = await getUserId(req);
    if (!userId) {
      return NextResponse.json(
        { success: false, status: 401, message: "Unauthorized!" },
        { status: 401 },
      );
    }

    const days = Math.min(
      365,
      Math.max(1, Number(req.nextUrl.searchParams.get("days")) || 90),
    );
    const rows = await prisma.weightLog.findMany({
      where: { userId, date: { gte: shiftDate(todayWIB(), -(days - 1)) } },
      orderBy: { date: "asc" },
      select: { date: true, weightKg: true },
    });

    return NextResponse.json(
      { success: true, status: 200, message: "Success", data: rows },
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

export async function PUT(req: NextRequest) {
  try {
    const userId = await getUserId(req);
    if (!userId) {
      return NextResponse.json(
        { success: false, status: 401, message: "Unauthorized!" },
        { status: 401 },
      );
    }

    const body = await req.json().catch(() => ({}));
    const today = todayWIB();
    const date = body.date ?? today;

    if (!validDate(date) || date > today || date < shiftDate(today, -365)) {
      return NextResponse.json(
        { success: false, status: 400, message: "Tanggal tidak valid" },
        { status: 400 },
      );
    }

    const weightKg = Math.round(Number(body.weightKg) * 10) / 10;
    if (!Number.isFinite(weightKg) || weightKg < 30 || weightKg > 250) {
      return NextResponse.json(
        { success: false, status: 400, message: "Berat badan harus 30-250 kg" },
        { status: 400 },
      );
    }

    const row = await prisma.weightLog.upsert({
      where: { userId_date: { userId, date } },
      update: { weightKg },
      create: { userId, date, weightKg },
      select: { date: true, weightKg: true },
    });

    return NextResponse.json(
      {
        success: true,
        status: 200,
        message: "Berat badan tersimpan",
        data: row,
      },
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

export async function DELETE(req: NextRequest) {
  try {
    const userId = await getUserId(req);
    if (!userId) {
      return NextResponse.json(
        { success: false, status: 401, message: "Unauthorized!" },
        { status: 401 },
      );
    }

    const date = req.nextUrl.searchParams.get("date");
    if (!validDate(date)) {
      return NextResponse.json(
        { success: false, status: 400, message: "Tanggal tidak valid" },
        { status: 400 },
      );
    }

    const result = await prisma.weightLog.deleteMany({
      where: { userId, date },
    });
    if (result.count === 0) {
      return NextResponse.json(
        { success: false, status: 404, message: "Catatan tidak ditemukan" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { success: true, status: 200, message: "Catatan dihapus" },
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
