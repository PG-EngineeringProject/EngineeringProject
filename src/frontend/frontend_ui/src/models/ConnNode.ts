import type {Leg} from "./connection/Leg.ts";

export interface ConnNode{
    end: string,
    start: string,
    legs: Leg[]
}