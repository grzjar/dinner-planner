// Dinner Planner - Main JavaScript
// Local recipe matching, saved recipes, shopping list and AI generation
// (all AI calls go through the server proxy; no API keys live in the browser).

// Global variables
let currentLanguage = 'en';
let translations = {};
let currentSuggestions = [];

const STORAGE_KEY = 'dinnerPlanner.savedRecipes';
const LANGUAGE_KEY = 'dinnerPlanner.language';

// ============================================
// TRANSLATIONS
// ============================================

// Load translations from JSON file
async function loadTranslations(lang) {
    try {
        const response = await fetch(`translations/${lang}.json`);
        if (!response.ok) {
            throw new Error(`Failed to load translations: ${response.status}`);
        }
        translations = await response.json();
        currentLanguage = lang;
        localStorage.setItem(LANGUAGE_KEY, lang);
        updateUI();
    } catch (error) {
        console.error("Error loading translations:", error);
        // Fallback to English
        currentLanguage = 'en';
        translations = {
            title: "Dinner Planner",
            ingredientInput: "Enter your ingredients (comma separated):",
            suggestButton: "Suggest Meals",
            generateMore: "Generate More (AI)",
            saveButton: "Save",
            prepTime: "Time",
            missing: "Missing",
            instructions: "Instructions",
            min: "min",
            savedRecipes: "Saved Recipes",
            shoppingList: "Shopping List",
            copy: "Copy",
            copied: "Copied!",
            remove: "Remove",
            servings: "servings",
            optional: "Optional",
            enterIngredients: "Enter at least one ingredient first.",
            generating: "Generating recipes...",
            genError: "AI generation failed. Please try again later.",
            aiProvider: "AI provider",
            loading: "Loading...",
            noResults: "No matching recipes found. Try different ingredients or generate with AI.",
            none: "None"
        };
        updateUI();
    }
}

// Update UI with current translations
function updateUI() {
    const title = document.getElementById('title');
    const ingredientLabel = document.getElementById('ingredientLabel');
    const suggestBtn = document.getElementById('suggestBtn');
    const generateBtn = document.getElementById('generateBtn');
    
    if (title) title.textContent = translations.title || 'Dinner Planner';
    if (ingredientLabel) ingredientLabel.textContent = translations.ingredientInput || 'Enter your ingredients:';
    if (suggestBtn) suggestBtn.textContent = translations.suggestButton || 'Suggest Meals';
    if (generateBtn) generateBtn.textContent = translations.generateMore || 'Generate More (AI)';

    // Re-render results and saved list in the new language
    if (currentSuggestions.length > 0) {
        displaySuggestions(currentSuggestions);
    }
    displaySavedRecipes();
}

// ============================================
// INGREDIENT PARSING
// ============================================

// Parse ingredients from user input (comma-separated)
function parseIngredients(input) {
    if (!input || typeof input !== 'string') {
        return [];
    }
    // Split by comma, remove whitespace, lowercase
    return input.split(',')
        .map(ing => ing.trim().toLowerCase())
        .filter(ing => ing.length > 0);
}

// ============================================
// RECIPE MATCHING ALGORITHM
// ============================================

// Check if a single user ingredient matches a recipe ingredient name (bilingual, substring in both directions)
function matchesName(userIng, name) {
    return userIng === name || (userIng.length >= 3 && name.includes(userIng)) || (name.length >= 3 && userIng.includes(name));
}

// Check if user has a given recipe ingredient
function hasIngredient(userIngredients, ingredient) {
    const plName = ingredient.name.pl.toLowerCase();
    const enName = ingredient.name.en.toLowerCase();
    return userIngredients.some(userIng =>
        matchesName(userIng, plName) || matchesName(userIng, enName)
    );
}

// Check if user has all required ingredients for a recipe
function canMakeRecipe(userIngredients, recipe) {
    const requiredIngredients = recipe.ingredients.filter(ing => ing.required);
    return requiredIngredients.every(ing => hasIngredient(userIngredients, ing));
}

