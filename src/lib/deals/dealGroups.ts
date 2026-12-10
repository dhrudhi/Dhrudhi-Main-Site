/**
 * Visitor-facing category groups. The collector assigns finer categories; Picks is not a full
 * store, so they are folded into a few easily recognised groups. Anything unknown goes to "More".
 */
export const DEAL_GROUPS = [
  'Electronics',
  'Fashion',
  'Footwear',
  'Home & Kitchen',
  'Kids',
  'More',
] as const;

export type DealGroup = (typeof DEAL_GROUPS)[number];

const GROUP_BY_CATEGORY: Record<string, DealGroup> = {
  electronics: 'Electronics',
  'electronics & audio': 'Electronics',
  'computers & storage': 'Electronics',
  'smartwatches & wearables': 'Electronics',
  'apparel & fashion': 'Fashion',
  fashion: 'Fashion',
  innerwear: 'Fashion',
  'bags & luggage': 'Fashion',
  footwear: 'Footwear',
  'home & kitchen': 'Home & Kitchen',
  'kitchen & home': 'Home & Kitchen',
  kids: 'Kids',
};

export function groupForCategory(category: string | null | undefined): DealGroup {
  if (!category) return 'More';
  return GROUP_BY_CATEGORY[category.trim().toLowerCase()] ?? 'More';
}
