import "../MarkerPlaceComponent.css";
import {isBusStop, isTramStop, type Stop} from "../../../models/Stop.ts";
import {Marker} from "react-leaflet";
import {useEffect, useMemo, useRef} from "react";
import type {Route} from "../../../models/Route.ts";
import StopPopup from "./StopPopup.tsx";
import {useSelectedMarkerPlaceContext} from "../../../contexts/SelectedMarkerPlaceContext.ts";
import L from "leaflet";
import {renderToStaticMarkup} from "react-dom/server";
import {BusFront, TramFront} from "lucide-react";
import BusTramIcon from "../../BusTramMarkerIcon/BusTramIcon.tsx";

export interface StopComponentProps {
    markerPlace: Stop;
}

function StopComponent({markerPlace}: StopComponentProps) {
    const [selectedMarker,] = useSelectedMarkerPlaceContext();
    const markerRef = useRef<L.Marker>(null);

    const sortedRoutes = useMemo(() => {
        return [...markerPlace.routes].sort((a: Route, b: Route) => {
            const aNight = a.shortName.startsWith("N");
            const bNight = b.shortName.startsWith("N");

            if (aNight !== bNight) return aNight ? 1 : -1;

            const aNum = Number(aNight ? a.shortName.slice(1) : a.shortName);
            const bNum = Number(bNight ? b.shortName.slice(1) : b.shortName);

            return aNum - bNum;
        });
    }, [markerPlace.routes]);

    const getCustomIcon = (marker: Stop, size: number, focus: boolean = false) => {

        const busStop = isBusStop(marker);
        const tramStop = isTramStop(marker);

        const iconMarkup = renderToStaticMarkup(
            <div style={{display: 'flex', flexDirection: 'row', alignItems: 'center'}}>
                {busStop && !tramStop && <BusFront className="bus-marker" size={size}/>}
                {tramStop && !busStop && <TramFront className="tram-marker" size={size}/>}
                {busStop && tramStop && <BusTramIcon size={size}/>}
            </div>
        );

        const iconSize: [number, number] = [size, size];
        const iconAnchor: [number, number] = [size / 2, size];
        const popupAnchor: [number, number] = [0, -size];

        const className = focus
            ?
            ('marker-focus-icon ' +
                (busStop && !tramStop
                        ?
                        'bus-marker-focus'
                        :
                        tramStop && !busStop
                            ?
                            'tram-marker-focus'
                            :
                            'bus-tram-marker-focus'
                )
            )
            :
            'custom-leaflet-icon';

        return L.divIcon({
            html: iconMarkup,
            className: className,
            iconSize: iconSize,
            iconAnchor: iconAnchor,
            popupAnchor: popupAnchor
        });
    }

    const stop: Stop = useMemo(() => ({
        ...markerPlace,
        routes: sortedRoutes
    }), [markerPlace, sortedRoutes]);

    const handleMarkerFocus = () => {
        if (markerRef.current) {
            console.log("Setting focus icon");
            markerRef.current.setIcon(getCustomIcon(stop, 64, true));
        }
    }

    const handleOpenPopup = () => {
        console.log("Opening popup...");
        if (markerRef.current) {
            markerRef.current.openPopup();
        }
    };

    useEffect(() => {
        if (selectedMarker && selectedMarker.id === markerPlace.id) {
            handleMarkerFocus();

            // const timer = setTimeout(() => {
            //     handleOpenPopup();
            // }, 1000);
            //
            // return () => clearTimeout(timer);
        }
    }, [selectedMarker, markerPlace.id]);

    const eventHandlers = useMemo(
        () => ({
            mouseover() {
                if (markerRef.current) {
                    markerRef.current.openPopup();
                }
            }
        }),
        []
    );

    return (
        <Marker
            ref={markerRef}
            eventHandlers={eventHandlers}
            icon={getCustomIcon(stop, 36)}
            position={[stop.lat, stop.lon]}>
            <StopPopup stop={stop}/>
        </Marker>
    );
}

export default StopComponent;