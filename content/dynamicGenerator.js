/**
 * Dynamic Drawing Generator - Generates drawings for unknown words in real-time
 * NEVER writes text - always draws a recognizable figure
 */

class DynamicDrawingGenerator {
    constructor() {
        // Category templates - base drawings for word categories
        this.categoryTemplates = {
            animal: this.createAnimalTemplate(),
            bird: this.createBirdTemplate(),
            person: this.createPersonTemplate(),
            food: this.createFoodTemplate(),
            vehicle: this.createVehicleTemplate(),
            building: this.createBuildingTemplate(),
            nature: this.createNatureTemplate(),
            object: this.createObjectTemplate(),
            creature: this.createCreatureTemplate(),
            weapon: this.createWeaponTemplate(),
            clothing: this.createClothingTemplate(),
            sea: this.createSeaCreatureTemplate(),
            insect: this.createInsectTemplate(),
            sports: this.createSportsTemplate(),
            music: this.createMusicTemplate(),
            tool: this.createToolTemplate()
        };

        // Keywords that map to categories - EXTENSIVE list
        this.categoryKeywords = {
            bird: ['bird', 'owl', 'eagle', 'hawk', 'parrot', 'penguin', 'chicken', 'duck', 'goose',
                'turkey', 'crow', 'raven', 'sparrow', 'pigeon', 'dove', 'flamingo', 'peacock',
                'swan', 'pelican', 'seagull', 'ostrich', 'vulture', 'woodpecker', 'hummingbird'],
            animal: ['dog', 'cat', 'animal', 'pet', 'wolf', 'bear', 'lion', 'tiger',
                'elephant', 'mouse', 'rat', 'horse', 'cow', 'pig', 'sheep',
                'rabbit', 'deer', 'fox', 'monkey', 'gorilla', 'zebra', 'giraffe', 'hippo',
                'rhino', 'panda', 'koala', 'kangaroo', 'camel', 'donkey', 'moose',
                'squirrel', 'hamster', 'guinea', 'ferret', 'raccoon', 'skunk', 'badger',
                'otter', 'beaver', 'hedgehog', 'bat', 'sloth', 'lemur', 'chimp'],
            sea: ['fish', 'whale', 'dolphin', 'shark', 'octopus', 'crab', 'lobster', 'jellyfish',
                'starfish', 'seahorse', 'squid', 'shrimp', 'clam', 'oyster', 'coral', 'eel',
                'stingray', 'manta', 'seal', 'walrus', 'manatee', 'orca', 'tuna', 'salmon'],
            insect: ['bee', 'butterfly', 'spider', 'ant', 'fly', 'mosquito', 'ladybug', 'beetle',
                'grasshopper', 'cricket', 'dragonfly', 'moth', 'wasp', 'hornet', 'caterpillar',
                'worm', 'centipede', 'scorpion', 'cockroach', 'firefly', 'mantis', 'flea', 'tick'],
            person: ['man', 'woman', 'boy', 'girl', 'person', 'human', 'baby', 'child', 'kid',
                'doctor', 'nurse', 'teacher', 'student', 'police', 'firefighter', 'soldier',
                'king', 'queen', 'prince', 'princess', 'knight', 'ninja', 'pirate', 'cowboy',
                'chef', 'waiter', 'pilot', 'astronaut', 'athlete', 'dancer', 'singer',
                'farmer', 'builder', 'artist', 'clown', 'wizard', 'witch', 'thief', 'spy'],
            food: ['food', 'eat', 'pizza', 'burger', 'sandwich', 'cake', 'pie', 'bread', 'cheese',
                'fruit', 'vegetable', 'meat', 'rice', 'pasta', 'soup', 'salad', 'egg', 'bacon',
                'sausage', 'cookie', 'candy', 'chocolate', 'ice', 'cream', 'donut', 'pancake',
                'waffle', 'taco', 'burrito', 'sushi', 'noodle', 'apple', 'banana', 'orange',
                'grape', 'strawberry', 'watermelon', 'lemon', 'cherry', 'peach', 'pear',
                'corn', 'carrot', 'potato', 'tomato', 'onion', 'pepper', 'mushroom',
                'cone', 'pine cone', 'pinecone', 'acorn', 'nut', 'peanut', 'almond'],
            vehicle: ['car', 'truck', 'bus', 'train', 'plane', 'airplane', 'helicopter', 'boat',
                'ship', 'bicycle', 'bike', 'motorcycle', 'scooter', 'taxi', 'ambulance',
                'rocket', 'submarine', 'tank', 'tractor', 'van', 'jeep', 'limo', 'cart',
                'wagon', 'sled', 'skateboard', 'roller', 'skate', 'surfboard', 'kayak'],
            building: ['house', 'home', 'building', 'tower', 'castle', 'church', 'temple', 'mosque',
                'school', 'hospital', 'hotel', 'restaurant', 'store', 'shop', 'mall',
                'factory', 'warehouse', 'barn', 'garage', 'office', 'apartment', 'skyscraper',
                'lighthouse', 'pyramid', 'igloo', 'tent', 'cabin', 'hut', 'palace', 'prison'],
            nature: ['tree', 'flower', 'plant', 'grass', 'forest', 'mountain', 'river', 'lake',
                'ocean', 'beach', 'desert', 'island', 'volcano', 'waterfall', 'rainbow',
                'sun', 'moon', 'star', 'cloud', 'rain', 'snow', 'storm', 'lightning',
                'leaf', 'branch', 'root', 'seed', 'bush', 'cactus', 'palm', 'pine', 'oak',
                'rock', 'stone', 'sand', 'wave', 'cliff', 'cave', 'hill', 'valley'],
            creature: ['monster', 'demon', 'devil', 'dragon', 'ghost', 'vampire', 'zombie',
                'giant', 'troll', 'goblin', 'fairy', 'mermaid', 'unicorn', 'phoenix',
                'werewolf', 'skeleton', 'mummy', 'angel', 'elf', 'ogre', 'cyclops',
                'medusa', 'centaur', 'griffin', 'yeti', 'bigfoot', 'alien', 'robot'],
            weapon: ['sword', 'knife', 'gun', 'pistol', 'rifle', 'bow', 'arrow', 'axe', 'hammer',
                'spear', 'shield', 'bomb', 'grenade', 'cannon', 'missile', 'laser',
                'dagger', 'mace', 'whip', 'crossbow', 'catapult', 'nunchuck', 'staff'],
            clothing: ['shirt', 'pants', 'dress', 'skirt', 'jacket', 'coat', 'hat', 'cap', 'shoe',
                'boot', 'sock', 'glove', 'scarf', 'tie', 'belt', 'glasses', 'watch',
                'ring', 'necklace', 'earring', 'bracelet', 'crown', 'helmet', 'mask',
                'sweater', 'hoodie', 'jeans', 'shorts', 'swimsuit', 'pajamas', 'robe'],
            sports: ['ball', 'basketball', 'football', 'soccer', 'tennis', 'baseball', 'golf',
                'hockey', 'bowling', 'volleyball', 'rugby', 'cricket', 'boxing', 'wrestling',
                'swimming', 'running', 'jumping', 'skiing', 'skating', 'surfing', 'yoga',
                'gym', 'trophy', 'medal', 'racket', 'bat', 'goal', 'net', 'hoop'],
            music: ['guitar', 'piano', 'drum', 'violin', 'trumpet', 'flute', 'saxophone',
                'microphone', 'speaker', 'headphone', 'radio', 'music', 'note', 'song',
                'band', 'concert', 'orchestra', 'harp', 'accordion', 'harmonica', 'banjo'],
            tool: ['hammer', 'screwdriver', 'wrench', 'saw', 'drill', 'pliers', 'scissors',
                'ruler', 'tape', 'nail', 'screw', 'bolt', 'ladder', 'shovel', 'rake',
                'broom', 'mop', 'bucket', 'brush', 'paint', 'glue', 'rope', 'chain']
        };
    }

