// Same Brain / Oddball prompts, batch 15: holidays, seasons and nature. Format: see ../prompts.js.
export const RAW = `
#ss-christmas Name something you see at Christmas.
top: christmas tree, presents, santa, lights, ornaments, stockings, snow, wreath, candy canes, reindeer
ok: christmas tree=tree, presents=gifts, santa=santa claus, lights, ornaments, stockings, snow, wreath, candy canes, reindeer, snowman, mistletoe, elves, sleigh, cookies, milk, gingerbread house, tinsel, star, angel, nativity scene, carolers, poinsettia, ribbons, bows, wrapping paper, chimney, fireplace, holly, nutcracker, advent calendar, christmas cards, ugly sweaters, bells

#ss-easter Name something you see at Easter.
top: easter eggs, easter bunny, baskets, chocolate bunnies, jelly beans, chicks, flowers, egg hunt, lilies, ham
ok: easter eggs, easter bunny, baskets, chocolate bunnies, jelly beans, chicks, flowers, egg hunt, lilies, ham, egg dye, grass, candy, marshmallow chicks, bonnets, new dresses, church, cross, lambs, tulips, daffodils, plastic eggs, hot cross buns, spring, pastel colors, ducklings, carrots, chocolate eggs, family dinner, deviled eggs, parade, rabbits

#ss-valentine Name something you see on Valentine's Day.
top: hearts, roses, chocolate, cards, cupid, flowers, candy hearts, teddy bears, balloons, red
ok: hearts, roses, chocolate, cards=valentines, cupid, flowers, candy hearts, teddy bears, balloons, red, pink, love letters, kisses, hugs, candy, dinner date, candles, jewelry, lace, arrows, ribbons, cupcakes, cookies, couples, poems, chocolates in heart box, stuffed animals, glitter, stickers, sweethearts, rings, proposals, x and o

#ss-july4 Name something you see at a summer parade.
top: floats, marching band, flags, balloons, candy, clowns, firetrucks, horses, people, music
ok: floats, marching band, flags, balloons, candy, clowns, firetrucks=fire trucks, horses, people, music, police cars, cheerleaders, baton twirlers, drums, tubas, convertibles, mayor, beauty queen, veterans, scouts, dancers, stilt walkers, bubbles, kids, confetti, banners, motorcycles, tractors, mascots, bikes, wagons, costumes, crowds, sidewalk chairs

#ss-fall Name something you see in the fall.
top: leaves, pumpkins, apples, scarecrows, acorns, rain, sweaters, football, corn, squirrels
ok: leaves=falling leaves=fall leaves, pumpkins, apples, scarecrows, acorns, rain, sweaters, football, corn, squirrels, hay bales, corn maze, geese flying south, wind, rakes, leaf piles, mums, gourds, harvest, school buses, jackets, boots, pumpkin spice, apple cider, caramel apples, halloween decorations, turkey, pie, pinecones, bare trees, migrating birds, frost, bonfires, fog, sunflowers

#ss-spring Name something you see in the spring.
top: flowers, rain, birds, butterflies, baby animals, green grass, tulips, umbrella, bees, rainbows
ok: flowers, rain, birds, butterflies, baby animals, green grass=grass, tulips, umbrella, bees, rainbows, daffodils, blossoms, cherry blossoms, buds, robins, nests, eggs, lambs, chicks, ducklings, mud, puddles, rain boots, gardens, seeds, kites, easter eggs, allergies, pollen, picnics, bicycles, longer days, sunshine, mowing lawn, baseball, worms, frogs, tadpoles

#ss-snowday Name something kids do on a snow day.
top: build snowman, sled, snowball fight, make snow angels, drink hot chocolate, sleep in, watch movies, build snow fort, play video games, shovel snow
ok: build snowman, sled, snowball fight, make snow angels, drink hot chocolate, sleep in, watch movies, build snow fort, play video games, shovel snow, catch snowflakes, ski, ice skate, make snow ice cream, bake cookies, stay in pajamas, play board games, read, nap, watch tv, wear boots, look out window, make igloo, have pillow fight, cuddle, eat soup, play outside, make tunnels, go tubing

#ss-weather-word Name something you see during a storm.
top: lightning, rain, dark clouds, puddles, wind, hail, umbrellas, flooding, power lines down, rainbow
ok: lightning, rain, dark clouds=clouds, puddles, wind, hail, umbrellas, flooding=floods, power lines down, rainbow, thunder, fallen trees, branches, leaves, snow, sleet, tornado, waves, mud, raincoats, candles, flashlights, power outage, blowing trash, flashing lights, birds hiding, wet dogs, closed roads, sirens, gray sky, wet streets, windows rattling

#ss-ocean Name something you find at the bottom of the ocean.
top: sand, shipwreck, treasure, coral, shells, rocks, fish, seaweed, crabs, starfish
ok: sand, shipwreck, treasure, coral, shells, rocks, fish, seaweed, crabs, starfish, octopus, sea urchin, clams, oysters, pearls, anglerfish, eels, lobsters, sea cucumbers, submarine, anchor, trash, old boots, volcanoes, trenches, sea sponge, jellyfish, squid, sharks, whale bones, kelp, sea anemone, plankton, divers, mud, cables, coins

#ss-mountain Name something you find on a mountain.
top: snow, rocks, trees, goats, trails, eagles, bears, cabins, caves, ski lifts
ok: snow, rocks, trees, goats=mountain goats, trails, eagles, bears, cabins, caves, ski lifts, hikers, climbers, skiers, waterfalls, streams, lakes, cliffs, peaks, glaciers, clouds, wildflowers, pine trees, deer, elk, marmots, campers, tents, lodge, ice, wind, avalanche, valley, summit, flags, snowboarders, yaks, ranger station

#ss-river Name something you find at a river.
top: water, fish, rocks, boats, ducks, bridge, frogs, trees, sand, beavers
ok: water, fish, rocks, boats, ducks, bridge, frogs, trees, sand, beavers, mud, canoe, kayak, otters, turtles, fishing poles, fishermen, rafts, rapids, waterfall, dam, reeds, cattails, dragonflies, herons, geese, salmon, trout, pebbles, current, banks, tadpoles, snakes, mosquitoes, swimmers, rope swing, picnic area, river otter, raccoons

#ss-sky-night Name something you see in the night sky.
top: stars, moon, planets, shooting stars, clouds, airplanes, satellites, constellations, big dipper, fireflies
ok: stars, moon, planets, shooting stars=shooting star, clouds, airplanes, satellites, constellations, big dipper, fireflies, milky way, comets, meteors, northern lights, bats, owls, mars, venus, jupiter, saturn, international space station, ufo, fireworks, lightning, full moon, crescent moon, north star, orion, galaxy, darkness, airplane lights, drones, helicopter, moths, city lights

#ss-insect-garden Name something that lives in a tree.
top: birds, squirrels, owls, monkeys, koalas, bugs, sloths, bees, spiders, raccoons
ok: birds, squirrels, owls, monkeys, koalas, bugs, sloths, bees, spiders, raccoons, woodpeckers, caterpillars, ants, termites, beetles, snakes, tree frogs, lizards, possums, bats, chipmunks, leopards, orangutans, lemurs, parrots, toucans, robins, crows, nests, beehives, kids in treehouse, cicadas, moths, butterflies, ladybugs, eagles, porcupines, red pandas

#ss-trash Name something that is good for the planet.
top: recycling, trees, planting trees, solar power, bikes, walking, composting, reusable bags, wind power, less plastic
ok: recycling, trees, planting trees, solar power=solar panels, bikes=biking, walking, composting, reusable bags, wind power, less plastic, electric cars, turning off lights, saving water, gardening, bees, public transport, picking up litter, reusable water bottles, buying local, eating less meat, shorter showers, thrifting, reusing, conserving energy, rain barrels, carpooling, hybrid cars, clean energy, paper straws, cloth napkins, line drying clothes, protecting forests

#ss-pumpkin Name something you can make with pumpkins.
top: pumpkin pie, jack o lantern, pumpkin bread, pumpkin soup, roasted seeds, pumpkin muffins, pumpkin spice latte, pumpkin cookies, pumpkin cake, decorations
ok: pumpkin pie, jack o lantern, pumpkin bread, pumpkin soup, roasted seeds=pumpkin seeds, pumpkin muffins, pumpkin spice latte, pumpkin cookies, pumpkin cake, decorations, pumpkin pancakes, pumpkin cheesecake, pumpkin puree, pumpkin ravioli, pumpkin risotto, pumpkin butter, pumpkin smoothie, pumpkin ice cream, pumpkin carving, pumpkin bowl, pumpkin roll, pumpkin waffles, pumpkin pudding, pumpkin curry, pumpkin chili, pumpkin cupcakes, pumpkin scones, centerpiece, bird feeder, carriage, pumpkin mask

#ss-apple Name something made with apples.
top: apple pie, applesauce, apple juice, apple cider, caramel apples, apple crisp, apple turnover, candy apples, apple muffins, apple bread
ok: apple pie, applesauce, apple juice, apple cider=cider, caramel apples, apple crisp, apple turnover, candy apples, apple muffins, apple bread, apple butter, apple crumble, apple fritters, apple cake, apple strudel, apple jelly, dried apples, apple chips, apple cobbler, apple dumplings, apple tart, apple pancakes, apple salad, waldorf salad, apple vinegar, baked apples, apple sauce cake, apple smoothie, apple jam, apple slices, apple donuts

#ss-garden-pests Name something that can ruin a picnic.
top: ants, rain, bees, flies, wasps, mosquitoes, wind, storm, forgetting food, bears
ok: ants, rain, bees, flies, wasps, mosquitoes, wind, storm=thunderstorm, forgetting food, bears, seagulls, squirrels, raccoons, dogs, spilled drinks, sunburn, heat, cold, mud, wet grass, no shade, rotten food, food poisoning, fighting, crying kids, lost keys, ticks, yellow jackets, hornets, snakes, lightning, no bathrooms, crowds, broken cooler

#ss-snow-make Name something you can make with snow.
top: snowman, snowball, snow angel, igloo, snow fort, sled hill, snow cone, snow ice cream, snow sculpture, tunnel
ok: snowman, snowball, snow angel, igloo, snow fort, sled hill, snow cone, snow ice cream, snow sculpture, tunnel, snow castle, footprints, snow dog, snow cat, snow bunny, snowwoman, snow family, snow wall, slide, ramp, maze, ice rink, water, slush, snow lantern, snow cave, art, letters, pictures, snowboard jump, snowball fight, snow monster

#ss-camp-sound Name something you hear in the forest.
top: birds, wind, owls, leaves rustling, crickets, woodpecker, water, twigs snapping, squirrels, frogs
ok: birds, wind, owls, leaves rustling=leaves, crickets, woodpecker, water=stream, twigs snapping=twigs, squirrels, frogs, wolves howling=wolves, bears, deer, footsteps, rain, thunder, bees, buzzing, mosquitoes, chipmunks, coyotes, echoes, waterfall, creek, branches, trees creaking, bugs, silence, hikers, campfire crackling, axes, voices, cicadas, elk bugling

#ss-ice Name something that is made of ice.
top: ice cube, igloo, icicle, glacier, iceberg, ice rink, snow cone, ice sculpture, hail, frost
ok: ice cube, igloo, icicle, glacier, iceberg, ice rink, snow cone, ice sculpture, hail, frost, ice castle, ice hotel, frozen lake, frozen pond, sleet, ice pop, slushie, shaved ice, ice skating rink, ice block, ice palace, ice bridge, ice cap, polar ice, ice sheet, hailstones, snowflake, ice dam, ice crown, ice cream
`;
