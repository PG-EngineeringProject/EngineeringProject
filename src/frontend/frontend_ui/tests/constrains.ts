export const appUrl = 'http://localhost:3000/'
export const pageLoadingTimeout = 10 * 1_000;

export const initMapMoveRange = 600;
export const fixMapMoveRange = 400;

export const BUS_SCROLL_LOOPS = 46;
export const TRAM_SCROLL_LOOPS = 6;
export const SINGLE_SCROLL_RANGE = 5_000;
export const FILTER_SCROLL_LOOPS = 10;

export const Filter = {
    ALL: 'all',
    BUS: 'bus',
    TRAM: 'tram',
    BIKE: 'bike',
} as const;
export type Filter = typeof Filter[keyof typeof Filter];