    /**
     * Generate a drawing for any word - NEVER writes text
     * @param {string} word - The word to generate a drawing for
     * @returns {object} Drawing definition with strokes
     */
    generateDrawing(word) {
        const wordLower = word.toLowerCase().trim();
        // Handle multi-word (take first significant word)
        const words = wordLower.split(/\s+/);

        // Try each word in the phrase
        for (const w of words) {
            const category = this.detectCategory(w);
            if (category) {
                console.log(`[DynamicGenerator] Using ${category} template for: ${word} (matched: ${w})`);
                return this.copyTemplate(this.categoryTemplates[category]);
            }
        }

        // Try the full word
        const category = this.detectCategory(wordLower);
        if (category) {
            console.log(`[DynamicGenerator] Using ${category} template for: ${word}`);
            return this.copyTemplate(this.categoryTemplates[category]);
        }

        // Fallback: Use a generic "unknown object" drawing - NEVER write text
        console.log(`[DynamicGenerator] Using generic object for: ${word}`);
        return this.createGenericDrawing();
    }

    /**
     * Deep copy a template
     */
    copyTemplate(template) {
        return JSON.parse(JSON.stringify(template));
    }

    /**
   * Detect the category of a word based on keyword matching
   * CONSERVATIVE: Only exact matches or if word clearly contains a known keyword
   * @param {string} word
   * @returns {string|null} Category name or null
   */
    detectCategory(word) {
        // Remove spaces and make lowercase
        const cleanWord = word.replace(/\s+/g, '').toLowerCase();

        // Check exact match first (highest priority)
        for (const [category, keywords] of Object.entries(this.categoryKeywords)) {
            if (keywords.includes(cleanWord)) {
                return category;
            }
        }

        // Check if word exactly matches any keyword (with spaces removed)
        for (const [category, keywords] of Object.entries(this.categoryKeywords)) {
            for (const keyword of keywords) {
                if (cleanWord === keyword) {
                    return category;
                }
            }
        }

        // ONLY check if a significant keyword (4+ chars) is contained in the word
        // This prevents false matches like "filter" -> "er" -> "person"
        for (const [category, keywords] of Object.entries(this.categoryKeywords)) {
            for (const keyword of keywords) {
                // Only match if keyword is substantial (4+ chars) and is contained
                if (keyword.length >= 4 && cleanWord.includes(keyword)) {
                    return category;
                }
            }
        }

        // NO suffix matching - it causes too many false positives
        // Words like "filter", "water", "winter" would incorrectly match "person"

        return null;
    }

