import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access_token")?.value;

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

    if (!API_BASE_URL) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "CONFIGURATION_ERROR",
            message: "API configuration is missing",
          },
        },
        { status: 500 },
      );
    }

    const apiUrl = new URL(`${API_BASE_URL}/appointments/doctor/me`);

    const searchParams = request.nextUrl.searchParams;

    for (const key of ["page", "limit", "status"]) {
      const value = searchParams.get(key);

      if (value) {
        apiUrl.searchParams.set(key, value);
      }
    }

    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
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
          code: "INTERNAL_SERVER_ERROR",
          message: "Unable to retrieve doctor appointments",
        },
      },
      { status: 503 },
    );
  }
}
