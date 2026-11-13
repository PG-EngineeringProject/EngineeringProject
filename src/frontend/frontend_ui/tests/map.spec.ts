import {expect, Locator, test} from '@playwright/test';
import {getMapLocator, getVisibleIndices, moveMapBy, pageLoad} from "./utils";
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
    await pageLoad(page);

    const map = getMapLocator(page);

    const mapBox = await map.boundingBox();
    expect(mapBox).not.toBeNull();
    if (mapBox == null) {
        throw new Error('Map is null');
    }

    const xMove = Math.floor(Math.random() * (2 * initMapMoveRange + 1)) - initMapMoveRange;
    const yMove = Math.floor(Math.random() * (2 * initMapMoveRange + 1)) - initMapMoveRange;
    await moveMapBy(page, mapBox, xMove, yMove);

    await page.waitForTimeout(500);

    const zoomInButton = page.getByRole('button', {name: 'Zoom in'}).first();
    await expect(zoomInButton).toBeVisible();
    while (!(await zoomInButton.evaluate((el) => el.classList.contains('leaflet-disabled')))) {
        await zoomInButton.click();
        await page.waitForTimeout(500);
    }

    let markers = map.locator('.bus-marker, .tram-marker, .bike-marker');
    let visibleMarkersIndices = await getVisibleIndices(markers, mapBox);
    let fixMoveRangeExpander = 10;
    while (visibleMarkersIndices.length === 0) {
        const xMove =
            Math.floor(Math.random() * (2 * fixMapMoveRange + 1 + fixMoveRangeExpander)) - (fixMapMoveRange + fixMoveRangeExpander);
        const yMove =
            Math.floor(Math.random() * 2 * fixMapMoveRange + 1 + fixMoveRangeExpander) - (fixMapMoveRange + fixMoveRangeExpander);
        await moveMapBy(page, mapBox, xMove, yMove);

        await page.waitForTimeout(500);
        markers = map.locator('.bus-marker, .tram-marker, .bike-marker');
        visibleMarkersIndices = await getVisibleIndices(markers, mapBox);

        fixMoveRangeExpander *= 2;
    }

    const randomVisibleIndex = visibleMarkersIndices[Math.floor(Math.random() * visibleMarkersIndices.length)];
    const targetMarker = markers.nth(randomVisibleIndex);

    await targetMarker.click();
    await page.waitForTimeout(500);

    const routesPanelLocator = page.locator('.user-panel-routes-container');
    await expect(routesPanelLocator).toBeVisible();

    const stopName = page.locator('.stop-name');
    console.log('Got into stop: ', await stopName.textContent());
})