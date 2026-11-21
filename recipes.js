// Dinner Planner - Recipe Database
// Phase 2: Core Functionality

const recipes = [
  {
    id: "chicken-stir-fry",
    name: { pl: "Smażony kurczak z ryżem", en: "Chicken Stir-Fry with Rice" },
    ingredients: [
      { name: { pl: "pierś z kurczaka", en: "chicken breast" }, amount: 2, unit: "pieces", required: true },
      { name: { pl: "ryż", en: "rice" }, amount: 200, unit: "g", required: true },
      { name: { pl: "pomidor", en: "tomato" }, amount: 2, unit: "pieces", required: false },
      { name: { pl: "cebula", en: "onion" }, amount: 1, unit: "piece", required: false },
      { name: { pl: "czosnek", en: "garlic" }, amount: 2, unit: "cloves", required: false },
      { name: { pl: "sos sojowy", en: "soy sauce" }, amount: 2, unit: "tbsp", required: false },
      { name: { pl: "papryka", en: "bell pepper" }, amount: 1, unit: "piece", required: false }
    ],
    prepTime: 25,
    servings: 2,
    instructions: {
      pl: "Ugotuj ryż. Smaż kurczaka z czosnkiem, cebulą, pomidorami. Dodaj sos sojowy.",
      en: "Cook rice. Stir-fry chicken with garlic, onion, tomatoes. Add soy sauce."
    }
  },
  {
    id: "tomato-pasta",
    name: { pl: "Makaron z pomidorami", en: "Pasta with Tomatoes" },
    ingredients: [
      { name: { pl: "makaron", en: "pasta" }, amount: 200, unit: "g", required: true },
      { name: { pl: "pomidor", en: "tomato" }, amount: 4, unit: "pieces", required: true },
      { name: { pl: "czosnek", en: "garlic" }, amount: 2, unit: "cloves", required: false },
      { name: { pl: "cebula", en: "onion" }, amount: 1, unit: "piece", required: false },
      { name: { pl: "olej", en: "oil" }, amount: 2, unit: "tbsp", required: false }
    ],
    prepTime: 20,
    servings: 2,
    instructions: {
      pl: "Ugotuj makaron. Podsmaż czosnek i cebulę. Dodaj pokrojone pomidory. Wymieszaj z makaronem.",
      en: "Cook pasta. Saute garlic and onion. Add chopped tomatoes. Mix with pasta."
    }
  },
  {
    id: "omelette",
    name: { pl: "Omelet z serem", en: "Cheese Omelette" },
    ingredients: [
      { name: { pl: "jajka", en: "eggs" }, amount: 4, unit: "pieces", required: true },
      { name: { pl: "ser", en: "cheese" }, amount: 100, unit: "g", required: false },
      { name: { pl: "masło", en: "butter" }, amount: 20, unit: "g", required: false },
      { name: { pl: "mleko", en: "milk" }, amount: 50, unit: "ml", required: false }
    ],
    prepTime: 15,
    servings: 2,
    instructions: {
      pl: "Rozbij jajka, dodaj mleko i wymieszaj. Smaż na maśle. Posyp serem.",
      en: "Beat eggs, add milk and mix. Fry in butter. Sprinkle with cheese."
    }
  },
  {
    id: "spaghetti-bolognese",
    name: { pl: "Spaghetti Bolognese", en: "Spaghetti Bolognese" },
    ingredients: [
      { name: { pl: "spaghetti", en: "spaghetti" }, amount: 200, unit: "g", required: true },
      { name: { pl: "mięso mielone", en: "ground beef" }, amount: 250, unit: "g", required: true },
      { name: { pl: "pomidor", en: "tomato" }, amount: 3, unit: "pieces", required: true },
      { name: { pl: "cebula", en: "onion" }, amount: 1, unit: "piece", required: false },
      { name: { pl: "czosnek", en: "garlic" }, amount: 2, unit: "cloves", required: false },
      { name: { pl: "olej", en: "oil" }, amount: 1, unit: "tbsp", required: false }
    ],
    prepTime: 40,
    servings: 2,
    instructions: {
      pl: "Ugotuj spaghetti. Usmaż cebulę i czosnek, dodaj mięso. Dodaj pokrojone pomidory. Połącz z makaronem.",
      en: "Cook spaghetti. Saute onion and garlic, add ground beef. Add chopped tomatoes. Combine with pasta."
    }
  },
  {
    id: "vegetable-soup",
    name: { pl: "Zupa warzywna", en: "Vegetable Soup" },
    ingredients: [
      { name: { pl: "marchew", en: "carrot" }, amount: 2, unit: "pieces", required: true },
      { name: { pl: "ziemniaki", en: "potatoes" }, amount: 2, unit: "pieces", required: true },
      { name: { pl: "cebula", en: "onion" }, amount: 1, unit: "piece", required: true },
      { name: { pl: "pomidor", en: "tomato" }, amount: 2, unit: "pieces", required: false },
      { name: { pl: "seler", en: "celery" }, amount: 1, unit: "stalk", required: false },
      { name: { pl: "olej", en: "oil" }, amount: 1, unit: "tbsp", required: false }
    ],
    prepTime: 30,
    servings: 2,
    instructions: {
      pl: "Pokrój warzywa. Usmaż cebulę, dodaj pozostałe warzywa i wodę. Gotuj przez 20 minut.",
      en: "Chop vegetables. Saute onion, add remaining vegetables and water. Simmer for 20 minutes."
    }
  }
];
