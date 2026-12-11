import type {Leg} from "./Leg.ts";

export interface PlanNode{
    id: string;
    end: string,
    start: string,
    legs: Leg[]
}