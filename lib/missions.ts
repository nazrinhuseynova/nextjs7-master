// import { Mission, MissionInput } from "@/types/mission";
// import { randomUUID } from "node:crypto";
// import { mkdir, readFile, writeFile } from "node:fs/promises";
// import path from "node:path";
// import "server-only";

// const filePath = path.join(process.cwd(), "data", "missions.json");

// async function readMissions(): Promise<Mission[]> {
//   try {
//     const data = await readFile(filePath, "utf-8");
//     return JSON.parse(data) as Mission[];
//   } catch (error) {
//     if ((error as NodeJS.ErrnoException).code === "ENOENT") {
//       return [];
//     }

//     throw error;
//   }
// }

// async function saveMissions(missions: Mission[]) {
//   await mkdir(path.dirname(filePath), {
//     recursive: true,
//   });

//   await writeFile(filePath, JSON.stringify(missions, null, 2), "utf-8");
// }

// export async function listMissions(){
//     return await readMissions();
// }

// export async function getMission(id:string){
//     const missions=await readMissions();

//     return missions.find(
//         (mission)=>mission.id===id
//     );
// }

// export async function createMission(input:MissionInput){
//     const missions=await readMissions();

//     const mission:Mission={
//         id:randomUUID(),
//         ...input
//     };

//     missions.push(mission);

//     await saveMissions(missions);

//     return mission;
// }

// export async function updateMission(
//     id:string,
//     input:MissionInput
// ){
//     const missions=await readMissions();

//     const index=missions.findIndex(
//         (mission)=>mission.id===id
//     );

//     if(index===-1){
//         return null;
//     }

//     missions[index]={
//         id,
//         ...input
//     };

//     await saveMissions(missions);

//     return missions[index];
// }

// export async function deleteMission(id:string) {
//     const missions=await readMissions();

//     const filtered=missions.filter(
//         (mission)=>mission.id!==id
//     );

//     if(filtered.length===missions.length){
//         return false;
//     }

//     await saveMissions(filtered);

//     return true;
// }


import "server-only";

import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { randomUUID } from "node:crypto";
import path from "node:path";

import type {
  Mission,
  MissionInput,
} from "@/types/mission";

let database: DatabaseSync | undefined;

function getDatabase() {
  if (database) {
    return database;
  }

  const directory = path.join(
    process.cwd(),
    "data"
  );

  mkdirSync(directory, { recursive: true });

  database = new DatabaseSync(
    path.join(directory, "missions.db")
  );

  database.exec(`
    CREATE TABLE IF NOT EXISTS missions (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      destination TEXT NOT NULL,
      status TEXT NOT NULL
        CHECK(status IN (
          'planned',
          'active',
          'completed'
        )),
      progress INTEGER NOT NULL
        CHECK(progress BETWEEN 0 AND 100)
    )
  `);

  return database;
}

export async function listMissions(): Promise<Mission[]> {
  const db = getDatabase();

  return db
    .prepare("SELECT * FROM missions")
    .all() as unknown as Mission[];
}

export async function getMission(
  id: string
): Promise<Mission | undefined> {
  const db = getDatabase();

  return db
    .prepare("SELECT * FROM missions WHERE id = ?")
    .get(id) as unknown as Mission | undefined;
}

export async function createMission(
  input: MissionInput
): Promise<Mission> {
  const db = getDatabase();

  const mission = {
    id: randomUUID(),
    ...input,
  };

  db.prepare(`
    INSERT INTO missions
      (id, name, destination, status, progress)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    mission.id,
    mission.name,
    mission.destination,
    mission.status,
    mission.progress
  );

  return mission;
}

export async function updateMission(
  id: string,
  input: MissionInput
) {
  const db = getDatabase();

  const result = db.prepare(`
    UPDATE missions
    SET
      name = ?,
      destination = ?,
      status = ?,
      progress = ?
    WHERE id = ?
  `).run(
    input.name,
    input.destination,
    input.status,
    input.progress,
    id
  );

  if (Number(result.changes) === 0) {
    return null;
  }

  return await getMission(id);
}

export async function deleteMission(
  id: string
): Promise<boolean> {
  const db = getDatabase();

  const result = db.prepare(
    "DELETE FROM missions WHERE id = ?"
  ).run(id);

  return Number(result.changes) > 0;
}