import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserId } from "@/lib/auth";
import { calculateTargets, validateProfile } from "@/utils/targets";
import type { Activity, Goal, ProfileInput, Sex } from "@/types/profile";

const SEX: Sex[] = ["MALE", "FEMALE"];
const GOALS: Goal[] = ["CUT", "MAINTAIN", "BULK"];
const ACTIVITIES: Activity[] = [
  "SEDENTARY",
  "LIGHT",
  "MODERATE",
  "ACTIVE",
  "VERY_ACTIVE",
];

export async function GET(req: NextRequest) {
  try {
    const userId = await getUserId(req);
    if (!userId) {
      return NextResponse.json(
        { success: false, status: 401, message: "Unauthorized!" },
        { status: 401 },
      );
    }

    const profile = await prisma.userProfile.findUnique({ where: { userId } });

    return NextResponse.json(
      { success: true, status: 200, message: "Success", data: profile },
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
    const input: ProfileInput = {
      sex: body.sex,
      age: Number(body.age),
      heightCm: Number(body.heightCm),
      weightKg: Number(body.weightKg),
      activity: body.activity,
      goal: body.goal,
      rateKgPerWeek: Number(body.rateKgPerWeek ?? 0),
    };

    if (
      !SEX.includes(input.sex) ||
      !GOALS.includes(input.goal) ||
      !ACTIVITIES.includes(input.activity)
    ) {
      return NextResponse.json(
        { success: false, status: 400, message: "Data profil belum lengkap" },
        { status: 400 },
      );
    }

    if (input.goal === "MAINTAIN") {
      input.rateKgPerWeek = 0;
    } else if (![0.25, 0.5].includes(input.rateKgPerWeek)) {
      return NextResponse.json(
        { success: false, status: 400, message: "Laju perubahan tidak valid" },
        { status: 400 },
      );
    }

    const problem = validateProfile(input);
    if (problem) {
      return NextResponse.json(
        { success: false, status: 400, message: problem },
        { status: 400 },
      );
    }

    const { targets } = calculateTargets(input);
    const data = {
      sex: input.sex,
      age: Math.round(input.age),
      heightCm: input.heightCm,
      weightKg: input.weightKg,
      activity: input.activity,
      goal: input.goal,
      rateKgPerWeek: input.rateKgPerWeek,
      targetCalories: targets.calories,
      targetProteinG: targets.protein_g,
      targetFatG: targets.fat_g,
      targetCarbsG: targets.carbs_g,
    };

    const profile = await prisma.userProfile.upsert({
      where: { userId },
      update: data,
      create: { userId, ...data },
    });

    return NextResponse.json(
      {
        success: true,
        status: 200,
        message: "Profil tersimpan",
        data: profile,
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
