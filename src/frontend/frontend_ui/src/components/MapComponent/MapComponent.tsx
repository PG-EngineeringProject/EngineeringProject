import {CircleMarker, MapContainer, Popup, TileLayer} from "react-leaflet";
import {useQuery} from '@tanstack/react-query';
import type {Stop} from "../../models/Stop.ts";

async function fetchStops() {
    const res = await fetch('http://localhost:8080/api/stops');
    if (!res.ok) throw new Error('Error fetching stops');
    return res.json();
}

function MapComponent() {
    const {data, isLoading, isError, error} = useQuery({
        queryKey: ["stops"],
        queryFn: fetchStops
    });

    if (isLoading) return <p>Loading...</p>;
    if (isError) return <p>Error fetching stops {error.message}</p>;

    console.log(data);

    return (
        <>
            <MapContainer
                center={[54.37181, 18.61661]}
                zoom={13}
                scrollWheelZoom={true}
                style={{height: "99vh", width: "99vw"}}>
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {
                    data.map((stop: Stop) => {
                        return <CircleMarker
                            center={[stop.lat, stop.lon]}
                            radius={6}
                            pathOptions={{
                                color: '#000000',
                                fillColor: '#ffffff',
                                fillOpacity: 1,
                                weight: 2
                            }}>
                            <Popup>{stop.name}</Popup>
                        </CircleMarker>
                    })
                }
            </MapContainer>
        </>
    );
}

export default MapComponent;