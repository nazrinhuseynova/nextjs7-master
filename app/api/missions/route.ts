import { handle, readJson, validateMission } from "@/lib/http";
import { createMission, listMissions } from "@/lib/missions";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  return handle(async () => {
    const status = request.nextUrl.searchParams.get("status");

    const search = request.nextUrl.searchParams.get("search");

    let missions = await listMissions();

    if (status) {
      missions = missions.filter((mission) => mission.status === status);
    }

    if (search) {
      missions = missions.filter((mission) =>
        mission.name.toLowerCase().includes(search.toLowerCase()),
      );
    }

    return Response.json(missions);
  });
}

export async function POST(request:Request){
    return handle(async()=>{
        const body=await readJson(request);

        const input=validateMission(body);

        const mission=await createMission(input);

        return Response.json(mission,{
            status:201,
            headers:{
                Location:`/api/missions/${mission.id}`
            }
        })
    })
}
