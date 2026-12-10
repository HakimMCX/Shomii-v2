import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Only the admin area needs a session. Public pages stay cookie-free and
  // cacheable, and /go redirects are not slowed down by auth checks.
  matcher: ["/admin/:path*"],
};
