import type { MissionInput } from "@/types/mission";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function handle(
  operation: () => Promise<Response>,
): Promise<Response> {
  try {
    return await operation();
  } catch (error) {
    if (error instanceof ApiError) {
      return Response.json({ error: error.message }, { status: error.status });
    }

    console.error("Unexpected API error");

    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function readJson(
  request: Request,
): Promise<Record<string, unknown>> {
  const contentType = request.headers.get("content-type");

  if (!contentType?.includes("application/json")) {
    throw new ApiError(415, "JSON content type required");
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    throw new ApiError(400, "Invalid JSON");
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new ApiError(400, "Invalid request body");
  }

  return body as Record<string, unknown>;
}

export function validateMission(body: Record<string, unknown>): MissionInput {
  const { name, destination, status, progress } = body;

  if (typeof name !== "string" || !name.trim() || name.length > 100) {
    throw new ApiError(400, "Invalid mission name");
  }

  if (typeof destination !== "string" || !destination.trim()) {
    throw new ApiError(400, "Invalid destination");
  }

  if (status !== "planned" && status !== "active" && status !== "completed") {
    throw new ApiError(400, "Invalid status");
  }

  if (
    typeof progress !== "number" ||
    !Number.isInteger(progress) ||
    progress < 0 ||
    progress > 100
  ) {
    throw new ApiError(400, "Progress must be between 0 and 100");
  }

  return {
    name: name.trim(),
    destination: destination.trim(),
    status,
    progress,
  };
}
