import type {VehiclePosition} from "../models/VehiclePosition.ts";

export async function fetchPosition(tripId: string): Promise<VehiclePosition> {
    if (!tripId) throw new Error("tripId is null");
    const res = await fetch(`http://localhost:8080/api/vehiclePositions/${tripId}`);
    if (!res.ok) throw new Error("Error fetching vehicle position");

    const data = await res.json();
    return Array.isArray(data) ? data[0] : data;
}