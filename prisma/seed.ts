import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Create a demo user
  const passwordHash = await hash("password123", 12);
  const user = await prisma.user.upsert({
    where: { email: "demo@mealmate.app" },
    update: {},
    create: {
      email: "demo@mealmate.app",
      passwordHash,
      displayName: "Demo User",
      dietaryPreferences: JSON.stringify({
        vegetarian: false,
        allergies: [],
      }),
    },
  });

  console.log("Created demo user:", user.email);

  // Create some starter recipes
  const recipes = [
    {
      title: "Classic Spaghetti Bolognese",
      description:
        "A hearty Italian classic with rich meat sauce and al dente pasta.",
      prepTimeMinutes: 15,
      cookTimeMinutes: 45,
      servings: 4,
      instructions: [
        "Cook spaghetti according to package directions.",
        "Brown ground beef in a large skillet over medium-high heat.",
        "Add diced onion and garlic, cook until softened.",
        "Add crushed tomatoes, tomato paste, Italian seasoning, salt, and pepper.",
        "Simmer for 30 minutes, stirring occasionally.",
        "Serve sauce over spaghetti with grated Parmesan.",
      ],
      tags: ["italian", "dinner", "pasta", "comfort food"],
      ingredients: [
        { name: "spaghetti", quantity: 1, unit: "lb", rawText: "1 lb spaghetti" },
        { name: "ground beef", quantity: 1, unit: "lb", rawText: "1 lb ground beef" },
        { name: "onion", quantity: 1, unit: "whole", rawText: "1 medium onion, diced" },
        { name: "garlic", quantity: 3, unit: "whole", rawText: "3 cloves garlic, minced" },
        { name: "crushed tomatoes", quantity: 28, unit: "oz", rawText: "28 oz can crushed tomatoes" },
        { name: "tomato paste", quantity: 2, unit: "tbsp", rawText: "2 tbsp tomato paste" },
        { name: "Italian seasoning", quantity: 1, unit: "tbsp", rawText: "1 tbsp Italian seasoning" },
        { name: "parmesan cheese", quantity: 0.5, unit: "cup", rawText: "1/2 cup grated Parmesan" },
      ],
    },
    {
      title: "Chicken Stir-Fry",
      description:
        "Quick and colorful stir-fry with tender chicken and crisp vegetables.",
      prepTimeMinutes: 10,
      cookTimeMinutes: 15,
      servings: 3,
      instructions: [
        "Slice chicken breast into thin strips.",
        "Heat oil in a wok or large skillet over high heat.",
        "Cook chicken until golden, about 5 minutes. Remove and set aside.",
        "Add bell peppers, broccoli, and snap peas. Stir-fry 3 minutes.",
        "Return chicken to wok. Add soy sauce, ginger, and garlic.",
        "Cook 2 more minutes. Serve over rice.",
      ],
      tags: ["asian", "dinner", "quick", "healthy"],
      ingredients: [
        { name: "chicken breast", quantity: 1, unit: "lb", rawText: "1 lb chicken breast" },
        { name: "bell pepper", quantity: 2, unit: "whole", rawText: "2 bell peppers, sliced" },
        { name: "broccoli", quantity: 2, unit: "cup", rawText: "2 cups broccoli florets" },
        { name: "snap peas", quantity: 1, unit: "cup", rawText: "1 cup snap peas" },
        { name: "soy sauce", quantity: 3, unit: "tbsp", rawText: "3 tbsp soy sauce" },
        { name: "ginger", quantity: 1, unit: "tbsp", rawText: "1 tbsp fresh ginger, minced" },
        { name: "garlic", quantity: 2, unit: "whole", rawText: "2 cloves garlic, minced" },
        { name: "vegetable oil", quantity: 2, unit: "tbsp", rawText: "2 tbsp vegetable oil" },
        { name: "rice", quantity: 2, unit: "cup", rawText: "2 cups cooked rice" },
      ],
    },
    {
      title: "Overnight Oats",
      description:
        "Easy no-cook breakfast that you prepare the night before.",
      prepTimeMinutes: 5,
      cookTimeMinutes: 0,
      servings: 1,
      instructions: [
        "Combine oats, milk, yogurt, and chia seeds in a jar.",
        "Stir well, cover, and refrigerate overnight (or at least 4 hours).",
        "In the morning, top with fresh berries, banana, and a drizzle of honey.",
      ],
      tags: ["breakfast", "quick", "healthy", "meal prep"],
      ingredients: [
        { name: "rolled oats", quantity: 0.5, unit: "cup", rawText: "1/2 cup rolled oats" },
        { name: "milk", quantity: 0.5, unit: "cup", rawText: "1/2 cup milk" },
        { name: "yogurt", quantity: 0.25, unit: "cup", rawText: "1/4 cup Greek yogurt" },
        { name: "chia seeds", quantity: 1, unit: "tbsp", rawText: "1 tbsp chia seeds" },
        { name: "berries", quantity: 0.5, unit: "cup", rawText: "1/2 cup mixed berries" },
        { name: "banana", quantity: 0.5, unit: "whole", rawText: "1/2 banana, sliced" },
        { name: "honey", quantity: 1, unit: "tsp", rawText: "1 tsp honey" },
      ],
    },
    {
      title: "Greek Salad",
      description:
        "Fresh and vibrant Mediterranean salad with crisp vegetables and tangy feta.",
      prepTimeMinutes: 15,
      cookTimeMinutes: 0,
      servings: 2,
      instructions: [
        "Chop cucumber, tomatoes, red onion, and bell pepper into bite-sized pieces.",
        "Add Kalamata olives and cubed feta cheese.",
        "Drizzle with olive oil and red wine vinegar.",
        "Season with oregano, salt, and pepper. Toss gently.",
      ],
      tags: ["mediterranean", "lunch", "salad", "healthy", "vegetarian"],
      ingredients: [
        { name: "cucumber", quantity: 1, unit: "whole", rawText: "1 large cucumber, chopped" },
        { name: "tomato", quantity: 2, unit: "whole", rawText: "2 large tomatoes, chopped" },
        { name: "red onion", quantity: 0.5, unit: "whole", rawText: "1/2 red onion, thinly sliced" },
        { name: "bell pepper", quantity: 1, unit: "whole", rawText: "1 green bell pepper, chopped" },
        { name: "kalamata olives", quantity: 0.5, unit: "cup", rawText: "1/2 cup Kalamata olives" },
        { name: "feta cheese", quantity: 4, unit: "oz", rawText: "4 oz feta cheese, cubed" },
        { name: "olive oil", quantity: 3, unit: "tbsp", rawText: "3 tbsp extra virgin olive oil" },
        { name: "red wine vinegar", quantity: 1, unit: "tbsp", rawText: "1 tbsp red wine vinegar" },
        { name: "oregano", quantity: 1, unit: "tsp", rawText: "1 tsp dried oregano" },
      ],
    },
    {
      title: "Black Bean Tacos",
      description:
        "Quick vegetarian tacos loaded with seasoned black beans and fresh toppings.",
      prepTimeMinutes: 10,
      cookTimeMinutes: 10,
      servings: 4,
      instructions: [
        "Heat black beans in a skillet with cumin, chili powder, and garlic powder.",
        "Warm tortillas in a dry skillet or microwave.",
        "Fill tortillas with seasoned black beans.",
        "Top with diced avocado, salsa, shredded lettuce, and lime juice.",
      ],
      tags: ["mexican", "dinner", "vegetarian", "quick"],
      ingredients: [
        { name: "black beans", quantity: 15, unit: "oz", rawText: "15 oz can black beans, drained" },
        { name: "corn tortillas", quantity: 8, unit: "whole", rawText: "8 small corn tortillas" },
        { name: "avocado", quantity: 1, unit: "whole", rawText: "1 ripe avocado, diced" },
        { name: "salsa", quantity: 0.5, unit: "cup", rawText: "1/2 cup salsa" },
        { name: "lettuce", quantity: 1, unit: "cup", rawText: "1 cup shredded lettuce" },
        { name: "lime", quantity: 1, unit: "whole", rawText: "1 lime, cut into wedges" },
        { name: "cumin", quantity: 1, unit: "tsp", rawText: "1 tsp ground cumin" },
        { name: "chili powder", quantity: 0.5, unit: "tsp", rawText: "1/2 tsp chili powder" },
      ],
    },
  ];

  for (const recipeData of recipes) {
    const { ingredients, ...recipe } = recipeData;
    await prisma.recipe.create({
      data: {
        ...recipe,
        instructions: JSON.stringify(recipe.instructions),
        tags: JSON.stringify(recipe.tags),
        createdBy: user.id,
        ingredients: {
          create: ingredients,
        },
      },
    });
  }

  console.log(`Created ${recipes.length} starter recipes`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
