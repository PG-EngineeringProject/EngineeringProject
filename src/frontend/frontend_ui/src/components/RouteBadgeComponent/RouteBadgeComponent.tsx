export interface RouteBadgeComponentProps {
    routeShortName: string;
    routeMode: string;
    testId?: string | null;
}

function RouteBadgeComponent({routeShortName, routeMode, testId = null}: RouteBadgeComponentProps) {
    return (
        <div
            data-testid={testId || undefined}
            className={`route-popup-info ${routeShortName.startsWith("N") ? `number_Night_${routeMode}` :
                routeShortName.startsWith("T") || (routeShortName.startsWith("9") && routeShortName.length > 1) ? `number_SubTram_${routeMode}` :
                    routeShortName.startsWith("6") && routeShortName.length > 1 ? `number_Season_${routeMode}` :
                        `number_${routeMode}`}`}>
            {routeShortName}
        </div>

    )
}

export default RouteBadgeComponent;