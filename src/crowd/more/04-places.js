// Same Brain / Oddball prompts, batch 04: places. Format: see ../prompts.js.
export const RAW = `
#pl-hospital Name something you find in a hospital.
top: bed, doctor, nurse, wheelchair, ambulance, stretcher, patient, medicine, x ray, waiting room
ok: bed, doctor, nurse, wheelchair, ambulance, stretcher, patient, medicine, x ray, waiting room, stethoscope, needle=syringe, bandage, crutches, hospital gown=gown, iv, heart monitor, thermometer, gloves, mask, scalpel, cast, surgeon, elevator, vending machine, flowers, get well card, cafeteria, pharmacy, operating room, emergency room, oxygen tank, sling, pillow, blood pressure cuff, curtain, baby

#pl-library Name something you find in a library.
top: books, shelves, librarian, computers, magazines, tables, chairs, library card, newspapers, desk
ok: books, shelves, librarian, computers, magazines, tables, chairs, library card, newspapers, desk, movies=dvds, audiobooks, encyclopedia, dictionary, atlas, bookmarks, printer, photocopier=copier, reading lamp, beanbag, rug, story time, book drop, globe, maps, posters, study rooms, wifi, catalog, comics, graphic novels, picture books, novels, cookbooks, signs, checkout desk, scanner, book cart

#pl-supermarket Name something you find in a supermarket.
top: food, shopping cart, cashier, fruit, vegetables, milk, bread, checkout, shelves, baskets
ok: food, shopping cart=cart, cashier, fruit, vegetables, milk, bread, checkout, shelves, baskets, meat, cereal, snacks, frozen food, freezer, bakery, deli, eggs, cheese, candy, soda, flowers, coupons, receipt, bags, scale, aisles, price tags, conveyor belt, self checkout, cleaning supplies, pet food, magazines, samples, employees, cookies, juice, water, toilet paper

#pl-bakery Name something you find in a bakery.
top: bread, cake, cookies, cupcakes, donuts, muffins, croissants, pies, bagels, baker
ok: bread, cake, cookies, cupcakes, donuts=doughnuts, muffins, croissants, pies, bagels, baker, rolls, baguette, cinnamon rolls, brownies, pastries, scones, danish, eclairs, macarons, tarts, oven, flour, rolling pin, display case, birthday cake, wedding cake, pretzels, buns, sourdough, apron, mixer, frosting, sprinkles, coffee, cake box

#pl-hotel Name something you find in a hotel room.
top: bed, towels, tv, pillows, phone, shampoo, soap, key card, ice bucket, desk
ok: bed, towels, tv, pillows, phone, shampoo, soap, key card, ice bucket, desk, lamp, closet, hangers, iron, hair dryer, safe, coffee maker, mirror, window, curtains, air conditioner, menu, remote, alarm clock, bathrobe=robe, slippers, do not disturb sign, luggage rack, nightstand, bathtub, shower, toilet, chair, carpet, mini fridge, notepad, pen

#pl-car Name something you find inside a car.
top: steering wheel, seats, seatbelt, radio, mirror, gas pedal, brake, glove compartment, cup holder, horn
ok: steering wheel, seats, seatbelt, radio, mirror=rearview mirror, gas pedal, brake, glove compartment, cup holder, horn, dashboard, gear shift, windshield, windows, air conditioner, heater, speedometer, gps, keys, car seat, floor mats, trash, sunglasses, map, napkins, charger, sun visor, airbag, coins, tissues, umbrella, snacks, water bottle, receipts, odometer, turn signal

#pl-attic Name something you find in an attic.
top: boxes, dust, spiders, old clothes, holiday decorations, cobwebs, insulation, furniture, toys, photo albums
ok: boxes, dust, spiders, old clothes, holiday decorations=christmas decorations, cobwebs, insulation, furniture, toys, photo albums=photos, suitcases, trunk, mice, bats, books, lamps, mirror, rocking chair, paintings, letters, yearbooks, baby clothes, records, ladder, fan, window, mothballs, dolls, sports equipment, christmas tree, quilts, sewing machine, typewriter, ghost, junk, mannequin, wedding dress, keepsakes

#pl-basement Name something you find in a basement.
top: washing machine, dryer, furnace, water heater, stairs, spiders, boxes, freezer, laundry, couch
ok: washing machine, dryer, furnace, water heater, stairs, spiders, boxes, freezer, laundry, couch, tools, workbench, ping pong table, pool table, tv, mice, dust, cobwebs, sump pump, pipes, boiler, shelves, canned food, bikes, treadmill, old furniture, dehumidifier, mold, light bulb, fuse box, guest bed, toys, paint cans, flashlight

#pl-gym Name something you find at a gym.
top: weights, treadmill, dumbbells, mirrors, mats, exercise bike, lockers, showers, towels, punching bag
ok: weights, treadmill, dumbbells, mirrors, mats=yoga mats, exercise bike, lockers, showers, towels, punching bag, barbell, bench, kettlebell, rowing machine, elliptical, jump rope, trainer, music, sweat, water bottle, protein shake, stair climber, pull up bar, medicine ball, resistance bands, foam roller, scale, tv, sauna, pool, basketball court, boxing ring, water fountain

#pl-pool Name something you find at a swimming pool.
top: water, lifeguard, diving board, pool noodle, chlorine, ladder, floaties, towels, goggles, swimsuit
ok: water, lifeguard, diving board, pool noodle, chlorine, ladder, floaties=water wings, towels, goggles, swimsuit=bathing suit, slide, deep end, shallow end, lanes, lane ropes, kickboard, beach ball, sunscreen, lounge chairs, umbrella, inner tube, whistle, life ring, snack bar, flip flops, swim cap, kids, hot tub, filter, drain, tiles, snorkel, pool toys, sun

#pl-farmer Name something a farmer uses.
top: tractor, plow, pitchfork, shovel, hoe, rake, seeds, hay, truck, wheelbarrow
ok: tractor, plow, pitchfork, shovel, hoe, rake, seeds, hay, truck, wheelbarrow, barn, bucket, fence, hose, boots, gloves, sickle, scythe, combine=combine harvester, sprinkler, feed, fertilizer, water trough, milking machine, tiller, baler, trailer, rope, hammer, saddle, scarecrow, silo, overalls, straw hat, horse

#pl-circus Name something you see at a circus.
top: clown, elephant, tent, acrobats, ringmaster, trapeze, lion, tightrope, juggler, popcorn
ok: clown, elephant, tent=big top, acrobats, ringmaster, trapeze, lion, tightrope, juggler, popcorn, unicycle, cannon, human cannonball, fire eater, magician, horses, tiger, seals, strongman, ring, cotton candy, peanuts, stilts, balloons, music, band, lion tamer, trampoline, hoops, safety net, spotlight, tickets, red nose, makeup, costumes, monkeys

#pl-museum Name something you see in a museum.
top: paintings, statues, dinosaur bones, artifacts, mummies, sculptures, gift shop, tour guide, fossils, exhibits
ok: paintings, statues, dinosaur bones=dinosaur skeleton, artifacts, mummies=mummy, sculptures, gift shop, tour guide, fossils, exhibits, skeletons, armor, coins, maps, tapestries, vases, pottery, jewelry, signs, guards, velvet rope, benches, glass cases, tickets, audio guide, brochures, model ships, meteorite, space capsule, vintage cars, portraits, totem pole, swords, mammoth, crown jewels, cafe, coat check

#pl-castle Name something you find in a castle.
top: king, queen, throne, crown, moat, drawbridge, tower, knight, dragon, princess
ok: king, queen, throne, crown, moat, drawbridge, tower, knight, dragon, princess, prince, dungeon, walls, gate, flag, banner, sword, shield, armor, horses, guards, jester, servants, great hall, banquet table, chandelier, torches, tapestries, spiral staircase=stairs, turret, catapult, cannon, wizard, ghost, secret passage, ballroom, stable, chapel, portcullis, battlements, treasure

#pl-pirate Name something you find on a pirate ship.
top: pirate, treasure, sails, cannons, flag, parrot, captain, plank, anchor, map
ok: pirate, treasure=treasure chest, sails, cannons, flag=jolly roger, parrot, captain, plank, anchor, map=treasure map, crows nest, steering wheel=helm, sword, hook, eye patch, telescope, rope, barrels, gold, deck, mast, cabin, compass, crew, cannonballs, rats, lantern, peg leg, pirate hat, skull and crossbones, bell, hammocks, lifeboat

#pl-haunted Name something you find in a haunted house.
top: ghosts, cobwebs, spiders, bats, skeletons, creaky doors, witch, vampire, zombies, monsters
ok: ghosts, cobwebs, spiders, bats, skeletons, creaky doors, witch, vampire, zombies, monsters, mummy, werewolf, black cat, candles, coffin, chains, rats, owls, jack o lantern, tombstones, creepy portraits, cauldron, broomstick, moonlight, fog, screams, footsteps, shadows, dust, attic, basement, secret door, chandelier, organ music, trapdoor

#pl-restaurant Name something you find in a restaurant.
top: menu, waiter, tables, chairs, food, chef, plates, forks, napkins, kitchen
ok: menu, waiter=server=waitress, tables, chairs, food, chef, plates, forks, napkins, kitchen, bill=check, tip, glasses, cups, silverware, salt and pepper, ketchup, candles, booths, host, reservations, dessert, drinks, bread basket, high chair, tablecloth, music, bathrooms, cash register, kids menu, crayons, straws, ice water, coffee

#pl-cinema Name something you find at a movie theater.
top: popcorn, screen, seats, candy, soda, tickets, movie, projector, previews, 3d glasses
ok: popcorn, screen, seats, candy, soda, tickets, movie, projector, previews=trailers, 3d glasses, nachos, cup holders, armrests, usher, ticket booth, concession stand, posters, hot dogs, ice cream, aisles, exit signs, curtains, speakers, people, butter, straws, napkins, popcorn machine, sticky floor, arcade games, recliners

#pl-postoffice Name something you find at a post office.
top: mail, letters, packages, stamps, envelopes, mailboxes, postal worker, boxes, scale, tape
ok: mail, letters, packages=parcels, stamps, envelopes, mailboxes, postal worker=mail carrier=mailman, boxes, scale, tape, po box, counter, line, labels, bubble wrap, forms, postcards, mail truck, mail bags, sorting machine, flag, clerk, money orders, packing peanuts, signs, pens, bins

#pl-firestation Name something you find at a fire station.
top: fire truck, firefighters, hoses, ladders, dalmatian, helmets, axes, fire pole, boots, uniforms
ok: fire truck=fire engine, firefighters=firemen, hoses, ladders, dalmatian, helmets, axes, fire pole, boots, uniforms, oxygen tanks, alarms, bell, siren, ambulance, kitchen, beds, garage, fire extinguishers, jackets, gloves, masks, radio, map, flashlights, first aid kit, gym, flag, chief, coffee

#pl-trainstation Name something you find at a train station.
top: trains, tracks, platform, tickets, conductor, benches, clock, timetable, passengers, luggage
ok: trains, tracks, platform, tickets, conductor, benches, clock, timetable=schedule=departure board, passengers, luggage=suitcases, ticket machine, waiting room, announcements, vending machines, cafe=coffee shop, newsstand, escalator, stairs, turnstiles, signs, map, trash cans, police, pigeons, bathrooms, whistle, lockers, taxi stand, bridge, crowds

#pl-airplane Name something you find on an airplane.
top: seats, seatbelt, pilot, flight attendant, wings, window, overhead bin, tray table, bathroom, snacks
ok: seats, seatbelt, pilot, flight attendant, wings, window, overhead bin, tray table, bathroom, snacks, life jacket, oxygen mask, cockpit, engine, luggage, pillow, blanket, headphones, magazine, safety card, call button, reading light, aisle, emergency exit, drinks cart, passengers, armrest, movie screen, sick bag, peanuts, pretzels, wheels, tail, captain, earplugs, neck pillow

#pl-bowling Name something you find at a bowling alley.
top: bowling ball, pins, lanes, bowling shoes, gutter, scoreboard, ball return, snack bar, arcade, bumpers
ok: bowling ball, pins, lanes, bowling shoes, gutter, scoreboard, ball return, snack bar, arcade, bumpers, pizza, nachos, soda, music, lights, socks, trophies, pinsetter, chairs, bowling bag, towel, hand dryer, birthday parties, claw machine, fries, hot dogs

#pl-salon Name something you find in a hair salon.
top: scissors, hairdryer, comb, brush, chairs, mirrors, shampoo, hairspray, stylist, sinks
ok: scissors, hairdryer=blow dryer, comb, brush, chairs, mirrors, shampoo, hairspray, stylist=hairdresser, sinks, capes, clippers, razor, curling iron, straightener, hair dye, foils, curlers=rollers, gel, magazines, towels, spray bottle, apron, broom, cut hair, nail polish, waiting area, appointment book, tip jar, music, barber pole, bobby pins, hair ties, conditioner

#pl-pharmacy Name something you find at a pharmacy.
top: medicine, pills, vitamins, bandages, pharmacist, prescriptions, cough syrup, thermometer, toothpaste, cough drops
ok: medicine, pills, vitamins, bandages, pharmacist, prescriptions, cough syrup, thermometer, toothpaste, cough drops, pain reliever, eye drops, allergy medicine, sunscreen, lotion, makeup, greeting cards, candy, snacks, magazines, razors, deodorant, tissues, hand sanitizer, flu shots, cold medicine, heating pad, ice packs, crutches, reading glasses, contact solution, diapers, baby formula, nail clippers, cotton balls, shampoo

#pl-hardware Name something you find at a hardware store.
top: tools, nails, screws, hammers, paint, wood, drills, ladders, light bulbs, saws
ok: tools, nails, screws, hammers, paint, wood=lumber, drills, ladders, light bulbs, saws, screwdrivers, wrenches, pliers, tape measures, glue, tape, rope, chains, locks, keys, hinges, doorknobs, pipes, wire, batteries, flashlights, extension cords, garden hoses, shovels, rakes, lawn mowers, sandpaper, paintbrushes, paint rollers, caulk, plywood, toolboxes, bolts, wheelbarrows, buckets, gloves, grills, plants

#pl-petshop Name something you find in a pet shop.
top: puppies, kittens, fish, hamsters, birds, pet food, collars, leashes, toys, cages
ok: puppies, kittens, fish, hamsters, birds, pet food, collars, leashes, toys, cages, fish tanks, rabbits, guinea pigs, mice, lizards, snakes, turtles, parrots, dog beds, treats, litter, litter boxes, bowls, chew toys, scratching post, hay, bird seed, pet shampoo, brushes, crickets, ferrets, gerbils, heat lamps, dog sweaters, pet carriers, bones

#pl-lab Name something you find in a science lab.
top: microscope, test tubes, beakers, goggles, lab coat, chemicals, bunsen burner, gloves, scientist, flasks
ok: microscope, test tubes, beakers, goggles, lab coat, chemicals, bunsen burner, gloves, scientist, flasks, petri dish, scale, thermometer, magnifying glass, periodic table, skeleton, fire extinguisher, eyewash station, sink, pipette, test tube rack, notebook, computer, magnets, batteries, wires, rocks, fossils, plants, safety shower, timer, ruler, calculator, specimen jars, tongs, funnel, graduated cylinder

#pl-living Name something you find in a living room.
top: couch, tv, coffee table, lamp, rug, remote, pillows, bookshelf, fireplace, armchair
ok: couch=sofa, tv, coffee table, lamp, rug, remote, pillows=cushions, bookshelf, fireplace, armchair, curtains, photos=pictures, plants, blanket, end table=side table, tv stand, video game console, speakers, clock, mirror, magazines, vase, candles, ottoman, recliner, piano, window, carpet, coasters, bean bag, toys, books

#pl-laundry Name something you find in a laundry room.
top: washing machine, dryer, detergent, laundry basket, iron, ironing board, dirty clothes, hangers, fabric softener, dryer sheets
ok: washing machine, dryer, detergent=laundry soap, laundry basket, iron, ironing board, dirty clothes, hangers, fabric softener, dryer sheets, bleach, stain remover, lint, lint trap, socks, towels, sink, clothesline, clothespins, folding table, drying rack, mop, bucket, broom, vacuum, cleaning supplies, lost socks, lint roller, sweaters, laundry bag

#pl-backyard Name something you find in a backyard.
top: grass, trees, swing set, grill, fence, flowers, patio, trampoline, garden, dog
ok: grass=lawn, trees, swing set, grill=barbecue, fence, flowers, patio, trampoline, garden, dog, pool, lawn mower, shed, hose, sprinkler, birdbath, bird feeder, picnic table, lawn chairs, hammock, fire pit, sandbox, treehouse, swings, slide, deck, bushes, squirrels, birds, clothesline, wheelbarrow, gnome, compost bin, bikes, toys, playhouse, gate

#pl-street Name something you see on a city street.
top: cars, buses, taxis, traffic lights, people, buildings, sidewalk, street signs, stores, crosswalk
ok: cars, buses, taxis, traffic lights, people, buildings, sidewalk, street signs, stores=shops, crosswalk, bikes, trucks, streetlights, parking meters, fire hydrants, trash cans, benches, bus stop, pigeons, trees, cafes, police officers, dogs, skyscrapers, manhole covers, billboards, food trucks, potholes, scooters, mailboxes, newsstands, traffic cones, street performers, delivery trucks, tourists, puddles, graffiti, motorcycles, ambulances

#pl-desk Name something you find on a desk.
top: computer, pens, pencils, paper, lamp, phone, notebook, stapler, keyboard, mouse
ok: computer, pens, pencils, paper, lamp, phone, notebook, stapler, keyboard, mouse, monitor, laptop, books, calendar, sticky notes, paperclips, tape dispenser, scissors, ruler, eraser, coffee mug=mug, water bottle, photos, plant, clock, calculator, folders, highlighters, headphones, mouse pad, inbox tray, pencil cup, snacks, glasses, keys, charger, envelopes

#pl-junk Name something you find in a junk drawer.
top: batteries, rubber bands, takeout menus, keys, coins, birthday candles, twist ties, matches, scissors, tape
ok: batteries, rubber bands, takeout menus, keys, coins, birthday candles, twist ties, matches, scissors, tape, pens, paper clips, screwdriver, flashlight, coupons, receipts, string, glue, thumbtacks, safety pins, chargers, sticky notes, bottle opener, measuring tape, lighter, notepad, stamps, gum, sunglasses, chopsticks, soy sauce packets, magnets, zip ties, instruction manuals, spare buttons, lip balm

#pl-lunchbox Name something you pack in a lunchbox.
top: sandwich, apple, chips, juice box, cookies, yogurt, napkin, water bottle, granola bar, carrots
ok: sandwich, apple, chips, juice box, cookies, yogurt, napkin, water bottle, granola bar, carrots, banana, grapes, cheese, crackers, string cheese, pretzels, fruit snacks, ice pack, note, fork, spoon, thermos, leftovers, pizza, salad, orange, pudding cup, applesauce, celery, raisins, hard boiled egg, candy bar, muffin
`;
