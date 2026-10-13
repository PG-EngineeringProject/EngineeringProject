import type {Place} from "./Place.ts";
import type {Route} from "../Route.ts";
import type {Geometry} from "./Geometry.ts";

export interface Leg {
    from: Place,
    to: Place,
    route: Route,
    mode: string, //TODO Wrap this to ENUM
    legGeometry: Geometry
}