// Same Brain / Oddball prompts, batch 12: home, clothes, transport and tech. Format: see ../prompts.js.
export const RAW = `
#hm-appliance Name a kitchen appliance.
top: refrigerator, microwave, oven, toaster, blender, dishwasher, stove, coffee maker, mixer, kettle
ok: refrigerator=fridge, microwave, oven, toaster, blender, dishwasher, stove, coffee maker, mixer, kettle, air fryer, slow cooker=crock pot, rice cooker, food processor, toaster oven, waffle maker, pressure cooker, juicer, can opener, freezer, garbage disposal, ice maker, bread maker, griddle, deep fryer, popcorn maker, espresso machine, hand mixer, stand mixer, electric kettle, sandwich maker, ice cream maker, range hood, dehydrator

#hm-chore-hate Name a chore people hate.
top: dishes, laundry, cleaning bathroom, vacuuming, taking out trash, ironing, mopping, dusting, making bed, folding laundry
ok: dishes, laundry, cleaning bathroom, vacuuming, taking out trash, ironing, mopping, dusting, making bed, folding laundry, cleaning toilet, scrubbing tub, mowing lawn, raking leaves, shoveling snow, cleaning oven, cleaning fridge, washing windows, weeding, cleaning gutters, scooping litter, picking up dog poop, sweeping, cooking, grocery shopping, putting away dishes, cleaning room, washing car, changing sheets, organizing closet, paying bills

#hm-bed Name something you find on a bed.
top: pillow, blanket, sheets, comforter, teddy bear, quilt, mattress, cat, dog, pajamas
ok: pillow, blanket, sheets, comforter, teddy bear=stuffed animal, quilt, mattress, cat, dog, pajamas, duvet, bedspread, throw pillow, headboard, fitted sheet, pillowcase, book, phone, laptop, remote, clothes, laundry, crumbs, kids, person, partner, bed skirt, electric blanket, hot water bottle, mattress pad, canopy, tray, breakfast, toys, dust mites, alarm clock

#hm-fix Name something in a house that breaks a lot.
top: toilet, washing machine, dishwasher, door, light bulb, faucet, fridge, tv, computer, garage door
ok: toilet, washing machine, dishwasher, door, light bulb, faucet, fridge, tv, computer, garage door, air conditioner, heater, furnace, water heater, dryer, microwave, oven, stove, vacuum, window, lock, doorknob, drawer, cabinet, chair, roof, pipes, sink, shower, printer, phone, remote, blinds, fence, smoke detector, toaster, lamp, internet

#hm-drawer Name something you keep in a kitchen drawer.
top: forks, spoons, knives, silverware, dish towels, spatula, can opener, scissors, foil, plastic wrap
ok: forks, spoons, knives, silverware, dish towels, spatula, can opener, scissors, foil, plastic wrap, whisk, ladle, tongs, measuring cups, measuring spoons, peeler, bottle opener, rubber bands, batteries, takeout menus, coupons, oven mitts, pot holders, zip bags, chopsticks, straws, napkins, matches, candles, tape, pens, corkscrew, thermometer, rolling pin, grater, pizza cutter

#hm-bathroom-cabinet Name something you keep in a medicine cabinet.
top: medicine, toothpaste, band aids, toothbrush, pills, razor, deodorant, floss, cotton swabs, vitamins
ok: medicine, toothpaste, band aids, toothbrush, pills, razor, deodorant, floss, cotton swabs, vitamins, aspirin, cough syrup, lotion, makeup, nail clippers, tweezers, mouthwash, thermometer, perfume, cologne, shaving cream, hair gel, contact lens case, eye drops, sunscreen, lip balm, cotton balls, nail polish, hair ties, bobby pins, comb, brush, hydrogen peroxide, ointment, allergy pills, antacids

#hm-clothes-winter Name something you wear in winter.
top: coat, gloves, scarf, hat, boots, mittens, sweater, jacket, earmuffs, beanie
ok: coat, gloves, scarf, hat, boots, mittens, sweater, jacket, earmuffs, beanie, snow pants, long underwear, thermal socks, wool socks, parka, hoodie, fleece, snowsuit, ski mask, turtleneck, vest, cardigan, sweatpants, flannel shirt, puffer jacket, snow boots, slippers, pajamas, leggings, balaclava, overcoat, poncho, neck warmer, hand warmers, thermals

#hm-clothes-summer Name something you wear in summer.
top: shorts, sandals, t shirt, sunglasses, swimsuit, flip flops, tank top, hat, sundress, sunscreen
ok: shorts, sandals, t shirt, sunglasses, swimsuit, flip flops, tank top, hat, sundress, sunscreen, baseball cap, sun hat, bikini, swim trunks, skirt, crop top, linen pants, polo shirt, sneakers, visor, dress, capris, romper, overalls, cover up, rash guard, straw hat, bucket hat, water shoes, headband, jean shorts, muscle shirt, sleeveless top

#hm-uniform Name something you wear to a fancy party.
top: dress, suit, tie, high heels, jewelry, tuxedo, bow tie, gown, dress shoes, necklace
ok: dress, suit, tie, high heels=heels, jewelry, tuxedo, bow tie, gown, dress shoes, necklace, earrings, cufflinks, makeup, perfume, cologne, watch, tiara, gloves, clutch, purse, shawl, blazer, vest, pocket square, corsage, boutonniere, ballgown, sequins, bracelet, ring, sash, top hat, cape, mask, fancy hair, nail polish

#hm-accessory Name an accessory people wear.
top: watch, necklace, earrings, bracelet, ring, sunglasses, hat, belt, scarf, purse
ok: watch, necklace, earrings, bracelet, ring, sunglasses, hat, belt, scarf, purse, tie, bow tie, gloves, headband, hair clip, anklet, brooch, cufflinks, backpack, wallet, glasses, beanie, bandana, choker, pendant, locket, tiara, crown, suspenders, hair bow, bag, umbrella, cap, fanny pack, lanyard, badge, pin, nose ring, smartwatch

#hm-pajama Name something people wear to bed.
top: pajamas, nightgown, socks, t shirt, boxers, sweatpants, robe, sleep mask, shorts, onesie
ok: pajamas, nightgown, socks, t shirt, boxers, sweatpants, robe, sleep mask, shorts, onesie, slippers, retainer, night cap, hair wrap, bonnet, mouth guard, earplugs, tank top, nightshirt, underwear, hoodie, leggings, face mask, lotion, nothing, old shirt, footie pajamas, silk pajamas, hair net, sleep shirt

#hm-car-part Name a part of a car.
top: wheels, engine, steering wheel, tires, doors, seats, windshield, brakes, trunk, hood
ok: wheels, engine, steering wheel, tires, doors, seats, windshield, brakes, trunk, hood, headlights, bumper, mirrors, windows, battery, radio, horn, seatbelt, gas tank, gas pedal, muffler, exhaust, dashboard, glove box, wipers, axle, transmission, radiator, spark plugs, fender, license plate, roof, sunroof, airbag, speedometer, gear shift, taillights

#hm-vehicle-big Name a vehicle that is really big.
top: truck, bus, train, airplane, ship, semi truck, fire truck, tank, cruise ship, bulldozer
ok: truck, bus, train, airplane, ship, semi truck=eighteen wheeler, fire truck, tank, cruise ship, bulldozer, monster truck, dump truck, garbage truck, cement mixer, crane, tractor, combine, double decker bus, limo, rv, motorhome, tour bus, jumbo jet, rocket, space shuttle, aircraft carrier, submarine, ferry, cargo ship, oil tanker, blimp, excavator, tow truck, school bus, steam train

#hm-car-trip Name something you need for a road trip.
top: car, gas, snacks, map, music, water, phone, money, friends, gps
ok: car, gas, snacks, map, music, water, phone, money, friends, gps, pillow, blanket, sunglasses, charger, suitcase, clothes, games, books, playlist, drinks, cooler, sandwiches, first aid kit, spare tire, license, insurance, toothbrush, jacket, camera, headphones, chips, gum, tissues, wipes, hotel reservation, patience, driver, keys

#hm-electronics Name an electronic device.
top: radio, headphones, speaker, printer, calculator, remote, earbuds, drone, video game console, phone
ok: phone, computer, tv, laptop, tablet, camera, radio, headphones, video game console=game console, smartwatch, speaker, microwave, printer, calculator, keyboard, mouse, remote, earbuds, alarm clock, router, drone, e reader, fitness tracker, mp3 player, dvd player, projector, smart speaker, vr headset, toaster, hair dryer, electric toothbrush, gps, walkie talkie, scanner, record player

#hm-app Name something people do on their phones.
top: text, call, take pictures, play games, check email, social media, watch videos, listen to music, browse internet, check time
ok: text, call, take pictures, play games, check email, social media, watch videos, listen to music, browse internet, check time, read news, shop online, check weather, use maps, video chat, set alarms, take selfies, scroll, read books, bank, order food, pay bills, take notes, record videos, use calculator, use flashlight, check calendar, stream movies, podcasts, translate, learn languages, track steps, meditate, journal

#hm-computer Name something you find on a computer.
top: keyboard, mouse, screen, files, internet, games, email, apps, folders, desktop
ok: keyboard, mouse, screen, files, internet, games, email, apps, folders, desktop, trash can, recycle bin, browser, camera, speakers, usb port, power button, cursor, wallpaper, icons, photos, documents, music, videos, settings, calculator, calendar, clock, battery, trackpad, keys, spell check, word processor, spreadsheets, virus, password, bookmarks

#hm-power-out Name something you do when the power goes out.
top: light candles, use flashlight, play board games, read, sleep, call power company, tell stories, go outside, check fuse box, eat ice cream
ok: light candles, use flashlight, play board games, read, sleep, call power company, tell stories, go outside, check fuse box, eat ice cream, play cards, talk, sing, nap, use phone, charge phone, start generator, wait, complain, look out window, check on neighbors, make shadow puppets, cuddle, eat snacks, build fort, listen to radio, go to bed early, open fridge quickly, sit in dark, draw, play charades
`;
