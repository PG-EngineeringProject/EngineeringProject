export const MarkerFilter = {
    ALL: 'ALL',
    BUS: 'BUS',
    TRAM: 'TRAM',
    BIKE: 'BIKE',
} as const;

export type MarkerFilter = typeof MarkerFilter[keyof typeof MarkerFilter];