import { expect, test } from '@playwright/test'

test('landing page shows the AgentClinic hero and CTAs', async ({ page }) => {
  await page.goto('/')

  await expect(page).toHaveTitle(/AgentClinic/)

  const heading = page.getByRole('heading', {
    level: 1,
    name: /wellness clinic for AI agents/i,
  })
  await expect(heading).toBeVisible()

  // CTAs render as <a role="button">; match by text and assert the href
  // so we cover both the navigation intent and the rendered DOM.
  const signIn = page.getByText('Sign in', { exact: true }).last()
  await expect(signIn).toHaveAttribute('href', '/sign-in')

  const browseTherapies = page.getByText('Browse therapies', { exact: true })
  await expect(browseTherapies).toHaveAttribute('href', '/therapies')
})
