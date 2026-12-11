export interface VehiclePosition {
    routeShortName: string;
    tripId: number;
    routeId: number;
    headsign: string;
    vehicleCode: string;
    vehicleService: string;
    vehicleId: number;
    speed: number;
    direction: number;
    delay: number;
    scheduledTripStartTime: string;
    lat: number;
    lon: number;
    gpsQuality: number;
}
