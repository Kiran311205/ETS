import { test, expect } from '@playwright/test';

test.describe('Admin Announcements and Employee Notifications', () => {
  const annMessage = 'The system will undergo scheduled maintenance this Sunday at 2 AM.';

  test('Admin broadcasts announcement and Employee receives notification', async ({ page }) => {
    test.slow();
    page.on('console', msg => console.log('BROWSER LOG:', msg.text()));
    page.on('pageerror', exception => console.log('BROWSER EXCEPTION:', exception));

    const employeeEmail = `ann_emp_${Date.now()}_${Math.floor(Math.random() * 1000000)}@sskatt.com`;
    const annTitle = `System Maintenance Notice ${Date.now()}_${Math.floor(Math.random() * 1000000)}`;

    // 1. Register employee via UI
    await page.goto('/register');
    await page.fill('input[placeholder*="Full Name"]', 'Announcements Test User');
    await page.fill('input[type="email"]', employeeEmail);
    await page.fill('input[placeholder*="Password"]', 'password123');
    await page.click('button[type="submit"]');
    
    // Verify successful registration screen
    await expect(page.locator('h2:has-text("Registration Successful!")')).toBeVisible({ timeout: 15000 });

    // 2. Log in as Admin to approve employee
    await page.click('text=Back to Login');
    await expect(page).toHaveURL('/login', { timeout: 15000 });
    await page.fill('#email', 'admin@sskatt.com');
    await page.fill('#password', 'admin123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/.*\/admin/, { timeout: 15000 });

    // Go to Employees Page and Approve new employee
    await page.locator('nav a[href="/admin/employees"]').click();
    const employeeCard = page.locator('.p-5, tr').filter({ hasText: employeeEmail }).first();
    await employeeCard.locator('button:has-text("Approve")').click();
    await expect(employeeCard.locator('button:has-text("Deactivate")')).toBeVisible({ timeout: 15000 });

    // Log Out Admin
    await page.locator('button:has-text("Logout")').first().click({ force: true });
    await expect(page).toHaveURL('/login', { timeout: 15000 });

    // 3. Log in as newly registered and approved Employee
    await page.fill('#email', employeeEmail);
    await page.fill('#password', 'password123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/.*\/employee/, { timeout: 15000 });

    // 4. Log Out Employee
    await page.locator('button:has-text("Logout")').first().click({ force: true });
    await expect(page).toHaveURL('/login', { timeout: 15000 });

    // 5. Log in as Admin
    await page.fill('#email', 'admin@sskatt.com');
    await page.fill('#password', 'admin123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/.*\/admin/, { timeout: 15000 });

    // 6. Navigate to Announcements Page and create new announcement
    await page.locator('nav a[href="/admin/announcements"]').click();
    await page.click('button:has-text("New Announcement")');
    await page.fill('#announcement-title', annTitle);
    await page.fill('#announcement-content', annMessage);
    await page.click('button[type="submit"]');

    // Verify announcement is listed on admin dashboard
    await expect(page.locator(`text=${annTitle}`)).toBeVisible({ timeout: 15000 });

    // 7. Log Out Admin
    await page.locator('button:has-text("Logout")').first().click({ force: true });
    await expect(page).toHaveURL('/login', { timeout: 15000 });

    // 8. Log back in as Employee and verify Announcement Notification
    await page.fill('#email', employeeEmail);
    await page.fill('#password', 'password123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/.*\/employee/, { timeout: 15000 });

    // Verify notification contains the announcement details on dashboard
    await expect(page.locator(`text=${annTitle}`)).toBeVisible({ timeout: 15000 });
  });
});