// Calculate ALL missing ingredients for a recipe, required and optional, in current language
function getMissingIngredients(userIngredients, recipe) {
    return recipe.ingredients
        .filter(ing => !hasIngredient(userIngredients, ing))
        .map(ing => ({
            name: currentLanguage === 'pl' ? ing.name.pl : ing.name.en,
            required: ing.required
        }));
}

// Find matching recipes based on user ingredients
function findMatchingRecipes(userIngredients) {
    return recipes
        .filter(recipe => recipe.prepTime <= 60) // Filter by reasonable prep time
        .filter(recipe => canMakeRecipe(userIngredients, recipe))
        .map(recipe => ({
            ...recipe,
            missing: getMissingIngredients(userIngredients, recipe)
        }))
        .sort((a, b) => {
            // Sort by: fewest missing required, then fewest missing optional, then shortest time, then name
            const aReq = a.missing.filter(ing => ing.required).length;
            const bReq = b.missing.filter(ing => ing.required).length;
            if (aReq !== bReq) {
                return aReq - bReq;
            }
            if (a.missing.length !== b.missing.length) {
                return a.missing.length - b.missing.length;
            }
            if (a.prepTime !== b.prepTime) {
                return a.prepTime - b.prepTime;
            }
            return a.name.en.localeCompare(b.name.en);
        })
        .slice(0, 5); // Return top 5
}

// ============================================
// DISPLAY FUNCTIONS
// ============================================

// Show loading state
function showLoading() {
    const container = document.getElementById('suggestions');
    if (container) {
        container.innerHTML = `<div class="loading">${translations.loading || 'Loading...'}</div>`;
    }
}

// Display suggestions on page
function displaySuggestions(suggestions) {
    const container = document.getElementById('suggestions');
    const generateBtn = document.getElementById('generateBtn');

    if (!container) return;
    currentSuggestions = suggestions;

    if (suggestions.length === 0) {
        container.innerHTML = `<p>${translations.noResults || 'No matching recipes found. Try different ingredients or generate with AI.'}</p>`;
        if (generateBtn) generateBtn.style.display = 'inline-block';
        return;
    }

    container.innerHTML = '';
    suggestions.forEach((recipe, index) => {
        const suggestionDiv = document.createElement('div');
        suggestionDiv.className = 'suggestion';

        const missingRequired = recipe.missing.filter(ing => ing.required).map(ing => ing.name);
        const missingOptional = recipe.missing.filter(ing => !ing.required).map(ing => ing.name);

        const missingRequiredText = missingRequired.length === 0
            ? (translations.missing || 'Missing') + ': ' + (translations.none || 'None')
            : (translations.missing || 'Missing') + ': ' + missingRequired.join(', ');
        const missingOptionalText = missingOptional.length > 0
            ? `<br><strong>${translations.optional || 'Optional'}:</strong> ${missingOptional.join(', ')}`
            : '';

        const savedLabel = isRecipeSaved(recipe.id)
            ? (translations.remove || 'Remove')
            : (translations.saveButton || 'Save');

        suggestionDiv.innerHTML = `
            <h3>${index + 1}. ${recipe.name[currentLanguage]}</h3>
            <p><strong>${translations.prepTime || 'Time'}:</strong> ${recipe.prepTime} ${translations.min || 'min'} · ${recipe.servings} ${translations.servings || 'servings'}</p>
            <p><strong><span class="missing">${missingRequiredText}</span></strong>${missingOptionalText}</p>
            <p><strong>${translations.instructions || 'Instructions'}:</strong> ${recipe.instructions[currentLanguage]}</p>
            <button class="save-btn ${isRecipeSaved(recipe.id) ? 'saved' : ''}" data-id="${recipe.id}">${savedLabel}</button>
        `;
        container.appendChild(suggestionDiv);
    });

    if (generateBtn) generateBtn.style.display = 'inline-block';
    displayShoppingList(suggestions);
}

// ============================================
// SAVED RECIPES (localStorage)
// ============================================

// Get saved recipes (full objects) from localStorage
function getSavedRecipes() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        // Older format stored plain ids; convert them to full recipes
        return saved.map(item =>
            typeof item === 'string'
                ? recipes.find(recipe => recipe.id === item)
                : item
        ).filter(recipe => recipe);
    } catch (error) {
        return [];
    }
}

