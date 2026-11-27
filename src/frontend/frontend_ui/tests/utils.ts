import {expect, Locator, Page} from "@playwright/test";
import {appUrl, Filter, initMapMoveRange, pageLoadingTimeout, SINGLE_SCROLL_RANGE} from "./constrains";

export interface Box {
    x: number;
    y: number;
    width: number;
    height: number
}

export interface Point {
    x: number;
    y: number;
}

export async function pageLoad(page: Page) {
    await page.goto(appUrl);
    await expect(page.locator('div.home-page')).toBeVisible({timeout: pageLoadingTimeout});
}

export function getMapLocator(page: Page): Locator {
    return page.locator('.markercluster-map.leaflet-container').filter({visible: true}).first();
}

export async function zoomInMap(page: Page) {
    const zoomInButton = page.getByRole('button', {name: 'Zoom in'}).first();
    await expect(zoomInButton).toBeVisible();
    while (!(await zoomInButton.evaluate((el) => el.classList.contains('leaflet-disabled')))) {
        await zoomInButton.click();
        await page.waitForTimeout(500);
    }
}

export async function zoomOutMap(page: Page) {
    const zoomOutButton = page.getByRole('button', {name: 'Zoom out'}).first();
    await expect(zoomOutButton).toBeVisible();
    while (!(await zoomOutButton.evaluate((el) => el.classList.contains('leaflet-disabled')))) {
        await zoomOutButton.click();
        await page.waitForTimeout(500);
    }
}

export async function zoomDefault(page: Page) {
    await zoomInMap(page);
    const zoomOutButton = page.getByRole('button', {name: 'Zoom out'}).first();
    await expect(zoomOutButton).toBeVisible();
    for (let i = 0; i < 4; i++) {
        await zoomOutButton.click();
        await page.waitForTimeout(500);
    }
}

export async function getVisibleIndices(markers: Locator, mapBox: Box | null) {
    if (mapBox == null) {
        return [];
    }

    return await markers.evaluateAll((elements, mBox) => {
        return elements
            .map((el, idx) => {
                const rect = el.getBoundingClientRect();
                const inView =
                    rect.width > 0 &&
                    rect.height > 0 &&
                    rect.top >= mBox.y &&
                    rect.left >= mBox.x &&
                    rect.bottom <= mBox.y + mBox.height &&
                    rect.right <= mBox.x + mBox.width;
                return inView ? idx : -1;
            })
            .filter((idx) => idx !== -1);
    }, mapBox!);
}

export async function moveMapBy(page: Page, mapBox: Box, xMove: number, yMove: number) {
    const mapXCenter = mapBox.x + mapBox.width / 2;
    const mapYCenter = mapBox.y + mapBox.height / 2;
    await page.mouse.move(mapXCenter, mapYCenter);
    await page.mouse.down();
    await page.mouse.move(mapXCenter + xMove, mapYCenter + yMove, {steps: 1});
    await page.mouse.up();
}

export function getDirectionVector(offsetPoint: Point) {
    const length = Math.hypot(offsetPoint.x, offsetPoint.y);

    if (length === 0) {
        return {x: 0, y: 0};
    }

    const vector: Point = {
        x: offsetPoint.x / length,
        y: offsetPoint.y / length,
    };

    return vector;
}

export async function zoomInMapOnRandomPosition(page: Page, mapBox: {
    x: number;
    y: number;
    width: number;
    height: number
}) {
    const initXMove = Math.floor(Math.random() * (2 * initMapMoveRange + 1)) - initMapMoveRange;
    const initYMove = Math.floor(Math.random() * (2 * initMapMoveRange + 1)) - initMapMoveRange;

    await moveMapBy(page, mapBox, 15, 85);
    await moveMapBy(page, mapBox, initXMove, initYMove);

    await page.waitForTimeout(500);
    await zoomInMap(page);
    await page.waitForTimeout(500);

    return getDirectionVector({x: initXMove, y: initYMove});
}

