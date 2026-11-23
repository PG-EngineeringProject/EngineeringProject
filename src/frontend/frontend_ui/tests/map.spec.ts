//@ts-expect-error skip
import {expect, test} from '@playwright/test';
import {
    clickOnRandomVisibleMarker,
    getAllTypeMarkers,
    getMapLocator, getVisibleIndices,
    moveMapBy,
    pageLoad, Point,zoomInMapOnRandomPosition
} from "./utils";
import {fixMapMoveRange} from "./constrains";
//@ts-expect-error skip
test('map zoom test', async ({page}) => {
    await pageLoad(page);

    const zoomInButton = page.getByRole('button', {name: 'Zoom in'}).first();
    const zoomOutButton = page.getByRole('button', {name: 'Zoom out'}).first();

    await expect(zoomInButton).toBeVisible();
    await expect(zoomOutButton).toBeVisible();

    let clicks;

    clicks = 0;
    //@ts-expect-error skip
    while (!(await zoomInButton.evaluate((el) => el.classList.contains('leaflet-disabled')))) {
        await zoomInButton.click();
        clicks++;
        await page.waitForTimeout(500);
    }

    expect(clicks).toBe(4);

    clicks = 0;
    //@ts-expect-error skip
    while (!(await zoomOutButton.evaluate((el) => el.classList.contains('leaflet-disabled')))) {
        await zoomOutButton.click();
        clicks++;
        await page.waitForTimeout(500);
    }
    expect(clicks).toBe(6);
});
//@ts-expect-error skip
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
        //@ts-expect-error skip
        const isCluster = await targetMarker.evaluate((el) =>
            el.classList.contains('custom-cluster-icon')
        );

        await targetMarker.click();

        if (!isCluster) {
            const routesPanelLocator = page.locator('.user-panel-routes-container');
            await expect(routesPanelLocator).toBeVisible();
            //eslint-disable-next-line @typescript-eslint/no-unused-vars
            const stopName = page.locator('.stop-name');
            //console.log('Got into stop: ', await stopName.textContent());
            return;
        }

        await targetMarker.waitFor({state: 'detached', timeout: 3000}).catch(() => {
        });
    }

    throw new Error(`Could not get into single marker in ${maxDepth} steps.`);
});
//@ts-expect-error ignore
test('map moving and zoom in test', async ({page}) => {
    // test.setTimeout(1 * 60 * 1_000) // 1 minute test timeout
    await pageLoad(page);
    const map = getMapLocator(page);

    const mapBox = await map.boundingBox();
    expect(mapBox).not.toBeNull();
    if (mapBox == null) {
        throw new Error('Map is null');
    }

    const directionVector: Point = await zoomInMapOnRandomPosition(page, mapBox);

    let markers = getAllTypeMarkers(map);
    let visibleMarkersIndices = await getVisibleIndices(markers, mapBox);

    const xMove = Math.round(directionVector.x * fixMapMoveRange * -1);
    const yMove = Math.round(directionVector.y * fixMapMoveRange * -1);
    while (visibleMarkersIndices.length === 0) {
        await moveMapBy(page, mapBox, xMove, yMove);

        await page.waitForTimeout(500);

        markers = getAllTypeMarkers(map);
        visibleMarkersIndices = await getVisibleIndices(markers, mapBox);
    }
    //eslint-disable-next-line @typescript-eslint/no-unused-vars
    const stopName = await clickOnRandomVisibleMarker(visibleMarkersIndices, markers, page);
    //console.log('Got into stop: ', await stopName.textContent());
});