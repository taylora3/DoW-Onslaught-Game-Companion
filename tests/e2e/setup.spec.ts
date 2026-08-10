import { expect, test } from "@playwright/test";
import { gotoApp } from "./helpers";

test.describe("Setup screen", () => {
  test("shows setup controls and default standard launch", async ({ page }) => {
    await gotoApp(page);

    await expect(page.getByText(/Mission parameters/i)).toBeVisible();
    await expect(page.getByText(/Game mode/i)).toBeVisible();
    await expect(page.getByText(/Deck configuration/i)).toBeVisible();
    await expect(page.getByText(/Hostile warband/i)).toBeVisible();
    await expect(page.getByText(/Threat grade/i)).toBeVisible();
    await expect(page.getByText(/Strike squad — 4\/4/i)).toBeVisible();

    await expect(page.getByRole("button", { name: /\+\+ COMMENCE ASSAULT \+\+/i })).toBeEnabled();
  });

  test("requires exactly four heroes before assault can commence", async ({ page }) => {
    await gotoApp(page);

    const xacharus = page.getByRole("button", { name: /JUDICIAR XACHARUS/i });
    await xacharus.click();

    await expect(page.getByText(/Strike squad — 3\/4/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /\+\+ COMMENCE ASSAULT \+\+/i })).toBeDisabled();

    await xacharus.click();
    await expect(page.getByText(/Strike squad — 4\/4/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /\+\+ COMMENCE ASSAULT \+\+/i })).toBeEnabled();
  });

  test("allows switching to horde mode from setup", async ({ page }) => {
    await gotoApp(page);

    await page.getByRole("button", { name: /Horde Survival/i }).click();
    await expect(page.getByRole("button", { name: /\+\+ COMMENCE (HORDE|SURVIVAL) \+\+/i })).toBeVisible();
  });
});
