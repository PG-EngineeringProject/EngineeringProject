import {expect, test} from '@playwright/test';
import {clickCategoryAndGetMarkersCount, pageLoad, scrollListBy} from "./utils";
import {Filter, FILTER_SCROLL_LOOPS} from "./constrains";

test('stops list filtering test', async ({page}) => {
    test.setTimeout(5 * 60 * 1_000)

    await pageLoad(page);

    const filters = [Filter.ALL, Filter.BUS, Filter.TRAM, Filter.BIKE].sort(() => Math.random() - 0.5);

    for (const filter of filters) {
        for (let i = 0; i < FILTER_SCROLL_LOOPS; i++) {
            const resultsCount = await clickCategoryAndGetMarkersCount(page, filter);
            const randomMarkerIndex = Math.round((Math.random() * resultsCount));

            const markersListHandle = await scrollListBy(page, randomMarkerIndex);

            const markersList = markersListHandle.locator('.marker-list-item');
            const singleMarker = markersList.nth(randomMarkerIndex);
            const selectedMarkerTitle = await singleMarker.locator('.marker-title').textContent(); // TODO timeout
            expect(selectedMarkerTitle).not.toBeNull();

            await singleMarker.click();

            await page.waitForTimeout(1_000);

            const routesPanelLocator = page.locator('.user-panel-routes-container');
            await expect(routesPanelLocator).toBeVisible();

            const stopName = await page.locator('.stop-name').textContent();
            expect(stopName).not.toBeNull();
            expect(stopName).toBe(selectedMarkerTitle);
            // console.log('Got into stop: ', stopName);

            const returnButton = page.getByTestId('routes-view-return-button');
            await returnButton.click();

            await page.waitForTimeout(500);
        }
    }
});
