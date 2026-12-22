// export async function GET() {
//   return Response.json({
//     message: "Hello from Next.js Backend",
//     success: true,
//   });
// }

import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const name = request.nextUrl.searchParams.get("name");

  return NextResponse.json({
    message: `Hello ${name ?? "Guest"}`,
    method: request.method,
    url: request.url,
  });
}
