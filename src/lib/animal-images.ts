/**
 * Animal photographs from Wikimedia Commons (freely licensed) plus a local
 * photorealistic Tyrannosaurus rex reconstruction in public/images/species/.
 * Every external entry uses a scaled thumb.wikimedia.org URL (>= 1000px source)
 * and carries photographer credit + license.
 */
export interface AnimalImage {
  src: string;
  credit: string;
  page: string;
  width?: number;
}

export const animalImages: Record<string, AnimalImage> = {
  "ant": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5f/Atta_cephalotes-pjt.jpg/960px-Atta_cephalotes-pjt.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Pjt56 · CC BY-SA 4.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Atta_cephalotes-pjt.jpg",
    "width": 3583
  },
  "axolotl": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/Axolotl_ganz.jpg/960px-Axolotl_ganz.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "LoKiLeCh · CC BY-SA 3.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Axolotl_ganz.jpg",
    "width": 2178
  },
  "bald-eagle": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/db/Bald_eagle_about_to_fly_in_Alaska_%282016%29.jpg/960px-Bald_eagle_about_to_fly_in_Alaska_%282016%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Andy Morffew from Itchen Abbas, Hampshire, UK · CC BY 2.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Bald_eagle_about_to_fly_in_Alaska_(2016).jpg",
    "width": 4007
  },
  "barn-owl": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/Barn_Owl%2C_Lancashire.jpg/960px-Barn_Owl%2C_Lancashire.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Steven Ward · CC BY 2.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Barn_Owl,_Lancashire.jpg",
    "width": 1200
  },
  "bat": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/88/Little_Brown_Myotis_%28cropped%29.JPG/960px-Little_Brown_Myotis_%28cropped%29.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "SMBishop · CC BY-SA 3.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Little_Brown_Myotis_(cropped).JPG",
    "width": 1998
  },
  "betta-fish": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/HM_Orange_M_Sarawut.jpg/960px-HM_Orange_M_Sarawut.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Daniella Vereeken · CC BY 2.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:HM_Orange_M_Sarawut.jpg",
    "width": 3008
  },
  "brachiosaurus": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d9/Brachiosaurus_DB.jpg/960px-Brachiosaurus_DB.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Dmitry Bogdanov · Public domain · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Brachiosaurus_DB.jpg",
    "width": 1959
  },
  "bullfrog": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/aa/North-American-bullfrog1.jpg/960px-North-American-bullfrog1.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Carl D. Howe · CC BY-SA 2.5 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:North-American-bullfrog1.jpg",
    "width": 2287
  },
  "cat": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/25/Siam_lilacpoint.jpg/960px-Siam_lilacpoint.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Karin Langner-Bahmann , upload von Martin Bahmann · CC BY-SA 3.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Siam_lilacpoint.jpg",
    "width": 982
  },
  "chicken": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f8/Rooster04_adjusted.jpg/960px-Rooster04_adjusted.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "User:Fir0002 · GFDL 1.2 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Rooster04_adjusted.jpg",
    "width": 1600
  },
  "chimpanzee": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/015_Chimpanzee_at_Kibale_forest_National_Park_Photo_by_Giles_Laurent.jpg/960px-015_Chimpanzee_at_Kibale_forest_National_Park_Photo_by_Giles_Laurent.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Giles Laurent · CC BY-SA 4.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:015_Chimpanzee_at_Kibale_forest_National_Park_Photo_by_Giles_Laurent.jpg",
    "width": 5184
  },
  "clownfish": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f6/Clown_fish_in_the_Andaman_Coral_Reef.jpg/960px-Clown_fish_in_the_Andaman_Coral_Reef.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Ritiks · CC BY-SA 3.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Clown_fish_in_the_Andaman_Coral_Reef.jpg",
    "width": 3884
  },
  "cod": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2a/Gadus_morhua-Cod-Atlanterhavsparken-Norway.JPG/960px-Gadus_morhua-Cod-Atlanterhavsparken-Norway.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Hans-Petter Fjeld · CC BY-SA 2.5 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Gadus_morhua-Cod-Atlanterhavsparken-Norway.JPG",
    "width": 2816
  },
  "common-cuttlefish": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/65/Sepia_com%C3%BAn_%28Sepia_officinalis%29%2C_Parque_natural_de_la_Arr%C3%A1bida%2C_Portugal%2C_2020-07-21%2C_DD_62.jpg/960px-Sepia_com%C3%BAn_%28Sepia_officinalis%29%2C_Parque_natural_de_la_Arr%C3%A1bida%2C_Portugal%2C_2020-07-21%2C_DD_62.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Diego Delso · CC BY-SA 4.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Sepia_com%C3%BAn_(Sepia_officinalis),_Parque_natural_de_la_Arr%C3%A1bida,_Portugal,_2020-07-21,_DD_62.jpg",
    "width": 3776
  },
  "cow": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/Cow_%28Fleckvieh_breed%29_Oeschinensee_Slaunger_2009-07-07.jpg/960px-Cow_%28Fleckvieh_breed%29_Oeschinensee_Slaunger_2009-07-07.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Kim Hansen · CC BY-SA 3.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Cow_(Fleckvieh_breed)_Oeschinensee_Slaunger_2009-07-07.jpg",
    "width": 3872
  },
  "cricket": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/95/Acheta_domesticus%2C_adultes_Weibchen.jpg/960px-Acheta_domesticus%2C_adultes_Weibchen.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Geyersberg, Professor emeritus Hans Schneider · CC BY-SA 3.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Acheta_domesticus,_adultes_Weibchen.jpg",
    "width": 1416
  },
  "crocodile": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/SaltwaterCrocodile%28%27Maximo%27%29.jpg/960px-SaltwaterCrocodile%28%27Maximo%27%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Obtained from Molly Ebersold of the St. Augustine Alligator Farm · Public domain · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:SaltwaterCrocodile(%27Maximo%27).jpg",
    "width": 2560
  },
  "crow": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0a/Corvus-brachyrhynchos-001.jpg/960px-Corvus-brachyrhynchos-001.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Wikimedia Commons contributor · CC BY-SA 3.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Corvus-brachyrhynchos-001.jpg",
    "width": 1536
  },
  "dog": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6a/Golden_Retriever_head_portrait_looking_up.jpg/960px-Golden_Retriever_head_portrait_looking_up.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Candeadly · CC BY 4.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Golden_Retriever_head_portrait_looking_up.jpg",
    "width": 6016
  },
  "dragonfly": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/Sympetrum_frequens_female.JPG/960px-Sympetrum_frequens_female.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Alpsdake · CC BY-SA 3.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Sympetrum_frequens_female.JPG",
    "width": 4700
  },
  "duck": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bf/Anas_platyrhynchos_male_female_quadrat.jpg/960px-Anas_platyrhynchos_male_female_quadrat.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "This picture was realized by Richard Bartz by using a Canon EF 7 · CC BY-SA 2.5 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Anas_platyrhynchos_male_female_quadrat.jpg",
    "width": 2384
  },
  "elephant": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/178_Male_African_bush_elephant_in_Etosha_National_Park_Photo_by_Giles_Laurent.jpg/960px-178_Male_African_bush_elephant_in_Etosha_National_Park_Photo_by_Giles_Laurent.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Giles Laurent · CC BY-SA 4.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:178_Male_African_bush_elephant_in_Etosha_National_Park_Photo_by_Giles_Laurent.jpg",
    "width": 8213
  },
  "firefly": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9a/Photinus_pyralis_Firefly_3.jpg/960px-Photinus_pyralis_Firefly_3.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "art farmer from evansville indiana, usa · CC BY-SA 2.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Photinus_pyralis_Firefly_3.jpg",
    "width": 1024
  },
  "flamingo": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/81/010_Greater_flamingos_male_and_female_in_the_Camargue_during_mating_season_Photo_by_Giles_Laurent.jpg/960px-010_Greater_flamingos_male_and_female_in_the_Camargue_during_mating_season_Photo_by_Giles_Laurent.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Giles Laurent · CC BY-SA 4.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:010_Greater_flamingos_male_and_female_in_the_Camargue_during_mating_season_Photo_by_Giles_Laurent.jpg",
    "width": 6429
  },
  "gecko": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/86/Gekko_gecko_192144834.jpg/960px-Gekko_gecko_192144834.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Gerard Chartier · CC BY 4.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Gekko_gecko_192144834.jpg",
    "width": 1200
  },
  "goldfish": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/65/Gold_fish1.jpg/960px-Gold_fish1.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "לינה אבוגוש · CC BY-SA 3.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Gold_fish1.jpg",
    "width": 1717
  },
  "grasshopper": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Grasshopper_sitting_on_leaf.jpg/960px-Grasshopper_sitting_on_leaf.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Kabir 108 · CC BY-SA 4.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Grasshopper_sitting_on_leaf.jpg",
    "width": 4000
  },
  "great-horned-owl": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/23/Bubo_virginianus_06.jpg/960px-Bubo_virginianus_06.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Greg Hume · CC BY-SA 3.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Bubo_virginianus_06.jpg",
    "width": 2559
  },
  "guinea-pig": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/30/George_the_amazing_guinea_pig.jpg/960px-George_the_amazing_guinea_pig.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Wikimedia Commons contributor · CC BY-SA 3.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:George_the_amazing_guinea_pig.jpg",
    "width": 2272
  },
  "honey-bee": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/Apis_mellifera_Western_honey_bee.jpg/960px-Apis_mellifera_Western_honey_bee.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Andreas Trepte · CC BY-SA 2.5 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Apis_mellifera_Western_honey_bee.jpg",
    "width": 1923
  },
  "horse": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d4/Nokota_Horses.jpg/960px-Nokota_Horses.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "François Marchal · CC BY-SA 3.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Nokota_Horses.jpg",
    "width": 2048
  },
  "house-mouse": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/26/Hausmaus_aus_dem_Mauseloch.JPG/960px-Hausmaus_aus_dem_Mauseloch.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "3268zauber · CC BY-SA 3.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Hausmaus_aus_dem_Mauseloch.JPG",
    "width": 3456
  },
  "housefly": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/14/Common_house_fly%2C_Musca_domestica.jpg/960px-Common_house_fly%2C_Musca_domestica.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "USDAgov · CC BY 2.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Common_house_fly,_Musca_domestica.jpg",
    "width": 2372
  },
  "human": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4b/Human_eye_iris_1.jpg/960px-Human_eye_iris_1.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Kamil Saitov · CC BY 4.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Human_eye_iris_1.jpg",
    "width": 5184
  },
  "hummingbird": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7c/Archilochus_colubris_-flying_-male-8.jpg/960px-Archilochus_colubris_-flying_-male-8.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "jeffreyw · CC BY 2.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Archilochus_colubris_-flying_-male-8.jpg",
    "width": 1138
  },
  "iguana": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/Iguana_iguana_%28male_resting%29.jpg/960px-Iguana_iguana_%28male_resting%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Hans Hillewaert · CC BY-SA 4.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Iguana_iguana_(male_resting).jpg",
    "width": 2135
  },
  "komodo-dragon": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f5/202306_Varanus_komodoensis.jpg/960px-202306_Varanus_komodoensis.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "James Jolokia ( james1203 ) · CC BY 4.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:202306_Varanus_komodoensis.jpg",
    "width": 2048
  },
  "ladybug": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/08/7-Spotted-Ladybug-Coccinella-septempunctata-sq1.jpg/960px-7-Spotted-Ladybug-Coccinella-septempunctata-sq1.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Photographer: Dominik Stodulski Graphic Processing: User:MathKni · CC BY-SA 3.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:7-Spotted-Ladybug-Coccinella-septempunctata-sq1.jpg",
    "width": 1248
  },
  "mantis-shrimp": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1e/Odontodactylus_scyllarus_R%C3%A9union.jpg/960px-Odontodactylus_scyllarus_R%C3%A9union.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Cédric Péneau · CC BY-SA 4.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Odontodactylus_scyllarus_R%C3%A9union.jpg",
    "width": 5290
  },
  "monarch-butterfly": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/73/Monarch_Butterfly_Danaus_plexippus_Male_2664px.jpg/960px-Monarch_Butterfly_Danaus_plexippus_Male_2664px.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Photo by and (c)2007 Derek Ramsey ( Ram-Man ) · GFDL 1.2 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Monarch_Butterfly_Danaus_plexippus_Male_2664px.jpg",
    "width": 2664
  },
  "mosquito": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Aedes_aegypti.jpg/960px-Aedes_aegypti.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Muhammad Mahdi Karim · GFDL 1.2 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Aedes_aegypti.jpg",
    "width": 1800
  },
  "ostrich": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9d/Struthio_camelus_-_Etosha_2014_%283%29.jpg/960px-Struthio_camelus_-_Etosha_2014_%283%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Yathin S Krishnappa · CC BY-SA 4.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Struthio_camelus_-_Etosha_2014_(3).jpg",
    "width": 1795
  },
  "parrot": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3c/Perroquet_%C3%A0_Yampopo_Beach_-_Douala.jpg/960px-Perroquet_%C3%A0_Yampopo_Beach_-_Douala.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Florettesokeng · CC BY-SA 4.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Perroquet_%C3%A0_Yampopo_Beach_-_Douala.jpg",
    "width": 3664
  },
  "penguin": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/Penguin_in_Antarctica_jumping_out_of_the_water.jpg/960px-Penguin_in_Antarctica_jumping_out_of_the_water.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Christopher Michel · CC BY 2.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Penguin_in_Antarctica_jumping_out_of_the_water.jpg",
    "width": 3989
  },
  "pig": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3e/Pig_farm_Vampula_1.jpg/960px-Pig_farm_Vampula_1.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "kallerna · CC BY-SA 4.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Pig_farm_Vampula_1.jpg",
    "width": 5005
  },
  "rabbit": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5f/Oryctolagus_cuniculus_-_euqirneto_-_419737670_%28cropped%29.jpeg/960px-Oryctolagus_cuniculus_-_euqirneto_-_419737670_%28cropped%29.jpeg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "euqirneto · CC BY 4.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Oryctolagus_cuniculus_-_euqirneto_-_419737670_(cropped).jpeg",
    "width": 1052
  },
  "rat": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/44/Brown_Rat_%28Rattus_norvegicus%29.jpg/960px-Brown_Rat_%28Rattus_norvegicus%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Dunpharlain · CC BY-SA 4.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Brown_Rat_(Rattus_norvegicus).jpg",
    "width": 2916
  },
  "rattlesnake": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/97/Crotalus_atrox_-_Turner_Brockman_-_703977785.jpeg/960px-Crotalus_atrox_-_Turner_Brockman_-_703977785.jpeg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Turner Brockman · CC BY-SA 4.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Crotalus_atrox_-_Turner_Brockman_-_703977785.jpeg",
    "width": 2048
  },
  "red-eared-slider": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/RedEaredSlider05.jpg/960px-RedEaredSlider05.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Greg Hume · CC BY-SA 3.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:RedEaredSlider05.jpg",
    "width": 4398
  },
  "rhesus-macaque": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e1/Macaca_mulatta_%2822886604281%29.jpg/960px-Macaca_mulatta_%2822886604281%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Donald Hobern from Copenhagen, Denmark · CC BY 2.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Macaca_mulatta_(22886604281).jpg",
    "width": 5472
  },
  "rock-pigeon": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Columba_livia_%28Rock_Dove%2C_wild%29%2C_Duncansby_Head%2C_Caithness%2C_Scotland_1.jpg/960px-Columba_livia_%28Rock_Dove%2C_wild%29%2C_Duncansby_Head%2C_Caithness%2C_Scotland_1.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "william_stephens · CC BY 4.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Columba_livia_(Rock_Dove,_wild),_Duncansby_Head,_Caithness,_Scotland_1.jpg",
    "width": 2048
  },
  "salamander": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0c/Ambystoma_tigrinum_65538455.jpg/960px-Ambystoma_tigrinum_65538455.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "evangrimes · CC BY 4.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Ambystoma_tigrinum_65538455.jpg",
    "width": 2048
  },
  "salmon": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/34/Chinook_salmon_swiming_in_water.jpg/960px-Chinook_salmon_swiming_in_water.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Dan Cox, U.S. Fish and Wildlife Service · Public domain · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Chinook_salmon_swiming_in_water.jpg",
    "width": 2048
  },
  "sea-turtle": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/Green_sea_turtle_%28Chelonia_mydas%29_Moorea.jpg/960px-Green_sea_turtle_%28Chelonia_mydas%29_Moorea.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Charles J. Sharp · CC BY-SA 4.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Green_sea_turtle_(Chelonia_mydas)_Moorea.jpg",
    "width": 6671
  },
  "seahorse": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/20/Fish4280_-_Flickr_-_NOAA_Photo_Library.jpg/960px-Fish4280_-_Flickr_-_NOAA_Photo_Library.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "SEFSC Pascagoula Laboratory; Collection of Brandi Noble, NOAA/NMFS/SEFSC. · Public domain · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Fish4280_-_Flickr_-_NOAA_Photo_Library.jpg",
    "width": 2304
  },
  "shark": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/White_shark.jpg/960px-White_shark.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Pterantula (Terry Goss) at en.wikipedia · CC BY 2.5 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:White_shark.jpg",
    "width": 1200
  },
  "sheep": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/Toften%C3%A4s_Naturreservat_Tj%C3%B6rn_2019_08_07_Ovis_aries_4.jpg/960px-Toften%C3%A4s_Naturreservat_Tj%C3%B6rn_2019_08_07_Ovis_aries_4.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Manfred Werner (Tsui) · CC BY-SA 4.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Toften%C3%A4s_Naturreservat_Tj%C3%B6rn_2019_08_07_Ovis_aries_4.jpg",
    "width": 4800
  },
  "squirrel": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/15/EasternGraySquirrel_GAm.jpg/960px-EasternGraySquirrel_GAm.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "JeffreyGammon · CC BY-SA 4.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:EasternGraySquirrel_GAm.jpg",
    "width": 1482
  },
  "stegosaurus": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/Stegosaurus_armatus_by_durbed.jpg/960px-Stegosaurus_armatus_by_durbed.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Durbed · CC BY-SA 3.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Stegosaurus_armatus_by_durbed.jpg",
    "width": 1024
  },
  "toad": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0f/Bufo_americanus_PJC1.jpg/960px-Bufo_americanus_PJC1.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Cephas · CC BY-SA 3.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Bufo_americanus_PJC1.jpg",
    "width": 3341
  },
  "tree-frog": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e3/Red-eyed_Tree_Frog_%28Agalychnis_callidryas%29_1.png/960px-Red-eyed_Tree_Frog_%28Agalychnis_callidryas%29_1.png?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Red-eyed Tree Frog (Agalychnis callidryas) 3.jpg : Geoff Gallice · CC BY 2.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Red-eyed_Tree_Frog_(Agalychnis_callidryas)_1.png",
    "width": 2316
  },
  "trex": {
    "src": "/images/species/trex.jpg",
    "credit": "Artist reconstruction · Through Their Eyes",
    "page": "/images/species/trex.jpg",
    "width": 1408
  },
  "triceratops": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5b/Triceratops_prorsus_Restoration.jpg/960px-Triceratops_prorsus_Restoration.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Петр Меньшиков · CC BY-SA 4.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Triceratops_prorsus_Restoration.jpg",
    "width": 1242
  },
  "tuna": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9c/Group_of_tuna.jpg/960px-Group_of_tuna.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Danilo Cedrone (United Nations Food and Agriculture Organization) · Public domain · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Group_of_tuna.jpg",
    "width": 1824
  },
  "veiled-chameleon": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/Yemen_Chameleon.jpg/960px-Yemen_Chameleon.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Kupos · CC BY-SA 3.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Yemen_Chameleon.jpg",
    "width": 2304
  },
  "velociraptor": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/98/Velociraptor_Mongoliensis_Painting.jpg/960px-Velociraptor_Mongoliensis_Painting.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Dragos Andrei · CC BY-SA 4.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Velociraptor_Mongoliensis_Painting.jpg",
    "width": 2500
  },
  "white-tailed-deer": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b7/White-tailed_deer.jpg/960px-White-tailed_deer.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "USDA photo by Scott Bauer · Public domain · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:White-tailed_deer.jpg",
    "width": 2700
  },
  "zebrafish": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/Danio_rerio.JPG/960px-Danio_rerio.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "credit": "Pogrebnoj-Alexandroff · CC BY-SA 3.0 · Wikimedia Commons",
    "page": "https://commons.wikimedia.org/wiki/File:Danio_rerio.JPG",
    "width": 3648
  }
};
