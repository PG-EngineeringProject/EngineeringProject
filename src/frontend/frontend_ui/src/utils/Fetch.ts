import type {VehiclePosition} from "../models/VehiclePosition.ts";
import type {Departure} from "../models/Departure.ts";
import axios from "axios";
import type {Trip} from "../models/Trip.ts";
import type {Route} from "../models/Route.ts";
import type {MarkerPlace} from "../models/MarkerPlace.ts";
import type {Schedule} from "../models/Schedule.ts";
import type {PlanConnectionPayload} from "../models/connection/PlanConnectionPayload.ts";
import type {PageInfo} from "../models/connection/PageInfo.ts";
import type {BikeStation} from "../models/BikeStation.ts";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/+$/, "");

export async function fetchPosition(tripId: string): Promise<VehiclePosition> {
    if (!tripId) throw new Error("tripId is null");
    const res = await fetch(`${API_BASE_URL}/vehiclePositions/${tripId}`);
    if (!res.ok) throw new Error("Error fetching vehicle position");

    const data = await res.json();
    return Array.isArray(data) ? data[0] : data;
}

export async function fetchStops() {
    const res = await fetch(`${API_BASE_URL}/stops`);
    if (!res.ok) throw new Error("Error fetching stops");
    // console.log("STOPS: ", res.json);
    return res.json();
}

export async function fetchBikeStations() {
    const res = await fetch(`${API_BASE_URL}/bikes/stations`);
    if (!res.ok) throw new Error("Error fetching bike stations");
    // console.log("BIKE STATIONS: ", res.json);
    return res.json();
}

export async function fetchBikeStationDetails(stationId: string | undefined | null): Promise<BikeStation> {
    if (stationId == null) throw new Error("stationId is null");
    const res = await fetch(`${API_BASE_URL}/bikes/stations/${stationId}`);
    if (!res.ok) throw new Error("Error fetching bike station details");
    return res.json();
}

export async function fetchDepartures(selectedMarkerId: string | undefined | null): Promise<Departure[]> {
    if (!selectedMarkerId) throw new Error("currStop is null");
    const response = await axios.get<Departure[]>(`${API_BASE_URL}/stops/${selectedMarkerId}/upcoming-departures`, {
        params: {
            numberOfDepartures: 10
        }
    });
    //console.log(`Fetching departures for ${selectedMarkerId}`);
    if (response.status === 204) return [];
    if (response.status !== 200) throw new Error(`Fetching departures for ${selectedMarkerId} failed`);
    // console.log("FETCH")
    return response.data;
}

export async function fetchSchedule(
    selectedMarkerId: string | undefined | null,
    date?: string
): Promise<Schedule> {
    if (!selectedMarkerId) throw new Error("currStop is null");
    const response = await axios.get<Schedule>(`${API_BASE_URL}/stops/${selectedMarkerId}/schedule`, {
        params: date ? {date} : undefined
    });
    if (response.status !== 200) throw new Error(`Fetching schedule for ${selectedMarkerId} failed`);
    return response.data;
}

export async function fetchTrip(tripId: string | undefined): Promise<Trip> {
    if (!tripId) throw new Error("tripId is null");
    const res = await fetch(`${API_BASE_URL}/trips/${tripId}`);
    if (!res.ok) throw new Error("Error fetching trip");
    return res.json();
}

export async function fetchRouteDetails(routeName?: string): Promise<Route> {
    if (!routeName) throw new Error("routeName is null");
    const res = await fetch(`${API_BASE_URL}/routes/1:${routeName}`);
    if (!res.ok) throw new Error("Error fetching route details");
    return res.json();
}

export async function fetchConnection(origin : MarkerPlace, destination : MarkerPlace, first:number = 5, searchWindow:string = "PT2H") : Promise<PlanConnectionPayload | null>{
    //console.log("Fetchning connections")
    //console.log(origin, destination);
    const response = await fetch(
        `${API_BASE_URL}/plans?earliestDeparture=${new Date().toISOString()}&originName=${origin.name}&destinationName=${destination.name}&searchWindow=${searchWindow}&first=${first}`)
    if(!response.ok){
        throw new Error("Error during connection establishing");
    }
    return await response.json() as PlanConnectionPayload;
}

export async function fetchConnectionPage(origin : MarkerPlace, destination : MarkerPlace,  pageInfo: PageInfo|null, first:number = 10, searchWindow:string = "PT5H"): Promise<PlanConnectionPayload | null>{
    const after = pageInfo ? pageInfo.endCursor: null;
    if(!after) throw new Error("Error fetching connection page");
    const response = await axios.get<PlanConnectionPayload>(
        `${API_BASE_URL}/plans?originName=${origin.name}&destinationName=${destination.name}&searchWindow=${searchWindow}&first=${first}&after=${after}`)
    if(response.status !== 200){
        throw new Error("Error fetching connection page");
    }
    return response.data as PlanConnectionPayload;
}