// Check if a recipe is saved
function isRecipeSaved(id) {
    return getSavedRecipes().some(recipe => recipe.id === id);
}

// Toggle a recipe in saved list
function toggleSavedRecipe(id) {
    const saved = getSavedRecipes();
    const index = saved.findIndex(recipe => recipe.id === id);
    if (index === -1) {
        const recipe = recipes.find(r => r.id === id) || currentSuggestions.find(r => r.id === id);
        if (recipe) {
            // Strip computed missing array before persisting
            const { missing, ...cleanRecipe } = recipe;
            saved.push(cleanRecipe);
        }
    } else {
        saved.splice(index, 1);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    displaySuggestions(currentSuggestions);
    displaySavedRecipes();
}

// Display saved recipes section
function displaySavedRecipes() {
    const container = document.getElementById('savedRecipes');
    if (!container) return;

    const savedRecipes = getSavedRecipes();
    if (savedRecipes.length === 0) {
        container.innerHTML = '';
        container.style.display = 'none';
        return;
    }

    container.style.display = 'block';
    container.innerHTML = `<h2>${translations.savedRecipes || 'Saved Recipes'}</h2>`;
    savedRecipes.forEach(recipe => {
        const div = document.createElement('div');
        div.className = 'suggestion';
        div.innerHTML = `
            <h3>${recipe.name[currentLanguage]}</h3>
            <p><strong>${translations.prepTime || 'Time'}:</strong> ${recipe.prepTime} ${translations.min || 'min'}</p>
            <p><strong>${translations.instructions || 'Instructions'}:</strong> ${recipe.instructions[currentLanguage]}</p>
            <button class="save-btn saved" data-id="${recipe.id}">${translations.remove || 'Remove'}</button>
        `;
        container.appendChild(div);
    });
}

// ============================================
// SHOPPING LIST
// ============================================

// Build deduplicated missing ingredients from suggestions (required first)
function buildShoppingList(suggestions) {
    const items = [];
    suggestions.forEach(recipe => {
        recipe.missing
            .sort((a, b) => (b.required ? 1 : 0) - (a.required ? 1 : 0))
            .forEach(ing => {
                if (!items.includes(ing.name)) {
                    items.push(ing.name);
                }
            });
    });
    return items;
}

// Display shopping list section with copy button
function displayShoppingList(suggestions) {
    const container = document.getElementById('shoppingList');
    if (!container) return;

    const items = buildShoppingList(suggestions);
    if (items.length === 0) {
        container.innerHTML = '';
        container.style.display = 'none';
        return;
    }

    container.style.display = 'block';
    container.innerHTML = `
        <h2>${translations.shoppingList || 'Shopping List'}</h2>
        <ul>${items.map(item => `<li>${item}</li>`).join('')}</ul>
        <button class="copy-btn" id="copyShoppingList">${translations.copy || 'Copy'}</button>
    `;
    copyShoppingList(items);
}

// Wire copy button for the shopping list
function copyShoppingList(items) {
    const copyBtn = document.getElementById('copyShoppingList');
    if (!copyBtn) return;
    copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(items.map(item => `- ${item}`).join('\n')).then(() => {
            copyBtn.textContent = translations.copied || 'Copied!';
            setTimeout(() => {
                copyBtn.textContent = translations.copy || 'Copy';
            }, 1500);
        });
    });
}

// ============================================
// AI GENERATION (via server proxy)
// ============================================

// Load which AI providers the server offers and fill the dropdown
async function loadProviders() {
    const select = document.getElementById('aiProvider');
    const generateBtn = document.getElementById('generateBtn');
    if (!select) return;

    try {
        const response = await fetch('/api/providers');
        if (!response.ok) throw new Error(`Failed to load providers: ${response.status}`);
        const data = await response.json();

        if (!Array.isArray(data.providers) || data.providers.length === 0) {
            // No provider configured server-side: hide the AI features entirely
            if (generateBtn) generateBtn.style.display = 'none';
            return;
        }

        data.providers.forEach(provider => {
            const option = document.createElement('option');
            option.value = provider.id;
            option.textContent = provider.label;
            select.appendChild(option);
        });
        select.title = translations.aiProvider || 'AI provider';
        select.style.display = 'inline-block';
    } catch (error) {
        console.error('Could not load AI providers:', error);
        if (generateBtn) generateBtn.style.display = 'none';
    }
}

