import type { RequestHandler } from 'msw'

// Default handlers shared by the dev mock worker and the test server. The
// holdings ship with @buffett/data, so nothing is mocked yet; add handlers
// here once the data comes from an API.
export const handlers: RequestHandler[] = []
