import type {Route} from "./Route.ts";
import type {MarkerPlace} from "./MarkerPlace.ts";

export interface Stop extends MarkerPlace {
    gtfsId: string;
    code: string;
    locationType: string;
    name: string;
    lat: number;
    lon: number;
    routes: Route[];
}

export function isStop(marker: MarkerPlace | null) {
    if (marker) {
        return 'routes' in marker;
    }
    return false;
}

export function isBusStop(stop: Stop) {
    return stop.routes.some(route => route.mode == 'BUS');
}

export function isTramStop(stop: Stop) {
    return stop.routes.some(route => route.mode == 'TRAM');
}