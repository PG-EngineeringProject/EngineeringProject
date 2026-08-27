import type {Route} from "./Route.ts";

export interface Stop {
    gtfsId: string;
    code: string;
    locationType: string;
    name: string;
    lat: number;
    lon: number;
    routes: Route[]
}