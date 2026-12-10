import { dealPageEntries, loadPicksData } from '@/lib/deals/picksSnapshot';

export const dynamic = 'force-static';

/** Small id -> page path map so old /picks/deal/?id=<doc id> links can move to the new URL. */
export function GET(): Response {
  const map: Record<string, string> = {};
  for (const e of dealPageEntries(loadPicksData())) map[e.id] = e.path;
  return Response.json(map);
}
