import { test, expect } from '@playwright/test';

test.describe('Employee Attendance Lifecycle', () => {
  test('Should perform complete attendance cycle (In, Break, Resume, Out)', async ({ page }) => {
    test.slow();
    const employeeEmail = `attendance_emp_${Date.now()}_${Math.floor(Math.random() * 1000000)}@sskatt.com`;
    // 1. Register employee via UI
    await page.goto('/register');
    await page.fill('input[placeholder*="Full Name"]', 'Attendance Test User');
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

    // 4. Navigate to Attendance Page
    await page.locator('nav a[href="/employee/attendance"]').click();
    await expect(page.locator('h3:has-text("Today\'s Attendance")')).toBeVisible({ timeout: 15000 });

    // 3. Clock In
    await page.click('button:has-text("Clock In")');
    await expect(page.locator('span:has-text("Working")').first()).toBeVisible({ timeout: 15000 });

    // 4. Start Break
    await page.click('button:has-text("Start Break")');
    await expect(page.locator('span:has-text("On Break")').first()).toBeVisible({ timeout: 15000 });

    // 5. Resume Work
    await page.click('button:has-text("Resume Work")');
    await expect(page.locator('span:has-text("Working")').first()).toBeVisible({ timeout: 15000 });

    // 6. Clock Out
    await page.click('button:has-text("Clock Out")');
    // Accept confirm modal
    await page.locator('.fixed button:has-text("Clock Out")').click();
    await expect(page.locator('span:has-text("Logged Out")').first()).toBeVisible({ timeout: 15000 });
    
    // Verify greeting matches completed status
    await expect(page.locator('text=Work day completed!')).toBeVisible({ timeout: 15000 });
  });
});
