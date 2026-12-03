import { NextRequest, NextResponse } from "next/server";
import { getUserId } from "@/lib/auth";
import { getScanUsage } from "@/lib/scan-limit";

export async function GET(req: NextRequest) {
  try {
    const userId = await getUserId(req);
    if (!userId) {
      return NextResponse.json(
        { success: false, status: 401, message: "Unauthorized!" },
        { status: 401 },
      );
    }

    const data = await getScanUsage(userId);

    return NextResponse.json(
      { success: true, status: 200, message: "Success", data },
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
