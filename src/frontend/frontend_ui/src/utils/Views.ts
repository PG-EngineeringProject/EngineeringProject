export const Views = {
    MARKERS: 'markers',
    ROUTES: 'routes'
} as const ;
export type Views = typeof Views[keyof typeof Views];
