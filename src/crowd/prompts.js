// The prompt bank for Same Brain and Oddball (original, family-friendly).
//
//   #id Prompt text.
//   top: the estimated 10 most popular answers, most popular first
//   ok:  every accepted answer; "canonical=variant=variant" maps spellings
//        and other names to one answer. Plurals and small typos are matched
//        in code (src/crowd/bank.js), so they don't need listing.
//
// Only answers listed here can be scored, stored or shown: anything else is
// "not on the list". Check after editing: npm run check:crowd
export const RAW = `
#fruit Name a fruit.
top: apple, banana, orange, strawberry, grape, watermelon, mango, pineapple, pear, peach
ok: apple, banana, orange, strawberry, grape, watermelon, mango, pineapple, pear, peach, cherry, kiwi=kiwifruit, lemon, lime, plum, blueberry, raspberry, blackberry, apricot, coconut, pomegranate, papaya, grapefruit, cantaloupe, melon, honeydew, fig, date, nectarine, tangerine, clementine, mandarin, avocado, tomato, lychee=litchi, guava, passion fruit, dragon fruit, starfruit, persimmon, cranberry, gooseberry, quince, kumquat, plantain, durian, jackfruit, mulberry, elderberry, olive

#pet Name an animal people keep as a pet.
top: dog, cat, fish, hamster, rabbit, bird, guinea pig, turtle, parrot, snake
ok: dog=puppy, cat=kitten, fish, hamster, rabbit=bunny, bird, guinea pig, turtle, parrot, snake, goldfish, tortoise, budgie=parakeet, canary, lizard, gecko, iguana, bearded dragon, mouse=mice, rat, gerbil, ferret, chinchilla, hedgehog, horse, pony, pig, goat, chicken, duck, frog, axolotl, hermit crab, tarantula, spider, cockatiel, chameleon, betta fish=betta, snail, stick insect

#beach-bag Name something you take to the beach.
top: towel, sunscreen, umbrella, sunglasses, swimsuit, water, hat, bucket, chair, ball
ok: towel=beach towel, sunscreen=sunblock=suncream=sun cream=suntan lotion, umbrella=parasol=beach umbrella, sunglasses=shades, swimsuit=bathing suit=swimming costume=swimwear=swimming trunks, water=water bottle, hat=sun hat, bucket=pail, chair=beach chair, ball=beach ball, spade=shovel, cooler=cool box, snacks, sandwiches, book, blanket, flip flops, sandals, goggles, snorkel, surfboard, bodyboard=boogie board, kite, frisbee, speaker, phone, camera, toys=sand toys, inflatable=float, tent, mat=beach mat, fruit, juice, bag=beach bag, money, magazine, cap

#color Name a color.
top: red, blue, green, yellow, purple, orange, pink, black, white, brown
ok: red, blue, green, yellow, purple, orange, pink, black, white, brown, gray=grey, silver, gold, teal, turquoise, navy=navy blue, indigo, violet, magenta, cyan, maroon, beige, tan, lavender, lilac, peach, coral, lime, mint, olive, cream, burgundy, crimson, scarlet, aqua, mauve, khaki, ivory, amber, rust, charcoal, emerald, sky blue, fuchsia

#ball-sport Name a sport played with a ball.
top: soccer, basketball, football, baseball, tennis, volleyball, golf, rugby, cricket, softball
ok: soccer, basketball, football=american football=gridiron, baseball, tennis, volleyball, golf, rugby, cricket, softball, table tennis=ping pong, handball, water polo, dodgeball, kickball, bowling, squash, racquetball, lacrosse, field hockey, polo, netball, croquet, pool, snooker, billiards, pickleball, beach volleyball, bocce, four square, tetherball, futsal

#vegetable Name a vegetable.
top: carrot, broccoli, potato, lettuce, corn, pea, tomato, onion, cucumber, spinach
ok: carrot, broccoli, potato, lettuce, corn=sweetcorn, pea, tomato, onion, cucumber, spinach, cabbage, cauliflower, celery, pepper=bell pepper, green bean=string bean, bean, zucchini=courgette, eggplant=aubergine, mushroom, garlic, asparagus, kale, beet=beetroot, radish, sweet potato, yam, squash, pumpkin, brussels sprout=sprout, artichoke, leek, turnip, parsnip, okra, chili=chilli=chile, bok choy=pak choi, ginger, shallot

#farm-animal Name a farm animal.
top: cow, pig, chicken, horse, sheep, goat, duck, rooster, donkey, turkey
ok: cow, pig, chicken=hen, horse, sheep, goat, duck, rooster=cockerel, donkey, turkey, lamb, calf, bull, ox, llama, alpaca, goose, pony, rabbit, dog, cat, mule, piglet, chick, cattle, buffalo, emu, ostrich, bee

#kitchen Name something you find in a kitchen.
top: fridge, stove, oven, sink, microwave, knife, pan, plate, spoon, fork
ok: fridge=refrigerator, stove=cooker, oven, sink, microwave, knife, pan=frying pan, plate, spoon, fork, pot, toaster, kettle, cup, bowl, glass, dishwasher, table, chair, cutting board=chopping board, spatula, whisk, blender, cupboard=cabinet, counter=countertop, mug, napkin, tea towel=dish towel, sponge, apron, oven mitt=oven glove, ladle, colander, tongs, grater, food, coffee maker=coffee machine, trash can=bin=garbage can, timer, scale, rolling pin, can opener=tin opener, peeler, freezer

#pizza Name a pizza topping.
top: pepperoni, cheese, mushroom, sausage, onion, pepper, olive, ham, pineapple, bacon
ok: pepperoni, cheese, mushroom, sausage, onion, pepper=green pepper, olive, ham, pineapple, bacon, tomato, spinach, chicken, beef, salami, anchovy, jalapeno, basil, garlic, mozzarella, corn=sweetcorn, tuna, egg, artichoke, meatball, broccoli, feta, parmesan, oregano, arugula=rocket, shrimp=prawn, chili=chilli, barbecue sauce=bbq sauce, potato, eggplant=aubergine, zucchini=courgette, sun dried tomato

#breakfast Name a breakfast food.
top: egg, pancake, bacon, cereal, toast, waffle, oatmeal, sausage, yogurt, fruit
ok: egg=scrambled eggs=fried egg=boiled egg, pancake, bacon, cereal, toast, waffle, oatmeal=porridge=oats, sausage, yogurt=yoghurt, fruit, bagel, muffin, croissant, french toast, hash brown, omelet=omelette, granola, muesli, smoothie, banana, grits, biscuit, bread, donut=doughnut, crepe, burrito=breakfast burrito, fruit salad, beans=baked beans, avocado toast, cinnamon roll, breakfast sandwich, cheese, quiche, rice, congee, pastry

#instrument Name a musical instrument.
top: guitar, piano, drum, violin, flute, trumpet, saxophone, clarinet, cello, harmonica
ok: guitar, piano, drum=drums=drum kit, violin=fiddle, flute, trumpet, saxophone=sax, clarinet, cello, harmonica, keyboard, bass=bass guitar, ukulele, harp, trombone, tuba, recorder, xylophone, triangle, tambourine, banjo, accordion, oboe, bassoon, french horn=horn, harpsichord, organ, bagpipes, mandolin, viola, double bass, cymbal, maracas, bongo, synthesizer=synth, glockenspiel, kazoo, sitar, steel drum, bell, castanets, didgeridoo, tabla

#job Name a job.
top: teacher, doctor, nurse, firefighter, police officer, lawyer, chef, engineer, farmer, pilot
ok: teacher, doctor, nurse, firefighter=fireman, police officer=police=cop=policeman=policewoman, lawyer, chef=cook, engineer, farmer, pilot, dentist, vet=veterinarian, scientist, artist, builder, plumber, electrician, mechanic, cashier, waiter=waitress=server, baker, librarian, programmer=coder=software developer=developer, accountant, astronaut, actor=actress, singer, musician, writer=author, mail carrier=postman=mailman, bus driver, truck driver, carpenter, hairdresser, barber, photographer, designer, judge, soldier, banker, janitor=cleaner, gardener, lifeguard, zookeeper, journalist=reporter, architect, pharmacist

#zoo Name an animal you see at a zoo.
top: lion, elephant, giraffe, monkey, tiger, zebra, bear, penguin, gorilla, hippo
ok: lion, elephant, giraffe, monkey, tiger, zebra, bear, penguin, gorilla, hippo=hippopotamus, rhino=rhinoceros, panda, kangaroo, koala, cheetah, leopard, flamingo, crocodile, alligator, snake, polar bear, chimpanzee=chimp, orangutan, seal, sea lion, otter, camel, meerkat, lemur, sloth, ostrich, peacock, parrot, wolf, jaguar, hyena, baboon, tortoise, red panda, bison, deer, gazelle, antelope, warthog, okapi, tapir, komodo dragon

#bathroom Name something you find in a bathroom.
top: toilet, sink, toothbrush, towel, shower, soap, toilet paper, bathtub, mirror, toothpaste
ok: toilet, sink, toothbrush, towel=hand towel, shower, soap, toilet paper=toilet roll=loo roll, bathtub=bath=tub, mirror, toothpaste, shampoo, conditioner, comb, hairbrush, razor, hair dryer=blow dryer, plunger, bath mat, scale, medicine cabinet=cabinet, floss, mouthwash, deodorant, lotion, sponge, loofah, rubber duck, shower curtain, toilet brush, bin=trash can, cotton balls=cotton wool, perfume, makeup, tissue, candle, plant

#travel Name a way to travel.
top: car, plane, train, bus, bike, walking, boat, ship, taxi, motorcycle
ok: car, plane=airplane=aeroplane, train, bus, bike=bicycle=cycling, walking=walk=on foot, boat, ship, taxi=cab, motorcycle=motorbike, subway=metro=underground=tube, tram=streetcar, helicopter, scooter, skateboard, horse=horseback, ferry, hot air balloon, rocket, truck=lorry, van, running=run=jogging, roller skates=skates, canoe, kayak, cruise=cruise ship, camper=rv=motorhome, cable car, gondola, zip line, sailboat=sailing, yacht, hitchhiking, carriage, sled, unicycle, monorail, jet, spaceship=spacecraft, swimming=swim

#ice-cream Name an ice cream flavor.
top: chocolate, vanilla, strawberry, mint chocolate chip, cookies and cream, cookie dough, rocky road, butter pecan, coffee, pistachio
ok: chocolate, vanilla, strawberry, mint chocolate chip=mint choc chip=mint chip=mint, cookies and cream=cookies n cream, cookie dough, rocky road, butter pecan, coffee, pistachio, neapolitan, caramel, salted caramel, chocolate chip, banana, mango, lemon, raspberry, cherry, peach, coconut, butterscotch, toffee, bubblegum=bubble gum, cotton candy=candy floss, birthday cake, green tea=matcha, peanut butter, hazelnut, almond, maple walnut=maple, blueberry, honeycomb, tutti frutti, dulce de leche, cinnamon, fudge, rainbow, orange, cheesecake, pumpkin

#body Name a part of the body.
top: head, arm, leg, hand, foot, eye, nose, mouth, ear, finger
ok: head, arm, leg, hand, foot=feet, eye, nose, mouth, ear, finger, toe, knee, elbow, shoulder, neck, hair, chin, cheek, lip, tongue, tooth=teeth, heart, brain, stomach=belly=tummy, back, chest, hip, ankle, wrist, thumb, eyebrow, eyelash, forehead, nail=fingernail, skin, bone, lung, liver, kidney, heel, palm, shin, thigh, waist

#furniture Name a piece of furniture.
top: chair, table, couch, bed, desk, dresser, bookshelf, lamp, cabinet, stool
ok: chair, table, couch=sofa, bed, desk, dresser=chest of drawers, bookshelf=bookcase, lamp, cabinet=cupboard, stool, armchair, recliner, ottoman=footstool, bench, wardrobe=closet, nightstand=bedside table, coffee table, dining table, bunk bed, crib=cot, rocking chair, futon, shelf, sideboard, mirror, hammock, high chair, filing cabinet, tv stand, beanbag, headboard, vanity, trunk, coat rack=hat stand, sofa bed

#subject Name a school subject.
top: math, english, science, history, art, music, pe, geography, spanish, reading
ok: math=maths=mathematics, english, science, history, art, music, pe=gym=physical education, geography, spanish, reading, biology, chemistry, physics, french, german, chinese, latin, computer science=computing=coding, drama=theater=theatre, writing, spelling, social studies, economics, psychology, health, home economics=cooking, religious studies=religion, foreign language=languages, algebra, geometry, calculus, statistics, philosophy, literature, design, business, sociology, astronomy, japanese, italian

#cold Name something that is cold.
top: ice, snow, ice cream, freezer, fridge, winter, ice cube, popsicle, water, snowman
ok: ice, snow, ice cream, freezer, fridge=refrigerator, winter, ice cube, popsicle=ice pop=ice lolly, water, snowman, iceberg, glacier, antarctica, north pole, south pole, arctic, frost, hail, wind, rain, milk, soda, lemonade, smoothie, slushie=slush, metal, ocean=sea, lake, pool, penguin, polar bear, igloo, snowball, icicle, iced tea, yogurt, air conditioner=ac, night, ice rink

#bird Name a bird.
top: eagle, robin, parrot, owl, pigeon, crow, penguin, sparrow, blue jay, flamingo
ok: eagle=bald eagle, robin, parrot, owl, pigeon, crow, penguin, sparrow, blue jay=bluejay, flamingo, hawk, falcon, duck, goose, swan, seagull=gull, chicken, turkey, ostrich, emu, peacock, hummingbird, woodpecker, cardinal, canary, budgie=parakeet, toucan, pelican, stork, heron, crane, kingfisher, magpie, raven, starling, finch, wren, vulture, condor, albatross, puffin, kiwi, dove, cockatoo, macaw, blackbird, swallow

#footwear Name something you wear on your feet.
top: shoes, socks, boots, sneakers, sandals, slippers, flip flops, high heels, cleats, skates
ok: shoes, socks, boots, sneakers=trainers=running shoes=tennis shoes, sandals, slippers, flip flops=flipflops, high heels=heels, cleats=studs, skates=ice skates=roller skates, rain boots=wellies=wellington boots=galoshes, loafers, flats=ballet flats, clogs, ballet shoes, tap shoes, flippers=fins, snowshoes, ski boots, moccasins, tights=stockings, mules, espadrilles, wedges, platform shoes, hiking boots

#sea Name a creature that lives in the sea.
top: shark, whale, fish, dolphin, octopus, jellyfish, crab, starfish, seal, turtle
ok: shark=great white=hammerhead, whale, fish, dolphin, octopus=octopi, jellyfish, crab, starfish=sea star, seal, turtle=sea turtle, squid, lobster, shrimp=prawn, seahorse, eel, stingray=ray, clam, oyster, mussel, sea urchin=urchin, coral, sea lion, walrus, orca=killer whale, manatee, otter=sea otter, clownfish, tuna, salmon, cod, swordfish, barracuda, anemone=sea anemone, plankton, sea slug, narwhal, blue whale, pufferfish=blowfish, manta ray, sardine, anchovy, sea cucumber, penguin, hermit crab, scallop, sponge

#celebration Name a holiday or special occasion people celebrate.
top: christmas, birthday, halloween, thanksgiving, easter, new year, valentines day, fourth of july, hanukkah, wedding
ok: christmas=xmas, birthday, halloween, thanksgiving, easter, new year=new years=new years eve=new years day, valentines day=valentines, fourth of july=independence day=july fourth, hanukkah=chanukah, wedding, anniversary, graduation, diwali, eid, ramadan, mothers day, fathers day, st patricks day=saint patricks day, lunar new year=chinese new year, kwanzaa, passover, holi, baby shower, retirement, carnival=mardi gras, canada day, bonfire night=guy fawkes night, day of the dead=dia de los muertos, labor day, memorial day, earth day, april fools day=april fools, boxing day, hogmanay, rosh hashanah, christening=baptism, bar mitzvah=bat mitzvah

#weather Name a kind of weather.
top: rain, sunny, snow, wind, cloudy, storm, thunder, hail, fog, lightning
ok: rain=rainy, sunny=sun=sunshine, snow=snowy, wind=windy, cloudy=clouds, storm=stormy, thunder=thunderstorm, hail, fog=foggy, lightning, tornado, hurricane, drizzle, sleet, frost, heatwave=heat wave, blizzard, rainbow, mist=misty, humid=humidity, cold, hot, warm, cyclone, typhoon, monsoon, drought, breeze, gale, overcast, icy=ice, sandstorm=dust storm, flood, showers, smog, dew

#wheels Name something that has wheels.
top: car, bike, bus, truck, skateboard, train, motorcycle, wagon, stroller, wheelchair
ok: car, bike=bicycle, bus, truck=lorry, skateboard, train, motorcycle=motorbike, wagon, stroller=pram=buggy, wheelchair, scooter, tricycle=trike, unicycle, van, tractor, roller skates=skates, shopping cart=shopping trolley, plane=airplane, suitcase, office chair, wheelbarrow, tank, ambulance, fire truck=fire engine, taxi, go kart=kart, rollerblades=inline skates, toy car, lawn mower, golf cart, cart, carriage, camper=rv, limousine=limo, tram, dolly, roller coaster

#sandwich Name something people put in a sandwich.
top: ham, cheese, turkey, lettuce, tomato, peanut butter, chicken, tuna, egg, bacon
ok: ham, cheese, turkey, lettuce, tomato, peanut butter, chicken, tuna, egg, bacon, jam=jelly, mayonnaise=mayo, mustard, pickle, onion, cucumber, avocado, salami, roast beef=beef, butter, ketchup, hummus, sausage, pastrami, meatball, falafel, spinach, pepper, jalapeno, banana, honey, chocolate spread, egg salad, coleslaw, relish, salmon, shrimp=prawn, mozzarella, pesto, bologna

#tool Name a tool.
top: hammer, screwdriver, wrench, saw, drill, pliers, tape measure, shovel, axe, scissors
ok: hammer, screwdriver, wrench=spanner, saw, drill, pliers, tape measure=measuring tape, shovel=spade, axe=ax, scissors, rake, hoe, chisel, sandpaper, file, clamp, vise=vice, crowbar=pry bar, mallet, ladder, level=spirit level, utility knife=knife, toolbox, glue gun, soldering iron, staple gun, hacksaw, chainsaw, sledgehammer, pickaxe=pick, trowel, shears, pitchfork, allen key=hex key, nail gun, sander, flashlight=torch, paintbrush=brush, wheelbarrow, jackhammer

#space Name something you find in space.
top: star, moon, sun, planet, earth, mars, comet, astronaut, rocket, satellite
ok: star, moon, sun, planet, earth, mars, comet, astronaut, rocket, satellite, jupiter, saturn, venus, mercury, neptune, uranus, pluto, galaxy, milky way, black hole, meteor=meteorite=shooting star, alien, ufo, space station, spaceship=spacecraft, nebula, constellation, space dust, telescope, supernova, solar system

#flower Name a flower.
top: rose, tulip, daisy, sunflower, lily, daffodil, orchid, carnation, dandelion, violet
ok: rose, tulip, daisy, sunflower, lily, daffodil, orchid, carnation, dandelion, violet, lavender, poppy, marigold, iris, peony, hydrangea, chrysanthemum=mum, lotus, jasmine, magnolia, buttercup, pansy, petunia, geranium, hibiscus, lilac, bluebell, snowdrop, forget me not, cherry blossom, crocus, gardenia, begonia, azalea, camellia, zinnia, dahlia, cosmos, foxglove, honeysuckle, water lily, morning glory, gerbera, aster, primrose, heather, clover

#tree Name a kind of tree.
top: oak, pine, maple, palm, birch, apple, willow, cherry, redwood, spruce
ok: oak, pine, maple, palm, birch, apple, willow=weeping willow, cherry=cherry blossom, redwood, spruce, elm, ash, beech, cedar, fir, sycamore, cypress, sequoia, eucalyptus, chestnut, walnut, poplar, aspen, baobab, banyan, bonsai, magnolia, olive, orange, lemon, coconut, peach, pear, plum, holly, yew, juniper, larch, alder, hazel, mango, fig, christmas tree, dogwood

#insect Name an insect or bug.
top: ant, bee, butterfly, fly, spider, ladybug, mosquito, beetle, grasshopper, cockroach
ok: ant, bee, butterfly, fly=housefly, spider, ladybug=ladybird, mosquito, beetle, grasshopper, cockroach=roach, wasp, moth, dragonfly, cricket, caterpillar, firefly=lightning bug, termite, flea, tick, louse=lice, bumblebee, hornet, praying mantis=mantis, stick insect, centipede, millipede, earwig, gnat, weevil, aphid, silverfish, cicada, scorpion, worm, slug, snail, stink bug, horsefly, daddy long legs, bed bug, dung beetle

#morning Name something you do in the morning.
top: brush teeth, eat breakfast, shower, get dressed, wake up, drink coffee, brush hair, wash face, go to work, make bed
ok: brush teeth=brushing teeth, eat breakfast=breakfast=have breakfast, shower=take shower=have shower, get dressed=dress, wake up, drink coffee=coffee=make coffee=have coffee, brush hair=comb hair=do hair, wash face, go to work=work, make bed, exercise=work out=workout, go for run=run=jog, walk dog, check phone=look at phone, read news=news, read, stretch, yawn, get up, drink tea=tea, go to school=school, pack lunch=make lunch, feed pet=feed dog=feed cat, take bath=bath, shave, put on makeup=makeup, open curtains, pray, meditate, snooze, water plants, drink water, use bathroom=go to toilet, catch bus=bus, commute, check email=email

#dessert Name a dessert.
top: cake, ice cream, pie, cookie, brownie, pudding, cheesecake, cupcake, apple pie, chocolate
ok: cake, ice cream, pie, cookie=biscuit, brownie, pudding, cheesecake, cupcake, apple pie, chocolate, jello=jelly, donut=doughnut, tiramisu, chocolate mousse=mousse, sundae, banana split, fudge, cobbler, crumble, trifle, tart, eclair, macaron, meringue, pavlova, creme brulee, custard, sorbet, gelato, frozen yogurt=froyo, waffle, pancake, crepe, churro, cannoli, baklava, flan, rice pudding, muffin, candy=sweets, popsicle=ice lolly, fruit salad, parfait, strudel, scone, milkshake

#drink Name a drink.
top: water, milk, coffee, tea, juice, soda, lemonade, hot chocolate, orange juice, smoothie
ok: water, milk, coffee, tea, juice, soda=pop=soft drink=fizzy drink, lemonade, hot chocolate=hot cocoa=cocoa, orange juice, smoothie, milkshake=shake, apple juice, iced tea, sparkling water=fizzy water=seltzer=club soda, cola, root beer, ginger ale, energy drink, sports drink, coconut water, kombucha, lassi, chai, espresso, latte, cappuccino, mocha, green tea, slushie=slush, punch=fruit punch, grape juice, cranberry juice, tomato juice, bubble tea=boba, horchata, protein shake

#classroom Name something you find in a classroom.
top: desk, chair, board, teacher, pencil, book, computer, student, clock, pen
ok: desk, chair, board=whiteboard=blackboard=chalkboard, teacher, pencil, book, computer, student=students=pupils=kids=children, clock, pen, paper, eraser=rubber, ruler, crayon, marker, chalk, glue, scissors, backpack=school bag, notebook, globe, map, poster, calculator, projector, pencil sharpener=sharpener, stapler, tape, window, door, flag, bookshelf, bin=trash can, textbook, homework, tablet, laptop, lunchbox, pencil case, highlighter, folder, calendar, plant

#shape Name a shape.
top: circle, square, triangle, rectangle, star, heart, oval, diamond, hexagon, pentagon
ok: circle, square, triangle, rectangle, star, heart, oval, diamond, hexagon, pentagon, octagon, trapezoid=trapezium, rhombus, parallelogram, sphere, cube, cylinder, cone, pyramid, crescent, ellipse, kite, cross, arrow, semicircle=half circle, prism, heptagon, decagon, nonagon, spiral, oblong, polygon, quadrilateral, cuboid, torus

#country Name a country.
top: united states, canada, mexico, china, france, japan, england, brazil, italy, germany
ok: united states=usa=united states of america=america=us, canada, mexico, china, france, japan, england, brazil, italy, germany, australia, india, spain, russia, egypt, argentina, south africa, nigeria, kenya, ireland, scotland, wales, united kingdom=uk=britain=great britain, greece, sweden, norway, denmark, finland, iceland, netherlands=holland, belgium, switzerland, austria, poland, portugal, turkey, south korea=korea, new zealand, peru, chile, colombia, cuba, jamaica, thailand, vietnam, philippines, indonesia, pakistan, morocco, ghana, ukraine, israel, saudi arabia, iran, ethiopia, nepal, singapore

#city Name a big city.
top: new york, london, paris, tokyo, los angeles, chicago, rome, beijing, sydney, toronto
ok: new york=new york city=nyc, london, paris, tokyo, los angeles=la, chicago, rome, beijing, sydney, toronto, mumbai, delhi, shanghai, hong kong, singapore, dubai, cairo, istanbul, moscow, berlin, madrid, barcelona, amsterdam, mexico city, sao paulo, rio de janeiro=rio, buenos aires, lagos, nairobi, seoul, bangkok, jakarta, manila, melbourne, vancouver, montreal, san francisco, houston, miami, boston, seattle, dallas, las vegas, washington=washington dc, philadelphia, atlanta, lima, bogota, johannesburg, cape town, athens, vienna, dublin, edinburgh, manchester, lisbon, osaka, karachi

#garden Name something you find in a garden.
top: flower, grass, tree, plant, worm, gnome, hose, shed, bench, bird
ok: flower, grass=lawn, tree, plant, worm, gnome=garden gnome, hose, shed, bench, bird, weed, soil=dirt, bee, butterfly, snail, rock, pond, fountain, fence, gate, path, swing, birdbath, bird feeder, wheelbarrow, rake, shovel=spade, watering can, flowerpot=plant pot, compost, scarecrow, sunflower, rose, tomato, statue, lawn mower=mower, sprinkler, ladybug=ladybird, hedge, bush, mud, herbs, bug=insect, squirrel, greenhouse, hammock

#late Name a reason someone is late.
top: traffic, overslept, alarm, car trouble, missed bus, lost keys, flat tire, weather, sick, train delay
ok: traffic, overslept=oversleeping=slept in, alarm=alarm didnt go off=no alarm, car trouble=car broke down=broken car, missed bus=missed the bus, lost keys=couldnt find keys, flat tire=flat tyre, weather=bad weather, sick=ill, train delay=train delayed=late train, forgot, got lost=lost, parking, accident, roadworks=construction, long line=queue, phone call, kids, dog=pet, power cut=power outage, snow, getting ready, ran out of gas=no gas=no petrol, wrong address, meeting ran over, babysitter, school run, flight delay=delayed flight

#sticky Name something that is sticky.
top: glue, honey, tape, gum, syrup, jam, slime, peanut butter, sticker, caramel
ok: glue, honey, tape, gum=chewing gum=bubble gum, syrup=maple syrup, jam, slime, peanut butter, sticker, caramel, toffee, glue stick, molasses=treacle, sap=tree sap, tar, cotton candy=candy floss, marshmallow, lollipop, taffy, stamp, sticky note, spider web=cobweb, mud, paste, sticky rice, putty, frosting=icing, sweat, superglue, duct tape, flypaper, resin, cinnamon roll, ketchup

#round Name something that is round.
top: ball, circle, wheel, sun, moon, earth, orange, coin, pizza, plate
ok: ball, circle, wheel, sun, moon, earth=globe=world, orange, coin, pizza, plate, clock, bubble, button, ring, donut=doughnut, cookie, tire=tyre, balloon, apple, marble, pancake, bowl, cd=disc, record, lid, eye, pea, grape, melon, watermelon, frisbee, hula hoop, bagel, drum, cake, tomato, pearl, bead, planet, steering wheel, lollipop, dot

#loud Name something that makes a loud noise.
top: thunder, siren, drum, alarm, baby, dog, fireworks, horn, plane, train
ok: thunder, siren, drum=drums, alarm=alarm clock, baby=toddler, dog, fireworks, horn=car horn, plane=airplane=jet, train, jackhammer, lion, vacuum=vacuum cleaner, explosion, bell, trumpet, speaker, guitar, motorcycle, truck, helicopter, construction, crowd, rooster, whistle, smoke alarm, blender, lawn mower, chainsaw, volcano, rocket, ambulance, door slam=slamming door, music, concert, tv, scream=screaming, elephant, waterfall, leaf blower

#park Name something you find in a park.
top: tree, swing, slide, bench, grass, dog, playground, flower, pond, duck
ok: tree, swing, slide, bench, grass, dog, playground, flower, pond, duck, squirrel, bird, path, picnic table, bin=trash can, fountain, children=kids, ball, kite, bike=bicycle, seesaw, sandbox=sandpit, lake, statue, gazebo, bridge, frisbee, ice cream truck=ice cream van, jogger=runner, pigeon, leaves, field, tennis court, basketball court, monkey bars, merry go round=roundabout, fence, lamp post, toilets=restroom, picnic, blanket, goose=geese, bush

#camping Name something you take camping.
top: tent, sleeping bag, flashlight, marshmallow, food, water, matches, lantern, firewood, bug spray
ok: tent, sleeping bag, flashlight=torch, marshmallow, food, water=water bottle, matches, lantern, firewood=wood, bug spray=insect repellent=bug repellent, pillow, blanket, backpack, map, compass, pocket knife=knife, first aid kit, sunscreen, hat, boots, jacket, camping chair=chair, cooler=cool box, stove=camp stove, pot, lighter, rope, hammock, sleeping mat=mat, air mattress, toilet paper, snacks, cards, fishing rod=fishing pole, axe, hot dog, smores, binoculars, guitar, batteries, camera, tarp, sunglasses, toothbrush

#winter-fun Name something people do in winter.
top: skiing, sledding, build snowman, ice skating, snowball fight, snowboarding, drink hot chocolate, stay inside, shovel snow, christmas
ok: skiing=ski, sledding=sledging=sled, build snowman=make snowman=snowman, ice skating=skating, snowball fight=snowballs, snowboarding, drink hot chocolate=hot chocolate, stay inside=stay in, shovel snow=shoveling snow, christmas=celebrate christmas, snow angels=make snow angels, sit by fire=fire, watch movies=movies, read, knit=knitting, bake=baking, ice hockey=hockey, ice fishing, sleep, cuddle, board games, tobogganing=toboggan, snowshoeing, build igloo=igloo, curling, decorate, shopping, play in snow

#summer-fun Name something people do in summer.
top: swimming, go to beach, barbecue, vacation, camping, eat ice cream, sunbathe, hiking, picnic, fishing
ok: swimming=swim, go to beach=beach, barbecue=bbq=grill, vacation=holiday, camping=camp, eat ice cream=ice cream, sunbathe=sunbathing=tan, hiking=hike, picnic, fishing=fish, travel, surfing=surf, water fight=water balloons, pool=go to pool, gardening=garden, cycling=ride bikes, festival, read, baseball, tennis, golf, kayaking=kayak, boating, lemonade stand, theme park=amusement park, road trip, stargazing, mow lawn, fireworks, volleyball=beach volleyball, sprinklers, eat watermelon=watermelon, sandcastle=build sandcastles

#party Name something you find at a birthday party.
top: cake, balloon, present, candle, ice cream, games, party hat, friends, music, decorations
ok: cake, balloon, present=gift, candle, ice cream, games, party hat=hats, friends=guests, music, decorations, birthday card=card, pizza, streamers, confetti, pinata, party bag=goody bag=party favors, juice, soda, cupcakes, candy=sweets, clown, magician, banner, plates, cups, napkins, happy birthday=singing, bouncy castle=bounce house, sandwiches, cookies, face painting, dancing, family, party blowers=noisemakers, photos=camera, invitations

#snack Name a snack food.
top: chips, popcorn, pretzel, cookie, cracker, fruit, nuts, candy, cheese, apple
ok: chips=crisps, popcorn, pretzel, cookie, cracker, fruit, nuts, candy=sweets, cheese, apple, granola bar=cereal bar, trail mix, yogurt, peanuts, almonds, carrot sticks=carrots, grapes, banana, chocolate, muffin, rice cakes, celery, hummus, nachos, cheese puffs, jerky=beef jerky, string cheese, raisins, pickle, toast, sandwich, ice cream, gummy bears=gummies, seaweed, edamame, cucumber, popsicle, sunflower seeds=seeds, protein bar, olives, dried fruit, orange

#collect Name something people collect.
top: stamps, coins, cards, rocks, shells, books, comics, dolls, records, postcards
ok: stamps, coins, cards=trading cards=baseball cards, rocks=stones=pebbles, shells=seashells, books, comics=comic books, dolls, records=vinyl, postcards, action figures, toys, stickers, keychains=key rings, magnets=fridge magnets, art=paintings, antiques, toy cars=cars, model trains=trains, plants, sneakers, hats, mugs, stuffed animals=teddy bears=plushies, autographs, marbles, snow globes, figurines, video games=games, movies=dvds, watches, spoons, thimbles, rubber ducks, pins=badges, bottle caps, fossils, crystals, souvenirs

#superpower Name a superpower.
top: flying, invisibility, super strength, teleportation, mind reading, super speed, time travel, x ray vision, healing, shape shifting
ok: flying=flight=fly, invisibility=invisible=be invisible, super strength=strength, teleportation=teleport, mind reading=read minds=telepathy, super speed=speed, time travel, x ray vision=xray vision, healing=healing powers, shape shifting=shapeshifting, laser eyes=heat vision, telekinesis, freeze time=stop time, breathe underwater, talk to animals, control weather, control fire, super hearing, immortality=live forever, stretching, wall crawling=climb walls, night vision, shrinking=shrink, force field, see the future=precognition, mind control, ice powers, electricity=lightning

#myth Name a mythical or fairy-tale creature.
top: dragon, unicorn, mermaid, fairy, troll, elf, giant, goblin, phoenix, pegasus
ok: dragon, unicorn, mermaid, fairy, troll, elf=elves, giant, goblin, phoenix, pegasus, vampire, werewolf, ghost, witch, wizard, ogre, dwarf, gnome, centaur, minotaur, griffin=gryphon, cyclops, kraken, yeti=abominable snowman, bigfoot=sasquatch, leprechaun, sphinx, hydra, genie, pixie, loch ness monster=nessie, chimera, basilisk, siren, nymph, zombie, mummy, sea serpent, golem, tooth fairy

#buttons Name something that has buttons.
top: shirt, remote, phone, keyboard, coat, calculator, elevator, controller, microwave, doorbell
ok: shirt, remote=remote control=tv remote, phone, keyboard, coat=jacket, calculator, elevator=lift, controller=game controller, microwave, doorbell, jeans=pants=trousers, blouse, dress, cardigan, washing machine, dishwasher, oven, radio, camera, alarm clock, vending machine, atm=cash machine, toy, computer mouse=mouse, tv=television, car, blender, printer, cash register=till, coffee machine, keypad, teddy bear, pajamas=pyjamas

#room Name a room in a house.
top: kitchen, bedroom, bathroom, living room, dining room, basement, attic, garage, office, laundry room
ok: kitchen, bedroom, bathroom=toilet=restroom=washroom=loo, living room=lounge=sitting room, dining room, basement=cellar, attic=loft, garage, office=study, laundry room=utility room, hallway=hall, playroom, guest room=spare room, closet=walk in closet, pantry, den, family room, porch, sunroom=conservatory, nursery, home gym=gym, library, games room=game room, mudroom, balcony, home theater=cinema room=media room, workshop, foyer=entryway, landing

#fridge Name something you keep in a fridge.
top: milk, egg, cheese, butter, juice, water, fruit, vegetables, meat, yogurt
ok: milk, egg, cheese, butter, juice, water, fruit, vegetables=veggies=veg, meat, yogurt=yoghurt, leftovers, ketchup, mustard, mayonnaise=mayo, jam, soda, lettuce, ham, chicken, fish, salad, cream, pickle, olives, bacon, sausage, apple, grapes, carrots, cake, pizza, chocolate, medicine, hummus, salsa, tofu, berries, condiments, drinks, lemon, cucumber, tomato

#hat Name a kind of hat.
top: baseball cap, beanie, cowboy hat, top hat, sun hat, fedora, beret, helmet, sombrero, bucket hat
ok: baseball cap=cap, beanie=bobble hat=woolly hat, cowboy hat, top hat, sun hat, fedora, beret, helmet=bike helmet, sombrero, bucket hat, crown, tiara, party hat, chef hat=chefs hat, witch hat=witches hat, hard hat, bowler hat=bowler, straw hat, visor=sun visor, panama hat, trilby, bonnet, turban, fez, mortarboard=graduation cap, pirate hat=tricorn, santa hat, flat cap=newsboy cap, balaclava, deerstalker, wizard hat, swim cap=swimming cap, sailor hat, jester hat, snapback, trucker hat

#dog-breed Name a dog breed.
top: labrador, golden retriever, german shepherd, poodle, bulldog, beagle, chihuahua, husky, pug, dachshund
ok: labrador=lab=labrador retriever, golden retriever, german shepherd=alsatian, poodle, bulldog, beagle, chihuahua, husky, pug, dachshund=sausage dog=wiener dog, rottweiler, boxer, dalmatian, corgi, shih tzu, yorkshire terrier=yorkie, border collie=collie, great dane, doberman, pomeranian, maltese, greyhound, whippet, cocker spaniel=spaniel, springer spaniel, jack russell, terrier, bull terrier, pit bull, schnauzer, akita, shiba inu, saint bernard=st bernard, newfoundland, bloodhound, basset hound, labradoodle, cockapoo, french bulldog=frenchie, samoyed, malamute, chow chow, mastiff, weimaraner, sheepdog, bichon frise, cavalier king charles spaniel=cavalier, australian shepherd=aussie, pointer, afghan hound

#cheese Name a kind of cheese.
top: cheddar, mozzarella, swiss, parmesan, brie, american, gouda, feta, blue cheese, provolone
ok: cheddar, mozzarella, swiss, parmesan, brie, american, gouda, feta, blue cheese=blue, provolone, camembert, monterey jack=jack, pepper jack, colby, cottage cheese, cream cheese, ricotta, mascarpone, goat cheese=chevre, halloumi, gruyere, emmental, edam, stilton, roquefort, gorgonzola, manchego, havarti, muenster=munster, string cheese, paneer, burrata, wensleydale, red leicester, double gloucester, pecorino, asiago, fontina, limburger, queso fresco=queso, raclette

#bread Name a kind of bread.
top: white bread, whole wheat, sourdough, rye, bagel, baguette, pita, croissant, garlic bread, naan
ok: white bread=white, whole wheat=wheat=brown bread=wholemeal, sourdough, rye, bagel, baguette=french bread, pita, croissant, garlic bread, naan, ciabatta, focaccia, brioche, cornbread, banana bread, roll=bread roll=bun, tortilla, flatbread, multigrain=granary, challah, pretzel, english muffin, crumpet, soda bread, pumpernickel, muffin, biscuit, toast, chapati=roti, matzo, monkey bread, potato bread, raisin bread, scone, hot cross bun

#pasta Name a kind of pasta.
top: spaghetti, macaroni, penne, lasagna, fettuccine, ravioli, linguine, rigatoni, tortellini, farfalle
ok: spaghetti, macaroni, penne, lasagna=lasagne, fettuccine=fettuccini, ravioli, linguine, rigatoni, tortellini, farfalle=bow tie=bowtie, fusilli=spirals, rotini, orzo, gnocchi, angel hair=capellini, tagliatelle, pappardelle, cannelloni, manicotti, ziti, conchiglie=shells, vermicelli, orecchiette, mac and cheese, noodles=egg noodles, ramen, udon, lo mein, cavatappi, bucatini, ditalini

#spice Name a spice or herb.
top: pepper, salt, cinnamon, garlic, basil, oregano, paprika, cumin, ginger, parsley
ok: pepper=black pepper, salt, cinnamon, garlic, basil, oregano, paprika, cumin, ginger, parsley, rosemary, thyme, sage, mint, dill, chili powder=chilli powder, cayenne, turmeric, nutmeg, clove, cardamom, coriander=cilantro, bay leaf=bay, saffron, curry powder=curry, vanilla, chives, tarragon, allspice, mustard seed=mustard, fennel, star anise=anise, sesame, garam masala, zaatar, sumac, lemongrass, onion powder

#hobby Name a hobby.
top: reading, painting, gardening, cooking, drawing, fishing, knitting, photography, video games, hiking
ok: reading=read, painting=paint, gardening, cooking=cook, drawing=draw, fishing, knitting, photography, video games=gaming=playing video games, hiking, baking, sewing, crochet, dancing, singing, music=playing music, guitar, piano, writing, journaling, collecting, birdwatching, running, cycling, swimming, yoga, chess, puzzles=jigsaw puzzles, crosswords, woodworking, pottery, scrapbooking, origami, camping, traveling=travel, golf, skateboarding, surfing, rock climbing=climbing, model building, calligraphy, magic tricks=magic, astronomy, coding, embroidery, quilting, bowling

#dance Name a kind of dance.
top: ballet, tap, hip hop, salsa, waltz, tango, jazz, breakdancing, ballroom, line dancing
ok: ballet, tap=tap dance, hip hop, salsa, waltz, tango, jazz, breakdancing=breakdance, ballroom, line dancing=line dance, disco, swing, cha cha, foxtrot, contemporary, modern, irish dancing=irish dance, flamenco, samba, rumba, polka, conga, macarena, limbo, charleston, jive, belly dancing, bollywood, can can, folk dance, hula, lambada, mambo, paso doble, quickstep, twist, chicken dance, hokey pokey=hokey cokey

#toy Name a toy.
top: doll, ball, teddy bear, blocks, toy car, yo yo, kite, puzzle, action figure, toy train
ok: doll, ball, teddy bear=teddy=stuffed animal=plush, blocks=building blocks, toy car, yo yo=yoyo, kite, puzzle=jigsaw, action figure, toy train=train set, jump rope=skipping rope, spinning top, marbles, rubber duck, dollhouse, scooter, frisbee, rocking horse, hula hoop, water gun=squirt gun, bubbles, clay=modeling clay, robot, drone, remote control car=rc car, kaleidoscope, jack in the box, puppet, board game, cards, dinosaur, slime, pogo stick, trampoline, rattle, music box, toy soldiers, tea set, toy plane, dominoes

#flies Name something that flies.
top: bird, plane, helicopter, kite, butterfly, bee, bat, rocket, fly, balloon
ok: bird, plane=airplane, helicopter, kite, butterfly, bee, bat, rocket, fly, balloon=hot air balloon, drone, eagle, jet, dragonfly, mosquito, superhero, owl, pigeon, parrot, moth, wasp, glider, paper airplane=paper plane, frisbee, ufo, dragon, fairy, angel, blimp=airship, parachute, seagull, duck, goose, crow, ladybug, flying fish, spaceship, satellite, hang glider

#hot Name something that is hot.
top: sun, fire, oven, stove, coffee, soup, lava, desert, summer, tea
ok: sun, fire, oven, stove, coffee, soup, lava, desert, summer, tea, iron, hot chocolate, toaster, kettle, chili=chilli=chili pepper, sauna, volcano, candle, hot tub, bath, shower, radiator, heater, campfire, grill=barbecue, pizza, frying pan=pan, steam, beach, light bulb, engine, hair dryer, fever, lightning, hot sauce, magma, fireplace

#soft Name something that is soft.
top: pillow, blanket, teddy bear, cotton, cloud, feather, marshmallow, bed, cat, fur
ok: pillow, blanket, teddy bear=stuffed animal, cotton=cotton wool, cloud, feather, marshmallow, bed, cat=kitten, fur, sweater=jumper, slippers, towel, bread, butter, snow, sand, rug, carpet, cushion, couch=sofa, scarf, socks, tissue, baby, skin, hair, rabbit=bunny, sponge, foam, wool, velvet, silk, fleece, mattress, pajamas=pyjamas, ice cream, dough, clay, mud, moss, grass, fluff, puppy

#sharp Name something that is sharp.
top: knife, scissors, needle, pin, razor, nail, sword, pencil, thorn, axe
ok: knife, scissors, needle, pin, razor, nail, sword, pencil, thorn=rose, axe, saw, broken glass=glass, tooth=teeth, claw, cactus, spike, arrow, blade, fork, grater=cheese grater, ice skate, staple, fishhook=hook, porcupine, quill, pencil sharpener=sharpener, icicle, horn, beak, thumbtack=drawing pin=tack, compass

#light Name something that gives off light.
top: sun, lamp, light bulb, candle, flashlight, fire, star, moon, lightning, firefly
ok: sun, lamp, light bulb=bulb, candle, flashlight=torch, fire, star, moon, lightning, firefly, tv=television, screen, computer, phone, lantern, glow stick, headlights, street light=streetlamp, traffic light, lighthouse, fireworks, neon sign, night light=nightlight, match, campfire, lava, laser, led, glow worm, jellyfish, fairy lights=christmas lights, sparkler, spotlight, chandelier

#rainy Name something you can do on a rainy day.
top: watch tv, read, play games, watch movie, sleep, bake, video games, puzzle, draw, jump in puddles
ok: watch tv=tv, read=read book, play games=games, watch movie=movie=movies, sleep=nap, bake=baking, video games=play video games, puzzle=jigsaw, draw=drawing, jump in puddles=puddles=splash in puddles, board games, cook, crafts, paint=painting, write, listen to music=music, clean, cuddle, build fort=fort, play cards=cards, take bath=bath, call friend, go to cinema=cinema, knit, homework, yoga, dance, sing, hide and seek, drink tea=tea, hot chocolate, origami, walk in rain

#rhyme-cat Name a word that rhymes with "cat".
top: hat, bat, mat, rat, sat, fat, pat, that, chat, flat
ok: hat, bat, mat, rat, sat, fat, pat, that, chat, flat, gnat, splat, brat, spat, vat, scat, at, drat, acrobat, doormat, cravat, diplomat, thermostat, wombat, sprat, slat, laundromat, chitchat, aristocrat

#rhyme-day Name a word that rhymes with "day".
top: play, say, way, may, hay, pay, stay, ray, gray, bay
ok: play, say, way, may, hay, pay, stay, ray, gray=grey, bay, away, clay, pray, tray, spray, sway, okay, today, delay, display, holiday, birthday, hooray=hurray, weigh, they, prey, jay, lay, neigh, sleigh, ballet, buffet, cafe, bouquet, array, betray, decay, obey, survey, x ray=xray, relay, hey, slay, stray, fray

#sun-word Name a word that starts with "sun".
top: sunshine, sunflower, sunglasses, sunset, sunrise, sunburn, sunday, sunscreen, sunny, sunbathe
ok: sunshine, sunflower, sunglasses, sunset, sunrise, sunburn, sunday, sunscreen, sunny, sunbathe=sunbathing, sundae, sunlight, sunbeam, sundial, sunroof, sunhat, sunblock, sunspot, sundown, sunken, sunk, sung, sunfish, suntan, sunlit, sunroom, sundress, sunstroke, sunup, sundry, sunbed, sunlamp

#pairs Name something that comes in pairs.
top: shoes, socks, gloves, earrings, twins, eyes, ears, chopsticks, dice, boots
ok: shoes, socks, gloves, earrings, twins, eyes, ears, chopsticks, dice, boots, hands, feet, legs, arms, mittens, skis, sneakers, sandals, slippers, pants=trousers, jeans, scissors, headphones=earbuds, speakers, wings, lungs, kidneys, cymbals, maracas, salt and pepper, bookends, contact lenses, flip flops, knees, eyebrows, cheeks, tights, curtains, oars, drumsticks, roller skates, cufflinks, shoelaces

#tail Name something that has a tail.
top: dog, cat, monkey, horse, mouse, fish, lizard, squirrel, kite, rat
ok: dog, cat, monkey, horse, mouse, fish, lizard, squirrel, kite, rat, cow, pig, lion, tiger, fox, wolf, kangaroo, crocodile, alligator, peacock, bird, beaver, rabbit, dinosaur, dragon, mermaid, comet, plane, tadpole, scorpion, whale, dolphin, shark, raccoon, possum=opossum, sheep, cheetah, leopard, lemur, skunk, zebra, giraffe

#stripes Name something with stripes.
top: zebra, tiger, candy cane, flag, bee, shirt, skunk, barber pole, referee, crosswalk
ok: zebra, tiger, candy cane, flag, bee=bumblebee, shirt, skunk, barber pole, referee=referee shirt, crosswalk=zebra crossing, raccoon, chipmunk, beach towel, socks, umbrella, deckchair=deck chair, pajamas=pyjamas, sweater=jumper, tie, road, lollipop, clownfish, wasp, rainbow, barcode, awning, scarf, okapi, wallpaper, jersey, peppermint

#spots Name something with spots.
top: ladybug, leopard, dalmatian, cheetah, giraffe, dice, cow, jaguar, mushroom, domino
ok: ladybug=ladybird, leopard, dalmatian, cheetah, giraffe, dice, cow, jaguar, mushroom=toadstool, domino, polka dots, deer=fawn, banana, freckles, measles, chickenpox, salamander, whale shark, frog, toad, hyena, strawberry, dog, snow leopard, trout, cookie, dress, butterfly, ocelot

#office Name an office supply.
top: pen, pencil, paper, stapler, paper clip, tape, sticky notes, scissors, folder, notebook
ok: pen, pencil, paper, stapler, paper clip=paperclip, tape, sticky notes, scissors, folder, notebook, eraser, ruler, highlighter, marker, binder, envelope, glue, calculator, staples, printer, hole punch, rubber band, push pin=thumbtack, whiteboard, desk, computer, mouse, keyboard, calendar, stamp, ink, clipboard, sharpener, file, label, index cards, tape dispenser, correction tape, notepad, planner, desk lamp, chair, shredder, letter opener

#suitcase Name something you pack in a suitcase.
top: clothes, shoes, toothbrush, underwear, socks, pajamas, shirt, toothpaste, shampoo, swimsuit
ok: clothes, shoes, toothbrush, underwear, socks, pajamas=pyjamas, shirt, toothpaste, shampoo, swimsuit=bathing suit, pants=trousers, jeans, dress, jacket, sweater=jumper, hat, sunglasses, sunscreen, charger, phone, book, passport, camera, makeup, deodorant, hairbrush=comb, razor, towel, medicine, snacks, laptop, headphones, belt, scarf, gloves, umbrella, toiletries, sandals, flip flops, jewelry=jewellery, perfume, skirt, shorts, slippers, pillow, teddy bear

#landmark Name a famous landmark.
top: eiffel tower, statue of liberty, great wall, pyramids, big ben, taj mahal, colosseum, grand canyon, mount rushmore, golden gate bridge
ok: eiffel tower, statue of liberty, great wall=great wall of china, pyramids=pyramids of giza, big ben, taj mahal, colosseum, grand canyon, mount rushmore, golden gate bridge, stonehenge, sydney opera house=opera house, leaning tower of pisa=tower of pisa, machu picchu, christ the redeemer, mount everest=everest, niagara falls, empire state building, tower bridge, london eye, buckingham palace, louvre, notre dame, sagrada familia, acropolis=parthenon, petra, angkor wat, burj khalifa, space needle, hollywood sign, times square, white house, forbidden city, uluru, great barrier reef, victoria falls, mount fuji, arc de triomphe, alhambra, brandenburg gate, chichen itza, cn tower, sphinx, central park

#soup Name a kind of soup.
top: chicken noodle, tomato, vegetable, minestrone, potato, french onion, clam chowder, mushroom, chicken, lentil
ok: chicken noodle, tomato, vegetable, minestrone, potato=potato leek=leek and potato, french onion=onion, clam chowder=chowder, mushroom=cream of mushroom, chicken, lentil, split pea=pea, broccoli cheddar=broccoli, butternut squash=squash, pumpkin, carrot, gazpacho, miso, pho, ramen, wonton, hot and sour, tortilla, borscht, gumbo, bisque=lobster bisque, goulash, mulligatawny, matzo ball, egg drop, corn chowder, tom yum, black bean=bean, cabbage, oxtail, laksa

#hand-food Name a food you eat with your hands.
top: pizza, burger, sandwich, hot dog, fries, taco, chicken wings, apple, banana, cookie
ok: pizza, burger=hamburger, sandwich, hot dog, fries=french fries, taco, chicken wings=wings, apple, banana, cookie, popcorn, crisps, pretzel, nachos, burrito, wrap, donut=doughnut, bagel, toast, grapes, corn on the cob, ribs, fried chicken, chicken nuggets=nuggets, sushi, spring roll, samosa, ice cream cone, cupcake, muffin, crackers, candy, carrot, orange, pear, peach, croissant, strawberry, sausage roll, empanada, pita, quesadilla

#candy Name a kind of candy or sweet.
top: chocolate, lollipop, gummy bears, jelly beans, licorice, cotton candy, candy cane, caramel, toffee, marshmallow
ok: chocolate, lollipop, gummy bears=gummies, jelly beans, licorice=liquorice, cotton candy=candy floss, candy cane, caramel, toffee, marshmallow, fudge, mints, bubble gum=gum=chewing gum, jawbreaker=gobstopper, rock candy, taffy, nougat, truffle, peppermint, butterscotch, gumdrops, hard candy, chocolate bar, marzipan, praline, brittle=peanut brittle, sherbet, lemon drops, popping candy, candy apple=toffee apple, turkish delight, halva, mochi, gummy worms, jelly babies

#cookie Name a kind of cookie.
top: chocolate chip, oatmeal raisin, sugar, peanut butter, snickerdoodle, shortbread, gingerbread, white chocolate macadamia, double chocolate, fortune cookie
ok: chocolate chip, oatmeal raisin=oatmeal, sugar=sugar cookie, peanut butter, snickerdoodle, shortbread, gingerbread=gingerbread man, white chocolate macadamia=macadamia, double chocolate, fortune cookie, butter cookie, ginger snap, macaron, macaroon, biscotti, wafer, animal crackers, thumbprint, sandwich cookie, chocolate, almond, lemon, coconut, digestive, anzac, florentine, amaretti, madeleine, stroopwafel, rugelach, pizzelle, black and white, linzer, sprinkle

#cake Name a flavor of cake.
top: chocolate, vanilla, red velvet, carrot, lemon, strawberry, coconut, marble, banana, coffee
ok: chocolate, vanilla, red velvet, carrot, lemon, strawberry, coconut, marble, banana, coffee, pineapple upside down=pineapple, black forest, german chocolate, angel food, pound, sponge=victoria sponge, fruitcake=fruit, ginger, almond, orange, raspberry, cherry, caramel, butterscotch, tiramisu, cookies and cream, peanut butter, pumpkin, apple, blueberry, mocha, hazelnut, lime, pistachio, mango, cinnamon, tres leches, matcha, honey, walnut, spice, battenberg, devils food

#orange-things Name something that is orange.
top: orange, carrot, pumpkin, basketball, goldfish, traffic cone, tiger, cheese, fox, sunset
ok: orange, carrot, pumpkin, basketball, goldfish, traffic cone=cone, tiger, cheese=cheddar, fox, sunset, mango, apricot, peach, tangerine, sweet potato, butternut squash, fire, autumn leaves=leaves, orange juice=juice, life jacket, clownfish, monarch butterfly=butterfly, orangutan, marmalade, cantaloupe, papaya, persimmon, nectarine, safety vest=hi vis, crayon, marigold, koi, sunrise, salmon, tiger lily, paprika, turmeric, cheese puffs

#green-things Name something that is green.
top: grass, leaf, tree, frog, broccoli, lime, cucumber, money, peas, lettuce
ok: grass, leaf=leaves, tree, frog, broccoli, lime, cucumber, money, peas, lettuce, apple, avocado, kiwi, spinach, celery, grapes, pickle, lizard, turtle, alligator, crocodile, cactus, plant, moss, clover=shamrock, emerald, jade, mint, olive, pear, zucchini=courgette, green beans=beans, kale, christmas tree, green light, grasshopper, caterpillar, seaweed, algae, slime, alien, forest, jungle, lawn

#red-things Name something that is red.
top: apple, strawberry, fire truck, rose, stop sign, tomato, cherry, heart, ladybug, blood
ok: apple, strawberry, fire truck=fire engine, rose, stop sign, tomato, cherry, heart, ladybug=ladybird, blood, lobster, crab, chili=chilli, raspberry, watermelon, fire, lava, ketchup, cardinal, robin, postbox=post box=mailbox, lipstick, red light=stop light, santa, brick, barn, radish, beet=beetroot, cranberry, pomegranate, mars, ruby, poppy, tulip, clown nose, balloon, hot sauce, candy apple

#blue-things Name something that is blue.
top: sky, ocean, water, blueberry, jeans, blue jay, whale, sapphire, eyes, bluebird
ok: sky, ocean=sea, water, blueberry, jeans=denim, blue jay=bluejay, whale=blue whale, sapphire, eyes, bluebird, lake, river, swimming pool=pool, crayon, ink, pen, peacock, mailbox, bluebell, cornflower, forget me not, neptune, earth, robins egg=robin egg, hydrangea, blue cheese, macaw, lapis lazuli, uniform=police uniform, lagoon, blue tang=tang, glacier, ice

#white-things Name something that is white.
top: snow, milk, cloud, paper, sugar, salt, teeth, rice, egg, polar bear
ok: snow, milk, cloud, paper, sugar=sugar cube, salt, teeth, rice, egg, polar bear, cotton, marshmallow, ghost, swan, dove, sheep, wedding dress, chalk, pearl, flour, coconut, vanilla ice cream, toothpaste, cauliflower, plate, wall, bathtub, toilet, tissue, t shirt=shirt, sock, glue, mayonnaise=mayo, cream, yogurt, lily, daisy, moon, bone, lab coat, chef hat, white house, golf ball, igloo, seagull, snowman, popcorn

#sky Name something you see in the sky.
top: sun, moon, cloud, star, bird, plane, rainbow, lightning, kite, helicopter
ok: sun, moon, cloud, star, bird, plane=airplane, rainbow, lightning, kite, helicopter, balloon=hot air balloon, ufo, comet, meteor=shooting star, planet, satellite, drone, rocket, blimp, smoke, fireworks, snow, rain, storm, sunset, sunrise, aurora=northern lights, eclipse, butterfly, bat, contrail=jet trail, parachute, glider, mars, venus, constellation=big dipper, milky way, hail

#forest Name something you find in a forest.
top: tree, bear, deer, leaves, mushroom, squirrel, bird, owl, wolf, fox
ok: tree, bear, deer, leaves=leaf, mushroom, squirrel, bird, owl, wolf, fox, rabbit, moss, pine cone, flowers, berries, stick=sticks=branch, log, rock, stream=creek, river, trail=path, cabin, hiker, snake, frog, insects=bugs, spider, ant, woodpecker, acorn, fern, mud, waterfall, raccoon, chipmunk, hedgehog, badger, moose, elk, boar, lake, tent, lumberjack

#desert Name something you find in a desert.
top: sand, cactus, camel, snake, sun, scorpion, lizard, heat, oasis, sand dune
ok: sand, cactus, camel, snake, sun, scorpion, lizard, heat, oasis, sand dune=dune, rocks, tumbleweed, vulture, coyote, roadrunner, rattlesnake, mirage, pyramid, bones=skull, tortoise, spider, sandstorm, palm tree, jackal, fennec fox=fox, beetle, gila monster, hawk, wind, dust, canyon, mesa, sagebrush, yucca, joshua tree, meerkat

#boat Name a kind of boat.
top: canoe, kayak, sailboat, yacht, rowboat, ship, ferry, cruise ship, submarine, speedboat
ok: canoe, kayak, sailboat=sailing boat, yacht, rowboat=rowing boat, ship, ferry, cruise ship, submarine, speedboat=motorboat, raft, paddle boat=pedalo, pontoon, gondola, tugboat, barge, fishing boat, steamboat, catamaran, dinghy, houseboat, aircraft carrier, battleship, pirate ship, ocean liner, jet ski, lifeboat, trawler, schooner, hovercraft, cargo ship=container ship, longboat, viking ship, galleon, punt, narrowboat=canal boat, airboat, banana boat

#beach-do Name something you do at the beach.
top: swim, sunbathe, build sandcastle, surf, read, volleyball, collect shells, walk, relax, picnic
ok: swim=swimming, sunbathe=tan=sunbathing, build sandcastle=sandcastle, surf=surfing, read, volleyball=play volleyball, collect shells=shells, walk, relax, picnic, dig=play in sand, fly kite=kite, snorkel=snorkeling, paddleboard, bodyboard=boogie board, fish=fishing, run=jog, sleep=nap, frisbee=play frisbee, eat ice cream=ice cream, take photos=photos, watch sunset=sunset, splash, bury someone in sand=bury, look for crabs=crabs, listen to music, play catch=catch, kayak, sail, dive, wade, paddle

#animal-sound Name a sound an animal makes.
top: moo, woof, meow, oink, quack, baa, roar, neigh, hiss, cluck
ok: moo, woof=bark=arf=ruff, meow=miaow, oink, quack, baa, roar, neigh, hiss, cluck, tweet=chirp=cheep, cock a doodle doo, ribbit=croak, buzz, howl, growl, purr, squeak, hoot, honk, gobble, bray=hee haw, bleat, grunt, squawk, trumpet, chatter, coo, caw, whinny, yelp=yip, snort, bellow, screech, trill, click

#baby-animal Name a baby animal.
top: puppy, kitten, calf, lamb, chick, cub, foal, piglet, duckling, bunny
ok: puppy, kitten, calf, lamb, chick, cub, foal, piglet, duckling, bunny, joey, fawn, kid, tadpole, caterpillar, gosling, cygnet, owlet, eaglet, hatchling, pup, colt, filly, kit, larva, leveret, squab, spiderling, whelp, cria


#toast Name something you put on toast.
top: butter, jam, peanut butter, honey, avocado, cheese, egg, chocolate spread, marmalade, cinnamon
ok: butter, jam=jelly, peanut butter, honey, avocado, cheese, egg=fried egg=poached egg=scrambled egg, chocolate spread, marmalade, cinnamon=cinnamon sugar, beans=baked beans, tomato, ham, bacon, mushrooms, sardines, tuna, cream cheese, hummus, margarine, olive oil=oil, salt, garlic, banana, ricotta, smoked salmon=salmon, sugar, syrup, spinach, almond butter, lemon curd, apple butter, ketchup, mayonnaise=mayo, sprinkles

#salad Name something you put in a salad.
top: lettuce, tomato, cucumber, carrot, onion, croutons, cheese, dressing, olives, pepper
ok: lettuce, tomato, cucumber, carrot, onion, croutons, cheese, dressing=salad dressing, olives, pepper=peppers, spinach, chicken, egg, bacon, avocado, corn, beans, chickpeas, feta, parmesan, radish, celery, beetroot=beet, nuts, walnuts, sunflower seeds, raisins, apple, cranberries, strawberries, tuna, shrimp=prawns, quinoa, pasta, arugula=rocket, kale, cabbage, mushrooms, broccoli, sprouts, ham, olive oil=oil, vinegar, lemon juice=lemon, mozzarella, tofu

#dip Name something people dip into a sauce.
top: fries, chicken nuggets, carrots, bread, tortilla chips, crackers, pretzels, celery, chicken wings, crisps
ok: fries=french fries, chicken nuggets=nuggets, carrots=carrot sticks, bread, tortilla chips=nachos, crackers, pretzels, celery, chicken wings=wings, crisps=potato chips, strawberries, cookies, donut, pita, apple=apple slices, broccoli, cucumber, pizza crust=crust, mozzarella sticks, onion rings, shrimp=prawns, sushi, dumplings, spring rolls, breadsticks, cauliflower, peppers, egg rolls, chicken, fish sticks=fish fingers, potato wedges=wedges, cheese, churros, marshmallows, naan, tempura, meatballs, sausage

#picnic Name something you bring on a picnic.
top: sandwiches, blanket, basket, fruit, chips, cookies, water, lemonade, cooler, plates
ok: sandwiches, blanket, basket=picnic basket, fruit, chips=crisps, cookies, water, lemonade, cooler=cool box, plates, napkins, cups, cheese, crackers, salad, fried chicken=chicken, grapes, watermelon, strawberries, apple, juice, soda, cake, umbrella, sunscreen, ball, frisbee, kite, book, bug spray, wipes, cutlery=utensils=forks, pie, pasta salad, potato salad, eggs=boiled eggs, speaker=music, pickles, hummus, wraps

#movie-snack Name a snack you eat at the movies.
top: popcorn, candy, soda, nachos, hot dog, chocolate, ice cream, pretzel, gummy bears, licorice
ok: popcorn, candy=sweets, soda=pop=soft drink, nachos, hot dog, chocolate=chocolate bar=candy bar, ice cream, pretzel, gummy bears=gummies, licorice=liquorice, crisps=chips, slushie=slush, cotton candy=candy floss, jelly beans, raisins, peanuts, nuts, pizza, chicken tenders=chicken fingers, fries, water, mints, cookies, churros, fruit, juice, gum, milkshake, pick and mix=pick n mix

#carnival Name something you find at a fair or carnival.
top: ferris wheel, rides, cotton candy, roller coaster, games, carousel, prizes, corn dog, funnel cake, popcorn
ok: ferris wheel=big wheel, rides, cotton candy=candy floss, roller coaster=rollercoaster, games=carnival games, carousel=merry go round, prizes, corn dog, funnel cake=fried dough, popcorn, bumper cars=dodgems, teacups, haunted house=ghost train, fun house, petting zoo, balloons, clown, face painting, candy apple=toffee apple=caramel apple, lemonade, hot dog, pony rides, stuffed animals=teddy bears, ring toss, music, crowds=people, tickets, slide=helter skelter, swings, drop tower, pirate ship, magician, juggler, ice cream

#playground Name something you find at a playground.
top: swings, slide, seesaw, monkey bars, sandbox, jungle gym, merry go round, children, bench, ball
ok: swings=swing set, slide, seesaw=see saw, monkey bars, sandbox=sandpit, jungle gym=climbing frame, merry go round=roundabout, children=kids, bench, ball, tunnel, ladder, rope, trampoline, zip line, water fountain=fountain, hopscotch, parents, sand, wood chips=mulch, fence, bin=trash can, tire swing, playhouse, bridge, climbing wall=rock wall, bikes, scooters, chalk, picnic table, fireman pole=pole, balance beam

#water-sport Name a sport or activity done in water.
top: swimming, surfing, water polo, diving, kayaking, rowing, snorkeling, water skiing, sailing, canoeing
ok: swimming, surfing, water polo, diving, kayaking, rowing, snorkeling=snorkelling, water skiing, sailing, canoeing, scuba diving=scuba, synchronized swimming=artistic swimming, paddleboarding, windsurfing, kitesurfing, wakeboarding, jet skiing, rafting=white water rafting, bodyboarding=boogie boarding, fishing, water aerobics=aqua aerobics, dragon boat racing=dragon boat, spearfishing, tubing, skimboarding, underwater hockey

#olympic Name an Olympic sport.
top: swimming, gymnastics, athletics, basketball, soccer, diving, volleyball, boxing, tennis, cycling
ok: swimming, gymnastics, athletics=track and field=track=running, basketball, soccer=football, diving, volleyball, boxing, tennis, cycling, archery, fencing, rowing, sailing, wrestling, judo, taekwondo, weightlifting, skiing, snowboarding, figure skating=ice skating, speed skating, ice hockey=hockey, curling, bobsled=bobsleigh, luge, skeleton, biathlon, triathlon, marathon, golf, rugby, handball, table tennis=ping pong, badminton, equestrian=horse riding, water polo, canoeing, kayaking, surfing, skateboarding, climbing, karate, baseball, softball, shooting, pentathlon, decathlon, high jump, long jump, pole vault, javelin, discus, beach volleyball

#first-aid Name something in a first aid kit.
top: bandage, gauze, scissors, tape, antiseptic, gloves, tweezers, painkillers, thermometer, cotton wool
ok: bandage=band aid=plaster=plasters, gauze, scissors, tape=medical tape, antiseptic=antiseptic wipes=disinfectant, gloves, tweezers, painkillers=pain relief, thermometer, cotton wool=cotton balls, medicine, ointment=cream, ice pack=cold pack, safety pins, splint, sling, wipes, hand sanitizer, eye wash, mask, aspirin, antihistamine, hydrogen peroxide=peroxide, ibuprofen, flashlight=torch, foil blanket=emergency blanket, whistle, eye patch, calamine lotion=calamine

#doctor Name something a doctor uses.
top: stethoscope, thermometer, syringe, gloves, mask, bandage, tongue depressor, blood pressure cuff, scalpel, x ray
ok: stethoscope, thermometer, syringe=needle, gloves, mask, bandage, tongue depressor, blood pressure cuff, scalpel, x ray=xray, otoscope, reflex hammer=hammer, clipboard, computer, prescription, pen, medicine, scale, eye chart, microscope, lab coat=white coat, scissors, tweezers, cotton swab, gauze, crutches, wheelchair, stretcher, exam table, hand sanitizer, scrubs, mri, ultrasound, cast, sling, stitches=sutures, pills, defibrillator, oxygen

#airport Name something you find at an airport.
top: plane, luggage, pilot, security, passport, boarding pass, gate, runway, check in, flight attendant
ok: plane=airplane, luggage=suitcase=baggage, pilot, security=security check, passport, boarding pass=ticket, gate, runway, check in, flight attendant=stewardess=air hostess, duty free, departures board=screens, lounge=waiting area, food court=restaurant, coffee shop, restroom=bathroom, control tower, baggage claim=carousel, conveyor belt, metal detector, x ray machine, escalator, moving walkway=travelator, luggage cart=trolley, taxi, parking, customs, immigration, announcements, passengers=travelers, chairs, gift shop, hangar, jet bridge, shuttle bus, rental car, sniffer dog

#reptile Name a reptile or amphibian.
top: snake, lizard, turtle, frog, crocodile, alligator, tortoise, gecko, iguana, chameleon
ok: snake, lizard, turtle, frog, crocodile, alligator, tortoise, gecko, iguana, chameleon, toad, salamander, newt, komodo dragon, cobra=king cobra, python, rattlesnake, boa=boa constrictor, anaconda, viper, gila monster, bearded dragon, monitor lizard, skink, axolotl, caecilian, tuatara, sea turtle, snapping turtle, garter snake, tree frog, bullfrog, poison dart frog, caiman, gharial

#jungle Name an animal that lives in a rainforest.
top: monkey, tiger, gorilla, parrot, jaguar, snake, sloth, toucan, frog, elephant
ok: monkey, tiger, gorilla, parrot, jaguar, snake, sloth, toucan, frog, elephant, chimpanzee=chimp, orangutan, leopard, panther=black panther, python, anaconda, boa, macaw, lemur, tapir, capybara, crocodile, piranha, ant, tarantula=spider, butterfly, chameleon, iguana, gecko, poison dart frog, okapi, bonobo, gibbon, mandrill, bat, hummingbird, bird of paradise, cassowary, ocelot, kinkajou, anteater, armadillo, leech, mosquito

#fast Name something that is fast.
top: cheetah, race car, rocket, jet, plane, train, lightning, car, horse, motorcycle
ok: cheetah, race car=racecar, rocket, jet=fighter jet, plane=airplane, train, lightning, car, horse, motorcycle=motorbike, sports car, bullet train, falcon=peregrine falcon, hummingbird, rabbit, hare, light=speed of light, sound, wind, bullet, roller coaster, internet, computer, sprinter=runner=athlete, greyhound, ostrich, speedboat, jet ski, ambulance, police car, comet, meteor, tornado, bike=bicycle

#slow Name something that is slow.
top: snail, turtle, sloth, tortoise, traffic, slug, internet, glacier, queue, worm
ok: snail, turtle, sloth, tortoise, traffic=traffic jam, slug, internet=slow internet=wifi, glacier, queue=line, worm, koala, starfish, caterpillar, manatee, slow motion, ketchup, molasses=treacle, honey, computer, dial up, time, tractor, mail=post, lazy river, seahorse, sea cucumber, rush hour, buffering, loading screen

#tiny Name something that is tiny.
top: ant, mouse, atom, flea, seed, sand, crumb, baby, bug, button
ok: ant, mouse, atom, flea, seed, sand=grain of sand, crumb, baby, bug=insect, button, pin, needle, dot, speck=dust, germ=bacteria, cell, molecule, ladybug=ladybird, pebble, rice=grain of rice, salt, sugar, raindrop, snowflake, freckle, hummingbird, mosquito, gnat, mite, spider, bead, coin, hamster, shrew, pixel, microchip, earring, tadpole, minnow, guppy

#huge Name something that is huge.
top: elephant, whale, mountain, skyscraper, sun, ocean, earth, dinosaur, planet, giant
ok: elephant, whale=blue whale, mountain, skyscraper, sun, ocean, earth=world, dinosaur, planet, giant, building, ship=cruise ship, galaxy, universe, jupiter, volcano, iceberg, glacier, desert, forest, stadium, castle, palace, pyramid, statue, redwood=tree, cathedral, mansion, hippo, rhino, giraffe, moose, mall, airport, city, continent, black hole, star, wave, canyon, monster, waterfall, mammoth

#heavy Name something that is heavy.
top: elephant, car, truck, piano, anvil, weights, brick, rock, whale, couch
ok: elephant, car, truck=lorry, piano, anvil, weights=dumbbell=barbell, brick, rock=stone, whale, couch=sofa, boulder, building, refrigerator=fridge, washing machine, bookcase, backpack, suitcase, books, safe, iron, steel, metal, lead, gold, concrete=cement, bowling ball, tv, desk, bed, hippo, rhino, bear, tank, ship, train, bus, mountain, planet, anchor, cannonball, sandbag, log, wardrobe, dresser, groceries=shopping, kettlebell, tractor, motorcycle

#bounce Name something that bounces.
top: ball, basketball, trampoline, kangaroo, bouncy ball, tennis ball, rabbit, bouncy castle, pogo stick, frog
ok: ball, basketball, trampoline, kangaroo, bouncy ball=rubber ball=super ball, tennis ball, rabbit=bunny, bouncy castle=bounce house, pogo stick, frog, soccer ball=football, volleyball, ping pong ball, golf ball, balloon, spring, jello=jelly, cheque=check, yo yo, child=kid, mattress, bed, beach ball, dodgeball, bungee jumper=bungee, diving board=springboard


#blow Name something you can blow.
top: bubbles, candles, balloon, whistle, nose, kiss, trumpet, bubble gum, dandelion, horn
ok: bubbles, candles=birthday candles, balloon, whistle, nose, kiss, trumpet, bubble gum=gum, dandelion, horn, flute, harmonica, recorder, saxophone, clarinet, kazoo, party blower=noisemaker, pinwheel, glass, soup, fire, raspberry, conch=conch shell, bagpipes, tuba, trombone, didgeridoo, feather, dust, dice

#throw Name something you can throw.
top: ball, frisbee, rock, paper airplane, dart, snowball, boomerang, dice, stick, party
ok: ball, frisbee, rock=stone, paper airplane=paper plane, dart=darts, snowball, boomerang, dice, stick, party, javelin, discus, shot put, hammer, horseshoe, bean bag, water balloon, confetti, pie, tantrum=fit, glance=look, punch, pillow, paper ball, coin, hat, bouquet, toy, egg, spear, pebble, sand, rice

#climb Name something you can climb.
top: tree, mountain, ladder, stairs, rock wall, hill, wall, rope, fence, jungle gym
ok: tree, mountain, ladder, stairs=steps=staircase, rock wall=climbing wall, hill, wall, rope, fence, jungle gym=climbing frame, cliff, monkey bars, tower, volcano, building, roof, pole, cargo net=net, slide, bunk bed, mount everest=everest, boulder, sand dune=dune, pyramid, escalator, trellis, rope ladder, mast, chimney, beanstalk, telephone pole, lighthouse, hay bales

#rings Name something that rings.
top: phone, doorbell, bell, alarm clock, church bell, school bell, bike bell, timer, ears, cash register
ok: phone=telephone=cell phone, doorbell, bell, alarm clock=alarm, church bell, school bell, bike bell=bicycle bell, timer=egg timer=kitchen timer, ears, cash register=till, fire alarm, smoke alarm, wind chimes=chimes, ice cream truck=ice cream van, triangle, cymbal, gong, sleigh bells=jingle bells, cowbell, microwave, boxing bell, hand bell, tuning fork, glass, singing bowl, elevator, buzzer

#keys Name something that has keys.
top: piano, keyboard, car, door, laptop, lock, typewriter, map, calculator, computer
ok: piano, keyboard, car, door, laptop, lock=padlock, typewriter, map, calculator, computer, house, keychain=key ring, janitor=caretaker, safe, mailbox, locker, diary, accordion, organ, synthesizer, clarinet, saxophone, flute, cash register, treasure chest=chest, jail=prison, hotel room, bike lock, answer key=test, atm, keypad

#lid Name something with a lid.
top: jar, box, pot, trash can, cup, toilet, pan, laptop, eye, cooler
ok: jar, box, pot=saucepan, trash can=bin=garbage can, cup=coffee cup, toilet, pan, laptop, eye=eyelid, cooler=cool box, bottle, kettle, teapot, piano, treasure chest=chest, container=food container, lunchbox, washing machine, can=tin, coffin, paint can, jewelry box, toy box, cookie jar, slow cooker, pressure cooker, blender, tub, grill=barbecue, sugar bowl, dish, music box, mailbox, basket, hamper

#handle Name something with a handle.
top: door, cup, bag, suitcase, pan, knife, umbrella, bucket, drawer, basket
ok: door, cup=mug, bag=handbag, suitcase, pan=frying pan, knife, umbrella, bucket, drawer, basket, toothbrush, hammer, screwdriver, shovel, rake, broom, mop, kettle, teapot, watering can, briefcase, lunchbox, fridge, handlebars=bike, jug=pitcher, ladle, spatula, fork, spoon, whisk, saw, paintbrush, purse, wheelbarrow, scooter, lawn mower, stroller, sword, racket=tennis racket, iron, hair dryer, cupboard, toilet, faucet=tap, wagon

#screen Name something with a screen.
top: tv, phone, computer, laptop, tablet, smartwatch, cinema, camera, microwave, atm
ok: tv=television, phone=smartphone, computer, laptop, tablet, smartwatch=watch, cinema=movie theater, camera, microwave, atm=cash machine, monitor, calculator, car, gps=sat nav, e reader, game console=handheld console, window, screen door, projector, oven, fridge, vending machine, kiosk, scoreboard, billboard, treadmill, thermostat, printer, baby monitor, plane seat, clock, fireplace

#vacation Name something people do on vacation.
top: relax, swim, sightseeing, eat out, sleep in, go to beach, take photos, shopping, read, hiking
ok: relax, swim=swimming, sightseeing=see the sights, eat out=try new food=eat, sleep in=sleep, go to beach=beach, take photos=photos=take pictures, shopping=shop, read, hiking=hike, sunbathe, explore, visit museums=museum, take tour=tour, skiing=ski, camping, fishing, surfing, snorkeling, scuba diving=dive, boat trip, cruise, road trip, visit family, buy souvenirs=souvenirs, send postcards=postcards, theme park, dance, spa, golf, kayak, zip line, nap, safari

#chore Name a chore around the house.
top: dishes, laundry, vacuum, sweep, mop, dust, trash, make bed, cook, clean bathroom
ok: dishes=wash dishes=washing up=do dishes, laundry=do laundry=washing, vacuum=vacuuming, sweep=sweeping, mop=mopping, dust=dusting, trash=take out trash=take out garbage=bins, make bed, cook=cooking, clean bathroom, ironing=iron, mow lawn=mowing=cut grass, wash car, walk dog, feed pets=feed pet=feed dog=feed cat, water plants, clean windows=windows, tidy room=clean room=tidy up, fold laundry=fold clothes, grocery shopping=groceries, rake leaves, shovel snow, clean fridge, wipe counters=wipe table, empty dishwasher=unload dishwasher, load dishwasher, clean toilet, change sheets, weeding, recycling, set table, clear table, declutter=organize

#bedtime Name something you do before bed.
top: brush teeth, read, shower, put on pajamas, pray, watch tv, set alarm, wash face, drink water, check phone
ok: brush teeth=brushing teeth, read=read book, shower=take shower, put on pajamas=pajamas=pyjamas=put on pyjamas, pray, watch tv=tv, set alarm, wash face, drink water, check phone=phone, take bath=bath, go to bathroom=go to toilet, lock doors=lock up, turn off lights=lights off, say goodnight=goodnight, goodnight kiss=kiss, hug, bedtime story=story, meditate, stretch, journal=write in diary, listen to music, skincare=moisturize, floss, take medicine, brush hair, close curtains, charge phone, drink tea=tea, snack, yawn, cuddle, lay out clothes

#night-sound Name something you might hear at night.
top: crickets, owl, dog barking, wind, traffic, snoring, rain, thunder, siren, frogs
ok: crickets=cricket, owl=owls=hooting, dog barking=barking=dog, wind, traffic=cars, snoring, rain, thunder, siren=sirens, frogs=frog, creaking, footsteps, clock ticking=clock, cat=cats, fridge, neighbors=neighbours, music, tv, door, train, airplane=plane, wolf howling=wolf, mosquito, baby crying=baby, fireworks, coyote, rustling leaves=rustling, dripping tap=dripping, toilet flushing, motorbike

#smell Name a smell people love.
top: fresh bread, coffee, flowers, rain, cookies, vanilla, clean laundry, cut grass, perfume, bacon
ok: fresh bread=bread=baking bread, coffee, flowers, rain, cookies=baking cookies, vanilla, clean laundry=laundry=fresh laundry, cut grass=grass=freshly cut grass, perfume, bacon, rose, lavender, popcorn, cinnamon, chocolate, candles=scented candle, new car, books=old books, baby, sea air=ocean, pine=christmas tree, campfire=bonfire, lemon, orange, pizza, barbecue, soap, shampoo, sunscreen, cake, garlic, apple pie, pumpkin spice, coconut, strawberry, fresh air, mint, gasoline=petrol, crayons, leather

#big-word Name a word that means "big".
top: large, huge, giant, enormous, massive, gigantic, immense, vast, jumbo, colossal
ok: large, huge, giant, enormous, massive, gigantic, immense, vast, jumbo, colossal, mega, tremendous, mammoth, monstrous, gargantuan, titanic, hefty, bulky, sizable=sizeable, mighty, great, grand, whopping, humongous, ginormous, hulking, oversized, extensive, broad, wide, king size, mountainous, astronomical, epic, substantial, considerable

#happy-word Name a word that means "happy".
top: joyful, glad, cheerful, excited, content, delighted, ecstatic, pleased, jolly, merry
ok: joyful, glad, cheerful, excited, content, delighted, ecstatic, pleased, jolly, merry, elated, thrilled, overjoyed, upbeat, sunny, chipper, blissful, jovial, gleeful, joyous, buoyant, chirpy, carefree, satisfied, smiley=smiling, giddy, euphoric, radiant, beaming, cloud nine=on cloud nine, over the moon, positive, lighthearted, peppy, bubbly, blithe, exuberant

#hello Name a way to say hello.
top: hi, hey, howdy, hola, bonjour, yo, whats up, good morning, greetings, hiya
ok: hi, hey, howdy, hola, bonjour, yo, whats up=sup=wassup, good morning=morning, greetings, hiya, aloha, ciao, namaste, konnichiwa, salut, hallo, guten tag, ni hao, ola, good afternoon, good evening, heya, hey there, gday, shalom, salaam=salam, jambo, ahoy, annyeong=annyeonghaseyo, privet, merhaba, how are you, hows it going, nice to meet you, welcome

#fairy-tale Name a fairy tale.
top: cinderella, snow white, sleeping beauty, little red riding hood, goldilocks, jack and the beanstalk, hansel and gretel, rapunzel, three little pigs, beauty and the beast
ok: cinderella, snow white, sleeping beauty, little red riding hood=red riding hood, goldilocks=goldilocks and three bears, jack and the beanstalk, hansel and gretel, rapunzel, three little pigs, beauty and the beast, little mermaid, rumpelstiltskin, frog prince, princess and the pea, ugly duckling, puss in boots, gingerbread man, thumbelina, emperors new clothes, elves and the shoemaker, snow queen, aladdin, pinocchio, peter pan, pied piper, three billy goats gruff=billy goats gruff, tortoise and the hare, boy who cried wolf, little red hen, chicken little=henny penny, tom thumb, twelve dancing princesses, golden goose, bremen town musicians, tin soldier=steadfast tin soldier

#dinosaur Name a dinosaur.
top: t rex, triceratops, stegosaurus, velociraptor, brachiosaurus, pterodactyl, diplodocus, brontosaurus, spinosaurus, ankylosaurus
ok: t rex=trex=tyrannosaurus=tyrannosaurus rex, triceratops, stegosaurus, velociraptor=raptor, brachiosaurus, pterodactyl, diplodocus, brontosaurus, spinosaurus, ankylosaurus, allosaurus, apatosaurus, iguanodon, parasaurolophus, pachycephalosaurus, archaeopteryx, carnotaurus, dilophosaurus, gallimimus, compsognathus, giganotosaurus, megalosaurus, plesiosaurus, mosasaurus, oviraptor, protoceratops, deinonychus, therizinosaurus, styracosaurus, maiasaura, troodon, argentinosaurus, baryonyx, utahraptor, edmontosaurus, corythosaurus, microraptor, quetzalcoatlus, pteranodon

#gem Name a gemstone or precious stone.
top: diamond, ruby, emerald, sapphire, pearl, amethyst, opal, topaz, jade, garnet
ok: diamond, ruby, emerald, sapphire, pearl, amethyst, opal, topaz, jade, garnet, aquamarine, turquoise, onyx, quartz=rose quartz, citrine, peridot, tourmaline, moonstone, lapis lazuli=lapis, tanzanite, amber, obsidian, jasper, agate, malachite, tigers eye=tiger eye, alexandrite, bloodstone, zircon, coral, spinel, morganite, beryl, crystal

#metal Name a metal.
top: gold, silver, iron, copper, steel, aluminum, bronze, titanium, lead, tin
ok: gold, silver=sterling silver, iron, copper, steel, aluminum=aluminium, bronze, titanium, lead, tin, platinum, zinc, nickel, brass, mercury, chrome=chromium, cobalt, tungsten, lithium, magnesium, uranium, sodium, potassium, calcium, palladium, pewter, cast iron, stainless steel, osmium, rhodium, manganese, plutonium, cadmium, bismuth, gallium, solder

#wood Name something made of wood.
top: table, chair, door, pencil, fence, desk, house, floor, baseball bat, bookshelf
ok: table, chair, door, pencil, fence, desk, house, floor, baseball bat=bat, bookshelf, wooden spoon=spoon, bed, cabinet, deck, picture frame=frame, log cabin=cabin, barn, ladder, guitar, violin, chopsticks, toothpick, popsicle stick, ruler, boat, canoe, bridge, birdhouse, crate, barrel, dresser, wardrobe, cutting board, clothespin=clothes peg, blocks=toy blocks, matches, treehouse, sled, rolling pin, bowl, puppet, hockey stick, coffin, pier

#glass Name something made of glass.
top: window, glasses, mirror, bottle, vase, jar, light bulb, cup, windshield, marble
ok: window, glasses=eyeglasses=spectacles, mirror, bottle, vase, jar, light bulb, cup=drinking glass, windshield=windscreen, marble, fish tank=aquarium, glass door, glass table, lens, phone screen=screen, goblet, ornament=christmas ornament, snow globe, hourglass, beads, bowl, plate, pitcher=jug, test tube, beaker, magnifying glass, telescope, microscope slide, picture frame, lamp, chandelier, stained glass window=stained glass, greenhouse, oven door, sunglasses

#paper Name something made of paper.
top: book, newspaper, notebook, envelope, napkin, money, card, tissue, paper towel, magazine
ok: book, newspaper, notebook, envelope, napkin, money=banknote, card=greeting card, tissue, paper towel, magazine, paper bag, cardboard box=box, poster, map, letter, receipt, ticket, wrapping paper, origami, paper airplane, paper cup, paper plate, kite, paper lantern=lantern, calendar, flyer, toilet paper, label, sticky note, stamp, photo=photograph, menu, diary=journal, comic, wallpaper, confetti, streamer, paper doll, fan, passport, certificate, sketchbook, coffee filter, tea bag, egg carton

#craft Name an arts and crafts supply.
top: glue, scissors, paint, paper, crayons, markers, glitter, colored pencils, tape, paintbrush
ok: glue, scissors, paint, paper, crayons, markers, glitter, colored pencils=coloured pencils, tape, paintbrush=brush, pipe cleaners, pom poms, googly eyes, construction paper, cardstock, yarn=wool, string, beads, felt, fabric, stickers, stamps, ink, chalk, pastels, clay, craft sticks=popsicle sticks, sequins, buttons, ribbon, glue gun, glue stick, stencils, ruler, pencil, eraser, canvas, easel, sketchbook, needle, thread, feathers, foam, tissue paper, cardboard, watercolors=watercolours, charcoal, washi tape, paper plates

#bag-carry Name something people carry in a bag or purse.
top: wallet, phone, keys, money, lipstick, tissues, sunglasses, water bottle, snacks, makeup
ok: wallet, phone, keys, money=cash, lipstick, tissues, sunglasses, water bottle=water, snacks, makeup, hand sanitizer, gum, mints, pen, notebook, charger, headphones=earbuds, book, umbrella, hairbrush=brush=comb, hair tie=scrunchie, lip balm, glasses, receipts, mirror, perfume, medicine=pills, plasters=band aids, id card=id, bank card=credit card, coins=change, tablet, laptop, mask, wipes, sunscreen, planner, hand cream=lotion, nail file, hat, scarf, candy

#emotion Name a feeling or emotion.
top: happy, sad, angry, scared, excited, love, nervous, surprised, jealous, bored
ok: happy=happiness, sad=sadness, angry=anger=mad, scared=fear=afraid, excited=excitement, love, nervous=anxious=anxiety, surprised=surprise, jealous=jealousy, bored=boredom, lonely=loneliness, proud=pride, embarrassed=embarrassment, confused=confusion, calm, grateful=gratitude, hopeful=hope, frustrated=frustration, disgust=disgusted, guilt=guilty, shy, curious=curiosity, tired, relieved=relief, contentment, joy, peaceful=peace, worried=worry, grumpy, silly, brave=courage, shame=ashamed, envy, sympathy, empathy, nostalgia=nostalgic, overwhelmed, panic, awe, amused=amusement

#music Name a kind of music.
top: pop, rock, hip hop, country, jazz, classical, rap, r and b, reggae, blues
ok: pop, rock, hip hop, country, jazz, classical, rap, r and b=rnb, reggae, blues, metal=heavy metal, punk, disco, techno, house, edm=electronic=dance, folk, indie, gospel, soul, funk, opera, latin, reggaeton, kpop=k pop, bluegrass, grunge, ska, swing, alternative, lofi=lo fi, trance, dubstep, drum and bass, afrobeats=afrobeat, bossa nova, show tunes=musicals, soundtrack, ambient, motown, emo

#pie Name a kind of pie.
top: apple, pumpkin, cherry, pecan, blueberry, key lime, lemon meringue, pot pie, peach, banana cream
ok: apple, pumpkin, cherry, pecan, blueberry, key lime, lemon meringue, pot pie=chicken pot pie, peach, banana cream, strawberry, rhubarb, strawberry rhubarb, chocolate=chocolate cream, coconut cream, sweet potato, mince=mince pie, meat pie=steak pie, shepherds pie, cottage pie, fish pie, pork pie, mud pie=mississippi mud, blackberry, raspberry, pear, plum, custard, boston cream, shoofly, pizza, chess pie, buttermilk, mixed berry=berry, gooseberry, apricot, lemon

#yellow-things Name something that is yellow.
top: sun, banana, lemon, school bus, corn, cheese, duck, sunflower, egg yolk, taxi
ok: sun, banana, lemon, school bus=bus, corn, cheese, duck=rubber duck, sunflower, egg yolk=yolk, taxi=cab, pineapple, butter, mustard, canary, bee, chick, lemonade, daffodil, dandelion, highlighter, pencil, smiley face, star, gold, honey, mango, squash, yellow pepper=pepper, raincoat, warning sign=caution sign, tennis ball, popcorn, sponge, sticky note, lightning, buttercup, custard, crayon

#black-things Name something that is black.
top: night, coal, crow, tire, cat, ink, licorice, shadow, oil, raven
ok: night, coal, crow, tire=tyre, cat=black cat, ink, licorice=liquorice, shadow, oil, raven, tuxedo, top hat, bat, spider, ant, beetle, olive, pepper, coffee, tar, road=asphalt, chalkboard=blackboard, shoes, charcoal, space, black hole, eight ball, piano keys, record=vinyl, ninja, penguin, soot, ebony, onyx, gorilla, bear=black bear, panther, sunglasses, cast iron pan


#shell Name something that has a shell.
top: turtle, snail, egg, crab, tortoise, clam, oyster, lobster, peanut, coconut
ok: turtle, snail, egg, crab, tortoise, clam, oyster, lobster, peanut, coconut, nut, walnut, pistachio, mussel, scallop, shrimp=prawn, hermit crab, armadillo, beetle, conch, sea urchin, taco, cicada, barnacle, almond, sunflower seed, pecan, chestnut, abalone, nautilus, limpet, whelk, periwinkle, cowrie, acorn, crayfish=crawfish, horseshoe crab

#pocket Name something you find in a pocket.
top: keys, phone, money, wallet, tissue, coins, lint, gum, receipt, hands
ok: keys, phone, money=cash, wallet, tissue, coins=change, lint=fluff, gum, receipt, hands, pen, lip balm, sunglasses, headphones=earbuds, hair tie, note, wrapper=candy wrapper, sand, pebble=rock, string, rubber band, mints, ticket, card=credit card, bus pass, id, gloves, hand warmer, toy, marble, button, pencil, snack, crumbs, dog treats=treats, bottle cap, paper clip, bandage

#recess Name a game kids play at recess.
top: tag, hide and seek, jump rope, hopscotch, four square, kickball, tetherball, soccer, basketball, red rover
ok: tag=it=chase, hide and seek, jump rope=skipping=skip rope, hopscotch, four square=foursquare, kickball, tetherball, soccer=football, basketball, red rover, dodgeball, freeze tag, duck duck goose, simon says, red light green light, marbles, jacks, hula hoop, cops and robbers, capture the flag, tug of war, wall ball, handball, sharks and minnows, whats the time mr wolf, stuck in the mud, rock paper scissors, catch, leapfrog, clapping games=hand clapping, follow the leader, mother may i, sardines, double dutch, statues

#card-game Name a card game.
top: poker, go fish, solitaire, war, crazy eights, blackjack, rummy, old maid, spades, hearts
ok: poker=texas holdem, go fish, solitaire=patience=klondike, war, crazy eights=crazy 8s, blackjack=twenty one=21, rummy, old maid, spades, hearts, gin rummy=gin, snap, bridge, canasta, cribbage, euchre, slapjack, spit=speed, egyptian ratscrew, president, cheat=i doubt it, memory=concentration=pairs, beggar my neighbour, whist, pinochle, baccarat, freecell, spider solitaire=spider, rook, kings in the corner, nertz, durak, sevens, thirty one

#bedroom Name something you find in a bedroom.
top: bed, pillow, dresser, lamp, closet, blanket, mirror, nightstand, clock, clothes
ok: bed, pillow, dresser=chest of drawers, lamp, closet=wardrobe, blanket=duvet=comforter=quilt, mirror, nightstand=bedside table, clock=alarm clock, clothes, sheets, desk, chair, rug=carpet, curtains, blinds, window, poster, books, teddy bear=stuffed animal, toys, tv, laundry basket=hamper, slippers, pajamas=pyjamas, shelf, hangers, jewelry box, charger, laptop, plant, photos=picture frame, night light, fan, mattress, headboard, socks, shoes, candle, perfume, makeup, diary

#garage Name something you find in a garage.
top: car, tools, bike, lawn mower, boxes, workbench, ladder, shelves, toolbox, paint
ok: car, tools, bike=bicycle, lawn mower=mower, boxes, workbench, ladder, shelves=shelving, toolbox, paint=paint cans, junk, freezer, washing machine, dryer, rake, shovel=snow shovel, hose, bins=trash can, recycling, motorcycle, scooter, skateboard, sports equipment=balls, tent=camping gear, decorations=christmas decorations, motor oil=oil, tires=tyres, car jack=jack, hammer, drill, saw, extension cord, broom, cobwebs=spiders, kayak, barbecue=grill, golf clubs, fishing rods, gas can, wheelbarrow, ping pong table, garage door

#wedding Name something you see at a wedding.
top: bride, groom, cake, rings, flowers, dress, music, dancing, guests, photographer
ok: bride, groom, cake=wedding cake, rings=ring, flowers, dress=wedding dress, music, dancing=dance, guests, photographer, bouquet, veil, tuxedo=suit, bridesmaids, best man, flower girl, ring bearer, officiant=priest=minister, vows, kiss, confetti, rice, speeches, toast, first dance, dj, band, church, chapel, chairs, decorations, candles, tables, centerpieces, gifts=presents, cards, limousine=limo, tears=crying, family, food=dinner, aisle, arch, garter, doves, photos, favors, invitations, sparklers, guest book

#grows Name something that grows.
top: plant, tree, hair, flower, children, grass, nails, weed, baby, beard
ok: plant, tree, hair, flower, children=kids, grass, nails=fingernails, weed, baby, beard, mold=mould, moss, crops=vegetables, fruit, seeds, beanstalk, vine, mushroom, animals, puppy, kitten, muscles, crystals, bacteria, money, city, population, business, pumpkin, sunflower, cactus, algae, coral, caterpillar, fungus, mustache=moustache, garden, bamboo, ivy, yeast

#recycle Name something you can recycle.
top: paper, plastic, cans, glass, cardboard, bottles, newspaper, aluminum, boxes, batteries
ok: paper, plastic, cans=tin cans, glass, cardboard, bottles, newspaper, aluminum=aluminium, boxes, batteries, magazines, cartons=milk cartons, jars, plastic bags=bags, clothes, electronics, phones, computers, tires=tyres, metal=scrap metal, books, egg cartons, envelopes, junk mail, food waste=compost, oil, ink cartridges, furniture, shoes, toys, bikes, wood, cork, light bulbs, foil=tin foil=aluminum foil

#floats Name something that floats.
top: boat, ball, rubber duck, wood, balloon, cork, ice, leaf, raft, life jacket
ok: boat=toy boat, ball=beach ball, rubber duck=duck, wood=log, balloon, cork, ice, leaf, raft, life jacket=lifejacket, iceberg, feather, bubble, ship, canoe, kayak, pool float=inflatable, pool noodle, sponge, apple, orange, coconut, foam=styrofoam, buoy, plastic bottle=bottle, oil, lily pad, swan, jellyfish, cloud, blimp, hot air balloon, astronaut, driftwood, seaweed, ice cube, surfboard, pumice

#sandwich-kind Name a kind of sandwich.
top: grilled cheese, peanut butter and jelly, ham and cheese, blt, club, tuna, turkey, egg salad, chicken, sub
ok: grilled cheese=cheese toastie, peanut butter and jelly=pbj=peanut butter and jam, ham and cheese, blt=bacon lettuce and tomato, club=club sandwich, tuna=tuna melt=tuna mayo, turkey, egg salad=egg mayo=egg and cress, chicken=chicken salad, sub=submarine=hoagie=hero, reuben, cuban, panini, meatball, philly cheesesteak=cheesesteak, french dip, monte cristo, croque monsieur, banh mi, gyro, falafel, pulled pork, sloppy joe, open sandwich, wrap, cucumber, cheese and pickle, bacon=bacon butty, sausage, fish finger, chip butty, ice cream sandwich, veggie=vegetable, roast beef, caprese, pastrami, breakfast sandwich, fluffernutter, muffuletta, po boy

#zipper Name something with a zipper.
top: jacket, backpack, jeans, purse, suitcase, pencil case, boots, dress, hoodie, wallet
ok: jacket=coat, backpack=rucksack, jeans=pants=trousers, purse=handbag, suitcase, pencil case, boots, dress, hoodie, wallet, tent, sleeping bag, lunch bag=lunchbox, makeup bag, sofa cushion=cushion, skirt, fly, duffel bag=gym bag, laptop bag, sweatshirt, fleece, wetsuit, pillowcase, cosmetic bag, sports bag, garment bag, coin purse, golf bag, raincoat, onesie, ski suit=snowsuit, shorts, gloves, freezer bag, guitar case, camera bag, tote bag, sleeping bag liner

#school-bag Name something you take to school.
top: backpack, lunch, pencil, books, homework, water bottle, laptop, phone, pen, jacket
ok: backpack=school bag=bag, lunch=lunchbox=packed lunch, pencil, books, homework, water bottle=water, laptop, phone, pen, jacket=coat, pencil case, calculator, ruler, eraser=rubber, notebook, folder, snack, money=lunch money, crayons, markers, glue stick, scissors, umbrella, gym clothes=pe kit, sneakers, tablet, headphones, keys, permission slip, glasses, hat, gloves, instrument, recorder, sports gear, textbook, planner, highlighter
`;