    /**
     * Create a generic drawing for completely unknown words
     * Draws a simple but recognizable object
     */
    createGenericDrawing() {
        return {
            color: '#000000',
            brushSize: 3,
            strokes: [
                // Draw a simple present/gift box (universally recognizable)
                // Box body
                {
                    points: [
                        { x: 0.3, y: 0.4 }, { x: 0.7, y: 0.4 },
                        { x: 0.7, y: 0.75 }, { x: 0.3, y: 0.75 }, { x: 0.3, y: 0.4 }
                    ]
                },
                // Box lid
                {
                    points: [
                        { x: 0.25, y: 0.35 }, { x: 0.75, y: 0.35 },
                        { x: 0.75, y: 0.4 }, { x: 0.25, y: 0.4 }, { x: 0.25, y: 0.35 }
                    ]
                },
                // Vertical ribbon
                { points: [{ x: 0.5, y: 0.35 }, { x: 0.5, y: 0.75 }], color: '#FF0000' },
                // Horizontal ribbon
                { points: [{ x: 0.3, y: 0.55 }, { x: 0.7, y: 0.55 }], color: '#FF0000' },
                // Bow on top
                { points: [{ x: 0.4, y: 0.35 }, { x: 0.35, y: 0.25 }, { x: 0.45, y: 0.3 }], color: '#FF0000' },
                { points: [{ x: 0.6, y: 0.35 }, { x: 0.65, y: 0.25 }, { x: 0.55, y: 0.3 }], color: '#FF0000' },
                this.circle(0.5, 0.32, 0.03, '#FF0000')
            ]
        };
    }

    // ============ TEMPLATE GENERATORS ============

    createBirdTemplate() {
        return {
            color: '#8B4513',
            brushSize: 2,
            strokes: [
                // Body
                this.ellipse(0.5, 0.5, 0.15, 0.12),
                // Head
                this.circle(0.68, 0.42, 0.08),
                // Beak
                { points: [{ x: 0.76, y: 0.4 }, { x: 0.85, y: 0.42 }, { x: 0.76, y: 0.44 }] },
                // Eye
                this.circle(0.7, 0.4, 0.02, '#000000'),
                // Wing
                this.ellipse(0.48, 0.52, 0.1, 0.06),
                // Tail feathers
                { points: [{ x: 0.35, y: 0.48 }, { x: 0.22, y: 0.42 }] },
                { points: [{ x: 0.35, y: 0.5 }, { x: 0.2, y: 0.5 }] },
                { points: [{ x: 0.35, y: 0.52 }, { x: 0.22, y: 0.58 }] },
                // Legs
                { points: [{ x: 0.48, y: 0.62 }, { x: 0.45, y: 0.75 }, { x: 0.4, y: 0.78 }] },
                { points: [{ x: 0.45, y: 0.75 }, { x: 0.48, y: 0.78 }] },
                { points: [{ x: 0.55, y: 0.62 }, { x: 0.58, y: 0.75 }, { x: 0.53, y: 0.78 }] },
                { points: [{ x: 0.58, y: 0.75 }, { x: 0.61, y: 0.78 }] }
            ]
        };
    }

