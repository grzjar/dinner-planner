// Dinner Planner - Recipe Database
// Built-in recipes used by the local "Suggest Meals" matching; each name,
// ingredient name and instruction text has Polish ("pl") and English ("en") variants.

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
  },
  {
    id: "scrambled-eggs",
    name: { pl: "Jajecznica", en: "Scrambled Eggs" },
    ingredients: [
      { name: { pl: "jajka", en: "eggs" }, amount: 3, unit: "pieces", required: true },
      { name: { pl: "masło", en: "butter" }, amount: 15, unit: "g", required: false },
      { name: { pl: "mleko", en: "milk" }, amount: 30, unit: "ml", required: false },
      { name: { pl: "szczypiorek", en: "chives" }, amount: 1, unit: "tbsp", required: false }
    ],
    prepTime: 10,
    servings: 1,
    instructions: {
      pl: "Roztrzep jajka z mlekiem. Smaż na maśle na małym ogniu, mieszając. Dopraw solą i posyp szczypiorkiem.",
      en: "Beat eggs with milk. Fry on low heat, stirring. Season with salt and sprinkle with chives."
    }
  },
  {
    id: "pancakes",
    name: { pl: "Naleśniki", en: "Pancakes" },
    ingredients: [
      { name: { pl: "mąka", en: "flour" }, amount: 200, unit: "g", required: true },
      { name: { pl: "mleko", en: "milk" }, amount: 300, unit: "ml", required: true },
      { name: { pl: "jajka", en: "eggs" }, amount: 2, unit: "pieces", required: true },
      { name: { pl: "cukier", en: "sugar" }, amount: 1, unit: "tbsp", required: false },
      { name: { pl: "olej", en: "oil" }, amount: 2, unit: "tbsp", required: false }
    ],
    prepTime: 25,
    servings: 4,
    instructions: {
      pl: "Wymieszaj mąkę, mleko, jajka i cukier na gładkie ciasto. Smaż cienkie naleśniki na rozgrzanej patelni.",
      en: "Mix flour, milk, eggs and sugar into a smooth batter. Fry thin pancakes on a hot pan."
    }
  },
  {
    id: "fried-rice",
    name: { pl: "Smażony ryż", en: "Fried Rice" },
    ingredients: [
      { name: { pl: "ryż", en: "rice" }, amount: 200, unit: "g", required: true },
      { name: { pl: "jajka", en: "eggs" }, amount: 2, unit: "pieces", required: true },
      { name: { pl: "cebula", en: "onion" }, amount: 1, unit: "piece", required: false },
      { name: { pl: "marchew", en: "carrot" }, amount: 1, unit: "piece", required: false },
      { name: { pl: "sos sojowy", en: "soy sauce" }, amount: 2, unit: "tbsp", required: false }
    ],
    prepTime: 20,
    servings: 2,
    instructions: {
      pl: "Ugotuj ryż. Usmaż jajka, dodaj posiekaną cebulę i marchew. Wymieszaj z ryżem i sosem sojowym.",
      en: "Cook rice. Scramble eggs, add chopped onion and carrot. Mix with rice and soy sauce."
    }
  },
  {
    id: "potato-pancakes",
    name: { pl: "Placki ziemniaczane", en: "Potato Pancakes" },
    ingredients: [
      { name: { pl: "ziemniaki", en: "potatoes" }, amount: 500, unit: "g", required: true },
      { name: { pl: "cebula", en: "onion" }, amount: 1, unit: "piece", required: true },
      { name: { pl: "jajka", en: "eggs" }, amount: 1, unit: "piece", required: true },
      { name: { pl: "mąka", en: "flour" }, amount: 2, unit: "tbsp", required: false }
    ],
    prepTime: 30,
    servings: 2,
    instructions: {
      pl: "Zetrzyj ziemniaki i cebulę, odciśnij sok. Wymieszaj z jajkiem i mąką. Smaż cienkie placki na złoto.",
      en: "Grate potatoes and onion, squeeze out the juice. Mix with egg and flour. Fry thin pancakes until golden."
    }
  },
  {
    id: "cheese-toast",
    name: { pl: "Tosty z serem", en: "Cheese Toast" },
    ingredients: [
      { name: { pl: "chleb", en: "bread" }, amount: 2, unit: "slices", required: true },
      { name: { pl: "ser", en: "cheese" }, amount: 60, unit: "g", required: true },
      { name: { pl: "masło", en: "butter" }, amount: 10, unit: "g", required: false }
    ],
    prepTime: 10,
    servings: 1,
    instructions: {
      pl: "Posmaruj chleb masłem, ułóż ser, złóż i opiecz w tosterze lub na patelni.",
      en: "Butter the bread, add cheese, close and toast in a toaster or on a pan."
    }
  },
  {
    id: "greek-salad",
    name: { pl: "Sałatka grecka", en: "Greek Salad" },
    ingredients: [
      { name: { pl: "pomidor", en: "tomato" }, amount: 2, unit: "pieces", required: true },
      { name: { pl: "ogórek", en: "cucumber" }, amount: 1, unit: "piece", required: true },
      { name: { pl: "cebula", en: "onion" }, amount: 1, unit: "piece", required: false },
      { name: { pl: "ser feta", en: "feta cheese" }, amount: 100, unit: "g", required: false },
      { name: { pl: "oliwa", en: "olive oil" }, amount: 2, unit: "tbsp", required: false }
    ],
    prepTime: 15,
    servings: 2,
    instructions: {
      pl: "Pokrój pomidory, ogórka i cebulę. Wymieszaj z fetą i oliwą, dopraw oregano.",
      en: "Chop tomatoes, cucumber and onion. Mix with feta and olive oil, season with oregano."
    }
  },
  {
    id: "mushroom-pasta",
    name: { pl: "Makaron z grzybami", en: "Mushroom Pasta" },
    ingredients: [
      { name: { pl: "makaron", en: "pasta" }, amount: 200, unit: "g", required: true },
      { name: { pl: "pieczarki", en: "mushrooms" }, amount: 250, unit: "g", required: true },
      { name: { pl: "śmietana", en: "cream" }, amount: 150, unit: "ml", required: false },
      { name: { pl: "cebula", en: "onion" }, amount: 1, unit: "piece", required: false },
      { name: { pl: "czosnek", en: "garlic" }, amount: 2, unit: "cloves", required: false }
    ],
    prepTime: 25,
    servings: 2,
    instructions: {
      pl: "Ugotuj makaron. Podsmaż cebulę, czosnek i pieczarki. Dodaj śmietanę i wymieszaj z makaronem.",
      en: "Cook pasta. Saute onion, garlic and mushrooms. Add cream and mix with pasta."
    }
  },
  {
    id: "grilled-chicken",
    name: { pl: "Pieczeni kurczak z warzywami", en: "Roasted Chicken with Vegetables" },
    ingredients: [
      { name: { pl: "pierś z kurczaka", en: "chicken breast" }, amount: 2, unit: "pieces", required: true },
      { name: { pl: "papryka", en: "bell pepper" }, amount: 1, unit: "piece", required: false },
      { name: { pl: "cukinia", en: "zucchini" }, amount: 1, unit: "piece", required: false },
      { name: { pl: "oliwa", en: "olive oil" }, amount: 2, unit: "tbsp", required: false },
      { name: { pl: "czosnek", en: "garlic" }, amount: 2, unit: "cloves", required: false }
    ],
    prepTime: 35,
    servings: 2,
    instructions: {
      pl: "Rozgrzej piekarnik do 200°C. Ułóż kurczaka i warzywa na blasze, skrop oliwą i piecz 25 minut.",
      en: "Preheat the oven to 200°C. Place chicken and vegetables on a tray, drizzle with oil and bake for 25 minutes."
    }
  },
  {
    id: "tomato-soup",
    name: { pl: "Zupa pomidorowa", en: "Tomato Soup" },
    ingredients: [
      { name: { pl: "pomidor", en: "tomato" }, amount: 5, unit: "pieces", required: true },
      { name: { pl: "cebula", en: "onion" }, amount: 1, unit: "piece", required: false },
      { name: { pl: "czosnek", en: "garlic" }, amount: 2, unit: "cloves", required: false },
      { name: { pl: "bulion", en: "broth" }, amount: 500, unit: "ml", required: false },
      { name: { pl: "śmietana", en: "cream" }, amount: 50, unit: "ml", required: false }
    ],
    prepTime: 30,
    servings: 2,
    instructions: {
      pl: "Podsmaż cebulę i czosnek, dodaj pomidory i bulion. Gotuj 15 minut, zmiksuj, dodaj śmietanę.",
      en: "Saute onion and garlic, add tomatoes and broth. Simmer for 15 minutes, blend, stir in cream."
    }
  }
];