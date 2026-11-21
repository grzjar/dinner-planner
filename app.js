// Dinner Planner - Main JavaScript
// Phase 2: Core Functionality

// Global variables
let currentLanguage = 'en';
let translations = {};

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
            min: "min"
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
        
        suggestionDiv.innerHTML = `
            <h3>${index + 1}. ${recipe.name[currentLanguage]}</h3>
            <p><strong>${translations.prepTime || 'Time'}:</strong> ${recipe.prepTime} ${translations.min || 'min'}</p>
            <p><strong>${translations.missing || 'Missing'}:</strong> <span class="missing">${missingText}</span></p>
            <p><strong>${translations.instructions || 'Instructions'}:</strong> ${recipe.instructions[currentLanguage]}</p>
            <button class="save-btn" data-id="${recipe.id}">${translations.saveButton || 'Save'}</button>
        `;
        container.appendChild(suggestionDiv);
    });
    
    if (generateBtn) generateBtn.style.display = 'inline-block';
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
    console.log('Dinner Planner ready!');
});
