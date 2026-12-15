// Same Brain / Oddball prompts, batch 10: animals. Format: see ../prompts.js.
export const RAW = `
#am-dogname Name a popular name for a dog.
top: max, buddy, bella, rocky, lucy, charlie, daisy, rex, spot, fido
ok: max, buddy, bella, rocky, lucy, charlie, daisy, rex, spot, fido, luna, cooper, bailey, molly, sadie, duke, bear, tucker, rover, lady, princess, sparky, lucky, coco, zeus, milo, teddy, rosie, toby, scout, ruby, buster, biscuit, pepper, shadow, bruno, oscar, ginger, jake, sam

#am-catname Name a popular name for a cat.
top: whiskers, tiger, kitty, fluffy, mittens, luna, oliver, smokey, felix, shadow
ok: whiskers, tiger, kitty, fluffy, mittens, luna, oliver, smokey, felix, bella, chloe, leo, milo, shadow, socks, cleo, lucy, max, boots, snowball, ginger, pumpkin, salem, jasper, misty, patches, tom, charlie, coco, peanut, princess, muffin, pepper, midnight

#am-horse Name something a horse does.
top: gallop, neigh, trot, eat hay, kick, run, jump, buck, whinny, canter
ok: gallop, neigh, trot, eat hay, kick, run, jump, buck, whinny, canter, walk, eat, graze, sleep standing up, swish tail, race, pull carts, rear up, snort, carry riders, eat apples, eat carrots, stomp, nuzzle, roll, drink water, prance, lie down, swat flies, pull wagon

#am-night Name an animal that comes out at night.
top: owl, bat, raccoon, moth, firefly, possum, wolf, cat, mouse, fox
ok: owl, bat, raccoon, moth, firefly, possum=opossum, wolf, cat, mouse, fox, hedgehog, skunk, coyote, cricket, frog, toad, badger, rat, scorpion, spider, cockroach, leopard, lion, hyena, armadillo, porcupine, kiwi, aye aye, lemur, sugar glider, slow loris, tarsier, mosquito, gecko, beaver, deer, hamster, bush baby

#am-bigsea Name an animal that lives in the ocean and is big.
top: whale, shark, giant squid, octopus, manta ray, walrus, dolphin, blue whale, orca, sea turtle
ok: whale, shark, giant squid, octopus, manta ray, walrus, dolphin, blue whale, orca=killer whale, sea turtle, whale shark, humpback whale, great white shark, sperm whale, elephant seal, sea lion, manatee, swordfish, marlin, tuna, sunfish, beluga, narwhal, leatherback turtle, hammerhead shark, giant clam, jellyfish, colossal squid, basking shark, dugong, seal

#am-hibernate Name an animal that hibernates.
top: bear, groundhog, bat, squirrel, hedgehog, chipmunk, frog, snake, turtle, skunk
ok: bear, groundhog, bat, squirrel, hedgehog, chipmunk, frog, snake, turtle, skunk, ladybug, bee, dormouse, marmot, prairie dog, toad, lizard, snail, raccoon, badger, ground squirrel, box turtle, garter snake, bumblebee, wood frog, hummingbird, poorwill, lemur, possum, gopher

#am-africa Name an animal that lives in Africa.
top: meerkat, warthog, wildebeest, hyena, baboon, cheetah, leopard, rhino, ostrich, lion
ok: lion, elephant, giraffe, zebra, hippo, rhino, cheetah, gorilla, hyena, leopard, crocodile, chimpanzee, baboon, meerkat, warthog, wildebeest, gazelle, antelope, buffalo, ostrich, flamingo, lemur, okapi, impala, jackal, mongoose, camel, cobra, vulture, mandrill, aardvark, springbok, hyrax, bush baby, wild dog, gnu, secretary bird

#am-australia Name an animal that lives in Australia.
top: kangaroo, koala, wombat, platypus, emu, dingo, wallaby, kookaburra, tasmanian devil, crocodile
ok: kangaroo, koala, wombat, platypus, emu, dingo, wallaby, kookaburra, tasmanian devil, crocodile, echidna, cockatoo, quokka, possum, sugar glider, cassowary, frilled lizard, bandicoot, numbat, box jellyfish, great white shark, budgie, galah, funnel web spider, redback spider, taipan, bilby, quoll, lyrebird, thorny devil, kiwi, blue tongue lizard

#am-arctic Name an animal that lives where it's very cold.
top: polar bear, penguin, seal, walrus, arctic fox, reindeer, snowy owl, orca, beluga, husky
ok: polar bear, penguin, seal, walrus, arctic fox, reindeer=caribou, snowy owl, orca=killer whale, beluga, husky, narwhal, arctic hare, musk ox, snow leopard, yak, lemming, puffin, emperor penguin, arctic wolf, ermine, wolverine, moose, elk, snow goose, sea lion, arctic tern, mountain goat, ptarmigan, snowshoe hare, leopard seal, harp seal, bowhead whale

#am-pond Name an animal that lives in a pond.
top: frog, duck, fish, turtle, dragonfly, toad, goose, swan, heron, snail
ok: frog, duck, fish, turtle, dragonfly, toad, goose, swan, heron, snail, tadpole, beaver, newt, salamander, water snake, mosquito, water strider, otter, muskrat, crayfish, minnow, catfish, goldfish, koi, leech, water beetle, kingfisher, crane, egret, mallard, raccoon, mayfly, damselfly, bullfrog, snapping turtle

#am-sound-loud Name an animal that is very loud.
top: lion, elephant, rooster, dog, parrot, howler monkey, donkey, wolf, cow, goose
ok: lion, elephant, rooster, dog, parrot, howler monkey, donkey, wolf, cow, goose, peacock, sea lion, hyena, blue whale, coyote, cicada, cricket, frog, bullfrog, crow, macaw, cockatoo, pig, goat, bear, tiger, gorilla, chimpanzee, owl, seal, cat, turkey, horse, kookaburra, loon, cockerel

#am-bugeater Name an animal that eats bugs.
top: frog, lizard, bird, spider, bat, anteater, toad, chameleon, gecko, aardvark
ok: frog, lizard, bird, spider, bat, anteater, toad, chameleon, gecko, aardvark, armadillo, hedgehog, woodpecker, chicken, mole, shrew, swallow, praying mantis, dragonfly, venus flytrap, skunk, mouse, robin, salamander, fish, trout, bear, monkey, pangolin, echidna, numbat, ladybug, centipede, newt, sparrow, purple martin

#am-grass Name an animal that eats grass.
top: cow, horse, sheep, goat, rabbit, deer, zebra, elephant, kangaroo, buffalo
ok: cow, horse, sheep, goat, rabbit, deer, zebra, elephant, kangaroo, buffalo, bison, donkey, llama, alpaca, hippo, rhino, guinea pig, antelope, gazelle, wildebeest, moose, elk, camel, yak, goose, tortoise, groundhog, hamster, giraffe, gnu, pony, mule, wallaby, impala, ox, capybara, dog

#am-climb Name an animal that is good at climbing.
top: monkey, squirrel, cat, goat, koala, sloth, spider, gecko, raccoon, bear
ok: monkey, squirrel, cat, goat, koala, sloth, spider, gecko, raccoon, bear, mountain goat, leopard, chimpanzee, orangutan, gorilla, lemur, possum, snail, ant, lizard, snake, tree frog, red panda, chipmunk, mouse, rat, ibex, puma, jaguar, gibbon, woodpecker, parrot, tarsier, panda, cougar

#am-sleep Name an animal that sleeps a lot.
top: cat, sloth, koala, dog, bat, lion, bear, possum, python, hamster
ok: cat, sloth, koala, dog, bat, lion, bear, possum, python, hamster, armadillo, owl monkey, tiger, lemur, squirrel, panda, hedgehog, dormouse, baby, puppy, kitten, snake, platypus, tortoise, turtle, pig, owl, ferret, chinchilla, gerbil, groundhog, gorilla, mouse, rabbit, teenager

#am-smart Name an animal that is very smart.
top: dolphin, monkey, chimpanzee, dog, elephant, crow, octopus, pig, parrot, owl
ok: dolphin, monkey, chimpanzee, dog, elephant, crow, octopus, pig, parrot, owl, gorilla, orangutan, raven, rat, cat, horse, fox, whale, orca, border collie, poodle, raccoon, squirrel, bee, ant, bonobo, magpie, jay, cockatoo, sheep, goat, cow, human, people, baboon, sea lion

#am-group Name an animal that lives in a big group.
top: ants, bees, fish, wolves, birds, sheep, lions, elephants, penguins, zebras
ok: ants, bees, fish, wolves, birds, sheep, lions, elephants, penguins, zebras, cows, buffalo, deer, monkeys, ducks, geese, dolphins, whales, bats, termites, locusts, horses, goats, flamingos, meerkats, gorillas, chimpanzees, wildebeest, crows, pigeons, starlings, sardines, crickets, hyenas, dogs, seals, walruses, prairie dogs, mice, people

#am-eggs Name an animal that lays eggs.
top: chicken, bird, duck, snake, turtle, fish, frog, crocodile, platypus, lizard
ok: chicken, bird, duck, snake, turtle, fish, frog, crocodile, platypus, lizard, alligator, ostrich, goose, penguin, spider, ant, bee, butterfly, dinosaur, salamander, octopus, shark, echidna, emu, robin, owl, eagle, hummingbird, swan, flamingo, ladybug, mosquito, fly, snail, crab, lobster, toad, iguana, gecko, tortoise, quail, turkey

#am-neck Name an animal with a long neck.
top: giraffe, swan, ostrich, flamingo, camel, llama, goose, dinosaur, emu, heron
ok: giraffe, swan, ostrich, flamingo, camel, llama, goose, dinosaur, emu, heron, alpaca, brachiosaurus, crane, stork, gerenuk, turtle, snake, egret, horse, okapi, brontosaurus, diplodocus, loch ness monster, sauropod, pelican, cormorant, vulture, turkey, lizard, giraffe weevil, swan goose, anhinga, peacock

#am-ears Name an animal with big ears.
top: elephant, rabbit, donkey, bat, fennec fox, mouse, kangaroo, deer, hare, mule
ok: elephant, rabbit, donkey, bat, fennec fox, mouse, kangaroo, deer, hare, mule, bunny, aardvark, jackrabbit, koala, basset hound, chihuahua, corgi, german shepherd, owl, lynx, caracal, serval, wild dog, hyena, cow, goat, pig, monkey, chinchilla, gerbil, bilby, aye aye, dumbo octopus, jerboa, long eared owl, african elephant

#am-color Name an animal that is black and white.
top: zebra, panda, penguin, skunk, cow, orca, dalmatian, badger, magpie, lemur
ok: zebra, panda, penguin, skunk, cow, orca=killer whale, dalmatian, badger, magpie, lemur, puffin, tapir, border collie, holstein, tuxedo cat, cat, dog, husky, rabbit, horse, goat, sheep, chicken, colobus monkey, osprey, loon, avocet, oystercatcher, black and white warbler, snowy owl, raccoon, honey badger, polar bear, guinea pig
`;
