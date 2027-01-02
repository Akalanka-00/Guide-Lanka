import { months, photoOf, rainyDaysOf, spots, type SpotId } from './months';

type Detail = {
  slug: string;
  /** The town that distances start from, when it has another name than the page. */
  town?: string;
  intro: string;
  about: string;
  stay: string;
  /** Kilometres and usual driving hours from Colombo airport. */
  drive: [km: number, hours: string];
  getting: string;
  todo: [name: string, text: string][];
  tips: string[];
  map: [lat: number, lon: number];
  /** More points to search for places to visit, such as the nearest town. Places to eat are searched at the first one. */
  around?: [lat: number, lon: number][];
  near: SpotId[];
  /** Article names on Wikivoyage and Wikipedia, where the facts were read in January 2027. */
  voyage?: string;
  pedia: string;
};

// No prices or opening times here: they change often, and nobody has to keep this file up to date.
const details: Record<SpotId, Detail> = {
  sigiriya: {
    slug: 'sigiriya',
    intro: 'A palace on top of a giant rock, with gardens below.',
    about:
      'Sigiriya rises about 200 metres above the flat forest around it. King Kashyapa built his palace on top in the fifth century, after he took the throne from his father. Before and after him, monks lived here. It is now a UNESCO World Heritage Site.',
    stay: '1 to 2 nights',
    drive: [149, '4 hours'],
    getting: 'Take a bus to Dambulla, about 17 km away, then a local bus or a tuk-tuk. Many buses from Colombo and Kandy stop in Dambulla.',
    todo: [
      ['Climb the rock', 'Stone and metal stairs lead past the giant lion paws to the palace ruins.'],
      ['See the old paintings', 'Ancient wall paintings are in a sheltered part of the rock, on the way up.'],
      ['Walk in the water gardens', 'Pools and fountains from the fifth century lie at the foot of the rock.'],
      ['Look at Sigiriya from another rock', 'Smaller rocks nearby have great views of it at sunrise and sunset.'],
    ],
    tips: ['Start early. It is cooler, and the stairs are less crowded.', 'Some stairs are high and open on the side, which is hard if you fear heights.'],
    map: [7.9569, 80.7597],
    around: [[7.8567, 80.6492]],
    near: ['minneriya', 'polonnaruwa', 'anuradhapura'],
    voyage: 'Sigiriya',
    pedia: 'Sigiriya',
  },
  ella: {
    slug: 'ella',
    intro: 'A small hill town with easy walks, tea fields and a famous bridge.',
    about:
      'Ella sits on the southern edge of the hill country. Vegetable plots fill the valleys, tea grows on the slopes and forest covers the tops. Days are warm, and nights are cool enough for a light jacket.',
    stay: '2 to 3 nights',
    drive: [212, '5½ to 6 hours'],
    getting: 'The train ride through the hills is one of the most beautiful in the world. A cyclone damaged this line in late 2025, so check which trains are running before you plan around it. Buses also come here.',
    todo: [
      ['Nine Arch Bridge', 'Walk there in about 45 minutes, and check the train times so you see one cross.'],
      ['Little Adam’s Peak', 'An easy walk through tea fields to a wide view of the valley.'],
      ['Ella Rock', 'A harder walk, about two hours each way. Use a map app, as the path is easy to lose.'],
      ['Ravana Falls', 'A tall waterfall about 5 km south of town, strongest after rain.'],
    ],
    tips: ['Rain often comes in the afternoon, so walk in the morning.', 'Listen for trains if you walk along the railway.'],
    map: [6.8736, 81.049],
    around: [[6.76, 81.0]],
    near: ['tea', 'udawalawe', 'yala'],
    voyage: 'Ella',
    pedia: 'Ella,_Sri_Lanka',
  },
  galle: {
    slug: 'galle',
    intro: 'An old walled town beside the sea.',
    about:
      'Traders from Persia, Arabia, China and India used this port for centuries. The Portuguese built the first fort in 1588. The Dutch took it in 1640 and made it much larger. People still live and work inside the walls, and the old town is a UNESCO World Heritage Site.',
    stay: '1 to 2 nights',
    drive: [159, '2½ hours'],
    getting: 'Trains and buses from Colombo follow the coast, with sea views for much of the way. The fort is a short walk from the bus station.',
    todo: [
      ['Walk on the fort walls', 'It is free. Early morning and sunset are the best times.'],
      ['Explore the old streets', 'Small shops, cafés and old Dutch houses fill the fort.'],
      ['Visit the Dutch church and sea museum', 'The museum is in an old Dutch trading warehouse.'],
      ['Go to a beach nearby', 'Unawatuna is a short bus or tuk-tuk ride away.'],
    ],
    tips: ['You do not need a guide to walk on the walls.', 'From May to September the sea is often too rough for a swim.'],
    map: [6.0266, 80.2168],
    near: ['hikkaduwa', 'coast', 'udawalawe'],
    voyage: 'Galle',
    pedia: 'Galle',
  },
  kandy: {
    slug: 'kandy',
    intro: 'The last royal capital, and home of a sacred temple.',
    about:
      'Kandy was the capital of the last kingdom in Sri Lanka, until the British took it in 1815. It is still the centre of Sri Lankan culture. The Temple of the Tooth keeps a tooth of the Buddha, and it is one of the holiest places in the country.',
    stay: '1 to 2 nights',
    drive: [117, '3 hours'],
    getting: 'Buses run often from Colombo. The train is a beautiful ride, but a cyclone damaged the hill line in late 2025, so check if it is running.',
    todo: [
      ['Temple of the Tooth', 'Come for the morning or evening ceremony, when the golden case is shown.'],
      ['Watch Kandyan dance', 'See a show with drums and dancers in the evening.'],
      ['Walk in Udawattakele forest', 'A quiet forest with many paths, right beside the city.'],
      ['See the great Perahera', 'A huge procession with dancers, drummers and elephants, in July or August.'],
    ],
    tips: ['Cover your shoulders and knees at the temple, and take off your shoes.', 'Use a ride app, or agree on the tuk-tuk price before you get in.'],
    map: [7.2936, 80.6413],
    near: ['sigiriya', 'tea', 'adamsPeak'],
    voyage: 'Kandy',
    pedia: 'Kandy',
  },
  tea: {
    slug: 'nuwara-eliya',
    intro: 'A cool mountain town surrounded by tea.',
    about:
      'Nuwara Eliya is almost 1,900 metres above the sea. The British built it in the 1800s as a place to escape the heat, and many of their old houses, gardens and hotels are still here. The air is fresh, and tea covers the hills in every direction.',
    stay: '1 to 2 nights',
    drive: [157, '4½ hours'],
    getting: 'Buses come from Kandy in about three hours. The nearest railway station is Nanu Oya, 8 km away. Check if trains are running, because a cyclone damaged this line in late 2025.',
    todo: [
      ['Visit a tea factory', 'See how tea is made, then taste it. Pedro is close to town.'],
      ['Horton Plains', 'Walk across open highland to World’s End, a cliff with a huge view.'],
      ['Lake Gregory', 'Take a boat or walk in the park beside the water.'],
      ['Gardens', 'Visit Victoria Park in town, or Hakgala Botanical Garden 10 km away.'],
    ],
    tips: ['Bring a warm layer. Nights are cold here, even when the coast is hot.', 'Roads are slow here, so leave extra time.'],
    map: [6.9667, 80.7667],
    near: ['ella', 'adamsPeak', 'kandy'],
    voyage: 'Nuwara_Eliya',
    pedia: 'Nuwara_Eliya',
  },
  yala: {
    slug: 'yala',
    intro: 'The most famous place in Sri Lanka to look for leopards.',
    about:
      'Yala is the most visited national park in the country. It has forest, grassland, lagoons and a long wild coast. Leopards live here, along with elephants, sloth bears, crocodiles and more than 200 kinds of birds.',
    stay: '1 to 2 nights',
    drive: [286, '5½ hours'],
    getting: 'Most people stay in Tissamaharama, often called Tissa, and join a jeep safari from there. Hotels can arrange it.',
    todo: [
      ['Morning safari', 'Jeeps leave at about five in the morning, when animals are more active.'],
      ['Afternoon safari', 'A second chance to see animals, in softer light.'],
      ['Quieter Block 5', 'Most jeeps go to Block 1. Block 5 is calmer and has fewer cars.'],
      ['Sithulpahuwa temple', 'An ancient Buddhist temple inside the park.'],
    ],
    tips: ['The park often closes for a time around September. Check before you book.', 'Ask your driver not to chase or crowd the animals.'],
    map: [6.3382, 81.4317],
    around: [[6.285, 81.288], [6.4135, 81.3326]],
    near: ['udawalawe', 'ella', 'coast'],
    voyage: 'Yala_National_Park',
    pedia: 'Yala_National_Park',
  },
  coast: {
    slug: 'south-coast',
    town: 'Mirissa',
    intro: 'Beaches, surf and blue whales around Mirissa.',
    about:
      'The south coast is a line of bays and small beach towns. Mirissa is one of the best known, with a pretty beach, places to surf and a harbour where whale-watching boats leave. Weligama is the next bay, and Galle is close.',
    stay: '2 to 4 nights',
    drive: [183, '3 hours'],
    getting: 'Take a fast bus from Colombo to Matara, then a local bus to Mirissa. By train, get off at Weligama, 7 km away, and take a tuk-tuk.',
    todo: [
      ['Watch whales', 'Blue whales can be seen from Mirissa. December and April are top months.'],
      ['Swim and relax', 'The sea is usually calmest from December to March.'],
      ['Surf', 'Mirissa has waves for good surfers, and Weligama is another popular bay.'],
      ['Snorkel at Turtle Bay', 'A sheltered corner with many fish and sometimes a turtle.'],
    ],
    tips: ['Choose a whale boat that keeps its distance from the whales.', 'Take a seasickness tablet before the boat trip if you need one.'],
    map: [5.9456, 80.4598],
    around: [[5.9456, 80.4598], [5.9216, 80.5894], [6.0, 80.33]],
    near: ['galle', 'hikkaduwa', 'udawalawe'],
    voyage: 'Mirissa',
    pedia: 'Mirissa',
  },
  trincomalee: {
    slug: 'trincomalee',
    intro: 'East coast beaches, a cliff temple and a great harbour.',
    about:
      'Trincomalee, or Trinco, has one of the largest natural harbours in the world. Portuguese, Dutch, French and British forces all fought for it. Today visitors come for Tamil culture and for the long beaches north of the town.',
    stay: '2 to 4 nights',
    drive: [238, '6 hours'],
    getting: 'Trains and buses run from Colombo. Buses also come from Kandy, Dambulla and Anuradhapura.',
    todo: [
      ['Koneswaram Temple', 'A colourful Hindu temple on a cliff high above the sea.'],
      ['Beaches at Uppuveli and Nilaveli', 'A reef far from the shore makes these beaches safer for a swim.'],
      ['Pigeon Island', 'Snorkel with fish, turtles and small reef sharks. Much of the coral has died.'],
      ['Fort Frederick', 'Friendly wild deer walk around inside this old fort.'],
    ],
    tips: ['Do not stand on coral or touch it.', 'The beach season is about April to September.'],
    map: [8.5667, 81.2333],
    near: ['pasikudah', 'sigiriya', 'minneriya'],
    voyage: 'Trincomalee',
    pedia: 'Trincomalee',
  },
  hikkaduwa: {
    slug: 'hikkaduwa',
    intro: 'A lively beach town for surf, snorkelling and turtles.',
    about:
      'Hikkaduwa is on the south-west coast, 20 km north of Galle. Part of the sea here is a protected marine park, so you can see fish and sometimes turtles just off the beach. It is also a popular place to learn to surf.',
    stay: '2 to 3 nights',
    drive: [149, '2½ hours'],
    getting: 'Trains on the coast line from Colombo stop in the town. Buses from Galle take about 45 minutes.',
    todo: [
      ['Learn to surf', 'There are waves for beginners and experts, and many places to rent a board.'],
      ['Snorkel in the marine park', 'See colourful fish close to the beach. One side is sandy and good for a swim.'],
      ['Watch sea turtles', 'They often come close to the beach. Look, but do not touch or feed them.'],
      ['Tsunami museum', 'Photos that tell the story of the 2004 tsunami on this coast.'],
    ],
    tips: ['Feeding turtles is against the law, and the fine is large.', 'The best beach months are December to March.'],
    map: [6.14, 80.1],
    around: [[6.03, 80.217], [6.235, 80.053]],
    near: ['galle', 'coast', 'negombo'],
    voyage: 'Hikkaduwa',
    pedia: 'Hikkaduwa',
  },
  negombo: {
    slug: 'negombo',
    intro: 'A fishing town close to the airport.',
    about:
      'Negombo is an easy first or last stop, because the airport is so close. It has old Dutch canals, a large fish market and many churches, as it is the centre of Catholic life in Sri Lanka. The beach is wide, but not always clean.',
    stay: '1 night',
    drive: [8, 'less than 30 minutes'],
    getting: 'Take a taxi or a tuk-tuk from the airport. Trains and buses also link Negombo with Colombo.',
    todo: [
      ['Fish market', 'Go early in the morning to see the boats come in and the fish being sold.'],
      ['Boat ride', 'See the lagoon and the old canals from the water.'],
      ['Beach in the evening', 'Local families fly kites and buy snacks as the sun goes down.'],
      ['St Mary’s Church', 'A large church with painted ceilings.'],
    ],
    tips: ['Good for resting after a long flight.', 'For a beach holiday, the south or east coast is better.'],
    map: [7.2111, 79.8386],
    near: ['wilpattu', 'kandy', 'hikkaduwa'],
    voyage: 'Negombo',
    pedia: 'Negombo',
  },
  adamsPeak: {
    slug: 'adams-peak',
    intro: 'A holy mountain that people climb at night to see the sunrise.',
    about:
      'Adam’s Peak, or Sri Pada, is 2,243 metres high. Near the top is a mark in the rock that looks like a footprint. Buddhists, Hindus, Muslims and Christians each have their own story about it, and pilgrims have climbed here for centuries.',
    stay: '1 night',
    drive: [141, '4 hours'],
    getting: 'Most people start from Nallathanniya, also called Dalhousie. Take a bus there from Hatton. Stay the night close to the path.',
    todo: [
      ['Climb for sunrise', 'Thousands of steps lead to the top. The climb takes several hours.'],
      ['See the shadow', 'At sunrise, the mountain throws a perfect triangle of shadow on the land.'],
      ['Visit the footprint temple', 'A small temple at the top covers the sacred mark.'],
      ['Stop for tea', 'In the season, small shops along the path sell hot drinks and food.'],
    ],
    tips: ['Go in the season, from December to May. The path has lights then.', 'Bring warm clothes for the top, and avoid weekends and full moon days if you do not like crowds.'],
    map: [6.8094, 80.4997],
    around: [[6.89, 80.6]],
    near: ['tea', 'kandy', 'ella'],
    pedia: 'Adam%27s_Peak',
  },
  anuradhapura: {
    slug: 'anuradhapura',
    intro: 'The first great capital, still a living holy city.',
    about:
      'Anuradhapura was a centre of power and Buddhist learning for more than a thousand years. Huge white and red-brick domes, called stupas, rise above the trees. Most visitors are pilgrims dressed in white, so it feels calm and real.',
    stay: '1 to 2 nights',
    drive: [178, '4½ to 5 hours'],
    getting: 'The train from Colombo is more comfortable than the bus. Buses also come from Kandy and Dambulla.',
    todo: [
      ['Sri Maha Bodhi', 'A sacred tree that people have cared for over more than 2,000 years.'],
      ['Ruwanwelisaya', 'The great white stupa where pilgrims bring flowers.'],
      ['Jetavanaramaya', 'A giant brick stupa, once one of the tallest buildings in the world.'],
      ['Mihintale', 'A holy hill close by, where Buddhism is said to have come to Sri Lanka.'],
    ],
    tips: ['The old city is large. Go around by bicycle or tuk-tuk.', 'Cover your shoulders and knees, and take off your shoes at the temples.'],
    map: [8.35, 80.3833],
    near: ['wilpattu', 'sigiriya', 'jaffna'],
    voyage: 'Anuradhapura',
    pedia: 'Anuradhapura',
  },
  polonnaruwa: {
    slug: 'polonnaruwa',
    intro: 'A ruined royal city that is easy to explore by bicycle.',
    about:
      'Polonnaruwa became the capital in the eleventh century and kept that place until the thirteenth. Its palaces, temples and statues are close together, so you can see a lot in one day. It is a UNESCO World Heritage Site.',
    stay: '1 night',
    drive: [199, '5 hours'],
    getting: 'Three trains a day come from Colombo, and the station is about 5 km from town. Buses run from Kandy, Dambulla and Anuradhapura.',
    todo: [
      ['Gal Vihara', 'Four Buddha figures cut from one wall of rock, about 800 years old.'],
      ['Vatadage', 'A round temple with fine stone carvings.'],
      ['Royal Palace', 'The thick walls of King Parakramabahu’s great palace.'],
      ['Rankoth Vehera', 'The largest stupa in the city, 54 metres high.'],
    ],
    tips: ['Rent a bicycle. It is the best way to get around.', 'Some ruins are still holy, so cover your shoulders and knees.'],
    map: [7.9333, 81],
    near: ['minneriya', 'sigiriya', 'pasikudah'],
    voyage: 'Polonnaruwa',
    pedia: 'Polonnaruwa',
  },
  minneriya: {
    slug: 'minneriya',
    intro: 'Hundreds of wild elephants around one lake.',
    about:
      'In the dry months, the lake at Minneriya gets smaller and fresh grass grows on its edges. Wild elephants come from the forests around it to eat and drink. This is called the Gathering, and it is one of the great wildlife sights of Asia.',
    stay: 'Half a day',
    drive: [167, '4½ hours'],
    getting: 'The park is about 20 km from Sigiriya and 25 km from Polonnaruwa. Hotels in both places arrange jeeps.',
    todo: [
      ['See the Gathering', 'July to October is the best time, with hundreds of elephants around the lake.'],
      ['Look for monkeys', 'Two kinds live here that are found only in Sri Lanka.'],
      ['Watch birds', 'About 160 kinds have been seen in the park, many of them near the lake.'],
    ],
    tips: ['Go in the afternoon, from about three to six, when elephants are most active.', 'Choose a driver who keeps a good distance from the animals.'],
    map: [7.9789, 80.8489],
    around: [[7.9333, 81]],
    near: ['sigiriya', 'polonnaruwa', 'trincomalee'],
    voyage: 'Minneriya_National_Park',
    pedia: 'Minneriya_National_Park',
  },
  wilpattu: {
    slug: 'wilpattu',
    intro: 'A large, quiet park with natural lakes and leopards.',
    about:
      'Wilpattu is the largest national park in Sri Lanka. It is known for its villus, natural lakes that fill with rain. Leopards, sloth bears and elephants live here. It gets fewer visitors than Yala, so a safari feels wilder.',
    stay: '1 to 2 nights',
    drive: [182, '5 hours'],
    getting: 'The park is about 30 km west of Anuradhapura. You can arrange a jeep there, in Puttalam or through your hotel.',
    todo: [
      ['Morning safari', 'Start at about six, when animals are more active.'],
      ['Full-day safari', 'The park is big, so a full day gives you a better chance to see a leopard.'],
      ['Watch the lakes', 'Birds, deer and crocodiles gather around the villus.'],
    ],
    tips: ['You can only enter in a jeep.', 'May to September is drier, and animals are easier to find near water.'],
    map: [8.4333, 80],
    around: [[8.35, 80.3833], [8.0333, 79.8333]],
    near: ['anuradhapura', 'negombo', 'sigiriya'],
    voyage: 'Wilpattu_National_Park',
    pedia: 'Wilpattu_National_Park',
  },
  pasikudah: {
    slug: 'pasikudah',
    intro: 'Shallow, calm water on the east coast.',
    about:
      'Pasikudah is a beach town 35 km north-west of Batticaloa. The water stays shallow a long way from the shore, and the current is weaker than on most beaches in Sri Lanka. The area has been rebuilt after the 2004 tsunami and the civil war.',
    stay: '2 to 3 nights',
    drive: [268, '7 hours'],
    getting: 'It is easy to reach from Batticaloa or Trincomalee. Trains and some flights link Batticaloa with Colombo.',
    todo: [
      ['Swim and walk in the sea', 'You can walk far out in the shallow water.'],
      ['Visit Kalkudah', 'The next beach along this coast.'],
      ['Mariamman temple', 'A Hindu temple in the village.'],
    ],
    tips: ['Come from about April to September. The end of the year is very wet here.', 'Bring sun cream and a hat.'],
    map: [7.93, 81.56],
    around: [[7.717, 81.7]],
    near: ['trincomalee', 'polonnaruwa', 'arugamBay'],
    pedia: 'Pasikudah',
  },
  arugamBay: {
    slug: 'arugam-bay',
    intro: 'The best-known surf town in Sri Lanka.',
    about:
      'Travelling surfers found the waves here in the 1970s. Arugam Bay is still a relaxed fishing and surf town, with beaches, lagoons, old temples and wild country around it. The main wave is famous for its long rides.',
    stay: '3 to 5 nights',
    drive: [326, '8½ hours'],
    getting: 'Night buses run from Colombo. Many stop in Pottuvil, about 4 km away, where you can take a tuk-tuk.',
    todo: [
      ['Surf Main Point', 'A long wave for surfers with some experience.'],
      ['Learn to surf', 'Beginners often start at Crocodile Rock, soon after sunrise.'],
      ['Safari in Kumana', 'The park is about 45 minutes away by jeep.'],
      ['Kudumbigala', 'An ancient forest monastery with caves, south of the bay.'],
    ],
    tips: ['The best waves come from July to September.', 'July and August are the busiest months. In March and April the waves are smaller, which is good for beginners.'],
    map: [6.85, 81.8333],
    around: [[6.88, 81.72]],
    near: ['kumana', 'ella', 'pasikudah'],
    voyage: 'Arugam_Bay',
    pedia: 'Arugam_Bay',
  },
  udawalawe: {
    slug: 'udawalawe',
    intro: 'One of the best places in Asia to see wild elephants.',
    about:
      'Hundreds of elephants live in this open park around a large lake. The park opened in 1972 to give a safe home to animals that had to move when the lake was made. The land is flat and open, so animals are easy to see.',
    stay: '1 night',
    drive: [177, '5 hours'],
    getting: 'Buses come from Colombo through Embilipitiya. From Ella, you need to change bus at least once.',
    todo: [
      ['Jeep safari', 'See elephants in groups, often near the water, at any time of year.'],
      ['Elephant Transit Home', 'A centre that cares for young elephants without parents.'],
      ['Watch birds', 'The lake is important for water birds, and several kinds of eagle live here.'],
    ],
    tips: ['From December to March, many animals gather around the lake.', 'You can only go around the park in a vehicle.'],
    map: [6.4383, 80.8883],
    around: [[6.34, 80.86], [6.42, 80.75]],
    near: ['yala', 'ella', 'coast'],
    voyage: 'Udawalawe_National_Park',
    pedia: 'Udawalawe_National_Park',
  },
  kumana: {
    slug: 'kumana',
    intro: 'A wild, quiet park full of birds.',
    about:
      'Kumana is next to Yala, but far fewer people come here. About 20 lagoons and lakes bring in large groups of water birds, and 255 kinds of birds have been seen. Elephants, leopards and crocodiles live here too.',
    stay: 'Half a day',
    drive: [353, '9½ hours'],
    getting: 'Stay in Arugam Bay, about 45 minutes away, and join a jeep tour from there. The last part of the road is rough.',
    todo: [
      ['Watch birds', 'May to July is the main nesting season, with thousands of birds.'],
      ['Jeep safari', 'Tours take about six hours, with the drive from Arugam Bay.'],
      ['Kudumbigala', 'Ancient caves and a forest monastery near the park.'],
    ],
    tips: ['Bring binoculars, water and sun cream.', 'Stay in the jeep unless your guide says you can get out.'],
    map: [6.513, 81.688],
    around: [[6.85, 81.8333], [6.7, 81.77]],
    near: ['arugamBay', 'yala', 'ella'],
    voyage: 'Kumana_National_Park',
    pedia: 'Kumana_National_Park',
  },
  jaffna: {
    slug: 'jaffna',
    intro: 'Tamil culture, temples and quiet islands in the far north.',
    about:
      'Jaffna is the main city of the north, and most people here are Tamil. The civil war kept visitors away until 2009, so it still feels different from the rest of the country. Come for its temples, its food and the small islands around it.',
    stay: '2 to 3 nights',
    drive: [379, '10 hours'],
    getting: 'Trains and night buses run from Colombo. The bus takes about seven hours. Flights also come from Chennai in India.',
    todo: [
      ['Nallur Kandaswamy Temple', 'The most famous Hindu temple in Jaffna, with a great festival in July and August.'],
      ['Jaffna Fort', 'Local people come to the old walls for the sunset.'],
      ['Visit the islands', 'Take a boat to the holy island of Nainativu, or to remote Delft.'],
      ['Jaffna Library', 'A beautiful white building, burned in 1981 and later rebuilt.'],
    ],
    tips: ['Temples often close in the middle of the day.', 'Ask before you take photos. They are not allowed inside Nallur temple.'],
    map: [9.66, 80.02],
    near: ['anuradhapura', 'wilpattu', 'trincomalee'],
    voyage: 'Jaffna',
    pedia: 'Jaffna',
  },
};

const ids = Object.keys(details) as SpotId[];

export const placeLink = (id: SpotId) => `#/places/${details[id].slug}`;

export const destinations = ids.map((id) => {
  const { near, ...detail } = details[id];
  return {
    ...detail,
    id,
    name: spots[id].name,
    photo: photoOf(id),
    near: near.map((other) => ({ id: other, name: spots[other].name, intro: details[other].intro, photo: photoOf(other) })),
    year: months.map((month, index) => ({
      name: month.name,
      rainyDays: rainyDaysOf(id)[index]!,
      reason: month.picks.find((pick) => pick.id === id)?.reason,
    })),
  };
});

export type Destination = (typeof destinations)[number];
