// Same Brain / Oddball prompts, batch 17: compound words. Format: see ../prompts.js.
export const RAW = `
#cw-butter Name a word that starts with "butter".
top: butterfly, buttercup, buttermilk, butterscotch, butterball, butter knife, butternut squash, butterfingers, butter cream, butter dish
ok: butterfly, buttercup, buttermilk, butterscotch, butterball, butter knife, butternut squash=butternut, butterfingers, butter cream=buttercream, butter dish, buttered, buttery, butter churn, butter bean, butter chicken, butter cookies, butter popcorn, butter lettuce, butter tart, butterfly kiss, butterfly net, butter pecan, butterfly stroke, butter up, butter toffee

#cw-pan Name a word that starts with "pan".
top: pancake, panda, pants, pan, panic, panel, pantry, panther, panorama, pansy
ok: pancake, panda, pants, pan, panic, panel, pantry, panther, panorama, pansy, pancreas, pantomime, panini, panama, pandemic, pandemonium, panhandle, pan pipes, pantyhose, pancetta, pang, panache, pan fry, pantheon, panther cub, panda bear, pancake batter, pan flute, panning

#cw-egg Name a word that starts with "egg".
top: eggshell, eggplant, egg roll, egg cup, egg salad, egg timer, egg white, egg yolk, eggbeater, egg hunt
ok: eggshell, eggplant, egg roll, egg salad, egg timer, egg white, egg yolk, eggbeater, egg hunt, egghead, egg carton, egg cup, egg drop soup, egg sandwich, egg noodles, egg wash, egg toss, egg tart, egg on, egg race, eggs benedict, eggy, egg cream, egg basket, egg custard

#cw-moon Name a word that starts with "moon".
top: moonlight, moonbeam, moonwalk, moon boots, moonstone, moonlit, moon cake, moonflower, moon landing, moonrise
ok: moonlight, moonbeam, moonwalk, moonstone, moonlit, moon cake=mooncake, moonflower, moon landing, moonrise, moonset, moon boots, moon rock, moonstruck, moon jelly, moonfish, moonless, moonlighting, moon base, moon dust, moon phase, moon shot, moon buggy, moonwalker, moonchild, moon bounce, moony

#cw-sand Name a word that starts with "sand".
top: sandcastle, sandwich, sandbox, sandpaper, sandals, sandbag, sandman, sandstorm, sandbar, sand dollar
ok: sandcastle, sandwich, sandbox, sandpaper, sandals, sandbag, sandman, sandstorm, sandbar, sand dollar, sandpiper, sandstone, sandy, sand dune, sand trap, sandalwood, sandblast, sand art, sand crab, sand flea, sand pit, sand shark, sand timer, sanded, sanding, sand toys, sand bucket

#cw-cup Name a word that starts with "cup".
top: cupcake, cupboard, cupid, cupholder, cupful, cup of tea, cup of coffee, cupping, cupola, cuppa
ok: cupcake, cupboard, cupid, cupholder=cup holder, cupful, cup of tea, cup of coffee, cupping, cupola, cuppa, cup size, cupped, cups, cup stacking, cupcake tin, cupcake liner, cup sleeve, cup lid, cup game, cup song, cup final, cupcake frosting, cup of cocoa, cuprite, cupric, cup ties

#cw-pine Name a word that starts with "pine".
top: pineapple, pinecone, pine tree, pine needle, pine nut, pinewood, pine scent, pine forest, pine sap, pine marten
ok: pineapple, pinecone=pine cone, pine tree, pine needle, pine nut, pinewood, pine scent, pine forest, pine sap, pine marten, pine oil, pine bark, pine wreath, pined, pining, pine away, pine cleaner, pine barrens, pineapple juice, pineapple upside down cake, pine siskin, pine beetle, pine resin, pine branch, pine box, pine grove, pine smell

#cw-home Name a word that starts with "home".
top: homework, homemade, homesick, homeless, homeroom, hometown, homemaker, homerun, homeowner, homecoming
ok: homework, homemade, homesick, homeless, homeroom, hometown, homemaker, homerun=home run, homeowner, homecoming, homebody, homestead, homeschool, homebound, homeland, homepage, home base, home plate, homestretch, home sweet home, homeward, homey, home office, home team, home game, home alone, home improvement, home cooking, homegrown

#cw-cat Name a word that starts with "cat".
top: caterpillar, catch, catalog, catapult, catfish, catnap, catnip, category, cathedral, cattle
ok: caterpillar, catch, catalog, catapult, catfish, catnap, catnip, category, cathedral, cattle, catcher, catwalk, catsup, cater, caterer, cattail, catastrophe, cat scan, catcall, catchphrase, catchy, catlike, catboat, catbird, catacomb, cation, catamaran, catty, cat flap, cat food, cat toy

#cw-dog Name a word that starts with "dog".
top: doghouse, dog bowl, dog food, dog park, doggy, dog bed, dog days, dog tag, dogwood, dogsled
ok: doghouse, dog bowl, dog food, dog park, doggy, dog bed, dog days, dog tag, dogwood, dogsled=dog sled, dog ear, dogfish, dog walker, dog paddle, dog leash, dog collar, dog treat, dog bone, dogged, doggone, dog tired, dogma, dogcatcher, dog show, dog groomer, dog whistle, dog door, dog toy, doggie bag, dog sitter

#cw-pop Name a word that starts with "pop".
top: popcorn, popsicle, poppy, popular, pop up, pope, popper, poplar, population, pop quiz
ok: popcorn, popsicle, poppy, popular, pop up, pope, popper, poplar, population, pop quiz, pop star, pop music, pop art, pop fly, pop gun, pop top, poppyseed, poplin, popover, popping, popped, pop culture, populate, poppa, popsicle stick, pop tab, pop song

#cw-bed Name a word that starts with "bed".
top: bedroom, bedtime, bedbug, bedspread, bedside, bedrock, bedsheet, bedpost, bedroll, bedpan
ok: bedroom, bedtime, bedbug, bedspread, bedside, bedrock, bedsheet, bedpost, bedroll, bedpan, bedazzle, bedding, bedridden, bedhead, bedframe, bedlam, bedraggled, bedeck, bedside table, bedtime story, bedsore, bedstead, bedsit, bed and breakfast, bed rest, bed skirt

#cw-sun2 Name a word that ends with "light".
top: sunlight, flashlight, moonlight, spotlight, daylight, headlight, nightlight, starlight, candlelight, highlight
ok: sunlight, flashlight, moonlight, spotlight, daylight, headlight, nightlight=night light, starlight, candlelight, highlight, twilight, stoplight, streetlight, taillight, firelight, limelight, lamplight, torchlight, floodlight, skylight, porch light, traffic light, black light, delight, flight, sleight, plight, fairy light, string light, red light, green light, lightweight, backlight

#cw-board Name a word that ends with "board".
top: skateboard, keyboard, cardboard, whiteboard, blackboard, surfboard, snowboard, clipboard, chalkboard, dashboard
ok: skateboard, keyboard, cardboard, whiteboard, blackboard, surfboard, snowboard, clipboard, chalkboard, dashboard, cupboard, billboard, headboard, scoreboard, diving board, ironing board, cutting board, bulletin board, checkerboard, chessboard, dartboard, skirting board, floorboard, footboard, paddleboard, wakeboard, overboard, onboard, aboard, sideboard, storyboard, motherboard, switchboard, breadboard, mood board, game board

#cw-ship Name a word that ends with "ship".
top: friendship, spaceship, battleship, relationship, championship, leadership, partnership, membership, scholarship, worship
ok: friendship, spaceship, battleship, relationship, championship, leadership, partnership, membership, scholarship, worship, hardship, ownership, citizenship, sportsmanship, flagship, airship, internship, apprenticeship, warship, starship, rocket ship, pirate ship, cruise ship, dealership, sponsorship, township, craftsmanship, kinship, lordship, censorship, fellowship, penmanship, mothership

#cw-room Name a word that ends with "room".
top: bedroom, bathroom, classroom, living room, dining room, ballroom, mushroom, restroom, showroom, playroom
ok: bedroom, bathroom, classroom, living room, dining room, ballroom, mushroom, restroom, playroom, showroom, storeroom, courtroom, homeroom, broom, groom, bridegroom, boardroom, newsroom, stockroom, sunroom, mudroom, darkroom, washroom, chatroom, headroom, legroom, elbow room, waiting room, family room, laundry room, game room, guest room, war room, locker room, emergency room, green room, cloakroom, backroom

#cw-man2 Name a word that starts with "light".
top: lighthouse, lightning, lightbulb, lightweight, lighter, lighting, light switch, lighten, lightly, lightyear
ok: lighthouse, lightning, lightbulb=light bulb, lightweight, lighter, light switch, lighten, lightly, lightyear=light year, lightning bug, lightning bolt, lightheaded, lighthearted, light blue, light show, lightness, lighting, lightship, light speed, light pole, light fixture, light rail, light sleeper, light touch, light snack, light green, light pink

#cw-key Name a word that starts with "key".
top: keyboard, keyhole, keychain, keystone, keypad, keynote, key ring, keyword, keylime pie, key card
ok: keyboard, keyhole, keychain, keystone, keypad, keynote, key ring, keyword, keylime pie=key lime pie, key card, keystroke, keyed, keyless, key lock, key holder, key fob, keyboardist, key signature, key largo, key west, keymaster, key player, key point, key cutter, keyway

#cw-ice2 Name a word that starts with "ice".
top: ice cream, iceberg, ice cube, ice skate, icebox, ice age, ice pack, icebreaker, ice rink, ice pop
ok: ice cream, iceberg, ice cube, ice skate=ice skates=ice skating, icebox, ice age, ice pack, icebreaker, ice rink, ice pop, iceland, ice hockey, ice tea=iced tea, ice storm, ice fishing, ice sculpture, ice cap, ice cold, ice maker, ice pick, ice tray, ice water, ice queen, ice castle, ice chest, ice cream cone, ice cream truck, ice dancing, ice bath, icicle

#cw-out Name a word that starts with "out".
top: outside, outfit, outlet, outdoor, outline, outer space, outgoing, outcome, outlaw, outhouse
ok: outside, outfit, outlet, outdoor=outdoors, outline, outer space, outgoing, outcome, outlaw, outhouse, outburst, outcast, outdated, outfield, outgrow, outing, outlook, outnumber, outpost, output, outrage, outrun, outsmart, outspoken, outstanding, outward, outwit, outbox, outer, outback, outbreak, outlast, outdo, outperform

#cw-tooth Name a word that starts with "tooth".
top: toothbrush, toothpaste, toothpick, toothache, tooth fairy, toothless, toothy, tooth decay, tooth enamel, toothsome
ok: toothbrush, toothpaste, toothpick, toothache, tooth fairy, toothless, toothy, tooth decay, tooth enamel, toothsome, tooth powder, toothbrush holder, tooth root, tooth gap, tooth filling, tooth extraction, toothy grin, tooth whitening, tooth floss, tooth chart, tooth pillow, tooth gel, toothed, tooth and nail, tooth care, sweet tooth

#cw-hair Name a word that starts with "hair".
top: haircut, hairbrush, hairdryer, hairspray, hairstyle, hairband, hairpin, hairline, hairnet, hairy
ok: haircut, hairbrush, hairdryer=hair dryer, hairspray, hairstyle, hairband, hairpin, hairline, hairnet, hairy, hairdresser, hairball, hairdo, hair gel, hair clip, hair tie, hair salon, hairpiece, hair dye, hair straightener, hairpin turn, hair raising, hair bow, hairless, hairsbreadth, hair wash, hair mask, hair extension

#cw-pea Name a word that starts with "pea".
top: peanut, peach, peacock, pear, pearl, peace, peas, peanut butter, peak, peasant
ok: peanut, peach, peacock, pear, pearl, peace, peas, peanut butter, peak, peasant, peat, peahen, peacoat, peashooter, peapod=pea pod, peaceful, peanut gallery, peachy, pearly, peal, peat moss, pea soup, pea green, pearl diver, peacemaker, peace sign, peace treaty, peach pie, peach cobbler, peacekeeper, peafowl
`;
