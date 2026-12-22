import "server-only";

import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { randomUUID } from "node:crypto";
import path from "node:path";

import type { Mission, MissionInput } from "@/types/mission";

let database: DatabaseSync | undefined;

function getDatabase() {
  if (database) {
    return database;
  }

  const directory = path.join(process.cwd(), "data");

  mkdirSync(directory, { recursive: true });

  database = new DatabaseSync(path.join(directory, "missions.db"));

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

  return db.prepare("SELECT * FROM missions").all() as unknown as Mission[];
}

export async function getMission(id: string): Promise<Mission | undefined> {
  const db = getDatabase();

  return db
    .prepare("SELECT * FROM missions WHERE id = ?")
    .get(id) as unknown as Mission | undefined;
}

export async function createMission(input: MissionInput): Promise<Mission> {
  const db = getDatabase();

  const mission: Mission = {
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
): Promise<Mission | null> {
  const db = getDatabase();

  const result = db
    .prepare(`
      UPDATE missions
      SET
        name = ?,
        destination = ?,
        status = ?,
        progress = ?
      WHERE id = ?
    `)
    .run(input.name, input.destination, input.status, input.progress, id);

  if (Number(result.changes) === 0) {
    return null;
  }

  return (await getMission(id)) ?? null;
}

export async function deleteMission(id: string): Promise<boolean> {
  const db = getDatabase();

  const result = db.prepare("DELETE FROM missions WHERE id = ?").run(id);

  return Number(result.changes) > 0;
}
