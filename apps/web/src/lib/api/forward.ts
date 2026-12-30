import { NextRequest, NextResponse } from "next/server";
import { isSameOriginRequest } from "@/lib/security/csrf";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

function errorResponse(status: number, code: string, message: string) {
  return NextResponse.json(
    { success: false, error: { code, message } },
    { status },
  );
}

/**
 * Forwards a browser request to the Fastify API, adding the access token
 * from the HttpOnly cookie. Anything other than GET must be same-origin.
 */
export async function forwardToApi(request: NextRequest, path: string) {
  const { method } = request;

  if (method !== "GET" && !isSameOriginRequest(request)) {
    return errorResponse(403, "FORBIDDEN", "Invalid request origin");
  }

  const accessToken = request.cookies.get("access_token")?.value;

  if (!accessToken) {
    return errorResponse(401, "UNAUTHORIZED", "Authentication required");
  }

  if (!API_BASE_URL) {
    return errorResponse(500, "CONFIGURATION_ERROR", "API URL is missing");
  }

  try {
    const body = method === "GET" ? "" : await request.text();

    const response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        ...(body && { "Content-Type": "application/json" }),
      },
      ...(body && { body }),
      cache: "no-store",
    });

    return NextResponse.json(await response.json(), {
      status: response.status,
    });
  } catch {
    return errorResponse(503, "SERVICE_UNAVAILABLE", "Service unavailable");
  }
}