    createAnimalTemplate() {
        return {
            color: '#8B4513',
            brushSize: 2,
            strokes: [
                // Body (large oval)
                this.ellipse(0.5, 0.55, 0.22, 0.15),
                // Head
                this.circle(0.75, 0.45, 0.1),
                // Ears
                this.ellipse(0.7, 0.35, 0.04, 0.06),
                this.ellipse(0.8, 0.35, 0.04, 0.06),
                // Eyes
                this.circle(0.72, 0.43, 0.02, '#000000'),
                this.circle(0.78, 0.43, 0.02, '#000000'),
                // Nose
                this.circle(0.82, 0.48, 0.015, '#000000'),
                // Four legs
                { points: [{ x: 0.35, y: 0.68 }, { x: 0.33, y: 0.82 }] },
                { points: [{ x: 0.45, y: 0.68 }, { x: 0.44, y: 0.82 }] },
                { points: [{ x: 0.55, y: 0.68 }, { x: 0.56, y: 0.82 }] },
                { points: [{ x: 0.65, y: 0.68 }, { x: 0.67, y: 0.82 }] },
                // Tail
                { points: [{ x: 0.28, y: 0.52 }, { x: 0.18, y: 0.45 }, { x: 0.15, y: 0.5 }] }
            ]
        };
    }

    createSeaCreatureTemplate() {
        return {
            color: '#0066CC',
            brushSize: 2,
            strokes: [
                // Body (fish shape)
                this.ellipse(0.5, 0.5, 0.22, 0.12),
                // Tail fin
                { points: [{ x: 0.28, y: 0.5 }, { x: 0.15, y: 0.35 }, { x: 0.15, y: 0.65 }, { x: 0.28, y: 0.5 }] },
                // Top fin
                { points: [{ x: 0.45, y: 0.38 }, { x: 0.5, y: 0.28 }, { x: 0.55, y: 0.38 }] },
                // Bottom fin
                { points: [{ x: 0.45, y: 0.62 }, { x: 0.5, y: 0.72 }, { x: 0.55, y: 0.62 }] },
                // Eye
                this.circle(0.65, 0.48, 0.03, '#000000'),
                // Mouth
                { points: [{ x: 0.72, y: 0.52 }, { x: 0.75, y: 0.5 }] },
                // Scales pattern
                this.arc(0.45, 0.5, 0.06, -0.5, 0.5, 5),
                this.arc(0.55, 0.5, 0.06, -0.5, 0.5, 5)
            ]
        };
    }

    createInsectTemplate() {
        return {
            color: '#000000',
            brushSize: 2,
            strokes: [
                // Body segments
                this.ellipse(0.4, 0.5, 0.08, 0.12),
                this.ellipse(0.55, 0.5, 0.1, 0.08),
                // Head
                this.circle(0.7, 0.5, 0.06),
                // Antennae
                { points: [{ x: 0.72, y: 0.44 }, { x: 0.78, y: 0.35 }] },
                { points: [{ x: 0.75, y: 0.44 }, { x: 0.82, y: 0.38 }] },
                // Eyes
                this.circle(0.72, 0.48, 0.015),
                this.circle(0.75, 0.48, 0.015),
                // Legs (6 legs)
                { points: [{ x: 0.38, y: 0.58 }, { x: 0.3, y: 0.68 }] },
                { points: [{ x: 0.42, y: 0.58 }, { x: 0.35, y: 0.7 }] },
                { points: [{ x: 0.52, y: 0.56 }, { x: 0.48, y: 0.68 }] },
                { points: [{ x: 0.55, y: 0.56 }, { x: 0.52, y: 0.68 }] },
                { points: [{ x: 0.58, y: 0.56 }, { x: 0.62, y: 0.68 }] },
                { points: [{ x: 0.55, y: 0.56 }, { x: 0.58, y: 0.7 }] },
                // Wings (optional - for flying insects)
                { points: [{ x: 0.45, y: 0.42 }, { x: 0.35, y: 0.28 }, { x: 0.5, y: 0.38 }], color: '#87CEEB' },
                { points: [{ x: 0.55, y: 0.42 }, { x: 0.65, y: 0.28 }, { x: 0.5, y: 0.38 }], color: '#87CEEB' }
            ]
        };
    }

