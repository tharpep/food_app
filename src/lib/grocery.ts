interface IngredientInput {
  name: string;
  quantity: number;
  unit: string;
  rawText: string;
}

interface GroceryItem {
  name: string;
  totalQuantity: number;
  unit: string;
  rawItems: string[];
  category: string;
  checked: boolean;
}

// Simple unit conversions
const UNIT_CONVERSIONS: Record<string, { base: string; factor: number }> = {
  tsp: { base: "tsp", factor: 1 },
  teaspoon: { base: "tsp", factor: 1 },
  teaspoons: { base: "tsp", factor: 1 },
  tbsp: { base: "tbsp", factor: 1 },
  tablespoon: { base: "tbsp", factor: 1 },
  tablespoons: { base: "tbsp", factor: 1 },
  cup: { base: "cup", factor: 1 },
  cups: { base: "cup", factor: 1 },
  oz: { base: "oz", factor: 1 },
  ounce: { base: "oz", factor: 1 },
  ounces: { base: "oz", factor: 1 },
  lb: { base: "lb", factor: 1 },
  pound: { base: "lb", factor: 1 },
  pounds: { base: "lb", factor: 1 },
  g: { base: "g", factor: 1 },
  gram: { base: "g", factor: 1 },
  grams: { base: "g", factor: 1 },
  kg: { base: "kg", factor: 1 },
  kilogram: { base: "kg", factor: 1 },
  ml: { base: "ml", factor: 1 },
  liter: { base: "liter", factor: 1 },
  whole: { base: "whole", factor: 1 },
  "": { base: "whole", factor: 1 },
  piece: { base: "whole", factor: 1 },
  pieces: { base: "whole", factor: 1 },
};

// Category guessing based on ingredient name
const CATEGORY_KEYWORDS: Record<string, string[]> = {
  Produce: [
    "onion", "garlic", "tomato", "pepper", "lettuce", "spinach", "carrot",
    "potato", "broccoli", "mushroom", "celery", "cucumber", "avocado",
    "lemon", "lime", "orange", "apple", "banana", "berry", "herb",
    "basil", "cilantro", "parsley", "ginger", "jalapeño", "zucchini",
    "squash", "corn", "bean sprout", "cabbage", "kale",
  ],
  Dairy: [
    "milk", "cheese", "butter", "cream", "yogurt", "egg", "sour cream",
    "mozzarella", "parmesan", "cheddar", "ricotta",
  ],
  Meat: [
    "chicken", "beef", "pork", "turkey", "salmon", "shrimp", "fish",
    "bacon", "sausage", "steak", "ground", "lamb", "tuna",
  ],
  Grains: [
    "rice", "pasta", "bread", "flour", "tortilla", "noodle", "oat",
    "quinoa", "couscous", "cereal", "cracker",
  ],
  Pantry: [
    "oil", "vinegar", "sauce", "salt", "pepper", "sugar", "honey",
    "soy sauce", "stock", "broth", "can", "tomato paste", "spice",
    "cumin", "paprika", "oregano", "thyme", "cinnamon", "vanilla",
    "baking", "cocoa", "maple",
  ],
  Canned: [
    "canned", "can of", "diced tomatoes", "beans", "chickpeas", "lentils",
    "coconut milk",
  ],
};

function normalizeUnit(unit: string): string {
  const lower = unit.toLowerCase().trim();
  const conversion = UNIT_CONVERSIONS[lower];
  return conversion ? conversion.base : lower || "whole";
}

function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/s$/, "") // naive depluralize
    .replace(/^(fresh|dried|chopped|diced|minced|sliced|whole|large|medium|small|ripe)\s+/, "");
}

function guessCategory(name: string): string {
  const lower = name.toLowerCase();
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some((kw) => lower.includes(kw))) {
      return category;
    }
  }
  return "Other";
}

export function aggregateGroceryList(
  ingredients: IngredientInput[],
  servingsMultipliers?: Map<string, number>
): GroceryItem[] {
  const grouped = new Map<string, GroceryItem>();

  for (const ing of ingredients) {
    const normalizedName = normalizeName(ing.name);
    const normalizedUnit = normalizeUnit(ing.unit);
    const key = `${normalizedName}|${normalizedUnit}`;

    const multiplier = servingsMultipliers?.get(ing.rawText) ?? 1;
    const scaledQuantity = ing.quantity * multiplier;

    if (grouped.has(key)) {
      const existing = grouped.get(key)!;
      existing.totalQuantity += scaledQuantity;
      existing.rawItems.push(ing.rawText);
    } else {
      grouped.set(key, {
        name: normalizedName,
        totalQuantity: scaledQuantity,
        unit: normalizedUnit,
        rawItems: [ing.rawText],
        category: guessCategory(normalizedName),
        checked: false,
      });
    }
  }

  // Sort by category then name
  return Array.from(grouped.values()).sort((a, b) => {
    if (a.category !== b.category) return a.category.localeCompare(b.category);
    return a.name.localeCompare(b.name);
  });
}

export function groupByCategory(
  items: GroceryItem[]
): Record<string, GroceryItem[]> {
  const groups: Record<string, GroceryItem[]> = {};
  for (const item of items) {
    if (!groups[item.category]) {
      groups[item.category] = [];
    }
    groups[item.category].push(item);
  }
  return groups;
}
