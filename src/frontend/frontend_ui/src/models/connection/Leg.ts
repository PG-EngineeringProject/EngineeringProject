import type {Place} from "./Place.ts";
import type {Route} from "../Route.ts";
import type {Geometry} from "./Geometry.ts";
import type {TransitTrip} from "./TransitTrip.ts";

export interface Leg {
    from: Place,
    to: Place,
    route: Route,
    mode: string,
    legGeometry: Geometry
    trip: TransitTrip
}