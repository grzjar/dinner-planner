// Dinner Planner - Main JavaScript
// Phase 2: Core Functionality

// Global variables
let currentLanguage = 'en';
let translations = {};
let currentSuggestions = [];

const STORAGE_KEY = 'dinnerPlanner.savedRecipes';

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
        updateUI();
        console.log(`Translations loaded: ${lang}`);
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
            servings: "servings"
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

// Check if user has all required ingredients for a recipe (bilingual support)
function canMakeRecipe(userIngredients, recipe) {
    const requiredIngredients = recipe.ingredients
        .filter(ing => ing.required);
    
    return requiredIngredients.every(requiredIng => {
        const plName = requiredIng.name.pl.toLowerCase();
        const enName = requiredIng.name.en.toLowerCase();
        return userIngredients.some(userIng =>
            userIng.includes(plName) || plName.includes(userIng) ||
            userIng.includes(enName) || enName.includes(userIng)
        );
    });
}

// Calculate missing ingredients for a recipe (bilingual support)
function getMissingIngredients(userIngredients, recipe) {
    return recipe.ingredients
        .filter(ing => ing.required)
        .filter(ing => {
            const plName = ing.name.pl.toLowerCase();
            const enName = ing.name.en.toLowerCase();
            return !userIngredients.some(userIng =>
                userIng.includes(plName) || plName.includes(userIng) ||
                userIng.includes(enName) || enName.includes(userIng)
            );
        })
        .map(ing => currentLanguage === 'pl' ? ing.name.pl : ing.name.en);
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
            // Sort by: fewest missing, then shortest time, then name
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
        container.innerHTML = '<div class="loading">Loading...</div>';
    }
}

// Display suggestions on page
function displaySuggestions(suggestions) {
    const container = document.getElementById('suggestions');
    const generateBtn = document.getElementById('generateBtn');

    if (!container) return;
    currentSuggestions = suggestions;

    if (suggestions.length === 0) {
        container.innerHTML = '<p>No matching recipes found. Try different ingredients or generate with AI.</p>';
        if (generateBtn) generateBtn.style.display = 'inline-block';
        return;
    }

    container.innerHTML = '';
    suggestions.forEach((recipe, index) => {
        const suggestionDiv = document.createElement('div');
        suggestionDiv.className = 'suggestion';

        const missingText = recipe.missing.length === 0
            ? (translations.missing ? translations.missing + ': None' : 'None')
            : (translations.missing ? translations.missing + ': ' + recipe.missing.join(', ') : recipe.missing.join(', '));

        const savedLabel = isRecipeSaved(recipe.id)
            ? (translations.remove || 'Remove')
            : (translations.saveButton || 'Save');

        suggestionDiv.innerHTML = `
            <h3>${index + 1}. ${recipe.name[currentLanguage]}</h3>
            <p><strong>${translations.prepTime || 'Time'}:</strong> ${recipe.prepTime} ${translations.min || 'min'} · ${recipe.servings} ${translations.servings || 'servings'}</p>
            <p><strong>${translations.missing || 'Missing'}:</strong> <span class="missing">${missingText}</span></p>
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

// Get saved recipe ids from localStorage
function getSavedRecipeIds() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (error) {
        return [];
    }
}

// Check if a recipe is saved
function isRecipeSaved(id) {
    return getSavedRecipeIds().includes(id);
}

// Toggle a recipe in saved list
function toggleSavedRecipe(id) {
    const ids = getSavedRecipeIds();
    const index = ids.indexOf(id);
    if (index === -1) {
        ids.push(id);
    } else {
        ids.splice(index, 1);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    displaySuggestions(currentSuggestions);
    displaySavedRecipes();
}

// Display saved recipes section
function displaySavedRecipes() {
    const container = document.getElementById('savedRecipes');
    if (!container) return;

    const savedIds = getSavedRecipeIds();
    if (savedIds.length === 0) {
        container.innerHTML = '';
        container.style.display = 'none';
        return;
    }

    const savedRecipes = savedIds
        .map(id => recipes.find(recipe => recipe.id === id))
        .filter(recipe => recipe);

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

// Build deduplicated missing ingredients from suggestions
function buildShoppingList(suggestions) {
    const items = new Set();
    suggestions.forEach(recipe => {
        recipe.missing.forEach(ingredient => items.add(ingredient));
    });
    return [...items];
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
// EVENT LISTENERS
// ============================================

// Connect suggest button
function initEventListeners() {
    const suggestBtn = document.getElementById('suggestBtn');
    const generateBtn = document.getElementById('generateBtn');
    const langPlBtn = document.getElementById('langPl');
    const langEnBtn = document.getElementById('langEn');
    
    if (suggestBtn) {
        suggestBtn.addEventListener('click', () => {
            showLoading();
            const input = document.getElementById('ingredients').value;
            const userIngredients = parseIngredients(input);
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
    console.log('Dinner Planner initializing...');
    loadTranslations('en');
    initEventListeners();
    displaySavedRecipes();
    console.log('Dinner Planner ready!');
});
