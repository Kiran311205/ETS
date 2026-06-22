import { test, expect } from '@playwright/test';

test.describe('Leave Request and Approval Workflow', () => {
  test('Employee applies for leave and Admin approves it', async ({ page }) => {
    test.slow();
    const employeeEmail = `leave_emp_${Date.now()}_${Math.floor(Math.random() * 1000000)}@sskatt.com`;
    const employeeName = `Leave Test User ${Date.now()}_${Math.floor(Math.random() * 1000)}`;

    page.on('console', msg => console.log('BROWSER LOG:', msg.text()));
    page.on('pageerror', exception => console.log('BROWSER EXCEPTION:', exception));
    page.on('request', request => console.log('BROWSER REQ >>', request.method(), request.url()));
    page.on('response', response => console.log('BROWSER RES <<', response.status(), response.url()));

    // 1. Register employee via UI
    await page.goto('/register');
    await page.fill('input[placeholder*="Full Name"]', employeeName);
    await page.fill('input[type="email"]', employeeEmail);
    await page.fill('input[placeholder*="Password"]', 'password123');
    await page.click('button[type="submit"]');
    
    // Verify successful registration screen
    await expect(page.locator('h2:has-text("Registration Successful!")')).toBeVisible();

    // 2. Log in as Admin to approve employee
    await page.click('text=Back to Login');
    await expect(page).toHaveURL('/login');
    await page.fill('#email', 'admin@sskatt.com');
    await page.fill('#password', 'admin123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/.*\/admin/, { timeout: 10000 });

    // Go to Employees Page and Approve new employee
    await page.locator('nav a[href="/admin/employees"]').click();
    const employeeCard = page.locator('.p-5, tr').filter({ hasText: employeeEmail }).first();
    await employeeCard.locator('button:has-text("Approve")').click();
    await expect(employeeCard.locator('button:has-text("Deactivate")')).toBeVisible();

    // Log Out Admin
    await page.locator('button:has-text("Logout")').first().click({ force: true });
    await expect(page).toHaveURL('/login');

    // 3. Log in as newly registered and approved Employee
    await page.fill('#email', employeeEmail);
    await page.fill('#password', 'password123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/.*\/employee/, { timeout: 10000 });

    // 4. Go to Leave Page and submit request
    await page.locator('nav a[href="/employee/leave"]').click();
    await page.click('button:has-text("Apply Leave")');
    
    // Fill Leave Form modal
    // Date formatting helper for tomorrow's date to avoid past validation errors
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];
    
    await page.fill('#startDate', tomorrowStr);
    await page.fill('#endDate', tomorrowStr);
    await page.selectOption('#leaveType', 'casual');
    await page.fill('#reason', 'Test leave for Playwright verification');
    await page.click('button[type="submit"]');

    // Verify leave is in history and pending
    const leaveRow = page.locator('.space-y-3 .border, tr').filter({ hasText: 'Casual' }).first();
    await expect(leaveRow).toBeVisible();
    await expect(leaveRow).toContainText('Pending', { ignoreCase: true });

    // 3. Log Out
    await page.locator('button:has-text("Logout")').first().click({ force: true });
    await expect(page).toHaveURL('/login');

    // 4. Log in as Admin
    await page.fill('#email', 'admin@sskatt.com');
    await page.fill('#password', 'admin123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/.*\/admin/, { timeout: 10000 });

    // 5. Navigate to Admin Leave Management Page
    await page.locator('nav a[href="/admin/leave"]').click();
    await expect(page.locator('h2')).toContainText('Leave Requests');

    // 6. Find request and Approve
    const requestRow = page.locator('.p-5, tr').filter({ hasText: employeeName }).first();
    await expect(requestRow).toBeVisible();
    await requestRow.locator('button:has-text("Approve")').click();

    // Verify row status updates
    await expect(requestRow).toContainText('Approved', { ignoreCase: true });

    // 7. Log Out Admin
    await page.locator('button:has-text("Logout")').first().click({ force: true });
    await expect(page).toHaveURL('/login');

    // 8. Log back in as Employee and verify Approved status
    await page.fill('#email', employeeEmail);
    await page.fill('#password', 'password123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/.*\/employee/, { timeout: 10000 });

    await page.locator('nav a[href="/employee/leave"]').click();
    await expect(page.locator('.space-y-3 .border, tr').filter({ hasText: 'Casual' }).first()).toContainText('Approved', { ignoreCase: true });
  });
});
