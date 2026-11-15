# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: map.spec.ts >> map moving and zoom in test
- Location: tests\map.spec.ts:77:1

# Error details

```
Error: page.waitForTimeout: Target page, context or browser has been closed
```

# Test source

```ts
  11  |     await expect(zoomInButton).toBeVisible();
  12  |     await expect(zoomOutButton).toBeVisible();
  13  | 
  14  |     let clicks;
  15  | 
  16  |     clicks = 0;
  17  |     while (!(await zoomInButton.evaluate((el) => el.classList.contains('leaflet-disabled')))) {
  18  |         await zoomInButton.click();
  19  |         clicks++;
  20  |         await page.waitForTimeout(500);
  21  |     }
  22  | 
  23  |     expect(clicks).toBe(4);
  24  | 
  25  |     clicks = 0;
  26  |     while (!(await zoomOutButton.evaluate((el) => el.classList.contains('leaflet-disabled')))) {
  27  |         await zoomOutButton.click();
  28  |         clicks++;
  29  |         await page.waitForTimeout(500);
  30  |     }
  31  |     expect(clicks).toBe(6);
  32  | });
  33  | 
  34  | test('marker clicking zoom test', async ({page}) => {
  35  |     await pageLoad(page);
  36  | 
  37  |     const map = getMapLocator(page);
  38  | 
  39  |     const mapBox = await map.boundingBox();
  40  |     expect(mapBox).not.toBeNull();
  41  | 
  42  |     const maxDepth = 10;
  43  | 
  44  |     for (let i = 0; i < maxDepth; i++) {
  45  |         const markers = map.locator('.leaflet-marker-icon');
  46  |         await expect(markers.first()).toBeVisible();
  47  | 
  48  |         const visibleIndices = await getVisibleIndices(markers, mapBox);
  49  | 
  50  |         expect(visibleIndices.length).toBeGreaterThan(0);
  51  | 
  52  |         const randomVisibleIndex = visibleIndices[Math.floor(Math.random() * visibleIndices.length)];
  53  |         const targetMarker = markers.nth(randomVisibleIndex);
  54  | 
  55  |         const isCluster = await targetMarker.evaluate((el) =>
  56  |             el.classList.contains('custom-cluster-icon')
  57  |         );
  58  | 
  59  |         await targetMarker.click();
  60  | 
  61  |         if (!isCluster) {
  62  |             const routesPanelLocator = page.locator('.user-panel-routes-container');
  63  |             await expect(routesPanelLocator).toBeVisible();
  64  | 
  65  |             const stopName = page.locator('.stop-name');
  66  |             console.log('Got into stop: ', await stopName.textContent());
  67  |             return;
  68  |         }
  69  | 
  70  |         await targetMarker.waitFor({state: 'detached', timeout: 3000}).catch(() => {
  71  |         });
  72  |     }
  73  | 
  74  |     throw new Error(`Could not get into single marker in ${maxDepth} steps.`);
  75  | });
  76  | 
  77  | test('map moving and zoom in test', async ({page}) => {
  78  |     await pageLoad(page);
  79  | 
  80  |     const map = getMapLocator(page);
  81  | 
  82  |     const mapBox = await map.boundingBox();
  83  |     expect(mapBox).not.toBeNull();
  84  |     if (mapBox == null) {
  85  |         throw new Error('Map is null');
  86  |     }
  87  | 
  88  |     const xMove = Math.floor(Math.random() * (2 * initMapMoveRange + 1)) - initMapMoveRange;
  89  |     const yMove = Math.floor(Math.random() * (2 * initMapMoveRange + 1)) - initMapMoveRange;
  90  |     await moveMapBy(page, mapBox, xMove, yMove);
  91  | 
  92  |     await page.waitForTimeout(500);
  93  | 
  94  |     const zoomInButton = page.getByRole('button', {name: 'Zoom in'}).first();
  95  |     await expect(zoomInButton).toBeVisible();
  96  |     while (!(await zoomInButton.evaluate((el) => el.classList.contains('leaflet-disabled')))) {
  97  |         await zoomInButton.click();
  98  |         await page.waitForTimeout(500);
  99  |     }
  100 | 
  101 |     let markers = map.locator('.bus-marker, .tram-marker, .bike-marker');
  102 |     let visibleMarkersIndices = await getVisibleIndices(markers, mapBox);
  103 |     let fixMoveRangeExpander = 10;
  104 |     while (visibleMarkersIndices.length === 0) {
  105 |         const xMove =
  106 |             Math.floor(Math.random() * (2 * fixMapMoveRange + 1 + fixMoveRangeExpander)) - (fixMapMoveRange + fixMoveRangeExpander);
  107 |         const yMove =
  108 |             Math.floor(Math.random() * 2 * fixMapMoveRange + 1 + fixMoveRangeExpander) - (fixMapMoveRange + fixMoveRangeExpander);
  109 |         await moveMapBy(page, mapBox, xMove, yMove);
  110 | 
> 111 |         await page.waitForTimeout(500);
      |                    ^ Error: page.waitForTimeout: Target page, context or browser has been closed
  112 |         markers = map.locator('.bus-marker, .tram-marker, .bike-marker');
  113 |         visibleMarkersIndices = await getVisibleIndices(markers, mapBox);
  114 | 
  115 |         fixMoveRangeExpander *= 2;
  116 |     }
  117 | 
  118 |     const randomVisibleIndex = visibleMarkersIndices[Math.floor(Math.random() * visibleMarkersIndices.length)];
  119 |     const targetMarker = markers.nth(randomVisibleIndex);
  120 | 
  121 |     await targetMarker.click();
  122 |     await page.waitForTimeout(500);
  123 | 
  124 |     const routesPanelLocator = page.locator('.user-panel-routes-container');
  125 |     await expect(routesPanelLocator).toBeVisible();
  126 | 
  127 |     const stopName = page.locator('.stop-name');
  128 |     console.log('Got into stop: ', await stopName.textContent());
  129 | })
```