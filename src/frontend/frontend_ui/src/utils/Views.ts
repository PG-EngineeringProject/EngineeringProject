export const Views = {
    MARKERS: 'markers',
    ROUTES: 'routes',
    CONNECTION: 'connection',
    CONNECTION_DETAILS: 'connectionDetails',
} as const;
export type Views = typeof Views[keyof typeof Views];
