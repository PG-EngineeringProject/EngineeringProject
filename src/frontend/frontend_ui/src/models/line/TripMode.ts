export type TripMode = typeof TripMode[keyof typeof TripMode];

export const TripMode = {
    UNKNOWN: 0,
    WALK: 1,
    BIKE: 2,
    BUS: 3,
    TRAM: 4
} as const;

export function toTripMode(str: string) {
    switch (str) {
        case "WALK":
            return TripMode.WALK;
        case "BICYCLE":
            return TripMode.BIKE;
        case "BUS":
            return TripMode.BUS;
        case "TRAM":
            return TripMode.TRAM;
        default:
            return TripMode.UNKNOWN;
    }
}