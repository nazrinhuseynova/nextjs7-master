export type MissionStatus=
| "planned"
| "active"
| "completed";

export interface MissionInput{
    name:string,
    destination:string, 
    status:MissionStatus,
    progress:number
}

export interface Mission extends MissionInput{
    id:string
}