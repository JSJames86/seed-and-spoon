/**
 * Unrestricted gift allocation policy (30/60/10).
 *
 * Status: board-approved (confirmed by the Executive Director, Dec. 1, 2026).
 * If the policy changes, update the percentages and status here. The
 * calculator and every page that describes the policy read from this file.
 *
 * This policy applies to UNRESTRICTED gifts only. Gifts given to a specific
 * program or campaign follow the donor's restriction and are never pooled
 * into this model.
 *
 * The percentages describe how unrestricted funds are allocated. They are not
 * a promise that a particular donor's dollars will be traced to particular
 * purchases.
 */

/** 'proposed' | 'board_approved'. Drives the label shown with the calculator. */
export const ALLOCATION_POLICY_STATUS = 'board_approved';

export const ALLOCATION_POLICY_LABELS = {
  proposed: 'Proposed allocation policy (pending board approval)',
  board_approved: 'Board-approved allocation policy',
};

/** Order is display order. Percentages must total exactly 100. */
export const ALLOCATION_CATEGORIES = [
  {
    key: 'food',
    label: 'Direct Food Costs',
    percent: 60,
    plain: 'The food itself: groceries, ingredients, and meal components for the meals children receive.',
  },
  {
    key: 'program_ops',
    label: 'Program Operations & Distribution',
    percent: 30,
    plain:
      'What it takes to get the food to children safely: trays, insulated carriers, packaging, utensils, meal preparation, and the fuel and transportation to deliver it. This is program spending, not general overhead.',
  },
  {
    key: 'reserve',
    label: 'Organizational Reserve',
    percent: 10,
    plain:
      'Savings that keep the program steady: covering unexpected costs and making sure meals don’t stop when something goes wrong.',
  },
];

export const GIFT_PRESETS = [25, 100, 500, 1000, 10000];
