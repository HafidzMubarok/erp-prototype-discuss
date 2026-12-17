/**
 * The prototype's fixed "now". Mock data and relative dates are written against this moment
 * instead of the real clock, so every render (server, browser, screenshot) shows the same thing.
 */
export const MOCK_NOW = new Date("2026-12-17T10:00:00+07:00")

/** Month (1–12) and year of {@link MOCK_NOW} in Jakarta time. */
export const MOCK_MONTH = 12
export const MOCK_YEAR = 2026
