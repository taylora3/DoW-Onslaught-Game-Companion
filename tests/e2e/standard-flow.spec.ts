import { expect, test } from "@playwright/test";
import { closeOverlayIfPresent, markButtons, nextDesktop, startStandardMission } from "./helpers";

test.describe("Standard mission flow", () => {
  test.beforeEach(async ({ page }) => {
    await startStandardMission(page);
  });

  test("uses Action Cards -> Activate -> Repair sequence on assault turn 1", async ({ page }) => {
    await expect(page.getByRole("button", { name: /\[ 01 ACTION CARDS/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /\[ 02 ACTIVATE/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /\[ 03 REPAIR/i })).toBeVisible();

    await expect(page.getByText(/01\s+[—-]\s+ACTION CARDS/i)).toBeVisible();
  });

  test("shows card detail rows and default martial mastery active state", async ({ page }) => {
    await expect(page.getByText(/CERAMITE BREAKTHROUGH/i).first()).toBeVisible();
    await expect(page.getByText(/MARTIAL MASTERY/i).first()).toBeVisible();
    await expect(page.getByText(/Special Action/i).first()).toBeVisible();

    await expect(page.locator("text=ACTIVE")).toHaveCount(4);
  });

  test("activate step starts with ambush protocol and only heroes", async ({ page }) => {
    await nextDesktop(page, "ACTIVATE");

    await expect(page.getByText(/02 — ACTIVATE/i)).toBeVisible();
    await expect(page.getByText(/Ambush protocol/i)).toBeVisible();

    const marks = markButtons(page);
    await expect(marks).toHaveCount(4);
    await expect(page.getByText(/terminate one/i)).toHaveCount(0);
  });

  test("marking an activation toggles to ACTED", async ({ page }) => {
    await nextDesktop(page, "ACTIVATE");

    const xacharusRow = page.getByRole("button", { name: /XACHARUS.*MARK/i });
    await xacharusRow.click();
    await expect(page.getByRole("button", { name: /XACHARUS.*ACTED/i })).toBeVisible();
  });

  test("sidebar wound controls update hero wound total", async ({ page }) => {
    const xacharusTakeWound = page.getByRole("button", { name: /take wound/i }).first();
    await xacharusTakeWound.click({ noWaitAfter: true });

    await expect(page.getByText(/^9\/10$/).first()).toBeVisible();

    const xacharusHeal = page.getByRole("button", { name: /^heal$/i }).first();
    await xacharusHeal.click();
    await expect(page.getByText(/^10\/10$/).first()).toBeVisible();
  });

  test("repair step shows objective tests with hero objective dice", async ({ page }) => {
    await nextDesktop(page, "ACTIVATE");
    await nextDesktop(page, "REPAIR");

    await expect(page.getByText(/03\s+[—-]\s+REPAIR/i)).toBeVisible();
    await expect(page.getByText(/OBJECTIVE TESTS/i)).toBeVisible();

    await expect(page.getByText(/XACHARUS/i)).toBeVisible();
    await expect(page.getByText(/ZAEPHUS/i)).toBeVisible();
    await expect(page.getByText(/BARACHIUS/i)).toBeVisible();
    await expect(page.getByText(/APHRAEL/i)).toBeVisible();
  });

  test("repair vault controls step objective state and support undo", async ({ page }) => {
    await nextDesktop(page, "ACTIVATE");
    await nextDesktop(page, "REPAIR");

    const vault1Inactive = page.getByRole("button", { name: /^1 INACTIVE$/i });
    await vault1Inactive.click();
    await expect(page.getByRole("button", { name: /^1 ACTIVE$/i })).toBeVisible();

    await page.getByRole("button", { name: /^undo$/i }).first().click();
    await expect(page.getByRole("button", { name: /^1 INACTIVE$/i })).toBeVisible();
  });

  test("end turn from repair advances to turn 2 action cards", async ({ page }) => {
    await nextDesktop(page, "ACTIVATE");
    await nextDesktop(page, "REPAIR");

    await closeOverlayIfPresent(page);
    await page.getByRole("button", { name: /END TURN 1/i }).click();

    await expect(page.getByText(/turn 02/i)).toBeVisible();
    await expect(page.getByText(/01\s+[—-]\s+ACTION CARDS/i)).toBeVisible();
  });
});
