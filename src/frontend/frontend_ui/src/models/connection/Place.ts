import type {LegTime} from "./LegTime.ts";

export interface Place{
    lat: number,
    lon: number,
    name: string,
    departure? : LegTime,
    arrival? : LegTime,
}