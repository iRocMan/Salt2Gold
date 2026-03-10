window.GAME_RECIPES = [
    // Tier 1 combos
    { tier: 1, hint: "I rise when heat meets wet. Find me floating in your kitchen.", ingredients: ["water", "fire"], result: "steam" },
    { tier: 1, hint: "Mix the wet with the ground beneath your feet. It's quite messy.", ingredients: ["water", "earth"], result: "mud" },
    { tier: 1, hint: "When the wind sweeps the ground, I am what remains in your eyes.", ingredients: ["earth", "air"], result: "dust" },
    { tier: 1, hint: "The ground itself burns hot. A mountain's fiery blood.", ingredients: ["fire", "earth"], result: "lava" },
    { tier: 1, hint: "Moisture carried upon the breeze floating high above.", ingredients: ["air", "water"], result: "cloud" },
    { tier: 1, hint: "The spark that leaps when wind fans the flame.", ingredients: ["fire", "air"], result: "energy" },

    // Tier 2 combos
    { tier: 2, hint: "When the mountain's blood is cooled by the river's touch.", ingredients: ["lava", "water"], result: "stone" },
    { tier: 2, hint: "A storm brewing high above releases a crackling light.", ingredients: ["cloud", "fire"], result: "energy" }, // Alternative
    { tier: 2, hint: "Breathe life's spark into the messy mire.", ingredients: ["mud", "energy"], result: "plant" },
    { tier: 2, hint: "The soil awakened by a sudden jolt.", ingredients: ["earth", "energy"], result: "plant" }, // Alternative
    { tier: 2, hint: "What is left behind when fire consumes the forgotten dirt.", ingredients: ["fire", "dust"], result: "ash" },
    { tier: 2, hint: "The grey ghost of a consumed leaf.", ingredients: ["plant", "fire"], result: "ash" },

    // Tier 3 combos
    { tier: 3, hint: "The boulder turned to powder by the endless wind.", ingredients: ["stone", "air"], result: "sand" },
    { tier: 3, hint: "The river's relentless carving of the riverbed.", ingredients: ["stone", "water"], result: "sand" }, // Alternative
    { tier: 3, hint: "Life of old compressed within the earthen grave.", ingredients: ["plant", "earth"], result: "coal" },
    { tier: 3, hint: "The earth binds with its roots to form a moldable foundation.", ingredients: ["mud", "plant"], result: "clay" },
    { tier: 3, hint: "The beach mixed with the swamp creates a potter's dream.", ingredients: ["sand", "mud"], result: "clay" }, // Alternative
    { tier: 3, hint: "The hard foundation submitted to the crucible's heat reveals its strength.", ingredients: ["stone", "fire"], result: "metal" },

    // Tier 4 combos
    { tier: 4, hint: "Translucent barrier born of grains and searing heat.", ingredients: ["sand", "fire"], result: "glass" },
    { tier: 4, hint: "The forged strength channeled into conductive threads.", ingredients: ["metal", "energy"], result: "wire" },
    { tier: 4, hint: "A vessel, the weeping fluid, and the green lifeforce steeped together.", ingredients: ["flask", "water", "plant"], result: "potion" },
    { tier: 4, hint: "A vessel, the weeping fluid, and the grey remnants steeped together.", ingredients: ["flask", "water", "ash"], result: "potion" },
    { tier: 4, hint: "A crude imitation of life, shaped from the potter's stuff and jolted awake.", ingredients: ["clay", "energy"], result: "golem" },
    { tier: 4, hint: "A crude imitation of life, shaped from the potter's stuff, moistened, and jolted awake.", ingredients: ["clay", "energy", "water"], result: "golem" },

    // Tier 5 combos
    { tier: 5, hint: "The essence of wonder isolated within the brew and sparked to existence.", ingredients: ["potion", "energy"], result: "magic" },
    { tier: 5, hint: "The essence of wonder isolated within the brew, sparked to existence amidst the fog.", ingredients: ["potion", "energy", "cloud"], result: "magic" },
    { tier: 5, hint: "Clear constraints cooled abruptly shape the light.", ingredients: ["glass", "water"], result: "prism" },
    { tier: 5, hint: "Clear constraints combined with its origin shape the light.", ingredients: ["glass", "sand"], result: "prism" },
    { tier: 5, hint: "True consciousness granted to the crude servant via the impossible wonder.", ingredients: ["golem", "magic"], result: "soul" },
    { tier: 5, hint: "The essence of the verdant leaf elevated to sentience by the impossible wonder.", ingredients: ["plant", "magic"], result: "soul" },

    // Tier 6 combos
    { tier: 6, hint: "An ethereal presence, grounded in the moldable earth, armored in strength.", ingredients: ["soul", "clay", "metal"], result: "homunculus" },
    { tier: 6, hint: "An ethereal presence, inhabiting the crude servant, armored in strength.", ingredients: ["soul", "golem", "metal"], result: "homunculus" },
    { tier: 6, hint: "All primal forces — the burning, the weeping, the steadfast, the fleeting, and the spark — combined into unity.", ingredients: ["fire", "water", "earth", "air", "energy"], result: "elemental_core" },

    // Goal tier paths (Philosopher's Stone can be made multiple ways)
    // Path 1: The Bio-Alchemical Path
    { tier: 7, hint: "The artificial child, the impossible wonder, contained in a fragile vessel.", ingredients: ["homunculus", "magic", "flask"], result: "philosopher_stone" },

    // Path 2: The Elemental Mastery Path
    { tier: 7, hint: "The unified primal nexus, trapped within the clear constraint by the impossible wonder.", ingredients: ["elemental_core", "glass", "magic"], result: "philosopher_stone" },

    // Path 3: The Crystal Logic Path
    { tier: 7, hint: "The light-bender, the spark, the ethereal presence, and the forged strength combined.", ingredients: ["prism", "energy", "soul", "metal"], result: "philosopher_stone" },

    // Final Goal (Gold can be made multiple ways)
    { tier: 8, hint: "The ultimate catalyst purifies the mundane preserver.", ingredients: ["philosopher_stone", "salt"], result: "gold" },
    { tier: 8, hint: "The ultimate catalyst elevates the mundane strength.", ingredients: ["philosopher_stone", "metal"], result: "gold" },
    { tier: 8, hint: "The ultimate catalyst perfects the compressed dark.", ingredients: ["philosopher_stone", "coal"], result: "gold" }
];