    createPersonTemplate() {
        return {
            color: '#000000',
            brushSize: 2,
            strokes: [
                // Head
                this.circle(0.5, 0.2, 0.1),
                // Hair
                this.arc(0.5, 0.15, 0.1, Math.PI, 0, 8),
                // Eyes
                this.circle(0.46, 0.18, 0.015),
                this.circle(0.54, 0.18, 0.015),
                // Smile
                this.arc(0.5, 0.22, 0.03, 0, Math.PI, 5),
                // Body
                { points: [{ x: 0.5, y: 0.3 }, { x: 0.5, y: 0.55 }] },
                // Shirt
                { points: [{ x: 0.4, y: 0.35 }, { x: 0.6, y: 0.35 }, { x: 0.58, y: 0.55 }, { x: 0.42, y: 0.55 }, { x: 0.4, y: 0.35 }], color: '#0066CC' },
                // Arms
                { points: [{ x: 0.4, y: 0.35 }, { x: 0.28, y: 0.48 }] },
                { points: [{ x: 0.6, y: 0.35 }, { x: 0.72, y: 0.48 }] },
                // Hands
                this.circle(0.26, 0.5, 0.025),
                this.circle(0.74, 0.5, 0.025),
                // Legs
                { points: [{ x: 0.45, y: 0.55 }, { x: 0.4, y: 0.78 }] },
                { points: [{ x: 0.55, y: 0.55 }, { x: 0.6, y: 0.78 }] },
                // Feet
                { points: [{ x: 0.35, y: 0.78 }, { x: 0.45, y: 0.78 }] },
                { points: [{ x: 0.55, y: 0.78 }, { x: 0.65, y: 0.78 }] }
            ]
        };
    }

    createFoodTemplate() {
        return {
            color: '#FFA500',
            brushSize: 2,
            strokes: [
                // Plate
                this.ellipse(0.5, 0.65, 0.3, 0.08),
                // Food item (round food like fruit/burger)
                this.circle(0.5, 0.5, 0.15),
                // Details on food
                this.arc(0.5, 0.45, 0.08, 0, Math.PI, 6),
                // Leaf/garnish
                { points: [{ x: 0.52, y: 0.35 }, { x: 0.58, y: 0.28 }, { x: 0.55, y: 0.38 }], color: '#228B22' },
                // Steam
                { points: [{ x: 0.4, y: 0.32 }, { x: 0.42, y: 0.25 }, { x: 0.4, y: 0.18 }], color: '#808080' },
                { points: [{ x: 0.5, y: 0.30 }, { x: 0.52, y: 0.22 }, { x: 0.5, y: 0.15 }], color: '#808080' },
                { points: [{ x: 0.6, y: 0.32 }, { x: 0.62, y: 0.25 }, { x: 0.6, y: 0.18 }], color: '#808080' }
            ]
        };
    }

    createVehicleTemplate() {
        return {
            color: '#CC0000',
            brushSize: 2,
            strokes: [
                // Car body
                { points: [{ x: 0.15, y: 0.5 }, { x: 0.15, y: 0.6 }, { x: 0.85, y: 0.6 }, { x: 0.85, y: 0.5 }, { x: 0.15, y: 0.5 }] },
                // Cabin/roof
                { points: [{ x: 0.3, y: 0.5 }, { x: 0.35, y: 0.35 }, { x: 0.65, y: 0.35 }, { x: 0.7, y: 0.5 }] },
                // Windows
                { points: [{ x: 0.37, y: 0.48 }, { x: 0.4, y: 0.38 }, { x: 0.48, y: 0.38 }, { x: 0.48, y: 0.48 }], color: '#87CEEB' },
                { points: [{ x: 0.52, y: 0.48 }, { x: 0.52, y: 0.38 }, { x: 0.6, y: 0.38 }, { x: 0.63, y: 0.48 }], color: '#87CEEB' },
                // Wheels
                this.circle(0.28, 0.63, 0.07),
                this.circle(0.72, 0.63, 0.07),
                // Wheel centers
                this.circle(0.28, 0.63, 0.03),
                this.circle(0.72, 0.63, 0.03),
                // Headlights
                { points: [{ x: 0.82, y: 0.52 }, { x: 0.88, y: 0.52 }, { x: 0.88, y: 0.58 }, { x: 0.82, y: 0.58 }], color: '#FFFF00' }
            ]
        };
    }

