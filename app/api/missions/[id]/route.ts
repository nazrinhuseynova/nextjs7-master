import { ApiError, handle, readJson, validateMission } from "@/lib/http";
import { deleteMission, getMission, updateMission } from "@/lib/missions";

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, { params }: Context) {
  return handle(async () => {
    const { id } = await params;

    const mission = await getMission(id);

    if (!mission) {
      throw new ApiError(404, "Mission not found");
    }

    return Response.json(mission);
  });
}

export async function PUT(request: Request, { params }: Context) {
  return handle(async () => {
    const { id } = await params;

    const body = await readJson(request);

    const input = validateMission(body);

    const mission = await updateMission(id, input);

    if (!mission) {
      throw new ApiError(404, "Mission not found");
    }

    return Response.json(mission);
  });
}

export async function PATCH(request: Request, { params }: Context) {
  return handle(async () => {
    const { id } = await params;

    const current = await getMission(id);

    if (!current) {
      throw new ApiError(404, "Mission not found");
    }

    const body = await readJson(request);

    const input = validateMission({
      ...current,
      ...body,
    });

    const updated = await updateMission(id, input);

    if (!updated) {
      throw new ApiError(404, "Mission not found");
    }

    return Response.json(updated);
  });
}

export async function DELETE(request: Request, { params }: Context) {
  return handle(async () => {
    const { id } = await params;

    const deleted = await deleteMission(id);

    if (!deleted) {
      throw new ApiError(404, "Mission not found");
    }

    return new Response(null, {
      status: 203,
    });
  });
}
