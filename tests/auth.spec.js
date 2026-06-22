import { test, expect } from '@playwright/test';

test.describe('Authentication and Registration Flow', () => {

  test('Employee Registration Flow', async ({ page }) => {
    test.slow();
    const testEmail = `employee_${Date.now()}_${Math.floor(Math.random() * 1000000)}@sskatt.com`;
    await page.goto('/register');

    // Fill in registration form
    await page.fill('input[placeholder*="Full Name"]', 'E2E Test Employee');
    await page.fill('input[type="email"]', testEmail);
    await page.fill('input[placeholder*="Password"]', 'password123');

    // Submit form
    await page.click('button[type="submit"]');

    // Verify successful registration screen
    await expect(page.locator('h2:has-text("Registration Successful!")')).toBeVisible({ timeout: 15000 });

    // Log in as Admin to approve employee
    await page.click('text=Back to Login');
    await expect(page).toHaveURL('/login', { timeout: 15000 });
    await page.fill('#email', 'admin@sskatt.com');
    await page.fill('#password', 'admin123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/.*\/admin/, { timeout: 15000 });

    // Go to Employees Page and Approve new employee
    await page.locator('nav a[href="/admin/employees"]').click();
    const employeeCard = page.locator('.p-5, tr').filter({ hasText: testEmail }).first();
    await employeeCard.locator('button:has-text("Approve")').click();
    await expect(employeeCard.locator('button:has-text("Deactivate")')).toBeVisible({ timeout: 15000 });

    // Log Out Admin
    await page.locator('button:has-text("Logout")').first().click({ force: true });
    await expect(page).toHaveURL('/login', { timeout: 15000 });

    // Log in as the newly approved Employee
    await page.fill('#email', testEmail);
    await page.fill('#password', 'password123');
    await page.click('button[type="submit"]');

    // Should redirect to employee portal
    await expect(page).toHaveURL(/.*\/employee/, { timeout: 15000 });
    
    // Verify greeting matches registered name
    await expect(page.locator('h1:has-text("E2E Test Employee")')).toBeVisible({ timeout: 15000 });
  });

  test('Admin Login Redirects to Admin Panel', async ({ page }) => {
    test.slow();
    await page.goto('/login');

    // Fill credentials
    await page.fill('#email', 'admin@sskatt.com');
    await page.fill('#password', 'admin123');
    await page.click('button[type="submit"]');

    // Admin should land on admin dashboard
    await expect(page).toHaveURL(/.*\/admin/, { timeout: 15000 });
    await expect(page.locator('h2:has-text("Admin Dashboard")')).toBeVisible({ timeout: 15000 });
  });
});
