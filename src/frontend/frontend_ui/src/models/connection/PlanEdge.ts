import type {Leg} from "./Leg.ts";

export interface PlanEdge {
    end: string,
    start: string,
    legs: Leg[]
}