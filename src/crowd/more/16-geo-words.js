// Same Brain / Oddball prompts, batch 16: places on the map and words. Format: see ../prompts.js.
export const RAW = `
#gw-state Name a US state.
top: california, texas, florida, new york, hawaii, alaska, ohio, georgia, washington, colorado
ok: california, texas, florida, new york, hawaii, alaska, ohio, georgia, washington, colorado, alabama, arizona, arkansas, connecticut, delaware, idaho, illinois, indiana, iowa, kansas, kentucky, louisiana, maine, maryland, massachusetts, michigan, minnesota, mississippi, missouri, montana, nebraska, nevada, new hampshire, new jersey, new mexico, north carolina, north dakota, oklahoma, oregon, pennsylvania, rhode island, south carolina, south dakota, tennessee, utah, vermont, virginia, west virginia, wisconsin, wyoming

#gw-language Name a language.
top: english, spanish, french, chinese, german, italian, japanese, russian, arabic, portuguese
ok: english, spanish, french, chinese=mandarin, german, italian, japanese, russian, arabic, portuguese, korean, hindi, greek, dutch, swedish, latin, hebrew, polish, turkish, vietnamese, thai, swahili, tagalog, irish, welsh, gaelic, norwegian, danish, finnish, cantonese, urdu, bengali, punjabi, persian=farsi, sign language, indonesian, ukrainian, czech, hungarian, romanian, zulu, hawaiian, icelandic, yiddish, esperanto

#gw-island Name an island.
top: hawaii, ireland, iceland, jamaica, japan, australia, greenland, madagascar, cuba, new zealand
ok: hawaii, ireland, iceland, jamaica, japan, australia, greenland, madagascar, cuba, new zealand, bali, sicily, crete, puerto rico, manhattan, long island, tahiti, fiji, maui, oahu, great britain, sri lanka, taiwan, borneo, sardinia, corsica, cyprus, malta, bermuda, bahamas, galapagos, easter island, singapore, philippines, tasmania, aruba, barbados, marthas vineyard, nantucket, santorini, mykonos, ibiza, prince edward island, newfoundland

#gw-ocean Name a big body of water.
top: pacific ocean, atlantic ocean, indian ocean, arctic ocean, mediterranean sea, lake superior, gulf of mexico, caribbean sea, southern ocean, red sea
ok: pacific ocean=pacific, atlantic ocean=atlantic, indian ocean, arctic ocean, mediterranean sea=mediterranean, lake superior, gulf of mexico, caribbean sea=caribbean, southern ocean, red sea, dead sea, black sea, caspian sea, north sea, great lakes, lake michigan, lake erie, lake huron, lake ontario, lake victoria, lake tahoe, great salt lake, baltic sea, sea of japan, bering sea, persian gulf, hudson bay, amazon river, nile river, mississippi river, south china sea, coral sea, loch ness

#gw-river Name a famous river.
top: nile, amazon, mississippi, thames, missouri, yangtze, colorado, danube, rhine, ganges
ok: nile, amazon, mississippi, thames, missouri, yangtze, colorado, danube, rhine, ganges, hudson, seine, rio grande, ohio, columbia, mekong, volga, tigris, euphrates, jordan, yellow river, congo, niger, zambezi, potomac, delaware, tennessee, st lawrence, snake, yukon, mackenzie, tiber, indus, murray, loire, charles, arkansas, red river

#gw-mountain Name a famous mountain.
top: mount everest, kilimanjaro, mount fuji, matterhorn, mont blanc, k2, denali, mount rushmore, mount olympus, mount st helens
ok: mount everest=everest, kilimanjaro, mount fuji=fuji, matterhorn, mont blanc, k2, denali, mount rushmore, mount olympus, mount st helens, mount rainier, mount kilimanjaro, aconcagua, mount vesuvius=vesuvius, mount etna=etna, pikes peak, mount whitney, mount sinai, ben nevis, mount washington, mount hood, table mountain, mount elbrus, mount mckinley, half dome, mount kosciuszko, annapurna, eiger, stone mountain, grand teton, mount shasta, mauna kea, mount cook

#gw-capital Name a capital city.
top: washington, london, paris, tokyo, rome, berlin, madrid, beijing, ottawa, moscow
ok: washington=washington dc, london, paris, tokyo, rome, berlin, madrid, beijing, ottawa, moscow, canberra, cairo, athens, dublin, lisbon, amsterdam, brussels, vienna, stockholm, oslo, copenhagen, helsinki, warsaw, prague, budapest, bern, seoul, bangkok, new delhi, mexico city, buenos aires, brasilia, lima, santiago, bogota, havana, nairobi, pretoria, wellington, manila, hanoi, jakarta, ankara, kyiv, reykjavik, edinburgh, cardiff

#gw-tourist Name something tourists do.
top: take pictures, sightsee, buy souvenirs, eat, shop, visit museums, get lost, take tours, look at maps, relax
ok: take pictures, sightsee, buy souvenirs, eat, shop, visit museums, get lost, take tours, look at maps, relax, swim, hike, try local food, stay in hotels, ride buses, send postcards, wear fanny packs, go to beach, visit landmarks, ask for directions, learn phrases, take selfies, visit castles, go on cruises, wait in lines, ride trains, rent cars, people watch, go to shows, go skiing, visit zoos, go to theme parks, go on safari

#gw-opposite-hot Name a word that means "small".
top: tiny, little, mini, petite, teeny, short, miniature, itsy bitsy, minuscule, compact
ok: tiny, little, mini, petite, teeny, short, miniature, itsy bitsy, minuscule, compact, microscopic, small, minute, puny, pocket size, teensy, baby, dinky, slight, toy, minor, pint size, bitty, little bitty, wee bit, peewee, diminutive, lilliputian, scant

#gw-fast-word Name a word that means "fast".
top: quick, speedy, rapid, swift, hasty, zippy, fleet, brisk, lightning, express
ok: quick, speedy, rapid, swift, hasty, zippy, fleet, brisk, lightning, express, high speed, nimble, snappy, hurried, breakneck, turbo, supersonic, accelerated, expeditious, zoom, zooming, racing, flying, blazing, sudden, prompt, immediate, instant, quickly, fast paced, lickety split

#gw-sad-word Name a word that means "sad".
top: unhappy, upset, down, blue, gloomy, depressed, miserable, sorrowful, heartbroken, glum
ok: unhappy, upset, down, blue, gloomy, depressed, miserable, sorrowful, heartbroken, glum, crying, tearful, melancholy, low, sorry, mournful, grieving, dejected, downhearted, crestfallen, somber, forlorn, despondent, morose, woeful, bummed, mopey, moody, hurt, lonely, disappointed, sullen

#gw-smart-word Name a word that means "smart".
top: intelligent, clever, bright, brilliant, wise, genius, brainy, sharp, gifted, quick
ok: intelligent, clever, bright, brilliant, wise, genius, brainy, sharp, gifted, quick, knowledgeable, smart, savvy, astute, witty, learned, educated, nerdy, quick witted, talented, shrewd, insightful, scholarly, intellectual, logical, sensible, thoughtful, cunning, whiz, egghead, mastermind

#gw-good-word Name a word that means "good".
top: great, nice, awesome, excellent, fine, cool, wonderful, fantastic, amazing, super
ok: great, nice, awesome, excellent, fine, cool, wonderful, fantastic, amazing, super, terrific, okay, ok, decent, superb, outstanding, marvelous, splendid, fabulous, stellar, perfect, positive, pleasant, lovely, brilliant, sweet, rad, top notch, first class, solid, swell, neat, dandy, grand, magnificent, wicked

#gw-bad-word Name a word that means "bad".
top: terrible, awful, horrible, poor, evil, naughty, rotten, nasty, wrong, lousy
ok: terrible, awful, horrible, poor, evil, naughty, rotten, nasty, wrong, lousy, dreadful, wicked, mean, gross, yucky, icky, crummy, inferior, unpleasant, atrocious, abysmal, appalling, harmful, foul, vile, bad, unacceptable, subpar, junky, shoddy, sour, spoiled, villainous, cruel, mischievous

#gw-walk-word Name a word that means "walk".
top: stroll, march, hike, wander, stride, step, saunter, amble, strut, trudge
ok: stroll, march, hike, wander, stride, step, saunter, amble, strut, trudge, tiptoe, stomp, pace, roam, ramble, trek, waddle, shuffle, plod, tramp, promenade, meander, mosey, toddle, limp, stagger, sashay, prowl, sneak, stumble, jog, go on foot, perambulate, traipse

#gw-say-word Name a word that means "say".
top: tell, speak, talk, state, shout, whisper, mention, announce, declare, yell
ok: tell, speak, talk, state, shout, whisper, mention, announce, declare, yell, utter, express, remark, reply, answer, ask, scream, mumble, mutter, exclaim, proclaim, voice, recite, report, comment, chat, chatter, ramble, holler, cry, call, pronounce, articulate, claim, assert

#gw-fish-word Name a word that ends with "fish".
top: goldfish, starfish, jellyfish, catfish, swordfish, sunfish, shellfish, blowfish, dogfish, angelfish
ok: goldfish, starfish, jellyfish, catfish, swordfish, sunfish, shellfish, blowfish, dogfish, angelfish, clownfish, pufferfish, lionfish, monkfish, crayfish, cuttlefish, flatfish, bluefish, whitefish, codfish, sailfish, needlefish, parrotfish, zebrafish, selfish, crawfish, rockfish, kingfish, silverfish, lungfish, oarfish, ratfish

#gw-house-word Name a word that ends with "house".
top: greenhouse, lighthouse, treehouse, doghouse, firehouse, playhouse, farmhouse, warehouse, birdhouse, clubhouse
ok: greenhouse, lighthouse, treehouse, doghouse, firehouse, playhouse, farmhouse, warehouse, birdhouse, clubhouse, dollhouse, schoolhouse, courthouse, boathouse, outhouse, bathhouse, henhouse, guesthouse, powerhouse, steakhouse, coffeehouse, roadhouse, townhouse, penthouse, gingerbread house, haunted house, white house, opera house, glasshouse, packhouse, poorhouse, bunkhouse, icehouse, gatehouse

#gw-day-word Name a word that ends with "day".
top: birthday, today, holiday, monday, friday, sunday, yesterday, someday, everyday, saturday
ok: birthday, today, holiday, monday, friday, sunday, yesterday, someday, everyday, saturday, tuesday, wednesday, thursday, weekday, midday, payday, doomsday, heyday, mayday, workday, school day, snow day, field day, game day, wedding day, sick day, half day, any day, one day, noonday, washday, d day, judgment day, groundhog day, mothers day, fathers day
`;
