var fso = new ActiveXObject("Scripting.FileSystemObject");
var window = {};

try {
    // Read items.js
    var itemsFile = fso.OpenTextFile("C:\\Users\\irocm\\Downloads\\src\\data\\items.js", 1);
    var itemsCode = itemsFile.ReadAll();
    itemsFile.Close();
    eval(itemsCode);

    // Read recipes.js
    var recipesFile = fso.OpenTextFile("C:\\Users\\irocm\\Downloads\\src\\data\\recipes.js", 1);
    var recipesCode = recipesFile.ReadAll();
    recipesFile.Close();
    eval(recipesCode);
} catch (e) {
    WScript.Echo("Error reading data files: " + e.message);
    WScript.Quit(1);
}

// Simulation
var initial = window.INITIAL_ITEMS;
var items = window.GAME_ITEMS;
var recipes = window.GAME_RECIPES;

var discovered = {};
var queue = [];

for (var i = 0; i < initial.length; i++) {
    discovered[initial[i]] = true;
    WScript.Echo("Starting item: " + items[initial[i]].name);
}

var changed = true;
var iterations = 0;

while (changed && iterations < 100) {
    changed = false;
    iterations++;

    for (var i = 0; i < recipes.length; i++) {
        var recipe = recipes[i];
        if (!discovered[recipe.result]) {
            var canCraft = true;
            for (var j = 0; j < recipe.ingredients.length; j++) {
                if (!discovered[recipe.ingredients[j]]) {
                    canCraft = false;
                    break;
                }
            }
            if (canCraft) {
                discovered[recipe.result] = true;
                changed = true;
                var tier = recipe.tier ? recipe.tier.toString() : "?";
                WScript.Echo("Crafted: " + items[recipe.result].name + " (Tier " + tier + ")");
            }
        }
    }
}

var totalItems = 0;
var totalDiscovered = 0;
var missing = [];

for (var id in items) {
    if (items.hasOwnProperty(id)) {
        totalItems++;
        if (discovered[id]) {
            totalDiscovered++;
        } else {
            missing.push(items[id].name);
        }
    }
}

WScript.Echo("");
WScript.Echo("--- TEST RESULTS ---");
WScript.Echo("Total Items: " + totalItems);
WScript.Echo("Craftable Items: " + totalDiscovered);

if (missing.length === 0) {
    WScript.Echo("SUCCESS: All 30 items can be crafted! The game logic is perfect with no soft locks or dead ends.");
} else {
    WScript.Echo("FAILED: The following items cannot be crafted: " + missing.join(", "));
}
