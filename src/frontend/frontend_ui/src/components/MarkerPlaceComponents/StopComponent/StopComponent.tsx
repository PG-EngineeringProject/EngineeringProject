import "../MarkerPlaceComponent.css";
import {isBusStop, isTramStop, type Stop} from "../../../models/Stop.ts";
import {Marker} from "react-leaflet";
import {memo, useEffect, useMemo, useRef, useSyncExternalStore} from "react";
import type {Route} from "../../../models/Route.ts";
import StopPopup from "./StopPopup.tsx";
import L from "leaflet";
import {renderToStaticMarkup} from "react-dom/server";
import {BusFront, TramFront} from "lucide-react";
import BusTramIcon from "../../BusTramMarkerIcon/BusTramIcon.tsx";
import {selectedMarkerStore} from "../../../stores/SelectedMarkerStore.ts";
import {Views} from "../../../utils/Views.ts";
import {useViewContext} from "../../../contexts/ViewContext.ts";
import {tripStore} from "../../../stores/TripStore.ts";

const ICON_CONFIG = {
    NORMAL_SIZE: 36,
    FOCUS_SIZE: 64,
} as const;

export interface StopComponentProps {
    markerPlace: Stop;
}

export const StopComponent = memo(function StopComponent({markerPlace}: StopComponentProps) {
    const isSelected = useSyncExternalStore(
        selectedMarkerStore.subscribe,
        () => selectedMarkerStore.getSnapshot() != null && selectedMarkerStore.getSnapshot()?.id === markerPlace.id
    );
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
            // console.log("Setting focus icon");
            markerRef.current.setIcon(getCustomIcon(stop, ICON_CONFIG.FOCUS_SIZE, true));
        }
    }

    useEffect(() => {
        if (isSelected) {
            handleMarkerFocus();

            // const timer = setTimeout(() => {
            //     handleOpenPopup();
            // }, 1000);
            //
            // return () => clearTimeout(timer);
        }
    }, [isSelected]);

    const eventHandlers = useMemo(
        () => ({
            mouseover: () => {
                if (markerRef.current) {
                    markerRef.current.openPopup();
                }
            },
            mouseout: () => {
                if (markerRef.current) {
                    markerRef.current.closePopup();
                }
            },
            click: () => {
                selectedMarkerStore.setSelectedMarker(markerPlace);
            }
        }),
        []
    );

    // console.log(`Rendering marker ID=${markerPlace.id}`);

    return (
        <Marker
            ref={markerRef}
            eventHandlers={eventHandlers}
            icon={getCustomIcon(stop, ICON_CONFIG.NORMAL_SIZE)}
            position={[stop.lat, stop.lon]}>
            <StopPopup stop={stop}/>
        </Marker>
    );

});

export default StopComponent;