// Ask the server proxy to generate recipes matching the user's ingredients
async function generateRecipes() {
    const container = document.getElementById('suggestions');
    const generateBtn = document.getElementById('generateBtn');
    const input = document.getElementById('ingredients').value;
    const userIngredients = parseIngredients(input);

    if (userIngredients.length === 0) {
        currentSuggestions = [];
        if (container) container.innerHTML = `<p>${translations.enterIngredients || 'Enter at least one ingredient first.'}</p>`;
        return;
    }

    if (container) container.innerHTML = `<div class="loading">${translations.generating || 'Generating recipes...'}</div>`;
    if (generateBtn) generateBtn.disabled = true;

    try {
        const select = document.getElementById('aiProvider');
        const provider = select && select.value ? select.value : undefined;
        const generated = await requestGeneratedRecipes(userIngredients, provider);
        const enriched = generated.map(recipe => ({
            ...recipe,
            missing: getMissingIngredients(userIngredients, recipe)
        }));
        displaySuggestions(enriched);
    } catch (error) {
        console.error('AI generation failed:', error);
        if (container) {
            container.innerHTML = `<p class="missing">${translations.genError || 'AI generation failed. Check your API key and try again.'}</p>`;
        }
    } finally {
        if (generateBtn) generateBtn.disabled = false;
    }
}

// Send ingredients (and the chosen provider) to the server proxy; API keys stay on the server
async function requestGeneratedRecipes(userIngredients, provider) {
    const response = await fetch('/api/generate-recipes', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ ingredients: userIngredients, provider })
    });

    if (!response.ok) {
        throw new Error(`Recipe generation error: ${response.status}`);
    }

    const data = await response.json();
    return data.recipes;
}

// ============================================
// EVENT LISTENERS
// ============================================

// Connect suggest button
function initEventListeners() {
    const suggestBtn = document.getElementById('suggestBtn');
    const generateBtn = document.getElementById('generateBtn');
    const langPlBtn = document.getElementById('langPl');
    const langEnBtn = document.getElementById('langEn');

    if (generateBtn) {
        generateBtn.addEventListener('click', generateRecipes);
    }

    if (suggestBtn) {
        suggestBtn.addEventListener('click', () => {
            const container = document.getElementById('suggestions');
            const input = document.getElementById('ingredients').value;
            const userIngredients = parseIngredients(input);

            if (userIngredients.length === 0) {
                currentSuggestions = [];
                if (container) container.innerHTML = `<p>${translations.enterIngredients || 'Enter at least one ingredient first.'}</p>`;
                return;
            }

            showLoading();
            const suggestions = findMatchingRecipes(userIngredients);
            displaySuggestions(suggestions);
        });
    }

    // Handle Save/Remove buttons in suggestions and saved list (event delegation)
    const suggestionsContainer = document.getElementById('suggestions');
    const savedContainer = document.getElementById('savedRecipes');
    [suggestionsContainer, savedContainer].forEach(container => {
        if (container) {
            container.addEventListener('click', (e) => {
                const btn = e.target.closest('.save-btn');
                if (btn && btn.dataset.id) {
                    toggleSavedRecipe(btn.dataset.id);
                }
            });
        }
    });
    
    if (langPlBtn) {
        langPlBtn.addEventListener('click', () => loadTranslations('pl'));
    }
    
    if (langEnBtn) {
        langEnBtn.addEventListener('click', () => loadTranslations('en'));
    }
    
    // Allow Enter key to trigger suggestion
    const inputField = document.getElementById('ingredients');
    if (inputField) {
        inputField.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                suggestBtn.click();
            }
        });
    }
}

// ============================================
// INITIALIZATION
// ============================================

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Start in the remembered language, else the page language (pl), else English
    const savedLang = localStorage.getItem(LANGUAGE_KEY) || document.documentElement.lang || 'en';
    loadTranslations(savedLang === 'pl' ? 'pl' : 'en');
    initEventListeners();
    loadProviders();
    displaySavedRecipes();
});
