// Same Brain / Oddball prompts, batch 20: more places. Format: see ../prompts.js.
export const RAW = `
#pl-toystore Name something you find in a toy store.
top: dolls, stuffed animals, board games, puzzles, balls, toy cars, action figures, blocks, video games, kites
ok: dolls, stuffed animals=plush toys, board games, puzzles, balls, toy cars, action figures, blocks, video games, kites, teddy bears, yo yos, bubbles, crayons, art supplies, train sets, remote control cars, robots, dollhouses, play dough, water guns, jump ropes, scooters, bikes, costumes, slime, card games, marbles, building sets, science kits, toy kitchens, rubber ducks, magic kits, kids, parents

#pl-mall Name something you find at a shopping mall.
top: stores, food court, escalators, clothes, shoes, people, benches, movie theater, fountain, parking lot
ok: stores=shops, food court, escalators, clothes, shoes, people, benches, movie theater, fountain, parking lot, elevators, bathrooms, kiosks, security guards, carousel, arcade, jewelry store, toy store, bookstore, pretzels, cinnamon rolls, department store, sales, bags, mannequins, music, directory, play area, strollers, teenagers, santa, photo booth, phone store, makeup counter, perfume

#pl-stadium Name something you find at a stadium.
top: seats, fans, field, scoreboard, players, hot dogs, bleachers, lights, concession stand, big screen
ok: seats, fans, field, scoreboard, players, hot dogs, bleachers, lights, concession stand, big screen, popcorn, nachos, soda, peanuts, cotton candy, mascot, cheerleaders, referees, coaches, locker rooms, tickets, parking lot, gift shop, jerseys, foam fingers, press box, luxury boxes, announcer, band, goalposts, dugout, bullpen, track, turf, bathrooms, security, ushers, vendors

#pl-bank Name something you find at a bank.
top: money, tellers, vault, atm, safe, checks, pens on chains, security guard, deposit slips, lollipops
ok: money, tellers, vault, atm, safe, checks, pens on chains, security guard, deposit slips, lollipops, coins, cash, line, counter, glass windows, cameras, safety deposit boxes, loan officer, manager, computers, drive through, coin counter, brochures, credit cards, debit cards, desks, chairs, calendar, clock, piggy banks, gold, dog treats, waiting area, coffee

#pl-barn Name something you find in a barn.
top: hay, horses, cows, pigs, chickens, tractor, straw, saddles, pitchfork, barn owl
ok: hay, horses, cows, pigs, chickens, tractor, straw, saddles, pitchfork, barn owl=owl, goats, sheep, mice, cats, loft, stalls, feed, buckets, rope, tools, ladder, lantern, troughs, eggs, rooster, ducks, bales, manure, flies, spiders, bridles, horseshoes, milk pails, wagon, plow, shovels, wheelbarrow, kittens, weathervane, barn dance

#pl-beach Name something you find washed up on a beach.
top: shells, seaweed, driftwood, rocks, sea glass, starfish, jellyfish, trash, crabs, bottles
ok: shells=seashells, seaweed, driftwood, rocks, sea glass, starfish, jellyfish, trash, crabs, bottles, message in a bottle, sand dollars, fish, dead fish, pebbles, coral, kelp, plastic, flip flops, toys, buckets, rope, nets, fishing line, pieces of wood, coconuts, whale, seals, turtles, sponges, feathers, cans, buoys, shoes, pearls, treasure

#pl-zoo-shop Name something you find in a zoo gift shop.
top: stuffed animals, t shirts, postcards, toys, hats, keychains, magnets, books, mugs, candy
ok: stuffed animals=plush toys, t shirts, postcards, toys, hats, keychains, magnets, books, mugs, candy, snow globes, puzzles, pens, pencils, stickers, water bottles, backpacks, cups, posters, figurines, animal masks, puppets, jewelry, bookmarks, maps, binoculars, coloring books, fudge, socks, sweatshirts, umbrellas, sunglasses, bags, cards, games

#pl-icecream Name something you find at an ice cream shop.
top: ice cream, cones, sprinkles, sundaes, milkshakes, waffle cones, toppings, scoops, hot fudge, whipped cream
ok: ice cream, cones, sprinkles, sundaes, milkshakes, waffle cones, toppings, scoops, hot fudge, whipped cream, cherries, cups, spoons, napkins, banana splits, nuts, freezers, menu, sorbet, sherbet, frozen yogurt, floats, cookies, brownies, sauces, caramel, gummy bears, kids, counter, tip jar, samples, tasting spoons, ice cream cake, smoothies, line, sticky tables

#pl-candystore Name something you find in a candy store.
top: lollipops, chocolate, gummy bears, jelly beans, candy canes, licorice, fudge, taffy, gumballs, jawbreakers
ok: lollipops, chocolate, gummy bears, jelly beans, candy canes, licorice, fudge, taffy, gumballs, jawbreakers, rock candy, cotton candy, mints, caramels, truffles, gummy worms, sour candy, candy bars, bubble gum, marshmallows, lemon drops, peppermints, toffee, peanut brittle, candy buttons, candy necklaces, chocolate covered pretzels, jars, scoops, bags, kids, scale, sugar, nougat, malt balls

#pl-makeup Name something you find in a makeup bag.
top: lipstick, mascara, eyeliner, foundation, blush, eyeshadow, lip gloss, brushes, mirror, concealer
ok: lipstick, mascara, eyeliner, foundation, blush, eyeshadow, lip gloss, brushes, mirror, concealer, powder, bronzer, highlighter, tweezers, eyelash curler, sponge, nail polish, nail file, lip balm, lip liner, primer, setting spray, makeup remover, cotton pads, false eyelashes, perfume, hair ties, bobby pins, comb, moisturizer, sunscreen, cotton swabs, hand cream, compact

#pl-schoolbus Name something you see on a school bus.
top: seats, kids, bus driver, backpacks, windows, stop sign, emergency exit, lunchboxes, seat belts, mirrors
ok: seats, kids, bus driver, backpacks, windows, stop sign, emergency exit, lunchboxes, seat belts, mirrors, gum under seats, books, phones, flashing lights, steering wheel, aisle, door, steps, fire extinguisher, first aid kit, noise, spitballs, notes, homework, snacks, rules, tears, friends, bullies, fogged windows, field trip, radio, coats, yellow paint

#pl-spaceship Name something you find on a spaceship.
top: astronauts, controls, oxygen tanks, space suits, helmets, computers, windows, space food, buttons, engine
ok: astronauts, controls, oxygen tanks, space suits, helmets, computers, windows, space food, buttons, engine, rockets, fuel, captain, pilot, robot, aliens, beds, sleeping bags, toilet, exercise bike, airlock, radio, cameras, screens, lights, seats, seatbelts, laser, shields, cargo, plants, experiments, map, telescope, escape pod, hatch, control panel, joystick

#pl-aquarium Name something you see in an aquarium.
top: fish, sharks, jellyfish, octopus, stingrays, sea turtles, tanks, penguins, starfish, seahorses
ok: fish, sharks, jellyfish, octopus, stingrays, sea turtles, tanks, penguins, starfish, seahorses, dolphins, seals, sea lions, otters, eels, crabs, lobsters, coral, clownfish, angelfish, piranhas, whale shark, beluga whales, touch pool, tunnel, glass, divers, sea anemones, sea urchins, shrimp, puffer fish, manta ray, kids, gift shop, feeding time, frogs, alligators

#pl-farmersmarket Name something you find at a farmers market.
top: vegetables, fruit, honey, flowers, bread, eggs, jam, cheese, tomatoes, corn
ok: vegetables, fruit, honey, flowers, bread, eggs, jam, cheese, tomatoes, corn, apples, peaches, berries, strawberries, lettuce, herbs, pies, cookies, baked goods, pickles, salsa, soap, candles, crafts, plants, meat, milk, maple syrup, pumpkins, potatoes, carrots, musicians, tents, baskets, coffee, lemonade, kettle corn, dogs

#pl-sewing Name something in a sewing kit.
top: needles, thread, scissors, pins, buttons, thimble, measuring tape, pin cushion, safety pins, seam ripper
ok: needles, thread, scissors, pins, buttons, thimble, measuring tape=tape measure, pin cushion, safety pins, seam ripper, fabric, chalk, needle threader, snaps, hooks, zippers, patches, ribbon, elastic, bobbins, embroidery floss, yarn, crochet hook, lace, iron on patches, fabric marker, glue, beads, sequins, pattern, felt, hem tape

#pl-couch Name something you find under a couch cushion.
top: coins, crumbs, remote, popcorn, pens, toys, keys, money, phone, hair ties
ok: coins, crumbs, remote, popcorn, pens, toys, keys, money, phone, hair ties, socks, lint, dust, candy, food, earrings, chips, receipts, pencils, bobby pins, buttons, marbles, paper clips, crayons, pet hair, dog toys, sunglasses, lip balm, batteries, game pieces, cards, wrappers, cat
`;
