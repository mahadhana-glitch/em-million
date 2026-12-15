// Same Brain / Oddball prompts, batch 07: things that have something. Format: see ../prompts.js.
export const RAW = `
#hs-horns Name an animal with horns.
top: deer, goat, rhino, bull, moose, ram, cow, reindeer, antelope, buffalo
ok: deer, goat, rhino, bull, moose, ram, cow, reindeer, antelope, buffalo, elk, caribou, bison, gazelle, ibex, yak, triceratops, water buffalo, oryx, impala, kudu, bighorn sheep, mountain goat, longhorn, wildebeest, giraffe, okapi, unicorn, stag, musk ox, springbok, highland cow, chameleon

#hs-feathers Name something with feathers.
top: bird, chicken, pillow, duck, peacock, owl, parrot, arrow, hat, eagle
ok: bird, chicken, pillow, duck, peacock, owl, parrot, arrow, hat, eagle, ostrich, penguin, turkey, swan, goose, flamingo, emu, boa, headdress, dream catcher, quill pen, badminton shuttlecock=shuttlecock, cat toy, comforter, duster, angel, fan, costume, robin, crow, pigeon, hummingbird, dinosaur, mask, sleeping bag, down jacket

#hs-laces Name something with laces.
top: shoes, sneakers, boots, ice skates, football, corset, hiking boots, baseball glove, roller skates, cleats
ok: shoes, sneakers, boots, ice skates, football, corset, hiking boots, baseball glove, roller skates, cleats, ballet slippers, high tops, dress shoes, oxfords, sandals, bowling shoes, soccer shoes, tennis shoes, running shoes, combat boots, snow boots, hoodie, sweatpants, dress, bonnet, gloves, moccasins, rugby ball, volleyball, pointe shoes

#hs-motor Name something with a motor.
top: car, boat, lawn mower, motorcycle, fan, blender, vacuum, scooter, drill, refrigerator
ok: car, boat, lawn mower, motorcycle, fan, blender, vacuum, scooter, drill, refrigerator, truck, bus, washing machine, dryer, chainsaw, leaf blower, golf cart, go kart, jet ski, snowmobile, electric toothbrush, hair dryer, mixer, dishwasher, garbage disposal, robot, toy car, drone, helicopter, airplane, tractor, elevator, escalator, garage door, treadmill, electric bike, wheelchair

#hs-wings Name something with wings.
top: bird, airplane, butterfly, bee, bat, angel, dragon, fairy, fly, dragonfly
ok: bird, airplane, butterfly, bee, bat, angel, dragon, fairy, fly, dragonfly, ladybug, moth, eagle, owl, chicken, duck, penguin, pegasus, mosquito, wasp, hornet, glider, helicopter, jet, griffin, cupid, pterodactyl, chicken wings=buffalo wings, hospital wing, museum wing, building, mansion, beetle, cicada, ostrich, cherub, phoenix, gargoyle

#hs-legs Name something with four legs.
top: dog, cat, table, chair, horse, cow, bed, elephant, lion, pig
ok: dog, cat, table, chair, horse, cow, bed, elephant, lion, pig, sheep, goat, desk, stool, couch, piano, bench, tiger, bear, giraffe, zebra, rabbit, mouse, frog, turtle, lizard, crocodile, deer, camel, hippo, rhino, fox, wolf, squirrel, easel, crib, ladder, ottoman, coffee table

#hs-eight Name something with eight legs.
top: spider, octopus, scorpion, tick, tarantula, crab, mite, daddy longlegs, black widow, lobster
ok: spider, octopus, scorpion, tick, tarantula, crab, mite, daddy longlegs, black widow, lobster, wolf spider, jumping spider, crayfish, horseshoe crab, sea spider, garden spider, robot, spider monkey, alien, monster, orb weaver, brown recluse, camel spider, huntsman spider, trapdoor spider, water spider

#hs-pages Name something with pages.
top: book, magazine, newspaper, notebook, dictionary, diary, calendar, comic book, menu, catalog
ok: book, magazine, newspaper, notebook, dictionary, diary=journal, calendar, comic book, menu, catalog, encyclopedia, photo album, scrapbook, yearbook, sketchbook, atlas, cookbook, bible, passport, textbook, phone book, coloring book, workbook, novel, manual, brochure, website, planner, address book, guest book, flip book, sticker book, storybook, hymnal, checkbook, report

#hs-strings Name something with strings.
top: guitar, violin, kite, puppet, harp, cello, piano, balloon, yo yo, tennis racket
ok: guitar, violin, kite, puppet=marionette, harp, cello, piano, balloon, yo yo, tennis racket, banjo, ukulele, bass, viola, mandolin, bow, hoodie, tea bag, mop, apron, sweatpants, shoes, badminton racket, lacrosse stick, harpsichord, hammock, pinata, sitar, lute, zither, string cheese, celery, spider web

#hs-seeds Name a fruit with lots of seeds.
top: watermelon, pomegranate, strawberry, kiwi, tomato, pumpkin, cucumber, papaya, pepper, dragon fruit
ok: watermelon, pomegranate, strawberry, kiwi, tomato, pumpkin, cucumber, papaya, pepper, dragon fruit, passion fruit, fig, raspberry, blackberry, cantaloupe, honeydew, melon, squash, zucchini, eggplant, okra, guava, apple, pear, grapes, orange, lemon, sunflower, bell pepper, jalapeno, cranberry, banana, blueberry, gooseberry, butternut squash

#hs-pit Name a fruit with a pit.
top: peach, cherry, avocado, plum, mango, olive, apricot, date, nectarine, lychee
ok: peach, cherry, avocado, plum, mango, olive, apricot, date, nectarine, lychee, prune, coconut, longan, rambutan, damson, persimmon, loquat, jujube, sloe, greengage, mirabelle, almond, pluot, quince, kumquat, apple

#hs-peel Name something you peel before you eat it.
top: banana, orange, potato, apple, carrot, mango, egg, kiwi, tangerine, onion
ok: banana, orange, potato, apple, carrot, mango, egg=hard boiled egg, kiwi, tangerine, onion, grapefruit, cucumber, avocado, pineapple, lemon, lime, peach, pear, garlic, ginger, shrimp, string cheese, clementine, mandarin, pomegranate, lychee, papaya, beet, squash, pumpkin, sweet potato, turnip, parsnip, corn, cupcake, candy, cheese, sausage

#hs-hole Name something with a hole in it.
top: donut, bagel, ring, needle, cheese, straw, button, sock, cup, belt
ok: donut, bagel, ring, needle, cheese=swiss cheese, straw, button, sock, cup, belt, golf course, tire, life preserver, hula hoop, cd, flute, whistle, pipe, tube, keyhole, sink, bathtub, toilet, ears, nose, mouth, net, sieve, colander, fence, shoes, pants, pocket, bucket, watering can, birdhouse, mailbox, piggy bank, pierced ear, cereal, pineapple ring, lifesaver

#hs-face Name something with a face.
top: clock, person, watch, doll, coin, moon, mountain, emoji, mask, teddy bear
ok: clock, person, watch, doll, coin, moon, mountain, emoji, mask, teddy bear, dog, cat, animals, snowman, robot, puppet, jack o lantern, smiley face, statue, cliff, playing card, dice, building, cube, poster, photo, painting, portrait, baby, clown, stuffed animal, action figure, cartoon, scarecrow, totem pole, compass

#hs-teeth Name something with teeth.
top: shark, comb, saw, zipper, alligator, dog, person, lion, crocodile, tiger
ok: shark, comb, saw, zipper, alligator, dog, person, lion, crocodile, tiger, gear, rake, fork, beaver, wolf, bear, cat, horse, piranha, dinosaur, vampire, baby, snake, mouse, rat, hippo, key, stapler, chainsaw, bulldozer, monster, grater, bread knife, pumpkin, tape dispenser, hamster

#hs-spikes Name something with spikes.
top: cactus, porcupine, hedgehog, rose, pineapple, sea urchin, pinecone, pufferfish, stegosaurus, thistle
ok: cactus, porcupine, hedgehog, rose, pineapple, sea urchin, pinecone, pufferfish=puffer fish, stegosaurus, thistle, holly, blackberry bush, chestnut, durian, horned lizard, thorny devil, ankylosaurus, cleats, golf shoes, track spikes, dog collar, punk hair, mohawk, crown, sweet gum ball, barbed wire, burr, echidna, iguana, dragon, armadillo lizard, lionfish

#hs-pockets Name something with pockets.
top: jeans, pants, jacket, coat, shorts, backpack, apron, purse, kangaroo, shirt
ok: jeans, pants, jacket, coat, shorts, backpack, apron, purse, kangaroo, shirt, hoodie, overalls, cargo pants, vest, pool table, wallet, binder, suitcase, car door, dress, skirt, bathrobe, sweatpants, pita bread, tool belt, lab coat, pajamas, scrubs, raincoat, uniform, briefcase, diaper bag, laptop bag, gym bag, opossum, koala, wombat, hamster cheeks

#hs-roof Name something with a roof.
top: house, car, barn, church, school, bus, garage, shed, tent, doghouse
ok: house, car, barn, church, school, bus, garage, shed, tent, doghouse, castle, store, hospital, gazebo, treehouse, birdhouse, stadium, train, truck, igloo, cabin, mouth, playhouse, porch, bus stop, greenhouse, carport, apartment, hotel, mall, library, office, cottage, hut, temple, mansion, stable, lighthouse

#hs-scales Name something with scales.
top: fish, snake, dragon, lizard, crocodile, alligator, dinosaur, mermaid, pangolin, turtle
ok: fish, snake, dragon, lizard, crocodile, alligator, dinosaur, mermaid, pangolin, turtle, iguana, gecko, chameleon, salmon, goldfish, shark, butterfly wings, moth, armadillo, bird legs, chicken feet, pinecone, piano, map, bathroom scale, kitchen scale, doctor, justice, music, komodo dragon, cobra, rattlesnake, koi, trout, carp, sea dragon

#hs-cord Name something that plugs into the wall.
top: lamp, tv, toaster, phone charger, computer, microwave, fridge, hair dryer, vacuum, blender
ok: lamp, tv, toaster, phone charger=charger, computer, microwave, fridge=refrigerator, hair dryer, vacuum, blender, kettle, coffee maker, iron, fan, heater, washing machine, dryer, dishwasher, stove, oven, mixer, printer, radio, alarm clock, curling iron, straightener, electric toothbrush, night light, christmas lights, game console, speakers, air fryer, slow cooker, rice cooker, space heater, waffle maker, sewing machine, aquarium, router, air purifier

#hs-batteries Name something that runs on batteries.
top: flashlight, remote, phone, toy, watch, clock, smoke detector, camera, laptop, calculator
ok: flashlight, remote, phone, toy, watch, clock, smoke detector, camera, laptop, calculator, game controller, radio, car, tablet, hearing aid, electric toothbrush, robot, mouse, keyboard, headphones, earbuds, thermometer, scale, toy car, drone, doorbell, electric car, scooter, wheelchair, pacemaker, kitchen timer, music box, walkie talkie, lantern, fairy lights, baby monitor, metal detector

#hs-cap Name something with a cap.
top: pen, bottle, marker, toothpaste, glue stick, lipstick, jar, lens, lip balm, highlighter
ok: pen, bottle, marker, toothpaste, glue stick, lipstick, jar, lens=camera lens, lip balm, highlighter, water bottle, soda bottle, ketchup bottle, shampoo, lotion, nail polish, milk carton, gas tank, mushroom, knee, tooth, fire hydrant, chimney, deodorant, sunscreen, mascara, tube, thermos, book, pillow, couch, manhole, pot, bed, umbrella

#hs-steps Name something with stairs.
top: house, staircase, ladder, escalator, stadium, school, pyramid, porch, slide, library
ok: house, staircase, ladder, escalator, stadium, school, pyramid, porch, slide, library, lighthouse, church, temple, castle, tower, apartment, bleachers, stage, pool, bunk bed, step stool, subway, bus, train, airplane, museum, theater, hotel, mall, bridge, monument, treehouse, stoop, basement, attic, amphitheater

#hs-knobs Name something with a knob.
top: door, stove, radio, oven, drawer, safe, thermostat, washing machine, faucet, lamp
ok: door, stove, radio, oven, drawer, safe, thermostat, washing machine, faucet, lamp, dresser, cabinet, guitar, amplifier, speaker, microwave, dryer, clock, watch, toaster, blender, combination lock, volume control, tv, sink, shower, camera, compass, fan, dishwasher, mixer, telescope, microscope, kitchen timer, gas grill

#hs-cheese Name a food made with cheese.
top: pizza, mac and cheese, grilled cheese, cheeseburger, lasagna, nachos, quesadilla, tacos, cheesecake, omelet
ok: pizza, mac and cheese, grilled cheese, cheeseburger, lasagna, nachos, quesadilla, tacos, cheesecake, omelet, burrito, enchilada, calzone, spaghetti, salad, sandwich, cheese fries, cheese sticks, mozzarella sticks, french onion soup, baked potato, broccoli cheese soup, cheese crackers, fondue, eggplant parmesan, chicken parmesan, stuffed shells, ravioli, casserole, quiche, cheese danish, cheese puffs, bagel, hot dog, chili, philly cheesesteak=cheesesteak, risotto, scalloped potatoes
`;
