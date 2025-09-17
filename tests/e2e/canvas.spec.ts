import { test, expect } from '@playwright/test';

test.describe('Canvas Operations', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should add and connect components', async ({ page }) => {
    // Add a process component
    await page.click('[data-testid="add-process"]');
    
    // Verify the process was added
    await expect(page.locator('[data-testid="diagram-node"]')).toHaveCount(1);
    
    // Add a datastore component
    await page.click('[data-testid="add-datastore"]');
    
    // Verify both components exist
    await expect(page.locator('[data-testid="diagram-node"]')).toHaveCount(2);
  });

  test('should support undo and redo operations', async ({ page }) => {
    // Add a component
    await page.click('[data-testid="add-process"]');
    await expect(page.locator('[data-testid="diagram-node"]')).toHaveCount(1);
    
    // Undo
    await page.keyboard.press('Control+z');
    await expect(page.locator('[data-testid="diagram-node"]')).toHaveCount(0);
    
    // Redo
    await page.keyboard.press('Control+Shift+z');
    await expect(page.locator('[data-testid="diagram-node"]')).toHaveCount(1);
  });

  test('should delete selected components', async ({ page }) => {
    // Add a component
    await page.click('[data-testid="add-process"]');
    
    // Select the component
    await page.click('[data-testid="diagram-node"]');
    
    // Delete using keyboard
    await page.keyboard.press('Delete');
    
    // Verify component was deleted
    await expect(page.locator('[data-testid="diagram-node"]')).toHaveCount(0);
  });

  test('should open properties panel on node selection', async ({ page }) => {
    // Add a component
    await page.click('[data-testid="add-process"]');
    
    // Click on the node
    await page.click('[data-testid="diagram-node"]');
    
    // Verify properties panel is visible
    await expect(page.locator('[data-testid="properties-panel"]')).toBeVisible();
  });

  test('should export PDF report', async ({ page }) => {
    // Add some components
    await page.click('[data-testid="add-process"]');
    await page.click('[data-testid="add-datastore"]');
    
    // Navigate to export panel
    await page.click('[data-testid="export-tab"]');
    
    // Click export PDF button
    const downloadPromise = page.waitForEvent('download');
    await page.click('[data-testid="export-pdf"]');
    
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/\.pdf$/);
  });
});