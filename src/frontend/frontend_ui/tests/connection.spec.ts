import {expect, Locator, test} from '@playwright/test';
import {
    clickCategoryAndGetMarkersCount,
    clickFilterButton,
    getMarkersListHandle,
    pageLoad,
    scrollListBy, searchConnection, timeStringToMinutes
} from "./utils";
import {Filter} from "./constrains";

test('connection test', async ({page}) => {
    await pageLoad(page);

    const filters = [Filter.BUS, Filter.TRAM];
    const markersListHandle = getMarkersListHandle(page);
    const markersList = markersListHandle.locator('.marker-list-item');

    let randomMarkerIndex: number;
    let singleMarker: Locator;

    const firstSelectionFilter = filters[Math.floor(Math.random() * filters.length)];
    const secondSelectionFilter = filters[Math.floor(Math.random() * filters.length)];


    const firstSelectionResultsCount = await clickCategoryAndGetMarkersCount(page, firstSelectionFilter);
    randomMarkerIndex = Math.round((Math.random() * firstSelectionResultsCount));

    // await scrollListBy(page, randomMarkerIndex);
    // singleMarker = markersList.nth(randomMarkerIndex);
    // const startSelectedMarkerTitle = await singleMarker.locator('.marker-title').textContent();
    const startSelectedMarkerTitle = "Galeria Bałtycka 01";
    expect(startSelectedMarkerTitle).not.toBeNull();
    if (startSelectedMarkerTitle == null) {
        throw Error("startSelectedMarkerTitle should not be null");
    }


    const secondSelectionResultsCount = await clickCategoryAndGetMarkersCount(page, secondSelectionFilter);
    randomMarkerIndex = Math.round((Math.random() * secondSelectionResultsCount));
    // await scrollListBy(page, randomMarkerIndex);
    // singleMarker = markersList.nth(randomMarkerIndex);
    // const endSelectedMarkerTitle = await singleMarker.locator('.marker-title').textContent();
    const endSelectedMarkerTitle = "Miszewskiego 01";
    expect(endSelectedMarkerTitle).not.toBeNull();
    if (endSelectedMarkerTitle == null) {
        throw Error("endSelectedMarkerTitle should not be null");
    }

    await searchConnection(page, markersList, startSelectedMarkerTitle, endSelectedMarkerTitle);

    const connectionListHandle = page.getByTestId('connection-list-container');

    while (!await connectionListHandle.isVisible()) {
        await page.waitForTimeout(100);
    }

    const connectionListItems = connectionListHandle.locator('.connection-list-item');
    const connectionsCount = await connectionListItems.count();

    for (let i = 0; i < connectionsCount; i++) {
        const connectionListItem = connectionListItems.nth(i);
        await connectionListItem.click();

        const startName = await connectionListItem.getByTestId('connection-start-stop-item').getByTestId('connection-start-stop-name').textContent();
        const endName = await connectionListItem.getByTestId('connection-end-stop-item').getByTestId('connection-end-stop-name').textContent();

        expect(startName).not.toBeNull();
        expect(startName).toBe(startSelectedMarkerTitle);
        expect(endName).not.toBeNull();
        expect(endName).toBe(endSelectedMarkerTitle);

        const connectionDetailsContainer = connectionListItem.locator('.connection-details-container');
        await expect(connectionDetailsContainer).toBeVisible();
        const connectionDetailsItems = connectionDetailsContainer.locator('.connection-details-item:not(.route)');
        const transitDetails = connectionDetailsContainer.locator('.transit-details');

        const connectionDetailsItemsCount = await connectionDetailsItems.count();
        const transitDetailsItemsCount = await transitDetails.count();

        expect(connectionDetailsItemsCount).not.toBeNull();
        expect(transitDetailsItemsCount).not.toBeNull();
        expect(connectionDetailsItemsCount).toBe(transitDetailsItemsCount + 1);

        const hours = connectionDetailsContainer.locator('.hour');
        const transits = transitDetails.locator('strong');
        const hoursCounter = await hours.count();
        for (let j = 0; j < hoursCounter - 1; j++) {
            const startHour = await hours.nth(j).textContent();
            const endHour = await hours.nth(j + 1).textContent();
            expect(startHour).not.toBeNull();
            expect(endHour).not.toBeNull();
            const start = timeStringToMinutes(startHour);
            const end = timeStringToMinutes(endHour);
            if (j % 2 == 0) {
                expect(start).toBeLessThan(end);
                const tripTime = end - start;
                const transitTime = Number((await transits.nth(j / 2).textContent())?.split(" ")[0]);
                expect(transitTime).toBeLessThanOrEqual(tripTime + 1);
                expect(transitTime).toBeGreaterThanOrEqual(tripTime - 1);
            } else {
                expect(start).toBeLessThanOrEqual(end);
            }
        }

        await page.waitForTimeout(10_500);
    }

    await page.waitForTimeout(30_000);
});
