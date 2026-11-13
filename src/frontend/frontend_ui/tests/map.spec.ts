import {expect, test} from '@playwright/test';
import {getMapLocator, pageLoad} from "./utils";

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

test('marker clicking zoom test', async ({ page }) => {
    await pageLoad(page);

    const map = getMapLocator(page);

    const mapBox = await map.boundingBox();
    expect(mapBox).not.toBeNull();

    const maxDepth = 10;

    for (let i = 0; i < maxDepth; i++) {
        const markers = map.locator('.leaflet-marker-icon');
        await expect(markers.first()).toBeVisible();

        const visibleIndices = await markers.evaluateAll((elements, mBox) => {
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

        await targetMarker.waitFor({ state: 'detached', timeout: 3000 }).catch(() => {});
    }

    throw new Error(`Could not get into single marker in ${maxDepth} steps.`);
});