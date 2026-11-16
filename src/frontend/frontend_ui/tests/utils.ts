import {expect, Locator, Page} from "@playwright/test";
import {appUrl, pageLoadingTimeout} from "./constrains";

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

export function getAllTypeMarkers(map: Locator) {
    return map.locator('.bus-marker, .tram-marker, .bike-marker');
}

export function getStopMarkers(map: Locator) {
    return map.locator('.bus-marker, .tram-marker');
}

export function getBikeStationMarkers(map: Locator) {
    return map.locator('.bike-marker');
}