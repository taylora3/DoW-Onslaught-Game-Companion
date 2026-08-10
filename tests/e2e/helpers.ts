import { expect, type Locator, type Page } from "@playwright/test";

export const APP_PATH = process.env.E2E_APP_PATH ?? "/dist/onslaught-runner-v1.html";

export async function gotoApp(page: Page): Promise<void> {
  await page.goto(APP_PATH);
  await expect(page.getByRole("heading", { name: "ONSLAUGHT" })).toBeVisible();
}

export async function closeOverlayIfPresent(page: Page): Promise<void> {
  const closeButton = page.getByRole("button", { name: /^close$/i });
  if (await closeButton.count()) {
    await closeButton.click();
  }
}

export async function startStandardMission(page: Page): Promise<void> {
  await gotoApp(page);
  const commence = page.getByRole("button", { name: /\+\+ COMMENCE ASSAULT \+\+/i });

  for (let i = 0; i < 2; i++) {
    await commence.click({ noWaitAfter: true });
    await closeOverlayIfPresent(page);
    if (await page.getByText(/01\s+[—-]\s+ACTION CARDS/i).isVisible()) {
      return;
    }
  }

  await expect(page.getByText(/01\s+[—-]\s+ACTION CARDS/i)).toBeVisible();
}

export async function nextDesktop(page: Page, nextLabel: string): Promise<void> {
  await closeOverlayIfPresent(page);
  const next = page.getByRole("button", { name: new RegExp(`NEXT:\\s*${nextLabel}(?:\\s*▸)?$`, "i") }).first();
  await expect(next).toBeVisible();
  await next.click({ noWaitAfter: true });
}

export function markButtons(page: Page): Locator {
  return page.locator("button", { hasText: "MARK" });
}
