import {expect, test} from '@playwright/test';
import {
    getAllTypeMarkers,
    getDirectionVector,
    getMapLocator, getVisibleIndices,
    moveMapBy,
    pageLoad, Point, zoomInMap
} from "./utils";
import {fixMapMoveRange, initMapMoveRange} from "./constrains";

test('map zoom test', async ({page}) => {
    await pageLoad(page);

    const zoomInButton = page.getByRole('button', {name: 'Zoom in'}).first();
    const zoomOutButton = page.getByRole('button', {name: 'Zoom out'}).first();

    await expect(zoomInButton).toBeVisible();
    await expect(zoomOutButton).toBeVisible();

    let clicks;

    clicks = 0;
    while (!(await zoomInButton.evaluate((el) => el.classList.contains('leaflet-disabled')))) {
        await zoomInButton.click();
        clicks++;
        await page.waitForTimeout(500);
    }

    expect(clicks).toBe(4);

    clicks = 0;
    while (!(await zoomOutButton.evaluate((el) => el.classList.contains('leaflet-disabled')))) {
        await zoomOutButton.click();
        clicks++;
        await page.waitForTimeout(500);
    }
    expect(clicks).toBe(6);
});

test('marker clicking zoom test', async ({page}) => {
    await pageLoad(page);

    const map = getMapLocator(page);

    const mapBox = await map.boundingBox();
    expect(mapBox).not.toBeNull();

    const maxDepth = 10;

    for (let i = 0; i < maxDepth; i++) {
        const markers = map.locator('.leaflet-marker-icon');
        await expect(markers.first()).toBeVisible();

        const visibleIndices = await getVisibleIndices(markers, mapBox);

        expect(visibleIndices.length).toBeGreaterThan(0);

        const randomVisibleIndex = visibleIndices[Math.floor(Math.random() * visibleIndices.length)];
        const targetMarker = markers.nth(randomVisibleIndex);

        const isCluster = await targetMarker.evaluate((el) =>
            el.classList.contains('custom-cluster-icon')
        );

        await targetMarker.click();

        if (!isCluster) {
            const routesPanelLocator = page.locator('.user-panel-routes-container');
            await expect(routesPanelLocator).toBeVisible();

            const stopName = page.locator('.stop-name');
            console.log('Got into stop: ', await stopName.textContent());
            return;
        }

        await targetMarker.waitFor({state: 'detached', timeout: 3000}).catch(() => {
        });
    }

    throw new Error(`Could not get into single marker in ${maxDepth} steps.`);
});

test('map moving and zoom in test', async ({page}) => {
    // test.setTimeout(1 * 60 * 1_000) // 1 minute test timeout

    await pageLoad(page);
    const map = getMapLocator(page);

    const mapBox = await map.boundingBox();
    expect(mapBox).not.toBeNull();
    if (mapBox == null) {
        throw new Error('Map is null');
    }

    const initXMove = Math.floor(Math.random() * (2 * initMapMoveRange + 1)) - initMapMoveRange;
    const initYMove = Math.floor(Math.random() * (2 * initMapMoveRange + 1)) - initMapMoveRange;

    await moveMapBy(page, mapBox, initXMove, initYMove);

    await page.waitForTimeout(500);
    await zoomInMap(page);
    await page.waitForTimeout(500);

    let markers = getAllTypeMarkers(map);
    let visibleMarkersIndices = await getVisibleIndices(markers, mapBox);

    const directionVector: Point = getDirectionVector({x: initXMove, y: initYMove});
    const xMove = Math.round(directionVector.x * fixMapMoveRange * -1);
    const yMove = Math.round(directionVector.y * fixMapMoveRange * -1);
    while (visibleMarkersIndices.length === 0) {
        await moveMapBy(page, mapBox, xMove, yMove);

        await page.waitForTimeout(500);

        markers = getAllTypeMarkers(map);
        visibleMarkersIndices = await getVisibleIndices(markers, mapBox);
    }

    const randomVisibleIndex = visibleMarkersIndices[Math.floor(Math.random() * visibleMarkersIndices.length)];
    const targetMarker = markers.nth(randomVisibleIndex);

    await targetMarker.click();
    await page.waitForTimeout(500);

    const routesPanelLocator = page.locator('.user-panel-routes-container');
    await expect(routesPanelLocator).toBeVisible();

    const stopName = page.locator('.stop-name');
    console.log('Got into stop: ', await stopName.textContent());
});