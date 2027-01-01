import { NextRequest } from "next/server";
import { forwardToApi } from "@/lib/api/forward";

export function GET(request: NextRequest) {
  return forwardToApi(request, "/notifications/me");
}

export function POST(request: NextRequest) {
  return forwardToApi(request, "/notifications/me/read");
}
