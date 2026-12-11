import type { RouteSchedule } from "./RouteSchedule";

export interface Schedule
{
    stopGtfsId: string,
    stopName: string,
    routeSchedules: RouteSchedule[]
}