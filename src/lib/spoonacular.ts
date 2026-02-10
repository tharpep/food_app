const API_BASE = "https://api.spoonacular.com";
const API_KEY = process.env.SPOONACULAR_API_KEY;

export interface SpoonacularRecipe {
  id: number;
  title: string;
  image: string;
  imageType: string;
  readyInMinutes: number;
  servings: number;
  sourceUrl: string;
  summary: string;
  instructions: string;
  analyzedInstructions: {
    steps: {
      number: number;
      step: string;
    }[];
  }[];
  extendedIngredients: {
    id: number;
    name: string;
    amount: number;
    unit: string;
    original: string;
  }[];
  cuisines: string[];
  dishTypes: string[];
  diets: string[];
}

export interface SpoonacularSearchResult {
  results: {
    id: number;
    title: string;
    image: string;
    imageType: string;
  }[];
  offset: number;
  number: number;
  totalResults: number;
}

async function spoonacularFetch<T>(
  endpoint: string,
  params: Record<string, string> = {}
): Promise<T> {
  if (!API_KEY) {
    throw new Error("SPOONACULAR_API_KEY is not configured");
  }

  const url = new URL(`${API_BASE}${endpoint}`);
  url.searchParams.set("apiKey", API_KEY);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error(
      `Spoonacular API error: ${response.status} ${response.statusText}`
    );
  }

  return response.json();
}

export async function searchRecipes(
  query: string,
  options: {
    offset?: number;
    number?: number;
    cuisine?: string;
    diet?: string;
    maxReadyTime?: number;
  } = {}
): Promise<SpoonacularSearchResult> {
  const params: Record<string, string> = {
    query,
    offset: String(options.offset ?? 0),
    number: String(options.number ?? 12),
  };

  if (options.cuisine) params.cuisine = options.cuisine;
  if (options.diet) params.diet = options.diet;
  if (options.maxReadyTime)
    params.maxReadyTime = String(options.maxReadyTime);

  return spoonacularFetch<SpoonacularSearchResult>(
    "/recipes/complexSearch",
    params
  );
}

export async function getRecipeById(
  id: number
): Promise<SpoonacularRecipe> {
  return spoonacularFetch<SpoonacularRecipe>(
    `/recipes/${id}/information`
  );
}

export async function getRecipesBulk(
  ids: number[]
): Promise<SpoonacularRecipe[]> {
  return spoonacularFetch<SpoonacularRecipe[]>(
    "/recipes/informationBulk",
    { ids: ids.join(",") }
  );
}
