import type {LegTime} from "./LegTime.ts";
import type {StopMin} from "../StopMin.ts";

export interface Place{
    lat: number,
    lon: number,
    name: string,
    stop: StopMin
    departure? : LegTime,
    arrival? : LegTime,
    delay?: number
}