export async function clickOnRandomVisibleMarker(visibleMarkersIndices: any[] | number[], markers: Locator, page: Page) {
    const randomVisibleIndex = visibleMarkersIndices[Math.floor(Math.random() * visibleMarkersIndices.length)];
    const targetMarker = markers.nth(randomVisibleIndex);

    await targetMarker.click();
    await page.waitForTimeout(500);

    const routesPanelLocator = page.locator('.user-panel-routes-container');
    await expect(routesPanelLocator).toBeVisible();

    const stopName = page.locator('.stop-name');
    return stopName;
}

export function getAllTypeMarkers(map: Locator) {
    return map.locator('.bus-marker, .tram-marker, .bike-marker');
}

export function getTramMarkers(map: Locator) {
    return map.locator('.tram-marker');
}

export function getBusMarkers(map: Locator) {
    return map.locator('.bus-marker');
}

export function getStopMarkers(map: Locator) {
    return map.locator('.bus-marker, .tram-marker');
}

export function getBikeStationMarkers(map: Locator) {
    return map.locator('.bike-marker');
}

export async function clickFilterButton(page: Page, filter: Filter) {
    const filterButton = page.getByTestId("filter-button-" + filter);
    await filterButton.click();
}

export async function clickCategoryAndGetMarkersCount(page: Page, filter: Filter) {
    await clickFilterButton(page, filter);

    const resultsCounterLocator = page.getByTestId('results-counter');
    const resultsCount = await (async () => {
        const counterRaw = await resultsCounterLocator.textContent();
        if (counterRaw == null || counterRaw.split(" ").length < 2) {
            return 0;
        }
        return Number(counterRaw.split(" ")[0]);
    })();
    return resultsCount;
}

export function getMarkersListHandle(page: Page) {
    return page.getByTestId('markers-list');
}

export async function scrollListBy(page: Page, elementsToScroll: number) {
    const markersListHandle = getMarkersListHandle(page);

    const markersListContainer = page.getByTestId('markers-list-container');
    const box = await markersListContainer.boundingBox();
    if (box) {
        const centerX = box.x + box.width / 2;
        const centerY = box.y + box.height / 2;
        await page.mouse.move(centerX, centerY);

        const markersList = markersListHandle.locator('.marker-list-item');

        let markersCount = await markersList.count();
        while (markersCount < elementsToScroll) {
            await page.mouse.wheel(0, SINGLE_SCROLL_RANGE);
            markersCount = await markersList.count(); // TODO timeout
        }
    }
    return markersListHandle;
}

async function inputSearch(page: Page, markersList: Locator, searchInput: Locator, searchInputText: string) {
    await searchInput.click();
    await searchInput.pressSequentially(searchInputText, {delay: 50});

    await page.waitForTimeout(100);

    const markersListCount = await markersList.count()
    // console.log("Markers count", markersListCount);
    for (let i = 0; i < markersListCount; i++) {
        const marker = markersList.nth(i);
        const markerName = await marker.locator('.marker-title').textContent();
        // console.log("Marker name:", markerName);
        // console.log("Searched name:", searchInputText);
        if (markerName == null) {
            continue;
        }
        if (markerName == searchInputText) {
            // console.log("Marker found");
            await marker.click();
        }
    }

    await page.waitForTimeout(100);
}

export async function searchConnection(page: Page, markersList: Locator, startSelectedMarkerTitle: string, endSelectedMarkerTitle: string) {
    await clickFilterButton(page, Filter.ALL);
    const startSearchInput = page.getByTestId('start-search-input');
    const destinationSearchInput = page.getByTestId('destination-search-input');

    await inputSearch(page, markersList, startSearchInput, startSelectedMarkerTitle);
    await inputSearch(page, markersList, destinationSearchInput, endSelectedMarkerTitle);

    const searchButton = page.getByTestId('search-button');
    await searchButton.click();
}

export function timeStringToMinutes(time: string | null) {
    if (time == null) {
        return 0;
    }
    const [hour, minutes] = time.split(":");
    return Number(hour) * 60 + Number(minutes);
}

export function transitTimeStringToNumber(time: string | null) {
    if (time == null || time == "<1 min") {
        return 0;
    }
    return Number(time.split(' ')[0]);
}