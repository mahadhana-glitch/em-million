// Same Brain / Oddball prompts, batch 30: more people. Format: see ../prompts.js.
export const RAW = `
#p2-family Name a member of a family.
top: mom, dad, sister, brother, grandma, grandpa, aunt, uncle, cousin, baby
ok: mom=mother, dad=father, sister, brother, grandma=grandmother, grandpa=grandfather, aunt, uncle, cousin, baby, son, daughter, niece, nephew, wife, husband, stepmom, stepdad, half brother, half sister, great grandma, great grandpa, godmother, godfather, in laws, twin, pet, dog, cat, parents, kids, grandkids, mother in law, father in law

#p2-grandma-name Name something kids call their grandmother.
top: grandma, granny, nana, grandmother, gran, mimi, gigi, nan, abuela, oma
ok: grandma, granny, nana, grandmother, gran, mimi, gigi, nan, abuela, oma, grammy, mamaw, meemaw, nonna, bubbe, yaya, lola, halmoni, baba, babcia, grams, gammy, mema, granny smith, big mama, mommom, lala, nonnie, mor mor, oba

#p2-grandpa-name Name something kids call their grandfather.
top: grandpa, granddad, pop, papa, grandfather, gramps, pappy, abuelo, opa, poppy
ok: grandpa, granddad=grandad, pop=pops, papa, grandfather, gramps=gramp, abuelo, opa, poppy, pappy, pawpaw, nonno, zayde, dziadek, lolo, pop pop, big daddy, grampy, baba, haraboji, dedushka, pepe, papi, farfar, morfar, grandpappy, old man, pa

#p2-party-guest Name someone you invite to a birthday party.
top: friends, family, cousins, classmates, grandparents, neighbors, best friend, aunt, uncle, teammates
ok: friends, family, cousins, classmates, grandparents, neighbors, best friend, aunt, uncle, teammates, parents, siblings, brother, sister, coworkers, teacher, clown, magician, girlfriend, boyfriend, kids, babysitter, pet, dog, everyone, new kid, roommate, coach, crush, pen pal

#p2-school Name someone who works at a school.
top: teacher, principal, janitor, lunch lady, nurse, bus driver, librarian, coach, secretary, counselor
ok: teacher, principal, janitor=custodian, lunch lady=cafeteria worker, nurse, bus driver, librarian, coach, secretary, counselor, vice principal, substitute teacher, music teacher, art teacher, gym teacher, crossing guard, security guard, teaching assistant, aide, speech therapist, psychologist, tutor, cook, office manager, receptionist, superintendent, coach assistant, band director, technology teacher, dean, chef

#p2-hospital Name someone who works at a hospital.
top: doctor, nurse, surgeon, receptionist, janitor, paramedic, pharmacist, x ray tech, therapist, volunteer
ok: doctor, nurse, surgeon, receptionist, janitor, paramedic, pharmacist, x ray tech, therapist, volunteer, anesthesiologist, pediatrician, radiologist, dietitian, chef, security guard, chaplain, social worker, lab tech, midwife, orderly, ambulance driver, cardiologist, physical therapist, nurse practitioner, intern, resident, administrator, cleaner, medical assistant, phlebotomist, cafeteria worker, gift shop worker

#p2-animals Name a job that helps animals.
top: vet, zookeeper, dog walker, animal trainer, pet groomer, farmer, park ranger, marine biologist, animal shelter worker, pet sitter
ok: vet=veterinarian, zookeeper, dog walker, animal trainer=dog trainer, pet groomer=groomer, farmer, park ranger, marine biologist, animal shelter worker, pet sitter, vet tech, wildlife rescuer, animal control officer, horse trainer, farrier, zoologist, biologist, aquarist, beekeeper, shepherd, rancher, wildlife photographer, conservationist, game warden, kennel worker, rescue volunteer, pet store worker, cowboy, falconer, animal nutritionist

#p2-fixer Name a job where you fix things.
top: mechanic, plumber, electrician, handyman, carpenter, repairman, doctor, dentist, technician, engineer
ok: mechanic, plumber, electrician, handyman, carpenter, repairman, doctor, dentist, technician, engineer, roofer, locksmith, cobbler, tailor, computer technician, it worker, appliance repair, auto body worker, welder, surgeon, phone repair, watchmaker, piano tuner, editor, therapist, contractor, builder, maintenance worker, janitor, bike mechanic, glazier, upholsterer, chiropractor

#p2-movies Name a job you see in a lot of movies.
top: police officer, detective, doctor, lawyer, spy, teacher, firefighter, reporter, soldier, scientist
ok: police officer=cop, detective, doctor, lawyer, spy, teacher, firefighter, reporter, soldier, scientist, astronaut, nurse, chef, pilot, president, superhero, pirate, cowboy, waitress, actor, writer, journalist, secret agent, fbi agent, surgeon, judge, coach, musician, singer, artist, photographer, taxi driver, bank teller, private investigator, archaeologist, magician, zookeeper, captain
`;
