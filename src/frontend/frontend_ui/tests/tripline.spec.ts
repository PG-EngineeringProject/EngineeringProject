//@ts-expect-error skip
import {expect, test} from "@playwright/test";
import {
    clickOnRandomVisibleMarker,
    getMapLocator, getStopMarkers,
    getVisibleIndices,
    moveMapBy,
    pageLoad,
    Point,
    zoomInMapOnRandomPosition
} from "./utils";
import {fixMapMoveRange} from "./constrains";

//@ts-expect-error skip
test('routes panel departure line test', async ({page}) => {
    test.setTimeout(1 * 60 * 1_000) // 1 minute test timeout

    await pageLoad(page);
    const map = getMapLocator(page);

    const mapBox = await map.boundingBox();
    expect(mapBox).not.toBeNull();
    if (mapBox == null) {
        throw new Error('Map is null');
    }

    const directionVector: Point = await zoomInMapOnRandomPosition(page, mapBox);

    let markers = getStopMarkers(map);
    let visibleMarkersIndices = await getVisibleIndices(markers, mapBox);

    const xMove = Math.round(directionVector.x * fixMapMoveRange * -1);
    const yMove = Math.round(directionVector.y * fixMapMoveRange * -1);
    while (visibleMarkersIndices.length === 0) {
        await moveMapBy(page, mapBox, xMove, yMove);

        await page.waitForTimeout(500);

        markers = getStopMarkers(map);
        visibleMarkersIndices = await getVisibleIndices(markers, mapBox);
    }
    //eslint-disable-next-line @typescript-eslint/no-unused-vars
    const stopName = await clickOnRandomVisibleMarker(visibleMarkersIndices, markers, page);
    //console.log('Got into stop: ', await stopName.textContent());

    const routesListItems = page.locator('.routes-list-item');
    for (let i = 0; i < await routesListItems.count(); i++) {
        const routeListItem = routesListItems.nth(i);
        await routeListItem.click();
        await page.waitForTimeout(1_500);

        const tripLine = page.locator('.tripline');
        expect(tripLine).not.toBeNull();

        const headSign = await routeListItem.getByTestId('head-sign').textContent();
        const routeNumber = await routeListItem.getByTestId('route-number').textContent();
        const lineNumber = await page
            .locator('.tripline-marker')
            .locator('.line-badge')
            .locator('.line-number')
            .first()
            .textContent();

        expect(lineNumber).not.toBeNull();
        expect(routeNumber).not.toBeNull();
        if (!lineNumber || !routeNumber) {
            throw new Error('No invalid route number');
        }
        expect(routeNumber).not.toBeNull();
        expect(routeNumber == lineNumber);

        const vehiclePosition = page.locator('.vehicle-position-marker');
        if (await vehiclePosition.count() > 0) {
            await vehiclePosition.first().hover();
            await page.waitForTimeout(500);
            await vehiclePosition.first().hover();
            await page.waitForTimeout(500);

            const vehiclePositionPopup =
                page.locator(".leaflet-popup")
                    .locator('.leaflet-popup-content-wrapper')
                    .locator('.leaflet-popup-content')
                    .locator('.vehicle-position-popup-container');

            const popupNumber =
                await vehiclePositionPopup
                    .getByTestId('vehicle-position-popup-number')
                    .textContent();
            const popupHeadsign =
                await vehiclePositionPopup
                    .getByTestId('vehicle-position-popup-headsign')
                    .textContent();

            expect(popupHeadsign).not.toBeNull();
            expect(popupNumber).not.toBeNull();
            if (!popupHeadsign || !popupNumber) {
                throw new Error('No invalid popup number');
            }

            expect(headSign == popupHeadsign);
            expect(routeNumber == popupNumber);
        }
    }
});