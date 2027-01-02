import { FOOD_COST_NOTE } from '@/data/foodCost';

/** Footnote for any page that quotes the $5 food cost with an asterisk. */
export default function FoodCostNote({ className = 'text-sm text-gray-600' }) {
  return <p className={className}>{FOOD_COST_NOTE}</p>;
}
