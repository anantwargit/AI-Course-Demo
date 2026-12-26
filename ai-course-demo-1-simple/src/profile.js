// The demo profile. There is no login: it starts with these made-up details,
// and any changes are saved only in the visitor's own browser.
export const sampleProfile = {
  name: 'Anant',
  email: 'anant@example.com',
  city: 'Demo City',
  startAgent: 'general',
  appearance: 'light',
  textSize: 'standard',
  showSuggestions: true,
}

const KEY = 'demo-profile'

export function loadProfile() {
  try {
    return { ...sampleProfile, ...JSON.parse(localStorage.getItem(KEY)) }
  } catch {
    return sampleProfile
  }
}

export function saveProfile(profile) {
  try {
    localStorage.setItem(KEY, JSON.stringify(profile))
  } catch {
    // Saving can be blocked, such as in private windows. Changes still apply for now.
  }
}
