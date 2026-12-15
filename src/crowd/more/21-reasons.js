// Same Brain / Oddball prompts, batch 21: reasons and situations. Format: see ../prompts.js.
export const RAW = `
#rs-cry Name a reason a baby cries.
top: hungry, tired, wet diaper, teething, wants mom, gas, scared, cold, hot, sick
ok: hungry, tired, wet diaper=dirty diaper, teething, wants mom, gas, scared, cold, hot, sick, lonely, bored, loud noise, wants to be held, colic, overtired, ear infection, stranger, bath, needs burping, uncomfortable, too much noise, dropped pacifier, bright light, wants toy, startled, nightmare, fever, wants dad, attention

#rs-dogbark Name a reason a dog barks.
top: stranger, mailman, doorbell, squirrel, hungry, wants to go out, other dogs, cat, bored, scared
ok: stranger, mailman, doorbell, squirrel, hungry, wants to go out, other dogs, cat, bored, scared, excited, lonely, wants to play, thunder, noise, intruder, protecting home, car, bike, delivery truck, siren, knock at door, attention, happy, greeting owner, fireworks, vacuum, dreaming, sees a bird, warning

#rs-callschool Name a reason kids stay home from school.
top: sick, snow day, holiday, doctor appointment, fever, flu, cold, vacation, family emergency, stomach ache
ok: sick, snow day, holiday, doctor appointment, fever, flu, cold, vacation, family emergency, stomach ache, dentist appointment, weekend, teacher workday, power outage, funeral, wedding, chicken pox, lice, pink eye, storm, hurricane, flood, broken leg, injury, field trip, skipping, faking sick, strep throat, school closed, sick day, moving, tired, religious holiday, birthday

#rs-quit Name a reason someone quits a job.
top: better job, more money, bad boss, moving, stress, retirement, bored, low pay, baby, school
ok: better job, more money, bad boss, moving, stress, retirement, bored, low pay, baby, school, long hours, mean coworkers, health, family, burnout, new career, travel, start a business, no raise, no promotion, long commute, unhappy, unfair treatment, too much work, relocation, fired, taking care of family, going back to school, dream job, burned out

#rs-doctor Name a reason people go to the doctor.
top: sick, checkup, fever, flu, shots, broken bone, pain, cough, cold, injury
ok: sick, checkup, fever, flu, shots=vaccines, broken bone, pain, cough, cold, injury, rash, allergies, headache, stomach ache, sore throat, ear infection, physical, blood test, prescription, pregnancy, back pain, high blood pressure, infection, earache, cut, stitches, bug bite, dizziness, eye problem, chest pain, sprained ankle, burn, weight

#rs-leave-party Name a reason someone leaves a party early.
top: tired, bored, sick, work tomorrow, curfew, babysitter, early morning, headache, another party, ride leaving
ok: tired, bored, sick, work tomorrow, curfew, babysitter, early morning, headache, another party, ride leaving, dont know anyone, fight, emergency, too loud, too crowded, ex is there, dog at home, kids, upset stomach, school tomorrow, had enough, long drive, weather, parents called, homework, awkward, rude guests, no food, bad music, embarrassed

#rs-move Name a reason people move to a new city.
top: new job, school, family, college, cheaper, weather, adventure, marriage, fresh start, retirement
ok: new job=job, school, family, college, cheaper, weather, adventure, marriage, fresh start, retirement, love, relationship, partner, bigger house, better schools, warmer weather, closer to family, military, career, divorce, safety, nature, beach, mountains, culture, lower taxes, friends, kids, health, opportunity

#rs-celebrate Name a reason people throw a party.
top: birthday, wedding, graduation, holiday, anniversary, retirement, new job, baby shower, promotion, new year
ok: birthday, wedding, graduation, holiday, anniversary, retirement, new job, baby shower, promotion, new year, engagement, housewarming, christmas, halloween, fourth of july, going away, welcome home, sports game, big game, reunion, winning, good grades, end of school, summer, bar mitzvah, bat mitzvah, quinceanera, sweet sixteen, gender reveal, book release, nothing

#rs-laugh Name a reason people laugh.
top: joke, tickling, funny movie, someone falls, being happy, nervous, comedian, funny face, embarrassed, prank
ok: joke, tickling, funny movie, someone falls, being happy, nervous, comedian, funny face, embarrassed, prank, funny video, meme, pun, silly dance, cartoon, friends, baby laughing, funny noise, mistakes, surprise, relief, good news, tv show, sitcom, laughing gas, contagious laughter, awkward moment, story, memories, pet doing something silly

#rs-lose-keys Name a place people lose their keys.
top: couch, car, pocket, purse, kitchen counter, bedroom, coat pocket, door, table, bag
ok: couch, car, pocket, purse, kitchen counter=counter, bedroom, coat pocket, door, table, bag, backpack, desk, bathroom, drawer, under bed, fridge, laundry, washing machine, office, restaurant, store, gym, park, beach, lock, mailbox, front door, ignition, jacket, garden, trash

#rs-oversleep Name a reason someone oversleeps.
top: alarm didnt go off, stayed up late, tired, forgot to set alarm, hit snooze, power went out, sick, phone died, slept through alarm, partying
ok: alarm didnt go off, stayed up late, tired, forgot to set alarm, hit snooze=snooze, power went out, sick, phone died, slept through alarm, partying, jet lag, too comfy, medicine, rainy day, dark room, late movie, video games, insomnia, worked late, studying, baby kept them up, noisy neighbors, dreaming, weekend, daylight savings, lazy, exhausted, overworked, warm bed

#rs-shop Name a reason people go to the store.
top: groceries, food, milk, bread, clothes, snacks, gifts, medicine, toilet paper, eggs
ok: groceries, food, milk, bread, clothes, snacks, gifts, medicine, toilet paper, eggs, shoes, supplies, batteries, dinner, ice cream, birthday present, cleaning supplies, school supplies, return something, browse, sales, coffee, toys, paint, pet food, flowers, cards, soap, water, gas, boredom, window shopping, light bulbs

#rs-hug Name a time when people hug.
top: hello, goodbye, birthday, wedding, when sad, when happy, at airport, graduation, holidays, after a game
ok: hello, goodbye, birthday, wedding, when sad, when happy, at airport, graduation, holidays, after a game, reunion, new year, funeral, apology, making up, congratulations, christmas, thank you, bedtime, good news, bad news, when scared, family visit, winning, birth of baby, proposal, after a fight, first day of school, mothers day, valentines day

#rs-busy Name something that is always crowded.
top: mall, airport, beach, theme park, subway, concert, grocery store, stadium, restaurant, highway
ok: mall, airport, beach, theme park, subway, concert, grocery store, stadium, restaurant, highway, times square, bus, train station, zoo, museum, city, new york, black friday sale, christmas market, festival, parade, gym, dmv, hospital waiting room, post office, coffee shop, swimming pool, amusement park, movie theater, bathroom line, elevator, fair, school hallway

#rs-surprise Name something people are surprised to find in their house.
top: mouse, spider, snake, bat, money, raccoon, bug, squirrel, bird, frog
ok: mouse, spider, snake, bat, money, raccoon, bug, squirrel, bird, frog, ant, cockroach, lizard, rat, ghost, secret room, lost keys, old letters, leak, mold, termites, bee, wasp nest, possum, cat, stray dog, intruder, gift, cash, hidden treasure, old photos, missing sock, cricket, hornet

#rs-run-late Name something people do when they're running late.
top: speed, run, call ahead, skip breakfast, text, rush, take shortcut, panic, apologize, drive fast
ok: speed, run, call ahead, skip breakfast, text, rush, take shortcut, panic, apologize, drive fast, get dressed in car, make excuses, complain about traffic, sweat, forget things, skip shower, grab coffee, eat in car, put makeup on in car, take taxi, hurry, honk, check clock, check phone, stress, jog, sneak in, skip makeup, brush teeth fast
`;
