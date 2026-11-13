import {test, expect} from '@playwright/test';
import {appUrl} from "./constrains";
import {getMapLocator, pageLoad} from "./utils";

test('has title', async ({page}) => {
    await page.goto(appUrl);
    await expect(page).toHaveTitle("frontend_ui");
});

test('page loads correctly', async ({page}) => {
    await pageLoad(page);

    await expect(page.locator('div.user-panel-header')).toBeVisible();
    await expect(page.locator('div.user-panel-search-container')).toBeVisible();
    await expect(page.locator('div.user-panel-markers-list')).toBeVisible();
})

test('maps loads correctly', async ({page}) => {
    await pageLoad(page);
    const map = getMapLocator(page);
    await expect(map).toBeVisible();
})