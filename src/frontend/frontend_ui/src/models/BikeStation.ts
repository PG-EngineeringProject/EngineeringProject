import type {MarkerPlace} from "./MarkerPlace.ts";

export interface AvailableSpaces {
    total: number
}

export interface VehicleType {
    formFactor: string
    propulsionType: string
}

export interface AvailableVehicleTypesDict {
    count: number
    vehicleType: VehicleType
}

export interface AvailableVehicles {
    total: number
    byType: AvailableVehicleTypesDict[]
}

export interface RentalNetwork {
    networkId: string
}

export interface RentalUris {
    android: string
    ios: string
}

export interface BikeStation extends MarkerPlace {
    allowDropoff: boolean
    allowDropoffNow: boolean
    allowOverloading: boolean
    allowPickup: boolean
    allowPickupNow: boolean
    availableSpaces: AvailableSpaces
    availableVehicles: AvailableVehicles
    capacity: number
    stationId: string
    lat: number
    lon: number
    name: string
    address?: string | null
    rentalNetwork: RentalNetwork
    operative: boolean
    realtime: boolean
    rentalUri: RentalUris
}

export function isBikeStation(marker: MarkerPlace | null) {
    if (marker) {
        return 'rentalNetwork' in marker;
    }
    return false;
}