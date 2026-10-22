import type { PlanConnection } from "./PlanConnection";
import type {TripDelay} from "./TripDelay.ts";

export interface PlanConnectionPayload {
    planConnection: PlanConnection;
    delays:  TripDelay[];
}