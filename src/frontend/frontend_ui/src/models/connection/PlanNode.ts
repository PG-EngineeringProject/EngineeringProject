import type {Leg} from "./Leg.ts";

export interface PlanNode{
    end: string,
    start: string,
    legs: Leg[]
}