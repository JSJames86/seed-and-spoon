// The one place the food cost per meal is defined for donor-facing copy.
// $5 is FOOD ONLY. Wherever copy quotes it, add an asterisk and show
// FOOD_COST_NOTE nearby (or use <FoodCostNote />).
export const FOOD_COST_PER_MEAL = 5;

export const FOOD_COST_NOTE =
  '*$5 covers food costs only. Kitchen time, packaging, delivery, and other program costs are separate.';

/** Whole meals of food a dollar amount can fund. Rounds down, so it never overstates. */
export const mealsFundable = (dollars) => Math.floor((Number(dollars) || 0) / FOOD_COST_PER_MEAL);
