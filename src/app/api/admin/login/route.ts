import { NextResponse } from "next/server";
import {
  constantTimeCompareSecret,
  createAdminToken,
  setAdminCookie,
} from "@/lib/auth";
import { adminLoginSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const raw = await request.json().catch(() => null);
    const parsed = adminLoginSchema.safeParse(raw);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Password is required." },
        { status: 400 }
      );
    }

    if (!constantTimeCompareSecret(parsed.data.secret)) {
      return NextResponse.json(
        { error: "Invalid admin password." },
        { status: 401 }
      );
    }

    const token = createAdminToken();
    const res = NextResponse.json({ ok: true });
    setAdminCookie(res, token);
    return res;
  } catch {
    return NextResponse.json(
      { error: "Server configuration error." },
      { status: 500 }
    );
  }
}
