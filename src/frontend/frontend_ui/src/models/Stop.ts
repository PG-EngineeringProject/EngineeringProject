import type {Route} from "./Route.ts";
import type {MarkerPlace} from "./MarkerPlace.ts";

export interface Stop extends MarkerPlace {
    gtfsId: string;
    code: string;
    locationType: string;
    name: string;
    lat: number;
    lon: number;
    routes: Route[]
}