import { NextRequest } from "next/server";
import { forwardToApi } from "@/lib/api/forward";

export function PUT(request: NextRequest) {
  return forwardToApi(request, "/doctors/me/availability/weekly");
}
