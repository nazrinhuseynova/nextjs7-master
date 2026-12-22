"use client";

import { Mission } from "@/types/mission";
import { useCallback, useEffect, useState } from "react";
import { SubmitEvent } from "react";

export default function MissionsPage() {
  const [missions, setMissions] = useState<Mission[]>([]);

  const [name, setName] = useState("");
  const [destination, setDestination] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const loadMissions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/missions", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Failed to load missions");
      }

      const data: Mission[] = await response.json();

      setMissions(data);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unexpected error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(()=>{
    void loadMissions();
  },[loadMissions]);

  async function mutate(
    url:string,
    method:string,
    body?:object
  ){
    try{
        setBusy(true);
        setError("");

        const response=await fetch(url,{
            method,
            ...(body?
                {
                    headers:{
                        'Content-Type':'application/json'
                    },
                    body:JSON.stringify(body)
                }
                : {}),
        });

        if(!response.ok){
            const data=await response.json();
            throw new Error(
                data.error ?? "Request failed"
            );
        }

        await loadMissions();

        return true;
    }
    catch(error){
        setError(
            error instanceof Error?
            error.message :"Unexpected error"
        )
    }
    finally{
        setBusy(false);
    }
  }

  async function addMission(event: SubmitEvent<HTMLFormElement>){
    event.preventDefault();

    const success=await mutate(
        "/api/missions",
        "POST",
        {
            name,
            destination,
            status:"planned",
            progress:0
        }
    );

    if(success){
        setName("");
        setDestination("");
    }
  }

  return (
    <main className="mx-auto max-w-4xl p-8">
      <h1 className="mb-6 text-3xl font-bold">
        Mission Control
      </h1>

      <form
        onSubmit={addMission}
        className="mb-8 flex flex-wrap gap-3"
      >
        <input
          className="rounded border p-3"
          placeholder="Mission name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          className="rounded border p-3"
          placeholder="Destination"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          required
        />

        <button
          disabled={busy || loading}
          className="rounded bg-cyan-600 px-4 py-2 text-white"
        >
          Add Mission
        </button>
      </form>

      {error && (
        <p className="mb-4 text-red-500">
          {error}
        </p>
      )}

      {loading ? (
        <p>Loading missions...</p>
      ) : (
        <div className="grid gap-4">
          {missions.map((mission) => (
            <article
              key={mission.id}
              className="rounded-xl border p-5"
            >
              <h2 className="text-xl font-bold">
                {mission.name}
              </h2>

              <p>{mission.destination}</p>

              <p>Status: {mission.status}</p>

              <p>Progress: {mission.progress}%</p>

              <progress
                value={mission.progress}
                max={100}
              />

              <div className="mt-4 flex gap-3">
                <button
                  disabled={busy}
                  onClick={() =>
                    mutate(
                      `/api/missions/${mission.id}`,
                      "PATCH",
                      {
                        progress: Math.min(
                          mission.progress + 10,
                          100
                        ),
                      }
                    )
                  }
                >
                  +10% Progress
                </button>

                <button
                  disabled={busy}
                  onClick={() =>
                    mutate(
                      `/api/missions/${mission.id}`,
                      "DELETE"
                    )
                  }
                  className="text-red-500"
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
  
}
