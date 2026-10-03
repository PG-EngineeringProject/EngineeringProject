export const MarkerAction = {
    START: 'start',
    DESTINATION: 'destination',
    NONE: ''
} as const;

export type MarkerAction = typeof MarkerAction[keyof typeof MarkerAction];