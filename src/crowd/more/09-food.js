// Same Brain / Oddball prompts, batch 09: food. Format: see ../prompts.js.
export const RAW = `
#fo-burger Name something people put on a burger.
top: cheese, ketchup, lettuce, tomato, pickles, onions, mustard, bacon, mayonnaise, avocado
ok: cheese, ketchup, lettuce, tomato, pickles, onions, mustard, bacon, mayonnaise=mayo, avocado, jalapenos, mushrooms, barbecue sauce, egg, pineapple, hot sauce, relish, guacamole, peppers, special sauce, ranch, salsa, chili, coleslaw, onion rings, sauerkraut, spinach, arugula, fried egg, pepper jack, blue cheese, sweet potato fries, salt

#fo-hotdog Name something people put on a hot dog.
top: ketchup, mustard, relish, onions, chili, sauerkraut, cheese, jalapenos, coleslaw, bacon
ok: ketchup, mustard, relish, onions, chili, cheese, sauerkraut, pickles, jalapenos, mayonnaise=mayo, bacon, coleslaw, tomatoes, peppers, hot sauce, barbecue sauce, celery salt, sport peppers, salsa, guacamole, avocado, potato chips, fries, egg, pineapple, kimchi, sriracha, ranch

#fo-taco Name something people put in a taco.
top: cheese, beef, lettuce, salsa, sour cream, tomato, chicken, guacamole, onions, beans
ok: cheese, beef=ground beef, lettuce, salsa, sour cream, tomato, chicken, guacamole, onions, beans, fish, shrimp, pork, steak, rice, avocado, cilantro, lime, hot sauce, jalapenos, corn, peppers, cabbage, radish, pico de gallo, queso, olives, chorizo, potatoes, eggs, tofu, carnitas, mango salsa, pineapple

#fo-chips Name a potato chip flavor.
top: salt and vinegar, barbecue, sour cream and onion, cheese, plain, jalapeno, ranch, salted, sea salt, cheddar
ok: salt and vinegar, barbecue, sour cream and onion, cheese, plain, jalapeno, ranch, salted, sea salt, cheddar, dill pickle, salsa, chili, hot, spicy, lime, honey mustard, buffalo, pizza, nacho cheese, sweet chili, ketchup, garlic, black pepper, chili lime, kettle cooked, truffle, chili cheese, roast chicken, cheese and onion

#fo-popcorn Name something people put on popcorn.
top: butter, salt, caramel, cheese, chocolate, sugar, cinnamon, kettle corn, parmesan, hot sauce
ok: butter, salt, caramel, cheese, chocolate, sugar, cinnamon, kettle corn, parmesan, hot sauce, chili powder, ranch, garlic, nutritional yeast, honey, maple syrup, sprinkles, peanut butter, white chocolate, marshmallow, candy, pretzels, nuts, truffle oil, olive oil, coconut oil, paprika, seasoning, pepper, lime, dill, cajun spice

#fo-pancake Name something people put on pancakes.
top: syrup, butter, maple syrup, whipped cream, strawberries, blueberries, chocolate chips, bananas, powdered sugar, honey
ok: syrup, butter, maple syrup, whipped cream, strawberries, blueberries, chocolate chips, bananas, powdered sugar, honey, jam, peanut butter, lemon, sugar, cinnamon, sprinkles, fruit, bacon, eggs, raspberries, apples, chocolate sauce, caramel, ice cream, yogurt, nuts, pecans, walnuts, cream cheese, coconut, lemon curd, fried chicken

#fo-potato Name a way to cook a potato.
top: mashed, baked, fried, roasted, french fries, boiled, hash browns, scalloped, chips, potato salad
ok: mashed, baked, fried, roasted, french fries=fries, boiled, hash browns, scalloped, chips, potato salad, tater tots, twice baked, steamed, grilled, au gratin, wedges, home fries, latkes, potato skins, curly fries, microwaved, stuffed, smashed, sauteed, potato soup, gnocchi, croquettes, pierogi, potato pancakes, loaded, jacket potato

#fo-egg Name a way to cook an egg.
top: scrambled, fried, boiled, poached, omelet, sunny side up, over easy, hard boiled, soft boiled, deviled
ok: scrambled, fried, boiled, poached, omelet=omelette, sunny side up, over easy, hard boiled, soft boiled, deviled, baked, frittata, quiche, egg salad, eggs benedict, over medium, over hard, shirred, coddled, basted, egg drop soup, french toast, custard, egg in a hole, quiche lorraine, tamagoyaki, shakshuka, huevos rancheros, souffle, pickled, microwaved

#fo-grill Name something people cook on a grill.
top: burgers, hot dogs, steak, chicken, corn, ribs, sausages, fish, kebabs, vegetables
ok: burgers, hot dogs, steak, chicken, corn, ribs, sausages, fish, kebabs, vegetables, shrimp, salmon, pork chops, brats, peppers, onions, mushrooms, zucchini, pineapple, peaches, potatoes, pizza, lamb, tofu, veggie burgers, chicken wings, asparagus, eggplant, bread, cheese, marshmallows, lobster, turkey, s mores, flatbread

#fo-kidsmenu Name something on a kids menu.
top: chicken nuggets, mac and cheese, hot dog, grilled cheese, pizza, hamburger, french fries, spaghetti, chicken tenders, pancakes
ok: chicken nuggets, mac and cheese, hot dog, grilled cheese, pizza, hamburger=burger, french fries=fries, spaghetti, chicken tenders=chicken strips=chicken fingers, pancakes, corn dog, fish sticks, quesadilla, peanut butter and jelly, cheeseburger, apple slices, applesauce, chocolate milk, juice, sundae, ice cream, mini burgers, sliders, buttered noodles, tacos, mozzarella sticks, carrots, fruit cup, milk, waffles, french toast, nachos, rice, soup

#fo-fastfood Name a fast food item.
top: burger, fries, chicken nuggets, pizza, hot dog, taco, milkshake, soda, fried chicken, burrito
ok: burger=hamburger, fries=french fries, chicken nuggets, pizza, hot dog, taco, milkshake, soda, fried chicken, burrito, cheeseburger, onion rings, chicken sandwich, fish sandwich, sub, wrap, salad, ice cream, apple pie, chicken wings, mozzarella sticks, nachos, quesadilla, breakfast sandwich, hash brown, sundae, tater tots, corn dog, chili, baked potato, curly fries, chicken tenders, gyro, cookie, slushie

#fo-chinese Name a food you get at a Chinese restaurant.
top: fried rice, egg rolls, lo mein, orange chicken, dumplings, wonton soup, sweet and sour chicken, chow mein, fortune cookies, spring rolls
ok: fried rice, egg rolls, lo mein, orange chicken, dumplings, wonton soup, sweet and sour chicken, chow mein, fortune cookies, spring rolls, general tso chicken, kung pao chicken, sesame chicken, beef and broccoli, egg drop soup, hot and sour soup, crab rangoon, potstickers, mapo tofu, peking duck, dim sum, bao, noodles, white rice, steamed buns, chop suey, mongolian beef, sweet and sour pork, cashew chicken, honey walnut shrimp, scallion pancakes, char siu

#fo-italian Name a food you get at an Italian restaurant.
top: pizza, spaghetti, lasagna, ravioli, garlic bread, fettuccine alfredo, tiramisu, meatballs, risotto, calzone
ok: pizza, spaghetti, lasagna, ravioli, garlic bread, fettuccine alfredo=fettuccine=alfredo, tiramisu, meatballs, risotto, calzone, gnocchi, penne, linguine, carbonara, bruschetta, minestrone, cannoli, gelato, chicken parmesan, eggplant parmesan, caprese salad, panna cotta, focaccia, breadsticks, antipasto, tortellini, pesto, manicotti, stromboli, osso buco, polenta, carpaccio, arancini, caesar salad, marinara

#fo-mexican Name a food you get at a Mexican restaurant.
top: tacos, burritos, nachos, quesadilla, enchiladas, chips and salsa, guacamole, fajitas, churros, tamales
ok: tacos, burritos, nachos, quesadilla, enchiladas, chips and salsa=chips=salsa, guacamole, fajitas, churros, tamales, rice, refried beans, tostadas, chimichanga, taquitos, flautas, queso, sopapillas, mole, pozole, carne asada, elote, tortilla soup, horchata, tres leches cake, flan, chalupa, gordita, empanadas, sopes, ceviche, chile relleno, pico de gallo, carnitas

#fo-japanese Name a food you get at a Japanese restaurant.
top: sushi, ramen, tempura, miso soup, teriyaki, edamame, sashimi, udon, gyoza, california roll
ok: sushi, ramen, tempura, miso soup, teriyaki, edamame, sashimi, udon, gyoza, california roll, soba, bento box, katsu, tonkatsu, yakitori, onigiri, mochi, okonomiyaki, takoyaki, donburi, green tea ice cream, matcha, seaweed salad, rice, nigiri, hand roll, dragon roll, spicy tuna roll, sukiyaki, shabu shabu, wasabi, pickled ginger, tamagoyaki, curry

#fo-sauce Name a sauce.
top: ketchup, mustard, mayonnaise, barbecue sauce, hot sauce, soy sauce, ranch, salsa, relish, gravy
ok: ketchup, mustard, mayonnaise=mayo, barbecue sauce, hot sauce, soy sauce, ranch, salsa, relish, gravy, tartar sauce, honey mustard, teriyaki, pesto, marinara, alfredo, hollandaise, aioli, tzatziki, hummus, guacamole, sriracha, worcestershire, sweet and sour, chutney, horseradish, steak sauce, buffalo sauce, thousand island, cranberry sauce, apple sauce, chimichurri, sweet chili sauce, tahini, fish sauce, oyster sauce

#fo-nut Name a kind of nut.
top: peanut, almond, cashew, walnut, pecan, pistachio, hazelnut, macadamia, brazil nut, chestnut
ok: peanut, almond, cashew, walnut, pecan, pistachio, hazelnut, macadamia, brazil nut, chestnut, pine nut, coconut, acorn, filbert, hickory nut, beech nut, butternut, candlenut, kola nut, tiger nut, peanut butter, mixed nuts, honey roasted peanut, cashew butter, almond butter, praline

#fo-melon Name a fruit that grows on a tree.
top: lemon, cherry, plum, coconut, lime, apricot, avocado, fig, olive, grapefruit
ok: apple, orange, peach, pear, cherry, lemon, banana, mango, plum, coconut, lime, apricot, avocado, fig, grapefruit, olive, papaya, date, persimmon, pomegranate, nectarine, tangerine, kumquat, guava, starfruit, jackfruit, breadfruit, lychee, durian, quince, mulberry, clementine, pawpaw, loquat, almond, walnut

#fo-veggie-root Name a vegetable that grows underground.
top: carrot, potato, onion, radish, beet, garlic, sweet potato, turnip, parsnip, ginger
ok: carrot, potato, onion, radish, beet, garlic, sweet potato, turnip, parsnip, ginger, yam, rutabaga, leek, shallot, celeriac, horseradish, jicama, cassava, taro, peanut, daikon, water chestnut, kohlrabi, turmeric, burdock, jerusalem artichoke, salsify, lotus root, wasabi, sunchoke

#fo-green-food Name a green vegetable.
top: broccoli, peas, lettuce, spinach, green beans, cucumber, celery, zucchini, kale, asparagus
ok: broccoli, peas, lettuce, spinach, green beans, cucumber, celery, zucchini, kale, asparagus, cabbage, brussels sprouts, green pepper, artichoke, bok choy, okra, avocado, edamame, leek, arugula, collard greens, snow peas, snap peas, swiss chard, watercress, romaine, iceberg lettuce, green onion, scallion, chives, parsley, cilantro, basil, pickle, jalapeno, lima beans, fennel, tomatillo

#fo-bbq Name something you eat at a barbecue.
top: burgers, hot dogs, ribs, potato salad, corn on the cob, coleslaw, chicken, baked beans, watermelon, steak
ok: burgers, hot dogs, ribs, potato salad, corn on the cob=corn, coleslaw, chicken, baked beans, watermelon, steak, pulled pork, brisket, mac and cheese, chips, macaroni salad, pasta salad, deviled eggs, cornbread, sausages, kebabs, grilled vegetables, salad, pie, brownies, cookies, ice cream, smores, lemonade, chicken wings, fruit salad, pickles, rolls, beans, sweet tea, cupcakes

#fo-thanksgiving Name a food eaten at Thanksgiving.
top: turkey, stuffing, mashed potatoes, pumpkin pie, cranberry sauce, gravy, sweet potatoes, green bean casserole, rolls, corn
ok: turkey, stuffing, mashed potatoes, pumpkin pie, cranberry sauce, gravy, sweet potatoes=yams, green bean casserole, rolls, corn, ham, pecan pie, apple pie, mac and cheese, cornbread, carrots, brussels sprouts, deviled eggs, salad, biscuits, sweet potato pie, dressing, squash, pie, whipped cream, candied yams, crescent rolls, glazed carrots, butternut squash, collard greens, cheesecake, cranberry relish

#fo-campfire Name a food you cook over a campfire.
top: hot dogs, marshmallows, smores, burgers, fish, corn, beans, sausages, potatoes, foil packets
ok: hot dogs, marshmallows, smores, burgers, fish, corn, beans, sausages, potatoes, foil packets, chili, bacon, eggs, pancakes, steak, chicken, kebabs, pizza, popcorn, banana boats, bread, biscuits, cornbread, stew, soup, coffee, hot chocolate, apples, pie iron sandwiches, grilled cheese, quesadillas, peppers, onions, trout, brats

#fo-lunch Name something people eat for lunch.
top: sandwich, salad, soup, pizza, burger, leftovers, wrap, tacos, sushi, pasta
ok: sandwich, salad, soup, pizza, burger, leftovers, wrap, tacos, sushi, pasta, hot dog, quesadilla, burrito, noodles, ramen, grilled cheese, chicken, rice, fruit, yogurt, chips, mac and cheese, peanut butter and jelly, tuna sandwich, chicken salad, bagel, nachos, crackers, cheese, fried rice, bento, panini, sub, bowl, falafel, gyro, dumplings, curry

#fo-dinner Name something people eat for dinner.
top: chicken, steak, pasta, pizza, spaghetti, fish, tacos, burgers, salad, rice
ok: chicken, steak, pasta, pizza, spaghetti, fish, tacos, burgers, salad, rice, meatloaf, pork chops, lasagna, soup, stew, roast beef, casserole, stir fry, curry, salmon, shrimp, chili, mashed potatoes, vegetables, fried chicken, ham, turkey, enchiladas, burritos, sushi, ramen, fajitas, pot roast, mac and cheese, sandwiches, quesadillas, ribs, lamb

#fo-pickle Name a food that comes in a jar.
top: pickles, jam, peanut butter, honey, jelly, salsa, olives, mayonnaise, pasta sauce, baby food
ok: pickles, jam, peanut butter, honey, jelly, salsa, olives, mayonnaise=mayo, pasta sauce=spaghetti sauce=marinara, baby food, mustard, applesauce, relish, cherries, peppers, jalapenos, sauerkraut, kimchi, artichokes, capers, marmalade, salad dressing, tahini, almond butter, coconut oil, spices, sun dried tomatoes, gravy, alfredo sauce, pesto, ghee, maraschino cherries, chutney, maple syrup, sourdough starter

#fo-can Name a food that comes in a can.
top: soup, beans, tuna, corn, peas, tomatoes, fruit, soda, chili, green beans
ok: soup, beans, tuna, corn, peas, tomatoes, fruit, soda, chili, green beans, pineapple, peaches, spinach, carrots, ravioli, spaghetti, sardines, salmon, chicken, mushrooms, olives, pumpkin, cranberry sauce, coconut milk, condensed milk, evaporated milk, whipped cream, frosting, nuts, beets, chickpeas, black beans, kidney beans, refried beans, potatoes, cat food, dog food, mandarin oranges

#fo-frozen Name a food you buy frozen.
top: ice cream, pizza, peas, french fries, waffles, vegetables, chicken nuggets, popsicles, fish sticks, corn
ok: ice cream, pizza, peas, french fries=fries, waffles, vegetables, chicken nuggets, popsicles, fish sticks, corn, tv dinners, burritos, berries, strawberries, blueberries, broccoli, spinach, shrimp, meatballs, burgers, pot pies, lasagna, dumplings, pierogies, egg rolls, tater tots, hash browns, pie crust, garlic bread, mac and cheese, frozen yogurt, sorbet, ice pops, mango, cauliflower rice, edamame, mixed vegetables, pancakes
`;
