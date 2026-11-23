import {expect, Locator, test} from '@playwright/test';
import {
    clickCategoryAndGetMarkersCount,
    getMarkersListHandle,
    pageLoad,
    scrollListBy, searchConnection, timeStringToMinutes, transitTimeStringToNumber
} from "./utils";
import {Filter} from "./constrains";
import seedrandom from 'seedrandom';

test('connection test', async ({page}, testInfo) => {
    test.setTimeout(1 * 60 * 1_000);

    await pageLoad(page);

    // const seed1 = 0.11023268960366206 + ""
    // const seed2 = 0.8745515584091497 + ""
    const seed1 = Math.random() + "";
    const seed2 = Math.random() + "";
    // console.log("SEED", seed1, seed2);

    const filters = [Filter.BUS, Filter.TRAM];
    const markersListHandle = getMarkersListHandle(page);
    const markersList = markersListHandle.locator('.marker-list-item');

    let randomMarkerIndex: number;
    let singleMarker: Locator;

    const firstSelectionFilter = filters[Math.floor(Math.floor(seedrandom(seed1)() * filters.length))];
    const secondSelectionFilter = filters[Math.floor(Math.floor(seedrandom(seed2)() * filters.length))];


    const firstSelectionResultsCount = await clickCategoryAndGetMarkersCount(page, firstSelectionFilter);
    randomMarkerIndex = Math.round((Math.floor(seedrandom(seed1)() * firstSelectionResultsCount)));

    // console.log("First selection filter", firstSelectionFilter);
    // console.log("First selection index", randomMarkerIndex);

    await scrollListBy(page, randomMarkerIndex + 1);
    singleMarker = markersList.nth(randomMarkerIndex);
    const startSelectedMarkerTitle = await singleMarker.locator('.marker-title').textContent();
    // console.log("First selection marker name", startSelectedMarkerTitle);
    expect(startSelectedMarkerTitle).not.toBeNull();
    if (startSelectedMarkerTitle == null) {
        throw Error("startSelectedMarkerTitle should not be null");
    }


    const secondSelectionResultsCount = await clickCategoryAndGetMarkersCount(page, secondSelectionFilter);
    randomMarkerIndex = Math.round((Math.floor(seedrandom(seed2)() * secondSelectionResultsCount)));

    // console.log("Second selection filter", secondSelectionFilter);
    // console.log("Second selection index", randomMarkerIndex);

    await scrollListBy(page, randomMarkerIndex + 1);
    singleMarker = markersList.nth(randomMarkerIndex);
    const endSelectedMarkerTitle = await singleMarker.locator('.marker-title').textContent();
    // console.log("Second selection marker name", endSelectedMarkerTitle);
    expect(endSelectedMarkerTitle).not.toBeNull();
    if (endSelectedMarkerTitle == null) {
        throw Error("endSelectedMarkerTitle should not be null");
    }

    testInfo.annotations.push(
        {type: 'start stop name', description: startSelectedMarkerTitle},
        {type: 'end stop name', description: endSelectedMarkerTitle}
    );

    await searchConnection(page, markersList, startSelectedMarkerTitle, endSelectedMarkerTitle);

    const connectionContainer = page.getByTestId('connection-container');
    const noConnectionsMessage = page.getByTestId('no-connections-message');
    const loadingConnectionsMessage = page.getByTestId('loading-connections-message');

    await expect(loadingConnectionsMessage).toBeHidden({ timeout: 15_000 });
    await expect(connectionContainer.or(noConnectionsMessage).first()).toBeVisible();

    if (await noConnectionsMessage.isVisible()) {
        test.skip(true, `Brak połączeń dla trasy: ${startSelectedMarkerTitle} -> ${endSelectedMarkerTitle}`);
    }

    const connectionListHandle = page.getByTestId('connection-list-container');
    await page.waitForTimeout(1000);
    const connectionListItems = connectionListHandle.locator('.connection-list-item');
    const connectionsCount = await connectionListItems.count();

    expect(connectionsCount).toBeGreaterThan(0);

    for (let i = 0; i < connectionsCount; i++) {
        const connectionListItem = connectionListItems.nth(i);

        const startName = await connectionListItem.locator('.connection-summary-container').getByTestId('connection-start-stop-item').getByTestId('connection-start-stop-name').textContent();
        const endName = await connectionListItem.locator('.connection-summary-container').getByTestId('connection-end-stop-item').getByTestId('connection-end-stop-name').textContent();

        expect(startName).not.toBeNull();
        expect(startName).toBe(startSelectedMarkerTitle);
        expect(endName).not.toBeNull();
        expect(endName).toBe(endSelectedMarkerTitle);

        await connectionListItem.click();
        await page.waitForTimeout(250);

        const connectionDetailsContainer = connectionListItem.locator('.connection-summary-container').locator('.connection-details-container');
        await expect(connectionDetailsContainer).toBeVisible(); // TODO marker niewidoczny
        const connectionDetailsItems = connectionDetailsContainer.locator('.connection-details-item:not(.route)');
        const transitDetails = connectionDetailsContainer.locator('.transit-details');

        const connectionDetailsItemsCount = await connectionDetailsItems.count();
        const transitDetailsItemsCount = await transitDetails.count();

        expect(connectionDetailsItemsCount).not.toBeNull();
        expect(transitDetailsItemsCount).not.toBeNull();
        expect(connectionDetailsItemsCount).toBe(transitDetailsItemsCount + 1);

        const hours = connectionDetailsContainer.locator('.hour');
        const transits = transitDetails.locator('strong');
        const transitsCount = await transits.count();
        const hoursCounter = await hours.count();
        for (let j = 0; j < hoursCounter - 1; j++) {
            const startHour = await hours.nth(j).textContent();
            const endHour = await hours.nth(j + 1).textContent();
            expect(startHour).not.toBeNull();
            expect(endHour).not.toBeNull();

            const startHourInMinutes = timeStringToMinutes(startHour);
            const endHourInMinutes = timeStringToMinutes(endHour);

            expect(startHourInMinutes).toBeLessThanOrEqual(endHourInMinutes); // TODO wartość oczekiwana mała (1-20), wynikowa duża (1000>)
            if (j % 2 == 0) {
                const tripTime = endHourInMinutes - startHourInMinutes;
                const transitTime = transitTimeStringToNumber(await transits.nth(j / 2).textContent());
                expect(transitTime).toBe(tripTime);
            }
        }

        const tripLines = page.locator('.tripline');
        const tripLinesCount = (await tripLines.count()) / 2;

        expect(transitsCount).toBe(tripLinesCount);

        const routesDetails = page.locator('.route-details');
        const routesNumbers = await routesDetails.getByRole('strong').all();
        const triplineMarkers = page.locator('.tripline-marker');
        const tripLineNumbers = await triplineMarkers.locator('.line-badge').locator('.line-number').all();

        const routesNumbersValuesRaw = await Promise.all(routesNumbers.map((locator) => locator.textContent()));
        const tripLineNumbersValuesRaw = await Promise.all(tripLineNumbers.map((locator) => locator.textContent()));

        const routesNumbersValuesFiltered = [
            ...new Set(
                routesNumbersValuesRaw.filter((item): item is string => item !== null && item.trim() !== '')
            ),
        ];

        const tripLineNumbersValuesFiltered = [
            ...new Set(
                tripLineNumbersValuesRaw.filter((item): item is string => item !== null && item.trim() !== '')
            ),
        ];

        expect(tripLineNumbersValuesFiltered).toEqual(
            expect.arrayContaining(routesNumbersValuesFiltered)
        );


        await page.waitForTimeout(500);
    }

    await page.waitForTimeout(1_000);
});