    createBuildingTemplate() {
        return {
            color: '#808080',
            brushSize: 2,
            strokes: [
                // Main structure
                { points: [{ x: 0.25, y: 0.75 }, { x: 0.25, y: 0.3 }, { x: 0.75, y: 0.3 }, { x: 0.75, y: 0.75 }] },
                // Roof
                { points: [{ x: 0.2, y: 0.3 }, { x: 0.5, y: 0.12 }, { x: 0.8, y: 0.3 }] },
                // Door
                { points: [{ x: 0.42, y: 0.75 }, { x: 0.42, y: 0.55 }, { x: 0.58, y: 0.55 }, { x: 0.58, y: 0.75 }], color: '#8B4513' },
                // Door handle
                this.circle(0.55, 0.65, 0.015),
                // Windows
                { points: [{ x: 0.3, y: 0.38 }, { x: 0.3, y: 0.48 }, { x: 0.4, y: 0.48 }, { x: 0.4, y: 0.38 }, { x: 0.3, y: 0.38 }], color: '#87CEEB' },
                { points: [{ x: 0.6, y: 0.38 }, { x: 0.6, y: 0.48 }, { x: 0.7, y: 0.48 }, { x: 0.7, y: 0.38 }, { x: 0.6, y: 0.38 }], color: '#87CEEB' },
                // Chimney
                { points: [{ x: 0.6, y: 0.22 }, { x: 0.6, y: 0.1 }, { x: 0.68, y: 0.1 }, { x: 0.68, y: 0.25 }] },
                // Smoke
                this.circle(0.72, 0.08, 0.03),
                this.circle(0.78, 0.05, 0.025)
            ]
        };
    }

    createNatureTemplate() {
        return {
            color: '#228B22',
            brushSize: 2,
            strokes: [
                // Tree trunk
                { points: [{ x: 0.45, y: 0.55 }, { x: 0.45, y: 0.8 }, { x: 0.55, y: 0.8 }, { x: 0.55, y: 0.55 }], color: '#8B4513' },
                // Foliage (layered)
                this.circle(0.5, 0.35, 0.18),
                this.circle(0.38, 0.45, 0.12),
                this.circle(0.62, 0.45, 0.12),
                this.circle(0.5, 0.48, 0.1),
                // Ground
                { points: [{ x: 0.2, y: 0.8 }, { x: 0.8, y: 0.8 }], color: '#8B4513' },
                // Sun in corner
                this.circle(0.85, 0.15, 0.08, '#FFD700'),
                // Sun rays
                { points: [{ x: 0.85, y: 0.05 }, { x: 0.85, y: 0.0 }], color: '#FFD700' },
                { points: [{ x: 0.92, y: 0.08 }, { x: 0.96, y: 0.04 }], color: '#FFD700' },
                { points: [{ x: 0.77, y: 0.08 }, { x: 0.73, y: 0.04 }], color: '#FFD700' }
            ]
        };
    }

    createCreatureTemplate() {
        return {
            color: '#8B0000',
            brushSize: 2,
            strokes: [
                // Head
                this.circle(0.5, 0.32, 0.14),
                // Horns
                { points: [{ x: 0.38, y: 0.22 }, { x: 0.3, y: 0.1 }] },
                { points: [{ x: 0.62, y: 0.22 }, { x: 0.7, y: 0.1 }] },
                // Evil eyes
                { points: [{ x: 0.42, y: 0.28 }, { x: 0.48, y: 0.32 }], color: '#FF0000' },
                { points: [{ x: 0.58, y: 0.28 }, { x: 0.52, y: 0.32 }], color: '#FF0000' },
                // Eyebrows (angry)
                { points: [{ x: 0.38, y: 0.26 }, { x: 0.48, y: 0.28 }] },
                { points: [{ x: 0.62, y: 0.26 }, { x: 0.52, y: 0.28 }] },
                // Scary mouth with fangs
                this.arc(0.5, 0.4, 0.08, 0, Math.PI, 8),
                { points: [{ x: 0.44, y: 0.42 }, { x: 0.46, y: 0.5 }] },
                { points: [{ x: 0.56, y: 0.42 }, { x: 0.54, y: 0.5 }] },
                // Body
                this.ellipse(0.5, 0.62, 0.15, 0.18),
                // Claws/Arms
                { points: [{ x: 0.35, y: 0.55 }, { x: 0.2, y: 0.5 }] },
                { points: [{ x: 0.2, y: 0.5 }, { x: 0.18, y: 0.45 }] },
                { points: [{ x: 0.2, y: 0.5 }, { x: 0.15, y: 0.52 }] },
                { points: [{ x: 0.65, y: 0.55 }, { x: 0.8, y: 0.5 }] },
                { points: [{ x: 0.8, y: 0.5 }, { x: 0.82, y: 0.45 }] },
                { points: [{ x: 0.8, y: 0.5 }, { x: 0.85, y: 0.52 }] },
                // Tail
                { points: [{ x: 0.6, y: 0.75 }, { x: 0.75, y: 0.82 }, { x: 0.78, y: 0.75 }, { x: 0.82, y: 0.72 }] }
            ]
        };
    }

