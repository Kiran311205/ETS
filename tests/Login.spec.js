import { test, expect } from '@playwright/test';

test('user login test', async ({ page }) => {
 
  await page.goto('/login');

  await page.fill('input[type="email"]', 'admin@sskatt.com');
  await page.fill('input[type="password"]', 'admin123');

  
  await page.click('button[type="submit"]');


  await expect(page).toHaveURL(/.*\/admin/);
});
