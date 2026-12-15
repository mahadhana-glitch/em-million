// Same Brain / Oddball prompts, batch 06: what things are like. Format: see ../prompts.js.
export const RAW = `
#pr-smooth Name something that is smooth.
top: glass, silk, skin, ice, marble, pebble, baby skin, mirror, table, paper
ok: glass, silk, skin, ice, marble, pebble=stone, baby skin, mirror, table, paper, satin, egg, butter, peanut butter, yogurt, pudding, velvet, countertop, window, floor, tile, bowling ball, pearl, apple, banana, plastic, porcelain, polished wood, road, leather, dolphin, ice rink, smoothie, cream, chocolate, plate, piano keys, phone screen, tabletop

#pr-rough Name something that is rough.
top: sandpaper, rock, tree bark, brick, concrete, gravel, cat tongue, sand, pavement, carpet
ok: sandpaper, rock, tree bark=bark, brick, concrete, gravel, cat tongue, sand, pavement, carpet, beard, stubble, pinecone, sponge, steel wool, burlap, rope, nail file, cheese grater, cracked heels, elbows, wool sweater, pineapple, coconut, shark skin, lizard skin, crocodile, cliff, asphalt, rug, doormat, chapped lips, scab, coral, toast, walnut shell

#pr-fluffy Name something that is fluffy.
top: cloud, cotton candy, kitten, pillow, sheep, puppy, bunny, marshmallow, teddy bear, cotton ball
ok: cloud, cotton candy, kitten, pillow, sheep, puppy, bunny, marshmallow, teddy bear, cotton ball, blanket, towel, slippers, dandelion, chick, duckling, feather, pancake, whipped cream, snow, hair, poodle, alpaca, llama, rug, sweater, scarf, earmuffs, bathrobe, cat, dog, pom pom, angora rabbit, mashed potatoes, meringue, souffle

#pr-shiny Name something that is shiny.
top: diamond, mirror, gold, coin, jewelry, silver, glitter, crystal, star, car
ok: diamond, mirror, gold, coin, jewelry, silver, glitter, crystal, star, car, foil, trophy, medal, ring, necklace, pearl, bubble, lip gloss, sequins, shoes, ornament, tinsel, sun, chrome, window, disco ball, spoon, apple, gems, metal, new penny, bald head, nail polish, christmas lights, water, ice, wet floor, sports car, polished wood

#pr-spicy Name something that is spicy.
top: hot sauce, chili pepper, jalapeno, salsa, curry, wasabi, pepper, horseradish, cayenne, buffalo wings
ok: hot sauce, chili pepper=chili, jalapeno, salsa, curry, wasabi, pepper, horseradish, cayenne, buffalo wings=hot wings, ginger, mustard, habanero, sriracha, kimchi, red pepper flakes, paprika, pepperoni, nachos, chili powder, ghost pepper, cinnamon, radish, garlic, onion, spicy chips, tacos, salami, chorizo, pad thai, jambalaya, vindaloo, ginger ale

#pr-sour Name something that is sour.
top: lemon, lime, sour candy, grapefruit, pickle, vinegar, sour cream, yogurt, green apple, cranberry
ok: lemon, lime, sour candy, grapefruit, pickle, vinegar, sour cream, yogurt, green apple, cranberry, sauerkraut, kimchi, tamarind, rhubarb, sourdough, buttermilk, sour milk, kiwi, gooseberry, lemonade, orange juice, cherries, plum, citrus, lemon drop, sour gummy worms, kombucha, tart, pomegranate

#pr-salty Name something that is salty.
top: chips, pretzels, popcorn, french fries, ocean, crackers, peanuts, bacon, pickles, soy sauce
ok: chips, pretzels, popcorn, french fries=fries, ocean=sea water, crackers, peanuts, bacon, pickles, soy sauce, salt, olives, cheese, ham, beef jerky, tears, sweat, anchovies, sardines, salami, pepperoni, sausage, nuts, sunflower seeds, potato chips, soup, ramen, feta, parmesan, butter, pizza, salted caramel, seaweed, cured meat

#pr-sweet Name something that is sweet.
top: candy, sugar, honey, cake, chocolate, ice cream, cookies, fruit, soda, cotton candy
ok: candy, sugar, honey, cake, chocolate, ice cream, cookies, fruit, soda, cotton candy, syrup, maple syrup, donut, pie, jam, jelly, frosting, cupcake, brownie, caramel, marshmallow, lollipop, fudge, watermelon, strawberries, mango, grapes, banana, juice, lemonade, pudding, pancakes, baby, puppy, grandma, kiss, valentine

#pr-crunchy Name something that is crunchy.
top: chips, carrots, apple, celery, popcorn, crackers, cereal, pretzels, nuts, toast
ok: chips, carrots, apple, celery, popcorn, crackers, cereal, pretzels, nuts, toast, granola, cookies, peanut brittle, taco shell, croutons, pickles, cucumber, lettuce, ice, leaves, snow, gravel, bacon, french fries, onion rings, peanuts, almonds, cashews, radish, rice cakes, candy bar, fried chicken, wafer, waffle cone, graham crackers

#pr-squishy Name something that is squishy.
top: stress ball, slime, mud, marshmallow, jelly, pillow, sponge, play dough, water balloon, gummy bears
ok: stress ball, slime, mud, marshmallow, jelly, pillow, sponge, play dough, water balloon, gummy bears, jello, banana, tomato, bread, jellyfish, worm, slug, foam, beanbag, memory foam, belly, cheeks, baby, cake, peach, avocado, grapes, toy, putty, dough, wet sand, frog, tofu, mattress

#pr-slippery Name something that is slippery.
top: ice, soap, banana peel, wet floor, fish, oil, snake, eel, mud, butter
ok: ice, soap, banana peel, wet floor, fish, oil, snake, eel, mud, butter, slide, water, snow, ice rink, frog, seal, jello, noodles, spaghetti, waterslide, slime, rain, wet rocks, bathtub, glass, lotion, wax floor, socks on floor, polished floor, salamander, seaweed, otter, sled, grease, octopus, lip gloss

#pr-bumpy Name something that is bumpy.
top: road, toad, pickle, rollercoaster, dirt road, braille, strawberry, basketball, frog, cauliflower
ok: road, toad, pickle, rollercoaster, dirt road, braille, strawberry, basketball, frog, cauliflower, broccoli, cobblestones, gravel, golf ball, lizard, crocodile, avocado, orange peel, lemon, popcorn ceiling, plane ride, bike ride, mountain path, goosebumps, pineapple, potato, tree bark, raspberry, egg carton, bubble wrap, skin, moon, hike, tire

#pr-stinky Name something that is stinky.
top: socks, garbage, skunk, feet, rotten eggs, diaper, cheese, fish, trash can, gym bag
ok: socks, garbage, skunk, feet, rotten eggs, diaper, cheese, fish, trash can, gym bag, bad breath, onions, garlic, dog, wet dog, sewer, compost, manure, sweat, armpits, toilet, shoes, sneakers, litter box, landfill, dumpster, gym, locker room, durian, sauerkraut, broccoli, old milk, swamp, stinkbug, cabbage, morning breath

#pr-noisy Name something that is noisy.
top: baby, dog, alarm clock, fire truck, thunder, drums, train, siren, crowd, construction
ok: baby, dog, alarm clock, fire truck, thunder, drums, train, siren, crowd, construction, airplane, jackhammer, vacuum, leaf blower, lawn mower, motorcycle, rooster, kids, party, concert, fireworks, parrot, classroom, cafeteria, stadium, traffic, car horn, blender, washing machine, trumpet, whistle, bus, garbage truck, chainsaw, rock band, neighbors

#pr-quiet Name something that is quiet.
top: library, mouse, whisper, night, snow, church, cat, baby sleeping, feather, butterfly
ok: library, mouse, whisper, night, snow, church, cat, baby sleeping, feather, butterfly, owl, fish, ghost, ninja, shadow, desert, forest, empty room, museum, cloud, moon, space, snail, turtle, bunny, giraffe, deer, spider, worm, early morning, mime, hospital, monk, snowfall, sunrise, bedroom, pond

#pr-colorful Name something that is colorful.
top: rainbow, butterfly, parrot, flowers, crayons, peacock, fireworks, balloons, candy, kite
ok: rainbow, butterfly, parrot, flowers, crayons, peacock, fireworks, balloons, candy, kite, markers, paint, toucan, macaw, coral reef, tropical fish, clownfish, sprinkles, gumballs, jelly beans, beach ball, quilt, stained glass, kaleidoscope, tie dye shirt, sunset, christmas lights, confetti, sidewalk chalk, colored pencils, autumn leaves, garden, chameleon, pinata, lollipop, bubble, mural, carousel

#pr-dark Name something that is dark.
top: night, cave, closet, basement, space, shadow, room with lights off, black hole, ocean floor, tunnel
ok: night, cave, closet, basement, space, shadow, room with lights off, black hole, ocean floor, tunnel, attic, forest at night, coal, chocolate, coffee, storm cloud, movie theater, crow, raven, black cat, ink, tar, licorice, under bed, mine, sunglasses, eclipse, haunted house, alley, dungeon, cellar, midnight, deep sea, blackout, tinted windows, dark room, burnt toast

#pr-wet Name something that is wet.
top: water, rain, ocean, pool, towel, tears, sponge, puddle, dog after bath, swimsuit
ok: water, rain, ocean, pool, towel, tears, sponge, puddle, dog after bath, swimsuit, fish, frog, dew, mop, river, lake, shower, bathtub, paint, glue, nose, tongue, sweat, hair, grass in morning, snow, ice cube, slime, mud, waterfall, sprinkler, umbrella, raincoat, diaper, washcloth, wet wipe, soup, juice, milk

#pr-dry Name something that is dry.
top: desert, sand, towel, bread, paper, toast, cracker, leaves, skin, bones
ok: desert, sand, towel, bread, paper, toast, cracker, leaves, skin, bones, hay, straw, dust, cereal, chalk, cotton, clothes from dryer, raisins, beef jerky, dried fruit, flour, rice, pasta, wood, cardboard, sunflower seeds, lips, mouth, humor, cactus, sahara, dead grass, dried flowers, salt, sawdust, wool, dryer, hair, prunes

#pr-gooey Name something that is gooey.
top: slime, glue, melted cheese, honey, marshmallow, caramel, syrup, chocolate, mud, jelly
ok: slime, glue, melted cheese, honey, marshmallow, caramel, syrup, chocolate, mud, jelly, cookie dough, brownies, pizza cheese, toothpaste, peanut butter, frosting, gum, smores, cinnamon roll, oatmeal, pudding, snot, lava, molasses, cake batter, putty, play dough, jello, egg yolk, nacho cheese, fudge, sap, mac and cheese, grilled cheese

#pr-cozy Name something that is cozy.
top: blanket, fireplace, bed, sweater, pajamas, slippers, hot chocolate, couch, socks, pillow
ok: blanket, fireplace, bed, sweater, pajamas, slippers, hot chocolate, couch, socks, pillow, cabin, hoodie, quilt, robe, bath, candles, tea, soup, cat, dog, book nook, beanbag, hammock, sleeping bag, fort, fuzzy socks, armchair, scarf, mittens, rainy day, snow day, cuddles, coffee shop, nest, cottage, sweatpants, heated blanket

#pr-scary Name something that is scary.
top: spiders, ghosts, snakes, clowns, dark, monsters, sharks, heights, thunder, zombies
ok: spiders, ghosts, snakes, clowns, dark, monsters, sharks, heights, thunder, zombies, haunted house, bats, vampire, witch, werewolf, mummy, skeleton, rollercoaster, dentist, shots, tests, public speaking, storms, tornado, bears, wolves, alligators, bees, needles, horror movies, nightmares, getting lost, being alone, basement, deep water, scorpions, rats

#pr-funny Name something that is funny.
top: clown, joke, cartoon, comedian, monkey, tickling, funny face, puppy, prank, whoopee cushion
ok: clown, joke, cartoon, comedian, monkey, tickling, funny face, puppy, prank, whoopee cushion, knock knock joke, pun, riddle, meme, sitcom, cat video, baby laughing, goat, penguin, slapstick, dad joke, silly hat, fake mustache, rubber chicken, laughing gas, hiccups, funny dance, banana peel, grandpa, uncle, best friend, magician, puppet, mime, sloth

#pr-precious Name something that is valuable.
top: gold, diamonds, money, jewelry, family, time, house, car, friends, health
ok: gold, diamonds, money, jewelry, family, time, house, car, friends, health, love, rings, paintings, art, antiques, rare coins, stamps, baseball cards, photos, memories, pets, kids, education, water, oil, silver, platinum, pearls, crown jewels, treasure, phone, computer, wedding ring, heirloom, life, freedom, trust, sleep

#pr-fragile Name something that is fragile.
top: glass, egg, vase, china, light bulb, mirror, cookie, snowflake, bubble, ornament
ok: glass, egg, vase, china, light bulb, mirror, cookie, snowflake, bubble, ornament, phone screen, butterfly, baby bird, feelings, ego, heart, bones, porcelain doll, teacup, eyeglasses, ice, cracker, potato chip, leaf, sandcastle, house of cards, crystal, eggshell, flower, spider web, window, plate, snow globe, ceramic mug, tv, laptop

#pr-flat Name something that is flat.
top: paper, pancake, table, floor, pizza, road, map, tortilla, coin, screen
ok: paper, pancake, table, floor, pizza, road, map, tortilla, coin, screen, desk, plate, wall, mirror, door, tv, phone, tablet, book cover, card, photo, sticker, flat tire, flounder, stingray, iron, cookie, cracker, envelope, mousepad, rug, field, desert, prairie, pond, ice rink, frisbee, pita, crepe, soda gone flat

#pr-tall Name something that is tall.
top: giraffe, skyscraper, tree, mountain, tower, basketball player, ladder, building, dad, redwood
ok: giraffe, skyscraper, tree, mountain, tower, basketball player, ladder, building, dad, redwood, lighthouse, eiffel tower, statue of liberty, flagpole, crane, telephone pole, stilts, sunflower, palm tree, totem pole, rocket, castle, church steeple, windmill, water tower, ostrich, elephant, moose, horse, giant, tall glass, ferris wheel, roller coaster, tall tale, cliff

#pr-long Name something that is long.
top: snake, train, river, road, rope, hair, giraffe neck, ruler, line, movie
ok: snake, train, river, road, rope, hair, giraffe neck, ruler, line, movie, bridge, highway, hallway, limo, string, noodle, spaghetti, scarf, ladder, hose, tunnel, wall, worm, eel, rope swing, story, speech, wait, lecture, book, trip, winter, summer, day, year, pencil, stick, sword, dress, beard, word, list

#pr-short Name something that is short.
top: ruler, pencil, mouse, baby, minute, story, hair, poem, shorts, nap
ok: ruler, pencil, mouse, baby, story, hair, poem, shorts, nap, minute, second, break, vacation, recess, weekend, summer, ant, puppy, kitten, toddler, hobbit, elf, candle, stub, haiku, joke, text, note, line, video, song, trip, walk, dachshund, corgi, chihuahua, word, temper, fuse, cut, crayon, wait

#pr-thin Name something that is thin.
top: paper, string, thread, hair, needle, spaghetti, wire, pencil, stick, model
ok: paper, string, thread, hair, needle, spaghetti, wire, pencil, stick, model, ice, pancake, crepe, rope, toothpick, chopstick, noodle, straw, twig, blade, pin, phone, laptop, tablet, cracker, potato chip, card, coin, book page, tissue, plastic wrap, foil, skeleton, snake, worm, crust, air, mint, tortilla

#pr-old Name something that is old.
top: dinosaurs, grandparents, pyramids, fossils, antiques, castle, mountains, trees, coins, books
ok: dinosaurs, grandparents=grandpa=grandma, pyramids, fossils, antiques, castle, mountains, trees, coins, books, rocks, sun, stars, moon, earth, universe, ruins, mummies, statues, paintings, cathedral, records, photos, cheese, bread, newspaper, map, tortoise, redwood, great grandma, attic, museum, history, jokes, songs, movies, car, house, shoes
`;
