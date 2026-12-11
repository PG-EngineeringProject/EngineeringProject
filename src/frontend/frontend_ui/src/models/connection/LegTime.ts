import type {RealTimeEstimate} from "./RealTimeEstimate.ts";

export interface LegTime{
    estimated: RealTimeEstimate,
    scheduledTime: string
}