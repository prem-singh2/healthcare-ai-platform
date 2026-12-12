import { NextRequest, NextResponse } from "next/server";

import { isSameOriginRequest } from "@/lib/security/csrf";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "FORBIDDEN",
          message: "Invalid request origin",
        },
      },
      { status: 403 },
    );
  }

  if (!API_BASE_URL) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "CONFIGURATION_ERROR",
          message: "API URL is not configured",
        },
      },
      { status: 500 },
    );
  }

  const accessToken = request.cookies.get("access_token")?.value;

  if (!accessToken) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "UNAUTHORIZED",
          message: "Authentication required",
        },
      },
      { status: 401 },
    );
  }

  try {
    const body = await request.json();

    const response = await fetch(`${API_BASE_URL}/appointments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const result = await response.json();

    return NextResponse.json(result, {
      status: response.status,
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "APPOINTMENT_SERVICE_UNAVAILABLE",
          message: "Unable to create appointment",
        },
      },
      { status: 503 },
    );
  }
}
