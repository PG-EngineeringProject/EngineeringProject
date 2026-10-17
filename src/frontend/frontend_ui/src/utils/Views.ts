export const Views = {
    MARKERS: 'markers',
    ROUTES: 'routes',
    CONNECTION: 'connection'
} as const;
export type Views = typeof Views[keyof typeof Views];
