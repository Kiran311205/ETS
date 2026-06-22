import { test, expect } from '@playwright/test';

test.describe('Employee Worklog Restrictions', () => {
  test('Should enforce clocked-in status and date validations for worklogs', async ({ page }) => {
    test.slow();
    const employeeEmail = `worklog_emp_${Date.now()}_${Math.floor(Math.random() * 1000000)}@sskatt.com`;
    // 1. Register employee via UI
    await page.goto('/register');
    await page.fill('input[placeholder*="Full Name"]', 'Worklog Test User');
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
    await expect(page).toHaveURL(/.*\/admin/);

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
    await expect(page).toHaveURL(/.*\/employee/);

    // 4. Go to Worklog Page
    await page.locator('nav a[href="/employee/work"]').click();

    // 3. Verify "+ Add Task" button is disabled & shows "Clock in to add tasks"
    const addTaskBtn = page.locator('button:has-text("Add Task")');
    await expect(addTaskBtn).toBeDisabled();
    await expect(page.locator('text=Clock in to add tasks')).toBeVisible();

    // 4. Go to Attendance and Clock In
    await page.locator('nav a[href="/employee/attendance"]').click();
    await page.click('button:has-text("Clock In")');
    await expect(page.locator('span:has-text("Working")').first()).toBeVisible();

    // 5. Return to Worklog Page and verify button is now enabled
    await page.locator('nav a[href="/employee/work"]').click();
    await expect(addTaskBtn).toBeEnabled();

    // 6. Click "+ Add Task" to open modal and check Date input constraints
    await addTaskBtn.click();
    await expect(page.locator('text=Add Hourly Worklog')).toBeVisible();
    
    const dateInput = page.locator('#date');
    // Verify date input is locked to today's date (min and max match today)
    const todayDateStr = await dateInput.getAttribute('value');
    await expect(dateInput).toHaveAttribute('min', todayDateStr);
    await expect(dateInput).toHaveAttribute('max', todayDateStr);

    // Fill and submit task
    await page.fill('#title', 'E2E Testing Playwright');
    await page.fill('#description', 'Verifying all E2E test scripts work properly.');
    await page.fill('#startTime', '10:00');
    await page.fill('#endTime', '11:30');
    await page.click('button[type="submit"]');

    // Verify task is added successfully
    await expect(page.locator('h4:has-text("E2E Testing Playwright")')).toBeVisible();

    // 7. Click a past date on the week navigator
    // Find a button in the week selector that isn't selected or today, or click "Previous day" button
    await page.click('button[title="Previous day"]');
    // Verify "+ Add Task" button is disabled and shows "Cannot add tasks for past dates"
    await expect(addTaskBtn).toBeDisabled();
    await expect(page.locator('text=Cannot add tasks for past dates')).toBeVisible();

    // 8. Click a future date using "Next day" button twice (returns to today, then goes to tomorrow)
    await page.click('button[title="Next day"]'); // returns to today
    await page.click('button[title="Next day"]'); // goes to tomorrow
    // Verify "+ Add Task" button is disabled and shows "Cannot add tasks for future dates"
    await expect(addTaskBtn).toBeDisabled();
    await expect(page.locator('text=Cannot add tasks for future dates')).toBeVisible();
  });
});
