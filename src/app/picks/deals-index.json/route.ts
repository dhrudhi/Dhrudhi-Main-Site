import { loadPicksData } from '@/lib/deals/picksSnapshot';

export const dynamic = 'force-static';

/**
 * Lifecycle state for the next scheduled build: which deals were live and when each one
 * dropped out. The next build reads it back from https://dhrudhi.in/picks/deals-index.json.
 */
export function GET(): Response {
  return Response.json(loadPicksData().index);
}
