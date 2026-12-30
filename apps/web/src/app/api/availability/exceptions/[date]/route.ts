import { NextRequest } from "next/server";
import { forwardToApi } from "@/lib/api/forward";

type RouteContext = { params: Promise<{ date: string }> };

async function forward(request: NextRequest, { params }: RouteContext) {
  const { date } = await params;

  return forwardToApi(
    request,
    `/doctors/me/availability/exceptions/${encodeURIComponent(date)}`,
  );
}

export { forward as PUT, forward as DELETE };
