// Same Brain / Oddball prompts, batch 02: animals, foods, names and countries by letter. Format: see ../prompts.js.
export const RAW = `
#an-a Name an animal that starts with A.
top: ant, alligator, ape, anteater, antelope, armadillo, alpaca, aardvark, albatross, anaconda
ok: ant, alligator, ape, anteater, antelope, armadillo, alpaca, aardvark, albatross, anaconda, axolotl, angelfish, arctic fox, anchovy, adder, aphid, auk, avocet, abalone, akita, arctic hare, anole, agouti, aye aye, anemone, arctic tern, african elephant

#an-b Name an animal that starts with B.
top: bear, bee, bird, butterfly, bat, beaver, buffalo, bull, bunny, baboon
ok: bear, bee, bird, butterfly, bat, beaver, buffalo, bull, bunny, baboon, badger, beetle, bison, boar, bobcat, budgie, bulldog, barracuda, bluebird, blue jay, blue whale, bald eagle, bass, beagle, bullfrog, bumblebee, buzzard, black bear, brown bear, bighorn sheep, bonobo, booby, bunting

#an-c Name an animal that starts with C.
top: cat, cow, chicken, camel, cheetah, crocodile, cobra, crab, crow, chimpanzee
ok: cat, cow, chicken, camel, cheetah, crocodile, cobra, crab, crow, chimpanzee=chimp, caterpillar, cougar, coyote, cricket, chipmunk, clam, cockroach, cod, condor, cardinal, canary, chameleon, chinchilla, capybara, caribou, catfish, centipede, cicada, clownfish, cockatoo, calf, colt, cuttlefish, corgi, collie, chihuahua, crane, crayfish, cuckoo

#an-d Name an animal that starts with D.
top: dog, duck, dolphin, deer, donkey, dinosaur, dragonfly, dove, dingo, dodo
ok: dog, duck, dolphin, deer, donkey, dinosaur, dragonfly, dove, dingo, dodo, dalmatian, dachshund, dormouse, duckling, dung beetle, doberman, dromedary, dugong, damselfly, drake, dart frog, deer mouse, dhole, doe, dory, daddy longlegs

#an-g Name an animal that starts with G.
top: goat, giraffe, gorilla, goose, goldfish, gerbil, gecko, grasshopper, guinea pig, gazelle
ok: goat, giraffe, gorilla, goose=geese, goldfish, gerbil, gecko, grasshopper, guinea pig, gazelle, gibbon, gnu, gopher, grizzly bear, great white shark, golden retriever, greyhound, gull, guppy, grouse, gnat, glowworm, gila monster, gannet, german shepherd, golden eagle, gosling, guinea fowl, gander, gray wolf=grey wolf, groundhog

#an-h Name an animal that starts with H.
top: horse, hippo, hamster, hedgehog, hyena, hawk, hummingbird, hen, heron, hare
ok: horse, hippo=hippopotamus, hamster, hedgehog, hyena, hawk, hummingbird, hen, heron, hare, hornet, hermit crab, herring, hog, hound, husky, halibut, hammerhead shark, harp seal, honeybee, hornbill, howler monkey, horseshoe crab, haddock, highland cow, honey badger, housefly, humpback whale

#an-l Name an animal that starts with L.
top: lion, leopard, lizard, llama, lobster, ladybug, lamb, lemur, lynx, lark
ok: lion, leopard, lizard, llama, lobster, ladybug=ladybird, lamb, lemur, lynx, lark, leech, lemming, loon, lovebird, labrador=lab, lioness, lionfish, leopard seal, lyrebird, longhorn, luna moth, lorikeet, locust, leafcutter ant, leatherback turtle, lacewing, lapwing

#an-m Name an animal that starts with M.
top: monkey, mouse, moose, mole, mule, mosquito, meerkat, mongoose, manatee, macaw
ok: monkey, mouse=mice, moose, mole, mule, mosquito, meerkat, mongoose, manatee, macaw, magpie, mallard, mammoth, manta ray, marmot, mink, mockingbird, moth, mountain lion, mountain goat, mussel, mustang, mackerel, mandrill, marlin, minnow, millipede, mare, monarch butterfly, moray eel, musk ox

#an-p Name an animal that starts with P.
top: pig, penguin, panda, parrot, puppy, polar bear, porcupine, peacock, pony, python
ok: pig, penguin, panda, parrot, puppy, polar bear, porcupine, peacock, pony, python, panther, pelican, pigeon, platypus, poodle, possum=opossum, puffin, puma, prawn, piranha, pug, pheasant, partridge, parakeet, pike, praying mantis, pufferfish, pomeranian, piglet, prairie dog, pronghorn, peregrine falcon, perch, porpoise, pangolin

#an-r Name an animal that starts with R.
top: rabbit, rat, raccoon, reindeer, rhino, robin, raven, rattlesnake, rooster, ram
ok: rabbit, rat, raccoon, reindeer, rhino=rhinoceros, robin, raven, rattlesnake, rooster, ram, ray, red panda, red fox, roadrunner, rottweiler, retriever, rainbow trout, rhea, red ant, river otter, rook, ragdoll, racehorse, red squirrel, reef shark, royal python, rhesus monkey

#an-s Name an animal that starts with S.
top: snake, shark, sheep, squirrel, spider, seal, swan, skunk, sloth, snail
ok: snake, shark, sheep, squirrel, spider, seal, swan, skunk, sloth, snail, starfish, stingray, salmon, sardine, scorpion, seahorse, sea lion, sea turtle, sparrow, stork, swallow, swordfish, salamander, shrimp, slug, squid, stallion, stag, stoat, sea otter, snow leopard, siamese cat, saint bernard=st bernard, springbok, sea urchin, sailfish, seagull, sheepdog

#an-t Name an animal that starts with T.
top: tiger, turtle, toad, toucan, tortoise, turkey, tarantula, tapir, termite, trout
ok: tiger, turtle, toad, toucan, tortoise, turkey, tarantula, tapir, termite, trout, tuna, tadpole, tick, terrier, tasmanian devil, tree frog, tern, thrush, tiger shark, timber wolf, tomcat, turtle dove, tabby cat, tamarin, tilapia, thoroughbred, tree kangaroo, tawny owl

#an-w Name an animal that starts with W.
top: wolf, whale, walrus, worm, wombat, weasel, woodpecker, wasp, wildebeest, warthog
ok: wolf=wolves, whale, walrus, worm, wombat, weasel, woodpecker, wasp, wildebeest, warthog, wallaby, water buffalo, wolverine, wren, wild boar, woolly mammoth, wolf spider, wood duck, woodchuck, weevil, walleye, whippet, weimaraner, whale shark, wildcat, waxwing, warbler, whooping crane

#fd-b Name a food that starts with B.
top: banana, bread, burger, bacon, broccoli, beans, bagel, brownie, butter, blueberry
ok: banana, bread, burger, bacon, broccoli, beans=bean, bagel, brownie, butter, blueberry, biscuit, burrito, bun, beef, beet, blackberry, brussels sprout, bok choy, baguette, banana bread, bell pepper, bologna, brie, broth, butterscotch, buttermilk, bubble gum, bonbon, bruschetta, baked potato, baked beans, beef jerky

#fd-c Name a food that starts with C.
top: cheese, chicken, carrot, cake, cookie, chocolate, corn, cereal, cherry, cucumber
ok: cheese, chicken, carrot, cake, cookie, chocolate, corn, cereal, cherry, cucumber, candy, cabbage, cauliflower, celery, chips, crackers, croissant, cupcake, curry, custard, coconut, cantaloupe, cashew, clam, crab, cod, cornbread, coleslaw, cranberry, cream, cream cheese, chili, chowder, cinnamon roll, cobbler, cottage cheese, couscous, crepe, cheesecake, churro, chickpea

#fd-p Name a food that starts with P.
top: pizza, pasta, pancake, potato, popcorn, peach, pear, pie, pineapple, peanut butter
ok: pizza, pasta, pancake, potato, popcorn, peach, pear, pie, pineapple, peanut butter, pickle, pepperoni, pork, pretzel, pudding, pumpkin, plum, papaya, parsnip, peas=pea, peanut, pecan, pesto, pita, pomegranate, porridge, pot roast, prune, pumpkin pie, popsicle, pistachio, parmesan, pastrami, pepper, pound cake, pierogi, pad thai, paella, pho, pumpernickel

#fd-s Name a food that starts with S.
top: spaghetti, salad, soup, sandwich, strawberry, sushi, steak, sausage, spinach, salmon
ok: spaghetti, salad, soup, sandwich, strawberry, sushi, steak, sausage, spinach, salmon, salsa, scrambled eggs, scone, shrimp, smoothie, sorbet, squash, stew, sugar, sweet potato, stir fry, string cheese, sundae, sunflower seeds, sour cream, soy sauce, smores, sherbet, shortcake, sloppy joe, spring roll, stuffing, salami, sardines, sesame seeds, sourdough, spare ribs

#fd-m Name a food that starts with M.
top: mango, muffin, macaroni, meatball, milk, mushroom, melon, marshmallow, meatloaf, mashed potatoes
ok: mango, muffin, macaroni, meatball, milk, mushroom, melon, marshmallow, meatloaf, mashed potatoes, mac and cheese, maple syrup, margarine, mayonnaise=mayo, meringue, milkshake, mint, mozzarella, mustard, mussels, mutton, mandarin, marmalade, marzipan, mochi, mousse, muesli, mulberry, miso soup, molasses, macaroon

#fd-t Name a food that starts with T.
top: taco, toast, tomato, turkey, tuna, tortilla, tofu, tea, tangerine, tater tots
ok: taco, toast, tomato, turkey, tuna, tortilla, tofu, tea, tangerine, tater tots, tart, trifle, truffle, toffee, tamale, teriyaki, thyme, tiramisu, tapioca, turnip, trail mix, tortilla chips, tempura, tikka masala, tabbouleh, taffy, tahini, tomato soup, tilapia, trout, tenderloin, tostada, tzatziki, turnover

#fd-g Name a food that starts with G.
top: grapes, garlic, granola, gravy, gum, guacamole, ginger, gummy bears, grapefruit, green beans
ok: grapes=grape, garlic, granola, gravy, gum, guacamole, ginger, gummy bears, grapefruit, green beans, goulash, gouda, grilled cheese, gingerbread, gelatin, gnocchi, granola bar, ground beef, guava, gumbo, gyro, gazpacho, gherkin, goat cheese, gooseberry, graham cracker, grits, gruyere, garlic bread, gelato, gingersnap

#ct-s Name a country that starts with S.
top: spain, sweden, switzerland, scotland, singapore, south africa, south korea, saudi arabia, sri lanka, serbia
ok: spain, sweden, switzerland, scotland, singapore, south africa, south korea, saudi arabia, sri lanka, serbia, senegal, slovakia, slovenia, somalia, sudan, south sudan, syria, samoa, san marino, seychelles, sierra leone, solomon islands, suriname, sao tome and principe, saint lucia, saint kitts and nevis, saint vincent

#ct-europe Name a country in Europe.
top: france, italy, germany, spain, england, portugal, greece, ireland, switzerland, netherlands
ok: france, italy, germany, spain, england, portugal, greece, ireland, switzerland, netherlands=holland, belgium, austria, sweden, norway, denmark, finland, iceland, poland, scotland, wales, russia, ukraine, croatia, czech republic=czechia, hungary, romania, bulgaria, serbia, slovakia, slovenia, albania, estonia, latvia, lithuania, luxembourg, malta, monaco, cyprus, andorra, liechtenstein, san marino, vatican city=vatican, belarus, moldova, montenegro, north macedonia=macedonia, bosnia, kosovo, united kingdom=uk=great britain=britain

#ct-africa Name a country in Africa.
top: egypt, kenya, nigeria, south africa, morocco, ethiopia, ghana, madagascar, tanzania, uganda
ok: egypt, kenya, nigeria, south africa, morocco, ethiopia, ghana, madagascar, tanzania, uganda, algeria, angola, benin, botswana, burkina faso, burundi, cameroon, cape verde, chad, comoros, congo, djibouti, eritrea, eswatini=swaziland, gabon, gambia, guinea, ivory coast, lesotho, liberia, libya, malawi, mali, mauritania, mauritius, mozambique, namibia, niger, rwanda, senegal, seychelles, sierra leone, somalia, south sudan, sudan, togo, tunisia, zambia, zimbabwe

#ct-asia Name a country in Asia.
top: china, japan, india, south korea, thailand, vietnam, philippines, indonesia, malaysia, singapore
ok: china, japan, india, south korea, thailand, vietnam, philippines, indonesia, malaysia, singapore, pakistan, bangladesh, nepal, sri lanka, mongolia, cambodia, laos, myanmar=burma, taiwan, north korea, afghanistan, iran, iraq, israel, saudi arabia, turkey, uzbekistan, kazakhstan, kyrgyzstan, tajikistan, turkmenistan, bhutan, maldives, brunei, east timor, jordan, lebanon, syria, yemen, oman, qatar, kuwait, bahrain, united arab emirates=uae, armenia, azerbaijan

#nm-girl-a Name a girl's name that starts with A.
top: amy, anna, alice, ava, abigail, amelia, ashley, angela, audrey, alexis
ok: amy, anna, alice, ava, abigail, amelia, ashley, angela, audrey, alexis, aria, addison, allison, alyssa, andrea, april, autumn, aubrey, adriana, alexa, alexandra, amanda, anne, annie, ariana, ainsley, alicia, amber, angelina, adele, agnes, ada, aisha, aaliyah, abby, ally

#nm-girl-m Name a girl's name that starts with M.
top: mary, mia, maria, megan, madison, molly, maya, michelle, melissa, mila
ok: mary, mia, maria, megan, madison, molly, maya, michelle, melissa, mila, madeline, mackenzie, margaret, martha, matilda, maddie, maggie, mandy, marissa, melanie, meredith, miranda, monica, mabel, macy, maeve, millie, miriam, morgan

#nm-girl-s Name a girl's name that starts with S.
top: sarah, sophia, samantha, sophie, stella, savannah, scarlett, sadie, sofia, stephanie
ok: sarah, sophia, samantha, sophie, stella, savannah, scarlett, sadie, sofia, stephanie, sienna, sandra, sara, susan, sydney, skylar, serena, shannon, sharon, sierra, simone, summer, sabrina, selena, shelby, sally, sasha

#nm-girl-e Name a girl's name that starts with E.
top: emma, emily, ella, elizabeth, eva, evelyn, ellie, eleanor, erin, eliza
ok: emma, emily, ella, elizabeth, eva, evelyn, ellie, eleanor, erin, eliza, elena, eloise, esther, ethel, eve, edith, elsa, emery, esme, estelle, evie, ellen, elaine, erica, eden, elise, elle, emilia, everly, ebony

#nm-girl-l Name a girl's name that starts with L.
top: lily, lucy, laura, lauren, leah, lisa, luna, layla, lola, lillian
ok: lily, lucy, laura, lauren, leah, lisa, luna, layla, lola, lillian, linda, lydia, lena, lexi, liliana, lindsay, lorraine, louise, lucia, lyla, lacey, lana, laila, lara, leslie, lila, lottie, lorna, luciana

#nm-boy-j Name a boy's name that starts with J.
top: john, james, jack, jacob, joseph, joshua, jason, jake, justin, jordan
ok: john, james, jack, jacob, joseph, joshua, jason, jake, justin, jordan, jonathan, joe, jim, jimmy, jeremy, jesse, josh, joel, julian, jayden, jace, jasper, jeffrey, jerry, jon, juan, jose, jude, julius, jamie, jared, jay, jax, jamal, javier, jeff

#nm-boy-m Name a boy's name that starts with M.
top: michael, matthew, mark, max, mason, mike, martin, mohammed, miles, marcus
ok: michael, matthew, mark, max, mason, mike, martin, mohammed=muhammad=mohammad, miles=myles, marcus, matt, malcolm, manuel, mario, marco, mateo, maverick, maxwell, micah, mitchell, moses, murray, milo, mustafa, malik, marvin, maurice, melvin

#nm-boy-d Name a boy's name that starts with D.
top: david, daniel, dylan, derek, dean, dominic, dennis, douglas, donald, dustin
ok: david, daniel, dylan, derek, dean, dominic, dennis, douglas, donald, dustin, dave, danny, darren, dawson, declan, devin, diego, dimitri, drew, duke, duncan, dwayne, dexter, dan, dante, darius, desmond, damian, dalton, dale

#nm-boy-b Name a boy's name that starts with B.
top: ben, benjamin, brian, brandon, bob, bobby, bill, billy, bruce, blake
ok: ben, benjamin, brian, brandon, bob, bobby, bill, billy, bruce, blake, bradley, brad, brady, brett, brody, bryce, bryan, byron, barry, bernard, boris, bruno, beau, bennett, bentley, brayden, brooks

#nm-boy-a Name a boy's name that starts with A.
top: adam, alex, andrew, anthony, aaron, alexander, austin, aiden, arthur, adrian
ok: adam, alex, andrew, anthony, aaron, alexander, austin, aiden, arthur, adrian, albert, alan=allen, alfred, andre, andy, angelo, antonio, archie, asher, axel, abraham, ahmed, ali, amir, arlo, atticus, august

#nm-boy-s Name a boy's name that starts with S.
top: sam, samuel, steven, scott, sean, simon, sebastian, seth, spencer, stanley
ok: sam, samuel, steven=stephen, scott, sean=shawn=shaun, simon, sebastian, seth, spencer, stanley, stuart, santiago, silas, sergio, shane, sid, solomon, sonny, stefan, sterling, sammy, saul, sawyer, sheldon, sherman
`;
