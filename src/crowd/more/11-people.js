// Same Brain / Oddball prompts, batch 11: people and jobs. Format: see ../prompts.js.
export const RAW = `
#pe-grandma Name something grandmas are known for.
top: cookies, hugs, knitting, baking, stories, cooking, love, gifts, candy, spoiling grandkids
ok: cookies, hugs, knitting, baking, stories, cooking, love, gifts, candy, spoiling grandkids, pie, sweaters, wisdom, kisses, cheek pinching, quilts, recipes, sewing, gardening, money in cards, advice, glasses, slippers, rocking chair, bingo, soup, pinching cheeks, dentures, perfume, crossword puzzles, photos, tea, lemonade, church, reading glasses, hand knit scarf

#pe-grandpa Name something grandpas are known for.
top: stories, fishing, naps, jokes, glasses, hugs, wisdom, sweaters, newspaper, candy
ok: stories, fishing, naps, jokes, glasses, hugs, wisdom, sweaters, newspaper, candy, recliner, golf, woodworking, tools, gardening, cardigan, suspenders, hat, mustache, beard, bald head, cane, slippers, crossword, card tricks, money, advice, old cars, war stories, whistling, coffee, tv remote, snoring, dad jokes, garage

#pe-teacher Name something a teacher uses.
top: whiteboard, markers, chalk, books, computer, pens, red pen, desk, ruler, stickers
ok: whiteboard, markers, chalk, books, computer, pens, red pen, desk, ruler, stickers, chalkboard, eraser, grade book, lesson plan, projector, paper, pencils, stapler, glasses, apple, coffee, voice, whistle, worksheets, tests, scissors, glue, laptop, smart board, calendar, clock, pointer, bell, attendance list, gold stars, textbook, tablet

#pe-chef Name something a chef uses.
top: knife, pots, pans, oven, stove, spatula, apron, chef hat, cutting board, whisk
ok: knife, pots, pans, oven, stove, spatula, apron, chef hat, cutting board, whisk, spoon, ladle, mixer, blender, salt, pepper, spices, recipe, tongs, grater, peeler, measuring cups, rolling pin, colander, thermometer, timer, towel, oven mitts, food processor, mandoline, wok, skillet, ingredients, butter, oil, garlic, herbs, tasting spoon

#pe-police Name something a police officer has.
top: badge, uniform, police car, radio, handcuffs, hat, whistle, flashlight, siren, notebook
ok: badge, uniform, police car, radio, handcuffs, hat, whistle, flashlight, siren, notebook, belt, partner, dog, k9, motorcycle, horse, sunglasses, boots, vest, keys, id, ticket book, camera, computer, office, desk, donut, coffee, walkie talkie, bike, cones, lights, megaphone, gloves

#pe-doctor Name something a nurse does.
top: take temperature, give shots, check blood pressure, help doctor, take care of patients, give medicine, bandage wounds, comfort patients, draw blood, check pulse
ok: take temperature, give shots, check blood pressure, help doctor, take care of patients=care for patients, give medicine, bandage wounds, comfort patients, draw blood, check pulse, weigh patients, measure height, change bandages, start ivs, take notes, answer call buttons, deliver babies, make beds, talk to families, work night shifts, check vitals, give baths, clean wounds, help in surgery, update charts, smile, listen, teach patients, push wheelchairs, hold hands

#pe-astronaut Name something an astronaut needs.
top: spacesuit, rocket, helmet, oxygen, space food, training, gloves, boots, space station, courage
ok: spacesuit, rocket, helmet, oxygen, space food, training, gloves, boots, space station, courage, water, radio, tools, camera, computer, map, crew, mission control, launch pad, parachute, rover, moon, telescope, tether, jetpack, sleeping bag, toilet, exercise bike, freeze dried ice cream, math, science, patience, flag, visor, space shuttle, capsule

#pe-wizard Name something a wizard has.
top: wand, hat, robe, beard, spell book, staff, owl, cauldron, crystal ball, potions
ok: wand, hat, robe, beard, spell book, staff, owl, cauldron, crystal ball, potions, magic, cloak, broom, cat, scroll, tower, glasses, apprentice, dragon, pet toad, familiar, quill, stars, moons, scepter, amulet, magic ring, spells, sparkles, lightning, book, raven, castle, school, frog, map

#pe-pirate Name something a pirate does.
top: sail, dig for treasure, bury treasure, walk the plank, steal, sword fight, fire cannons, look through telescope, raid ships, follow treasure map
ok: sail, dig for treasure, bury treasure, walk the plank, steal, sword fight, fire cannons, look through telescope, raid ships, follow treasure map, plunder, say arr, say ahoy, sing sea shanties, swab the deck, raise the flag, climb mast, sleep in hammock, talk to parrot, find gold, count gold, wear eye patch, steer ship, drop anchor, search islands, yell land ho, swashbuckle, make prisoners walk the plank, row boat, fight navy

#pe-superhero Name something a superhero has.
top: cape, mask, superpowers, costume, sidekick, secret identity, lair, logo, boots, gadgets
ok: cape, mask, superpowers=powers, costume, sidekick, secret identity, lair, logo, boots, gadgets, utility belt, villain, arch enemy, shield, muscles, courage, strength, super speed, flight, laser eyes, invisibility, gloves, car, jet, tights, symbol, team, hideout, phone, origin story, catchphrase, fans, headquarters, armor, weakness

#pe-princess Name something a princess has.
top: crown, tiara, castle, gown, prince, dress, jewels, throne, horse, carriage
ok: crown, tiara, castle, gown, prince, dress, jewels=jewelry, throne, horse, carriage, glass slipper, ball, servants, pony, kingdom, father king, queen mother, wand, fairy godmother, dragon, frog, tower, long hair, necklace, ring, gloves, fan, pearls, maids, bodyguards, gold, palace, garden, crown jewels, title, parade, royal duties, tea party

#pe-clown Name something a clown has.
top: red nose, wig, big shoes, makeup, balloons, horn, costume, face paint, juggling balls, unicycle
ok: red nose, wig, big shoes, makeup, balloons, horn, costume, face paint, juggling balls, unicycle, squirting flower, pie, tiny car, polka dots, bow tie, suspenders, hat, gloves, rubber chicken, bike horn, smile, jokes, pratfalls, rainbow hair, baggy pants, kazoo, bubbles, honking, magic tricks, confetti, buttons, stripes, tears, circus

#pe-baby Name something a baby needs.
top: diapers, bottle, milk, crib, pacifier, blanket, wipes, car seat, stroller, love
ok: diapers, bottle, milk, crib, pacifier, blanket, wipes, car seat, stroller, love, formula, clothes, bib, onesie, toys, rattle, high chair, baby food, sleep, hugs, cuddles, mom, dad, parents, bath, baby shampoo, lotion, diaper cream, socks, hat, carrier, mobile, nightlight, teddy bear, burp cloth, changing table, swaddle, teether

#pe-teen Name something teenagers love.
top: phones, social media, sleep, video games, music, friends, pizza, snacks, money, shopping
ok: phones, social media, sleep, video games, music, friends, pizza, snacks, money, shopping, texting, sleeping in, junk food, clothes, sneakers, concerts, driving, cars, privacy, parties, movies, tv shows, memes, selfies, fast food, energy drinks, makeup, sports, gaming, staying up late, independence, weekends, summer, hanging out, the mall, wifi, headphones

#pe-mom Name something moms always say.
top: be careful, i love you, clean your room, eat your vegetables, because i said so, put on jacket, go to bed, did you brush your teeth, be home by dinner, wash your hands
ok: be careful, i love you, clean your room, eat your vegetables, because i said so, put on jacket, go to bed, did you brush your teeth, be home by dinner, wash your hands, say thank you, say please, ask your father, not now, we will see, turn that down, did you do your homework, close the door, were you raised in a barn, money doesnt grow on trees, sit up straight, dont talk with your mouth full, im not a taxi, call me when you get there, i told you so, stop fighting, share with your sister, finish your plate, look at me, what did i just say

#pe-dad Name something dads are known for.
top: dad jokes, grilling, fixing things, mowing lawn, driving, napping, sports, tools, hugs, advice
ok: dad jokes, grilling, fixing things, mowing lawn, driving, napping, sports, tools, hugs, advice, falling asleep in chair, remote control, thermostat, socks with sandals, cargo shorts, coffee, newspaper, fishing, golf, car, garage, bbq, piggyback rides, teaching to ride bike, mustache, beard, puns, whistling, snoring, sneezing loudly, saying ask your mother, being late, getting lost, carrying things, killing spiders, opening jars, taking out trash

#pe-hero Name a job where you wear a uniform.
top: mail carrier, flight attendant, security guard, soldier, waiter, referee, lifeguard, firefighter, police officer, nurse
ok: police officer=cop=policeman, firefighter=fireman, nurse, soldier, pilot, chef, mail carrier=mailman, doctor, flight attendant, security guard, waiter, cashier, janitor, referee, sailor, athlete, judge, dentist, bus driver, train conductor, park ranger, lifeguard, scout, crossing guard, delivery driver, paramedic, mechanic, hotel staff, bellhop, doorman, marine, zookeeper, astronaut, baseball player, football player, nun, priest, butler, maid

#pe-night Name a job where people work at night.
top: baker, nurse, security guard, truck driver, janitor, taxi driver, astronomer, dj, police officer, factory worker
ok: nurse, police officer, doctor, baker, security guard, firefighter, janitor, truck driver, pilot, paramedic, taxi driver, astronomer, dj, musician, factory worker, hotel clerk, waiter, cook, dispatcher, radio host, news anchor, cleaner, night watchman, garbage collector, emergency room doctor, newspaper delivery, gas station clerk, air traffic controller, comedian, actor, streetsweeper

#pe-outside Name a job where people work outdoors.
top: farmer, gardener, construction worker, lifeguard, park ranger, mail carrier, landscaper, police officer, firefighter, fisherman
ok: farmer, gardener, construction worker, lifeguard, park ranger, mail carrier=mailman, landscaper, police officer, firefighter, fisherman, roofer, surveyor, lumberjack, tree trimmer, zookeeper, golf course worker, ski instructor, tour guide, crossing guard, athlete, coach, delivery driver, garbage collector, rancher, cowboy, painter, bricklayer, forest ranger, archaeologist, geologist, wildlife photographer, sailor, pilot, soldier, road worker, window washer, dog walker, beekeeper

#pe-hands Name a job where you use your hands a lot.
top: chef, carpenter, surgeon, mechanic, artist, plumber, builder, hairdresser, massage therapist, pianist
ok: chef=cook, carpenter, surgeon, mechanic, artist, plumber, builder=construction worker, hairdresser=hair stylist, massage therapist, pianist, dentist, painter, sculptor, potter, tailor, seamstress, baker, electrician, farmer, gardener, nurse, doctor, typist, writer, musician, guitarist, drummer, magician, juggler, bricklayer, jeweler, watchmaker, welder, nail technician, sign language interpreter, florist, cashier

#pe-dangerous Name a job that is dangerous.
top: firefighter, police officer, soldier, astronaut, stuntman, lumberjack, fisherman, miner, construction worker, roofer
ok: firefighter, police officer, soldier, astronaut, stuntman, lumberjack, fisherman, miner, construction worker, roofer, pilot, race car driver, lion tamer, bomb squad, electrician, window washer, deep sea diver, zookeeper, bull rider, rodeo clown, crab fisherman, oil rig worker, paramedic, security guard, bodyguard, truck driver, test pilot, mountain guide, wildland firefighter, snake handler, high rise worker, tree trimmer, skydiving instructor, storm chaser

#pe-office Name something people do at the office.
top: work, type, meetings, answer emails, drink coffee, use computer, make calls, chat, eat lunch, print
ok: work, type, meetings, answer emails=email, drink coffee, use computer, make calls, chat, eat lunch, print, make copies, write reports, file papers, video calls, take breaks, gossip, check phone, daydream, browse internet, celebrate birthdays, plan projects, present, brainstorm, sign documents, staple, organize desk, schedule appointments, sit, nap, eat snacks, water cooler talk, clean desk, scan documents

#pe-famous Name something famous people have.
top: money, fans, mansion, limo, bodyguards, fame, cars, paparazzi, private jet, assistant
ok: money, fans, mansion, limo, bodyguards, fame, cars, paparazzi, private jet, assistant, sunglasses, awards, stylist, agent, manager, personal chef, personal trainer, swimming pool, yacht, red carpet, autographs, followers, makeup artist, publicist, chauffeur, designer clothes, jewelry, star on walk of fame, tour bus, stalkers, drama, lawyer, security, butler, maid, privacy issues

#pe-scientist Name a kind of scientist.
top: biologist, chemist, physicist, astronomer, geologist, botanist, zoologist, archaeologist, paleontologist, marine biologist
ok: biologist, chemist, physicist, astronomer, geologist, botanist, zoologist, archaeologist, paleontologist, marine biologist, meteorologist, ecologist, geneticist, astrophysicist, neuroscientist, psychologist, anthropologist, entomologist, microbiologist, oceanographer, volcanologist, seismologist, mathematician, computer scientist, ornithologist, herpetologist, epidemiologist, pharmacologist, biochemist, sociologist, linguist, economist, climatologist, rocket scientist
`;