    createObjectTemplate() {
        return {
            color: '#000000',
            brushSize: 2,
            strokes: [
                // 3D box
                { points: [{ x: 0.25, y: 0.35 }, { x: 0.65, y: 0.35 }, { x: 0.65, y: 0.75 }, { x: 0.25, y: 0.75 }, { x: 0.25, y: 0.35 }] },
                // Top face
                { points: [{ x: 0.25, y: 0.35 }, { x: 0.4, y: 0.22 }, { x: 0.8, y: 0.22 }, { x: 0.65, y: 0.35 }] },
                // Right face
                { points: [{ x: 0.65, y: 0.35 }, { x: 0.8, y: 0.22 }, { x: 0.8, y: 0.62 }, { x: 0.65, y: 0.75 }] },
                // Details
                { points: [{ x: 0.35, y: 0.45 }, { x: 0.55, y: 0.45 }] },
                { points: [{ x: 0.35, y: 0.55 }, { x: 0.55, y: 0.55 }] },
                { points: [{ x: 0.35, y: 0.65 }, { x: 0.55, y: 0.65 }] }
            ]
        };
    }

    createWeaponTemplate() {
        return {
            color: '#C0C0C0',
            brushSize: 2,
            strokes: [
                // Blade
                { points: [{ x: 0.5, y: 0.15 }, { x: 0.46, y: 0.55 }, { x: 0.5, y: 0.6 }, { x: 0.54, y: 0.55 }, { x: 0.5, y: 0.15 }] },
                // Blade shine
                { points: [{ x: 0.5, y: 0.18 }, { x: 0.5, y: 0.5 }], color: '#FFFFFF' },
                // Cross guard
                { points: [{ x: 0.35, y: 0.6 }, { x: 0.65, y: 0.6 }] },
                { points: [{ x: 0.35, y: 0.58 }, { x: 0.35, y: 0.62 }] },
                { points: [{ x: 0.65, y: 0.58 }, { x: 0.65, y: 0.62 }] },
                // Handle
                { points: [{ x: 0.47, y: 0.6 }, { x: 0.47, y: 0.78 }, { x: 0.53, y: 0.78 }, { x: 0.53, y: 0.6 }], color: '#8B4513' },
                // Handle wrapping
                { points: [{ x: 0.47, y: 0.64 }, { x: 0.53, y: 0.67 }], color: '#000000' },
                { points: [{ x: 0.47, y: 0.7 }, { x: 0.53, y: 0.73 }], color: '#000000' },
                // Pommel
                this.circle(0.5, 0.82, 0.04, '#FFD700')
            ]
        };
    }

    createClothingTemplate() {
        return {
            color: '#0066CC',
            brushSize: 2,
            strokes: [
                // T-shirt outline
                { points: [{ x: 0.35, y: 0.25 }, { x: 0.35, y: 0.7 }, { x: 0.65, y: 0.7 }, { x: 0.65, y: 0.25 }] },
                // Collar
                { points: [{ x: 0.42, y: 0.25 }, { x: 0.5, y: 0.32 }, { x: 0.58, y: 0.25 }] },
                // Left sleeve
                { points: [{ x: 0.35, y: 0.25 }, { x: 0.2, y: 0.32 }, { x: 0.2, y: 0.45 }, { x: 0.35, y: 0.4 }] },
                // Right sleeve
                { points: [{ x: 0.65, y: 0.25 }, { x: 0.8, y: 0.32 }, { x: 0.8, y: 0.45 }, { x: 0.65, y: 0.4 }] },
                // Pocket
                { points: [{ x: 0.55, y: 0.45 }, { x: 0.55, y: 0.55 }, { x: 0.62, y: 0.55 }, { x: 0.62, y: 0.45 }] },
                // Button
                this.circle(0.5, 0.5, 0.015),
                this.circle(0.5, 0.58, 0.015)
            ]
        };
    }

    createSportsTemplate() {
        return {
            color: '#FFA500',
            brushSize: 2,
            strokes: [
                // Ball
                this.circle(0.5, 0.5, 0.2),
                // Ball pattern (basketball style)
                { points: [{ x: 0.3, y: 0.5 }, { x: 0.7, y: 0.5 }] },
                { points: [{ x: 0.5, y: 0.3 }, { x: 0.5, y: 0.7 }] },
                this.arc(0.5, 0.5, 0.15, 0, Math.PI / 2, 5),
                this.arc(0.5, 0.5, 0.15, Math.PI, Math.PI * 1.5, 5),
                // Motion lines
                { points: [{ x: 0.75, y: 0.4 }, { x: 0.85, y: 0.35 }], color: '#808080' },
                { points: [{ x: 0.75, y: 0.5 }, { x: 0.88, y: 0.5 }], color: '#808080' },
                { points: [{ x: 0.75, y: 0.6 }, { x: 0.85, y: 0.65 }], color: '#808080' }
            ]
        };
    }

