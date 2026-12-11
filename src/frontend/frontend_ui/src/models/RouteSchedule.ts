import type { ScheduleDeparture } from "./ScheduleDeparture";

export interface RouteSchedule
{
    routeGtfsId: string,
    routeShortName: string,
    routeMode: string,
    routeHeadsign: string,
    scheduleDepartures: ScheduleDeparture[]
}