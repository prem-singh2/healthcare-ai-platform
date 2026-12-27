import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

// "doctor-cancel" rather than "cancel": the static /[appointmentId]/cancel route
// (patient cancellation) takes precedence over this dynamic segment.
const allowedActions = [
  "confirm",
  "reject",
  "doctor-cancel",
  "complete",
] as const;

type AppointmentAction = (typeof allowedActions)[number];

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ appointmentId: string; action: string }> },
) {
  try {
    const origin = request.headers.get("origin");

    if (!origin || new URL(origin).origin !== request.nextUrl.origin) {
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

    const { appointmentId, action } = await context.params;

    if (!allowedActions.includes(action as AppointmentAction)) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Unsupported appointment action",
          },
        },
        { status: 400 },
      );
    }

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

    const encodedAppointmentId = encodeURIComponent(appointmentId);

    const backendPath =
      action === "doctor-cancel"
        ? `/appointments/doctor/${encodedAppointmentId}/cancel`
        : `/appointments/${encodedAppointmentId}/${action}`;

    const response = await fetch(`${API_BASE_URL}${backendPath}`, {
      method: "POST",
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
          message: "Unable to update appointment",
        },
      },
      { status: 503 },
    );
  }
}
