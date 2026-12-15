// Same Brain / Oddball prompts, batch 22: things that move or make noise. Format: see ../prompts.js.
export const RAW = `
#ac-spin Name something that spins.
top: top, wheel, fan, merry go round, ferris wheel, earth, washing machine, record, windmill, tornado
ok: top=spinning top, wheel, fan, merry go round=carousel, ferris wheel, earth, washing machine, record, windmill, tornado, helicopter blades, propeller, figure skater, ballerina, dreidel, fidget spinner, pinwheel, globe, blender, office chair, dryer, yo yo, frisbee, basketball on finger, hurricane, planet, tire, bike wheel, teacup ride, salad spinner, ceiling fan, drill, dancer, dog chasing tail, weathervane

#ac-buzz Name something that buzzes.
top: bee, fly, alarm clock, phone, mosquito, wasp, doorbell, hornet, razor, bug
ok: bee, fly, alarm clock, phone, mosquito, wasp, doorbell, hornet, razor, bug, bumblebee, electric toothbrush, buzzer, game show buzzer, cicada, light bulb, neon sign, fridge, vibrating phone, kazoo, hair clippers, power lines, fluorescent light, timer, smoke detector, microwave, dryer, beetle, hummingbird, chainsaw, drone, text message, intercom

#ac-stretch Name something that stretches.
top: rubber band, gum, elastic, slime, taffy, yoga pants, spandex, cheese, cat, balloon
ok: rubber band, gum, elastic, slime, taffy, yoga pants, spandex, cheese=pizza cheese=melted cheese, cat, balloon, leggings, socks, dough, pizza dough, bungee cord, rope, sweater, waistband, muscles, skin, stretchy pants, putty, hair tie, resistance band, tights, swimsuit, trampoline, slinky toy, accordion, budget, truth, limo

#ac-glow Name something that glows in the dark.
top: glow stick, firefly, stars, moon, nightlight, jellyfish, watch, cat eyes, stickers, glow in the dark stars
ok: glow stick, firefly, stars, moon, nightlight=night light, jellyfish, watch, cat eyes, stickers, glow in the dark stars, anglerfish, lightning bug, phone screen, tv, alarm clock, exit sign, light switch, plankton, mushrooms, glowworm, glow paint, bracelets, necklaces, toys, ghost, skeleton costume, eyes, candle, embers, lava, radioactive stuff, aurora, shoes

#ac-beep Name something that beeps.
top: microwave, alarm clock, car horn, smoke detector, truck backing up, phone, timer, cash register, watch, heart monitor
ok: microwave, alarm clock, car horn, smoke detector, truck backing up, phone, timer, cash register, watch, heart monitor, oven, dishwasher, washing machine, dryer, thermometer, metal detector, robot, scanner, video game, pager, car keys, crosswalk signal, seatbelt reminder, fridge door, toy, calculator, game show, censor, keypad, alarm system, carbon monoxide detector, coffee maker

#ac-drip Name something that drips.
top: faucet, water, rain, ice cream, candle, sweat, roof, nose, icicle, paint
ok: faucet=tap, water, rain, ice cream, candle, sweat, roof, nose, icicle, paint, coffee maker, honey, syrup, popsicle, sink, shower, pipe, air conditioner, wet clothes, umbrella, gutter, leaves, cave, stalactite, snow cone, wax, blood, tears, drool, sauce, pizza grease, sap, maple tree, ice, melting snowman, hose

#ac-tick Name something that ticks.
top: clock, watch, kitchen timer, timer, metronome, grandfather clock, alarm clock, pocket watch, stopwatch, egg timer
ok: clock, watch, timer, metronome, grandfather clock, alarm clock, pocket watch, stopwatch, egg timer, kitchen timer, cuckoo clock, wall clock, turn signal, bike wheel, heart, wristwatch, game show clock, chess clock, sundial, hourglass, parking meter, taxi meter, countdown, sprinkler, radiator, cooling engine, cricket, deadline, bug, tick, gear

#ac-sparkle Name something that sparkles.
top: diamond, glitter, stars, snow, water, jewelry, eyes, sequins, fireworks, crystal
ok: diamond, glitter, stars, snow, water, jewelry, eyes, sequins, fireworks, crystal, sparklers, tinsel, christmas lights, disco ball, sunlight on water, ocean, lake, frost, ice, gems, rings, tiara, crown, wand, fairy dust, sparkling water, smile, teeth, dew, eyeshadow, nail polish, lip gloss, rhinestones, ornaments, chandelier, christmas ornaments

#ac-roll Name something that rolls.
top: ball, wheel, dice, marble, bowling ball, tire, eyes, egg, log, rolling pin
ok: ball, wheel, dice, marble, bowling ball, tire, eyes, egg, log, rolling pin, skateboard, car, bike, wagon, cart, stroller, barrel, coin, snowball, boulder, rock, can, pencil, orange, apple, tumbleweed, hamster ball, roller skates, cheese wheel, dog, pig in mud, thunder, credits, waves, carpet, sushi, cinnamon roll

#ac-hop Name something that hops.
top: bunny, frog, kangaroo, rabbit, grasshopper, toad, cricket, kids, flea, bird
ok: bunny, frog, kangaroo, rabbit, grasshopper, toad, cricket, kids, flea, bird, wallaby, hare, robin, sparrow, pogo stick, hopscotch player, cricket bug, kangaroo rat, jerboa, tree frog, locust, easter bunny, sack racer, popcorn, ball, beans, jumping bean, lemur, cricket ball, bus, people dancing, springtail, rock skipping, toddler

#ac-crawl Name something that crawls.
top: baby, bug, ant, spider, snake, worm, caterpillar, snail, crab, lizard
ok: baby, bug, ant, spider, snake, worm, caterpillar, snail, crab, lizard, turtle, cockroach, slug, centipede, beetle, ladybug, inchworm, tick, scorpion, lobster, millipede, soldier, alligator, crocodile, mouse, cat, dog, traffic, time, vine, ivy, tortoise, larva, maggot, toddler, sea star

#ac-swing Name something that swings.
top: swing, pendulum, monkey, door, baseball bat, golf club, hammock, gate, tire swing, rope swing
ok: swing, pendulum, monkey, door, baseball bat=bat, golf club, hammock, gate, tire swing, rope swing, chandelier, trapeze artist, clock pendulum, porch swing, tail, arms, hips, mood, vote, tennis racket, hockey stick, dancer, jazz band, crane, wrecking ball, earrings, ponytail, swinging bridge, rocking chair, cradle, sloth, gibbon

#ac-sink Name something that sinks in water.
top: rock, anchor, coin, ship, stone, submarine, key, metal, brick, sand
ok: rock, anchor, coin, ship, stone, submarine, metal, brick, sand, key, ring, phone, shoes, bowling ball, glass, marble, hammer, nail, spoon, fork, weights, scuba diver, treasure chest, iron, gold, pebble, dirt, mud, clay, sunken ship, steel, sinker, lead, car, egg, apple seed

#ac-freeze Name something you can freeze.
top: water, ice cream, food, meat, juice, popsicles, ice cubes, peas, leftovers, bread
ok: water, ice cream, food, meat, juice, popsicles, ice cubes, peas, leftovers, bread, chicken, fish, steak, soup, vegetables, fruit, berries, bananas, pizza, cookies, cake, milk, cheese, butter, grapes, smoothie, lemonade, pipes, pond, lake, screen, computer, phone, frame, time, assets, motion, ice pops

#ac-burn Name something that can burn.
top: wood, paper, candle, toast, food, skin, fire, house, leaves, coal
ok: wood, paper, candle, toast, food, skin, fire, house, leaves, coal, forest, logs, matches, tongue, fingers, sunburn, cookies, popcorn, rice, pizza, bacon, marshmallow, gas, oil, cloth, hair, building, trash, grass, hay, cardboard, rubber, plastic, calories, cd, eyes, chili

#ac-shrink Name something that shrinks.
top: clothes, sweater, wool, balloon, jeans, ice, shirt, socks, budget, wallet
ok: clothes, sweater, wool, balloon, jeans, ice, shirt, socks, budget, wallet, cotton, pants, puddle, snowman, savings, dried fruit, raisins, grapes, sponge, plastic, shrink wrap, bank account, waistline, attention span, pupil, muscles, ice cube, glacier, spinach, alice, laundry, plants, crowd, time, patience, ego
`;
