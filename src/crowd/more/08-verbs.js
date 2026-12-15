// Same Brain / Oddball prompts, batch 08: things you can do something to. Format: see ../prompts.js.
export const RAW = `
#vb-fold Name something you can fold.
top: paper, clothes, towel, laundry, napkin, blanket, shirt, map, chair, letter
ok: paper, clothes, towel, laundry, napkin, blanket, shirt, map, chair, letter, sheets, origami, paper airplane, table, umbrella, wallet, pants, socks, sweater, envelope, card, flag, tent, stroller, arms, hands, egg whites, dough, omelet, tortilla, pizza, poker hand, futon, ironing board, bike, phone, laptop, newspaper

#vb-pour Name something you can pour.
top: syrup, cereal, sand, paint, gravy, honey, batter, concrete, sauce, oil
ok: water, milk, juice, coffee, tea, syrup, cereal, sand, soda, paint, gravy, sauce, honey, oil, soup, batter, rice, sugar, salt, flour, ketchup, cream, concrete, cement, ice, lemonade, smoothie, broth, dressing, bath, candy, popcorn, glue, shampoo

#vb-peel Name something you can peel off.
top: sticker, banana peel, orange peel, label, tape, sunburn, band aid, nail polish, wallpaper, paint
ok: sticker, banana peel, orange peel, label, tape, sunburn, band aid, nail polish, wallpaper, paint, scab, price tag, potato skin, apple skin, onion skin, egg shell, glue, face mask, screen protector, fruit sticker, tattoo, decal, bark, string cheese, plastic film, wax, eyelashes, lid, wrapper, carrot skin

#vb-squeeze Name something you can squeeze.
top: lemon, toothpaste, orange, ketchup bottle, stress ball, hand, sponge, mustard, tube, hug
ok: lemon, toothpaste, orange, ketchup bottle=ketchup, stress ball, hand, sponge, mustard, tube, hug, lime, grapefruit, juice box, lotion, shampoo, honey bear, glue, frosting bag, mayonnaise, teddy bear, pillow, cheeks, pimple, trigger, horn, accordion, bagpipes, tennis ball, squeaky toy, water bottle, towel, clay, play dough, dough, wet clothes, rubber duck

#vb-stack Name something you can stack.
top: blocks, books, plates, cups, chairs, pancakes, cards, coins, boxes, rocks
ok: blocks, books, plates, cups, chairs, pancakes, cards, coins, boxes, rocks, bowls, papers, cookies, chips, tires, logs, wood, hay bales, bricks, dishes, towels, pillows, blankets, sandwiches, burgers, cans, crates, pots, pans, tables, magazines, rings, stones, bracelets, dominoes, poker chips, firewood, tortillas, cheese slices

#vb-plant Name something you can plant.
top: seeds, flowers, tree, tomatoes, garden, bulbs, sunflower, corn, carrots, potatoes
ok: seeds, flowers, tree, tomatoes, garden, bulbs, sunflower, corn, carrots, potatoes, roses, tulips, beans, lettuce, pumpkins, strawberries, herbs, basil, cucumbers, peppers, onions, garlic, daisies, apple tree, oak tree, bushes, grass, shrubs, vines, peas, squash, zucchini, kiss, idea, flag, feet, evidence, cactus, houseplant

#vb-wrap Name something you can wrap.
top: present, gift, sandwich, burrito, leftovers, baby, mummy, scarf, bandage, candy
ok: present, gift, sandwich, burrito, leftovers, baby, mummy, scarf, bandage, candy, ankle, wrist, hands, food, box, towel, blanket, tortilla, sushi, hot dog, potato, ribbon, tape, rope, hair, gum, christmas presents, birthday present, package, egg roll, spring roll, arms, cable, rap, movie, meeting, chocolate bar

#vb-catch Name something you can catch.
top: ball, fish, cold, bus, train, frisbee, butterfly, fly, wave, football
ok: ball, fish, cold, bus, train, frisbee, butterfly, fly, wave, football, baseball, flu, firefly, snowflake, raindrop, mouse, bug, thief, plane, flight, ride, breath, eye, joke, mistake, cat, dog, bouquet, pass, rabbit, cricket, frog, lizard, glimpse, sunlight, fever, bubbles, wind

#vb-light Name something you can light.
top: candle, fire, match, fireplace, campfire, fireworks, stove, lamp, grill, birthday candles
ok: candle, fire, match, fireplace, campfire, fireworks, stove, lamp, grill, birthday candles, torch, lantern, sparkler, bonfire, oven, pilot light, christmas tree, firecracker, incense, lighter, menorah, jack o lantern, room, stage, porch, path, way, fuse, gas burner, tiki torch, oil lamp, wick, candelabra, flare

#vb-shake Name something you can shake.
top: hand, salt shaker, snow globe, maraca, rattle, dice, milkshake, tambourine, bottle, tree
ok: hand, salt shaker, snow globe, maraca, rattle, dice, milkshake, tambourine, bottle, tree, head, hips, rug, blanket, towel, soda, salad dressing, juice, pepper shaker, piggy bank, present, cup, ketchup, sheets, paw, leg, tail, shoulders

#vb-kick Name something you can kick.
top: ball, soccer ball, football, can, door, rock, leaves, bucket, habit, tire
ok: ball, soccer ball, football, can, door, rock, leaves, bucket, habit, tire, sand, dirt, pillow, bag, punching bag, shoes, blanket, covers, chair, kickball, field goal, snow, pebble, stone, legs, feet, board, water, pile, wall, tree, box, cup, stick, pine cone, hacky sack

#vb-chew Name something you can chew.
top: gum, food, candy, ice, pencil, nails, steak, bone, toy, jerky
ok: gum, food, candy, ice, pencil, nails, steak, bone, toy, jerky, taffy, gummy bears, licorice, caramel, apple, carrots, meat, bread, bagel, pizza, cud, straw, pen, lip, toothpick, hair, shoe, sock, chew toy, rawhide, grass, leaves, rubber, eraser, sunflower seeds, gummy worms, mints

#vb-melt Name something that can melt.
top: ice, snow, chocolate, ice cream, butter, cheese, candle, crayon, popsicle, snowman
ok: ice, snow, chocolate, ice cream, butter, cheese, candle, crayon, popsicle, snowman, wax, marshmallow, glacier, icicle, ice cube, metal, gold, iron, steel, plastic, sugar, candy, gummy bears, glass, lava, rock, heart, frosting, caramel, ice sculpture, igloo, snow cone, sherbet, gelato, lipstick, butterscotch, lollipop

#vb-pop Name something that can pop.
top: balloon, bubble, popcorn, bubble wrap, pimple, corn, soda can, ears, knuckles, cork
ok: balloon, bubble, popcorn, bubble wrap, pimple, corn, ears, soda can, cork, knuckles, tire, gum, bubble gum, toaster, jack in the box, question, firework, popper, music, song, star, weasel, eyes, button, lid, joint, back, bag, grape, blister, popsicle, piston, eardrum, lock, pop up book

#vb-spill Name something you can spill.
top: milk, juice, secret, paint, glitter, coffee, beans, water, soup, drink
ok: milk, water, juice, coffee, soda, paint, cereal, drink, soup, beans, secret, tea, oil, ink, glitter, sand, popcorn, rice, salt, sugar, flour, gravy, ketchup, sauce, crumbs, tears, guts, lemonade, smoothie, nail polish, glue, cup, bowl, chips, candy, coins, groceries

#vb-ride Name something you can ride.
top: bike, horse, bus, train, roller coaster, skateboard, scooter, elevator, wave, car
ok: bike=bicycle, horse, bus, train, roller coaster, skateboard, scooter, elevator, wave, car, motorcycle, boat, subway, plane, pony, camel, elephant, carousel, ferris wheel, tricycle, unicycle, sled, snowboard, surfboard, escalator, taxi, wagon, tractor, ski lift, zip line, tandem bike, go kart, bumper cars, raft, canoe, kayak, hot air balloon, gondola, trolley, donkey, mule, ostrich, dolphin, bull

#vb-open Name something you can open.
top: door, window, box, jar, present, book, mail, bottle, eyes, mouth
ok: door, window, box, jar, present, book, mail, bottle, eyes, mouth, can, envelope, drawer, gate, closet, fridge, umbrella, suitcase, backpack, bag, lock, safe, laptop, app, store, account, letter, curtains, blinds, purse, wallet, lid, oven, car door, trunk, garage, tent, mind, heart, arms, gift, cereal box

#vb-break Name something that can break.
top: glass, bone, heart, egg, window, mirror, plate, promise, phone, vase
ok: glass, bone, heart, egg, window, mirror, plate, promise, phone, vase, cup, record, rules, law, news, dawn, ice, bread, chocolate bar, pencil, crayon, toy, computer, tv, car, leg, arm, wrist, nail, tooth, stick, branch, chair, bed, rope, chain, spell, silence, habit, wave, tie, bank, fever, piggy bank

#vb-fill Name something you can fill.
top: cup, glass, bucket, balloon, bottle, bathtub, pool, tank, bowl, bag
ok: cup, glass, bucket, balloon, bottle, bathtub, pool, tank=gas tank, bowl, bag, water balloon, jar, box, cooler, pitcher, sink, vase, suitcase, backpack, piggy bank, stocking, pinata, pillow, tire, mug, kettle, watering can, form, application, prescription, order, hole, cavity, tooth, gap, blanks, role, shoes, plate, room, page, notebook

#vb-hide Name something you can hide.
top: money, present, toys, candy, keys, eggs, secret, diary, phone, cookies
ok: money, present, toys, candy, keys, eggs=easter eggs, secret, diary, phone, cookies, treasure, gift, snacks, remote, letter, note, feelings, face, tears, report card, mess, stash, chocolate, homework, cell phone, wallet, jewelry, birthday present, tablet, video games, bones, nuts, cat, surprise, smile, emotions, pet, clues

#vb-wash Name something you can wash.
top: dishes, hands, car, clothes, hair, face, dog, windows, floor, laundry
ok: dishes, hands, car, clothes, hair, face, dog, windows, floor, laundry, body, feet, sheets, towels, vegetables, fruit, cup, pot, pan, plates, bike, boat, walls, toys, baby, cat, horse, socks, shoes, sneakers, rug, curtains, bathtub, counter, table, teeth, mouth, hat, jacket, apples

#vb-pull Name something you can pull.
top: rope, wagon, door, tooth, hair, cart, sled, weeds, lever, string
ok: rope, wagon, door, tooth, hair, cart, sled, weeds, lever, string, leash, prank, muscle, all nighter, curtains, drawer, zipper, trigger, handle, chain, cord, plug, trailer, boat, car, carriage, rickshaw, plow, tug of war, cracker, wishbone, taffy, ears, legs, tail, sheet, blanket, shirt, sock

#vb-push Name something you can push.
top: button, door, stroller, cart, swing, shopping cart, wheelbarrow, lawn mower, car, wheelchair
ok: button, door, stroller=pram, cart, swing, shopping cart, wheelbarrow, lawn mower, car, wheelchair, elevator button, doorbell, luck, limits, envelope, wall, box, desk, chair, furniture, piano, bike, scooter, sled, rock, boulder, broom, mop, vacuum, toy car, keys, pedal, friend, pushup, pin, thumbtack

#vb-turn Name something you can turn.
top: page, key, doorknob, wheel, steering wheel, faucet, head, corner, light, dial
ok: page, key, doorknob, wheel, steering wheel, faucet, head, corner, light, dial, knob, screw, handle, crank, lid, jar, music box, volume, tv, oven, stove, fan, bike pedal, pancake, burger, eggs, cartwheel, somersault, cheek, leaf, tables, back, around, age, tide, card, compass, hourglass, ship

#vb-share Name something you can share.
top: food, toys, secret, candy, snacks, room, story, idea, pizza, video
ok: food, toys, secret, candy, snacks, room, story, idea, pizza, video, cake, cookies, umbrella, seat, lunch, crayons, books, clothes, car, house, ride, bed, photos, news, joke, music, song, link, post, love, laughs, time, game, ball, dessert, popcorn, dog, password, recipe, advice, opinion, feelings, smile, kindness

#vb-sew Name something you can sew.
top: clothes, button, dress, quilt, shirt, pants, sock, hole, pillow, teddy bear
ok: clothes, button, dress, quilt, shirt, pants, sock, hole, pillow, teddy bear, patch, curtains, bag, hat, skirt, apron, costume, scarf, blanket, stuffed animal, doll, jacket, jeans, rip, hem, pocket, zipper, sleeve, cushion, tablecloth, napkin, purse, wound, cut, seeds, mask, flag, wallet, mittens

#vb-count Name something people count.
top: money, sheep, steps, calories, days, coins, votes, cards, stars, points
ok: money, sheep, steps, calories, days, coins, votes, cards, stars, points, numbers, people, blessings, sheep to sleep, change, minutes, seconds, hours, birthdays, candles, fingers, toes, cars, laps, reps, pushups, beats, chickens, eggs, inventory, items, guests, tickets, likes, followers, words, pages, presents, sprinkles

#vb-measure Name something people measure.
top: height, weight, temperature, time, distance, length, flour, sugar, ingredients, room
ok: height, weight, temperature, time, distance, length, flour, sugar, ingredients, room, rain, speed, size, waist, feet, shoes, water, milk, fabric, wood, wall, window, blood pressure, heart rate, sound, light, pressure, wind, earthquake, success, progress, area, volume, depth, width, snow, heat, love, fever
`;
