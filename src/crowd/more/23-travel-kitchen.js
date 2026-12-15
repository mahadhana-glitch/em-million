// Same Brain / Oddball prompts, batch 23: travel and the kitchen. Format: see ../prompts.js.
export const RAW = `
#tr-vacation-spot Name a place people go on vacation.
top: beach, theme park, hawaii, paris, mountains, florida, lake, mexico, cruise, camping
ok: beach, hawaii, paris, mountains, florida, mexico, cruise, camping, theme park, lake, new york, london, italy, rome, grandmas house, cabin, europe, caribbean, bahamas, jamaica, japan, california, grand canyon, national park, ski resort, tropical island, spain, greece, canada, alaska, cancun, orlando, san diego, iceland, australia, hotel, road trip

#tr-hotel-do Name something people do at a hotel.
top: sleep, swim, order room service, watch tv, shower, eat breakfast, relax, check in, use the gym, jump on bed
ok: sleep, swim, order room service, watch tv, shower, eat breakfast, relax, check in, use the gym, jump on bed, take a bath, use hot tub, get ice, take toiletries, take shampoo, unpack, check out, call front desk, use wifi, work, explore lobby, get massage, sit by pool, raid mini fridge, read, nap, order pizza, ride elevator, take pictures, pack

#tr-transport-city Name a way to get around a big city.
top: taxi, subway, bus, walk, bike, car, train, scooter, tram, ferry
ok: taxi=cab, subway=metro=underground, bus, walk, bike, car, train, scooter, ferry, tram, trolley, rideshare, skateboard, rollerblades, motorcycle, cable car, monorail, rickshaw, horse carriage, pedicab, segway, helicopter, boat, water taxi, limo, electric scooter, light rail, double decker bus, run, hitchhike

#tr-trip-forget Name something people forget to pack.
top: charger, passport, sunscreen, medicine, toothbrush, glasses, headphones, umbrella, deodorant, socks
ok: toothbrush, charger=phone charger, socks, underwear, toothpaste, sunscreen, passport, medicine, pajamas, swimsuit, deodorant, hairbrush, comb, glasses, sunglasses, contact lenses, razor, shampoo, jacket, umbrella, headphones, wallet, keys, tickets, id, camera, snacks, pillow, book, adapter, shoes, belt, makeup, hat, gloves, water bottle

#tr-cruise Name something people do on a cruise.
top: eat, swim, sunbathe, go to shows, relax, dance, visit islands, play games, sleep, shop
ok: eat, swim, sunbathe, go to shows, relax, dance, visit islands, play games, sleep, shop, go to the buffet, snorkel, ride waterslides, get massage, watch the ocean, get seasick, play bingo, sing karaoke, go to the gym, read, mini golf, rock climb, take excursions, dress up for dinner, take pictures, watch sunset, play trivia, meet people, go to spa, nap, see dolphins

#tr-train Name something you see from a train window.
top: trees, fields, cows, houses, cities, mountains, rivers, cars, farms, stations
ok: trees, fields, cows, houses, cities, mountains, rivers, cars, farms, stations, horses, sheep, lakes, bridges, roads, buildings, factories, graffiti, tunnels, hills, forests, people, other trains, platforms, signs, power lines, barns, snow, rain, sunset, birds, deer, crops, towns, ocean

#tr-airport-wait Name something you can buy at an airport.
top: snacks, coffee, magazines, books, water, gum, candy, souvenirs, neck pillow, headphones
ok: snacks, coffee, magazines, books, water, gum, candy, souvenirs, neck pillow, headphones, sandwiches, chargers, sunglasses, perfume, chocolate, t shirts, hats, sunscreen, medicine, toiletries, toys, jewelry, newspapers, earbuds, bottled water, pretzels, fast food, cosmetics, watches, phone cases, luggage, mints, postcards, cookies, sushi

#kt-utensil Name a kitchen utensil.
top: spoon, fork, knife, spatula, whisk, ladle, tongs, peeler, can opener, rolling pin
ok: spoon, fork, knife, spatula, whisk, ladle, tongs, peeler, can opener, rolling pin, grater, colander, strainer, measuring cups, measuring spoons, cutting board, wooden spoon, potato masher, pizza cutter, garlic press, ice cream scoop, salad spinner, mixing bowl, sieve, zester, mortar and pestle, baster, slotted spoon, chopsticks, skewer, bottle opener, pastry brush, meat thermometer, kitchen scissors

#kt-bake Name something you need to bake a cake.
top: flour, sugar, eggs, butter, milk, oven, baking powder, vanilla, pan, bowl
ok: flour, sugar, eggs, butter, milk, oven, baking powder, vanilla, pan=cake pan, bowl, baking soda, salt, oil, cocoa, chocolate, frosting, mixer, whisk, spatula, measuring cups, recipe, timer, oven mitts, cooling rack, parchment paper, sprinkles, food coloring, buttermilk, cream cheese, sour cream, lemon, candles, patience, toothpick, cake mix

#kt-cook Name a way to cook food.
top: bake, fry, grill, boil, roast, steam, microwave, saute, broil, barbecue
ok: bake, fry, grill, boil, roast, steam, microwave, saute, broil, barbecue, poach, stir fry, deep fry, slow cook, pressure cook, smoke, toast, simmer, braise, air fry, sear, stew, blanch, caramelize, pan fry, rotisserie, sous vide, campfire, scramble, char, pickle, cure

#kt-fridge-door Name something you keep on the fridge door.
top: ketchup, mustard, milk, eggs, butter, juice, mayonnaise, salad dressing, jam, pickles
ok: ketchup, mustard, milk, eggs, butter, juice, mayonnaise=mayo, salad dressing, jam, pickles, soda, water, hot sauce, soy sauce, relish, barbecue sauce, jelly, syrup, lemon juice, horseradish, salsa, cream, creamer, olives, cheese, sauces, capers, ranch, magnets, photos, drawings, calendar, report card, notes, grocery list

#kt-mess Name something that makes a mess in the kitchen.
top: flour, eggs, spaghetti sauce, kids, cooking, baking, spilled milk, grease, dog, blender without lid
ok: flour, eggs, spaghetti sauce=tomato sauce, kids, cooking, baking, spilled milk, grease, dog, blender without lid, frying bacon, popcorn, cake batter, sugar, crumbs, juice, coffee grounds, rice, cereal, dirty dishes, oil, ketchup, chocolate, frosting, sprinkles, cat, toddler, dad cooking, soup, gravy, smoothie, pancake batter, flour fight, glitter, broken eggs, melted cheese

#kt-smell Name a smell that comes from the kitchen.
top: bacon, coffee, cookies, bread, popcorn, garlic, onions, cinnamon, pizza, burnt toast
ok: bacon, coffee, cookies, bread, popcorn, garlic, onions, cinnamon, pizza, burnt toast, cake, pie, soup, roast chicken, steak, fish, curry, chocolate, vanilla, pancakes, brownies, gingerbread, apple pie, pumpkin pie, spaghetti sauce, tacos, chili, eggs, toast, banana bread, cabbage, broccoli, garbage, burnt food, fried chicken, lemon

#kt-sandwich-cut Name something you can slice.
top: bread, cheese, apple, tomato, cake, pizza, ham, onion, cucumber, pie
ok: bread, cheese, apple, tomato, cake, pizza, ham, onion, cucumber, pie, banana, turkey, bologna, salami, steak, meat, potato, carrot, orange, lemon, lime, watermelon, peach, pear, strawberry, avocado, mushroom, pepper, zucchini, eggplant, roast beef, bagel, loaf, pickle, butter, melon, kiwi, golf ball
`;
