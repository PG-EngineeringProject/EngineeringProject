import {CircleMarker} from "react-leaflet";
import {useEffect, useSyncExternalStore} from "react";
import {vehiclePositionStore} from "../../../stores/VehiclePositionStore.ts";
import {useQuery} from "@tanstack/react-query";
import type {VehiclePosition} from "../../../models/VehiclePosition.ts";

export interface VehiclePositionComponentProps {
    tripId: string;
}

async function fetchPosition(tripId: string): Promise<VehiclePosition[]> {
    console.log(`Fetching vehicle position http://localhost:8080/api/vehiclePositions/${tripId}`);
    if (!tripId) throw new Error("tripId is null");
    const res = await fetch(`http://localhost:8080/api/vehiclePositions/${tripId}`);
    if (!res.ok) throw new Error("Error fetching vehicle position");
    return res.json();
}

function VehiclePositionComponent({tripId}: VehiclePositionComponentProps) {
    const vehiclePosition = useSyncExternalStore(
        vehiclePositionStore.subscribe,
        vehiclePositionStore.getSnapshot
    )

    const {
        data: positionData,
    } = useQuery({
        queryKey: ["vehiclePosition"],
        queryFn: () => fetchPosition(tripId),
        refetchInterval: 20_000
    });

    useEffect(() => {
        if (positionData && !Array.isArray(positionData)) {
            console.log(positionData);
            vehiclePositionStore.setPosition(positionData);
        }
    }, [positionData]);

    if (!vehiclePosition || !vehiclePosition.lat || !vehiclePosition.lon) {
        return null;
    }

    console.log(`Rendering vehicle position [${vehiclePosition.lat}, ${vehiclePosition.lon}]`);

    return (
        <>
            {
                vehiclePosition &&
                <CircleMarker
                    radius={50}
                    color={"yellow"}
                    center={[vehiclePosition.lat, vehiclePosition.lon]}/>
            }
        </>);
}

export default VehiclePositionComponent;