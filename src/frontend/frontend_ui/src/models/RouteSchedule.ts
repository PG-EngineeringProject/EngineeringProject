import type { ScheduleDeparture } from "./ScheduleDeparture";

export interface RouteSchedule
{
    routeGtfsId: string,
    scheduleDepartures: ScheduleDeparture[]
}