    createMusicTemplate() {
        return {
            color: '#000000',
            brushSize: 2,
            strokes: [
                // Guitar body
                this.ellipse(0.5, 0.6, 0.15, 0.2),
                this.ellipse(0.5, 0.4, 0.1, 0.12),
                // Sound hole
                this.circle(0.5, 0.58, 0.05),
                // Neck
                { points: [{ x: 0.47, y: 0.28 }, { x: 0.47, y: 0.1 }, { x: 0.53, y: 0.1 }, { x: 0.53, y: 0.28 }], color: '#8B4513' },
                // Head
                { points: [{ x: 0.45, y: 0.1 }, { x: 0.45, y: 0.05 }, { x: 0.55, y: 0.05 }, { x: 0.55, y: 0.1 }] },
                // Tuning pegs
                { points: [{ x: 0.43, y: 0.065 }, { x: 0.4, y: 0.065 }] },
                { points: [{ x: 0.43, y: 0.085 }, { x: 0.4, y: 0.085 }] },
                { points: [{ x: 0.57, y: 0.065 }, { x: 0.6, y: 0.065 }] },
                { points: [{ x: 0.57, y: 0.085 }, { x: 0.6, y: 0.085 }] },
                // Strings
                { points: [{ x: 0.48, y: 0.1 }, { x: 0.48, y: 0.72 }] },
                { points: [{ x: 0.5, y: 0.1 }, { x: 0.5, y: 0.72 }] },
                { points: [{ x: 0.52, y: 0.1 }, { x: 0.52, y: 0.72 }] },
                // Bridge
                { points: [{ x: 0.45, y: 0.72 }, { x: 0.55, y: 0.72 }], color: '#8B4513' }
            ]
        };
    }

    createToolTemplate() {
        return {
            color: '#808080',
            brushSize: 2,
            strokes: [
                // Hammer head
                { points: [{ x: 0.3, y: 0.3 }, { x: 0.7, y: 0.3 }, { x: 0.7, y: 0.42 }, { x: 0.3, y: 0.42 }, { x: 0.3, y: 0.3 }] },
                // Claw part
                { points: [{ x: 0.3, y: 0.32 }, { x: 0.22, y: 0.28 }] },
                { points: [{ x: 0.3, y: 0.4 }, { x: 0.22, y: 0.44 }] },
                // Handle
                { points: [{ x: 0.48, y: 0.42 }, { x: 0.48, y: 0.78 }, { x: 0.52, y: 0.78 }, { x: 0.52, y: 0.42 }], color: '#8B4513' },
                // Handle grip lines
                { points: [{ x: 0.48, y: 0.55 }, { x: 0.52, y: 0.55 }] },
                { points: [{ x: 0.48, y: 0.62 }, { x: 0.52, y: 0.62 }] },
                { points: [{ x: 0.48, y: 0.69 }, { x: 0.52, y: 0.69 }] }
            ]
        };
    }

    // ============ SHAPE HELPERS ============

    circle(cx, cy, r, color = null, segments = 16) {
        const points = [];
        for (let i = 0; i <= segments; i++) {
            const angle = (i / segments) * Math.PI * 2;
            points.push({
                x: cx + Math.cos(angle) * r,
                y: cy + Math.sin(angle) * r
            });
        }
        return color ? { points, color } : { points };
    }

    ellipse(cx, cy, rx, ry, segments = 16) {
        const points = [];
        for (let i = 0; i <= segments; i++) {
            const angle = (i / segments) * Math.PI * 2;
            points.push({
                x: cx + Math.cos(angle) * rx,
                y: cy + Math.sin(angle) * ry
            });
        }
        return { points };
    }

    arc(cx, cy, r, startAngle, endAngle, segments = 8) {
        const points = [];
        const angleRange = endAngle - startAngle;
        for (let i = 0; i <= segments; i++) {
            const angle = startAngle + (i / segments) * angleRange;
            points.push({
                x: cx + Math.cos(angle) * r,
                y: cy + Math.sin(angle) * r
            });
        }
        return { points };
    }
}

// Export for use in other modules
window.DynamicDrawingGenerator = DynamicDrawingGenerator;
