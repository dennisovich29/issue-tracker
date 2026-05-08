import { test, expect } from "@playwright/test";

test("production smoke test — full E2E flow", async ({ page }) => {
  const ts = Date.now();

  const userA = {
    username: `smoke_a_${ts}`,
    email: `smoke_a_${ts}@example.com`,
    password: "SmokeTest123!",
  };
  const userB = {
    username: `smoke_b_${ts}`,
    email: `smoke_b_${ts}@example.com`,
    password: "SmokeTest123!",
  };

  // ── Register User B first (must exist in users list so User A can assign them) ──
  await page.goto("/register");
  await page.fill("#email", userB.email);
  await page.fill("#username", userB.username);
  await page.fill("#password", userB.password);
  await page.click('button:has-text("Create account")');
  await page.waitForURL("**/login");

  // ── Register User A ──
  await page.goto("/register");
  await page.fill("#email", userA.email);
  await page.fill("#username", userA.username);
  await page.fill("#password", userA.password);
  await page.click('button:has-text("Create account")');
  await page.waitForURL("**/login");

  // ── Step 1: Login as User A ──
  await page.fill("#email", userA.email);
  await page.fill("#password", userA.password);
  await page.click('button:has-text("Sign in")');
  await page.waitForURL("**/issues");

  // ── Step 2: Create an issue ──
  await page.goto("/issues/new");
  await page.fill("#title", `Smoke Test Issue ${ts}`);
  await page.click('button:has-text("Create issue")');
  await page.waitForURL(/\/issues\/\d+/);
  const issueUrl = page.url();

  // ── Step 3: Assign self (User A) as assignee via Edit ──
  await page.click('button:has-text("Edit")');
  await page.waitForSelector("#edit-assignee");
  await page.selectOption("#edit-assignee", { label: userA.username });
  await page.click('button:has-text("Save changes")');
  // Edit form closes when save succeeds; wait for it to disappear
  await page.waitForSelector("#edit-assignee", { state: "hidden" });
  await page.waitForLoadState("networkidle");

  // ── Step 4: Move to In Progress ──
  await page.selectOption('[aria-label="Move issue to status"]', "in_progress");
  await page.waitForLoadState("networkidle");

  // ── Step 5: Assign User B as reviewer via Edit ──
  await page.click('button:has-text("Edit")');
  await page.waitForSelector("#edit-reviewer");
  await page.selectOption("#edit-reviewer", { label: userB.username });
  await page.click('button:has-text("Save changes")');
  await page.waitForSelector("#edit-reviewer", { state: "hidden" });
  await page.waitForLoadState("networkidle");

  // ── Step 6: Move to In Review ──
  await page.selectOption('[aria-label="Move issue to status"]', "in_review");
  await page.waitForLoadState("networkidle");

  // ── Step 7: Logout User A ──
  await page.click('button:has-text("Sign out")');
  await page.waitForURL("**/login");

  // ── Step 8: Login as User B (reviewer) ──
  await page.fill("#email", userB.email);
  await page.fill("#password", userB.password);
  await page.click('button:has-text("Sign in")');
  await page.waitForURL("**/issues");

  // ── Step 9: Navigate to the issue ──
  await page.goto(issueUrl);
  await page.waitForLoadState("networkidle");

  // ── Step 10: Close the issue ──
  await page.selectOption('[aria-label="Move issue to status"]', "closed");
  await page.waitForLoadState("networkidle");

  // ── Step 11: Verify comment form is locked (not rendered when closed) ──
  await expect(
    page.locator('textarea[placeholder="Add a comment..."]'),
  ).not.toBeVisible();

  // ── Step 12: Logout User B ──
  await page.click('button:has-text("Sign out")');
  await page.waitForURL("**/login");
});
