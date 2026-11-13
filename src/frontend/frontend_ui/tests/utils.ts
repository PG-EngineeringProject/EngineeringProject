import {expect, Locator, Page} from "@playwright/test";
import {appUrl, pageLoadingTimeout} from "./constrains";

export async function pageLoad(page: Page) {
    await page.goto(appUrl);
    await expect(page.locator('div.home-page')).toBeVisible({timeout: pageLoadingTimeout});
}

export function getMapLocator(page: Page): Locator {
    return page.locator('.markercluster-map.leaflet-container').filter({visible: true}).first();
}

export async function zoomOutMap(page: Page) {
    const zoomOutButton = page.getByRole('button', {name: 'Zoom out'}).first();
    await expect(zoomOutButton).toBeVisible();
    while (!(await zoomOutButton.evaluate((el) => el.classList.contains('leaflet-disabled')))) {
        await zoomOutButton.click();
        await page.waitForTimeout(500);
    }
}