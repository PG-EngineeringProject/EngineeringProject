export const MarkerAction = {
    START: 'START',
    STOP: 'STOP',
    NONE: 'NONE',
} as const;

export type MarkerAction = typeof MarkerAction[keyof typeof MarkerAction];