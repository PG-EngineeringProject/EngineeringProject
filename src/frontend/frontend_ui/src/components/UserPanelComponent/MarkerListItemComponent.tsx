import "./MarkerListItemComponent.css";
import type { MarkerPlace } from "../../models/MarkerPlace.ts";
import type { Stop } from "../../models/Stop.ts";
import type { BikeStation } from "../../models/BikeStation.ts";
import { BusFront, TramFront, Bike } from "lucide-react";
export interface MarkerListComponentProps {
  marker: MarkerPlace;
  switchView: Function;
}

function MarkerListItemComponent({
  marker,
  switchView,
}: MarkerListComponentProps) {

  if ("routes" in marker) {
    const stop = marker as Stop;
    const isBusStop = stop.routes.some((route) => route.mode == "BUS");
    const isTramStop = stop.routes.some((route) => route.mode == "TRAM");

    return (
      <>
        <div key={stop.gtfsId}
          onClick={() => switchView("routes", {id: stop.gtfsId, name:stop.name})}
          className={"marker-list-item"}
        >
          <div className={"ellipse"} />
          <div
              style={stop.name.length <= 28 ? {paddingTop: "12px"} : {}}
              className={"marker-title"}>{stop.name}</div>
          <div className={"vehicle-type"}>
            {isBusStop && isTramStop && "Autobus / Tramwaj"}
            {isBusStop && !isTramStop && <BusFront />}
            {!isBusStop && isTramStop && <TramFront />}
          </div>
        </div>
      </>
    );
  }
  if ("rentalNetwork" in marker) {
    const bikeStation = marker as BikeStation;
    return (
      <>
        <div
            key={bikeStation.stationId}
          onClick={() => switchView("routes", null)}
          className={"marker-list-item"}
        >
          <div className={"ellipse"} />
          <span className={"marker-title"}>{bikeStation.name}</span>
          <div className={"vehicle-type"}>
            <Bike />
          </div>
        </div>
      </>
    );
  }
}

export default MarkerListItemComponent;
