// Variations played in turn. Each digit samples the loudness envelope at 50 ms.
const animalRecordings = {
  "cow": [
    "cow",
    "cow-2"
  ],
  "rooster": [
    "rooster",
    "rooster-2"
  ],
  "goat": [
    "goat",
    "goat-2"
  ],
  "horse": [
    "horse-2",
    "horse"
  ],
  "pig": [
    "pig",
    "pig-2"
  ],
  "sheep": [
    "sheep",
    "sheep-2"
  ],
  "chick": [
    "chick",
    "chick-2"
  ],
  "dolphin": [
    "dolphin",
    "dolphin2",
    "dolphin3"
  ],
  "bird": [
    "bird",
    "bird2"
  ],
  "bubbles": [
    "bubbles",
    "bubbles2"
  ],
  "fish": [
    "bubbles2",
    "splash2"
  ],
  "turtle": [
    "splash",
    "underwater"
  ],
  "jellyfish": [
    "underwater",
    "underwater2"
  ],
  "octopus": [
    "bubbles",
    "underwater2"
  ],
  "crab": [
    "shore2",
    "shore"
  ],
  "starfish": [
    "shore",
    "shore2"
  ],
  "seashell": [
    "shore2",
    "shore"
  ],
  "butterfly": [
    "flutter"
  ],
  "egg": [
    "crack"
  ],
  "eggs": [
    "crack"
  ],
  "dinosaur": [
    "leaf-steps",
    "soil"
  ],
  "stegosaurus": [
    "soil",
    "leaf-steps"
  ],
  "long-neck": [
    "branches",
    "leaf-steps"
  ],
  "triceratops": [
    "leaf-steps",
    "branches"
  ],
  "pterodactyl": [
    "flutter",
    "branches"
  ],
  "hay": [
    "cow-2",
    "cow"
  ],
  "leaves": [
    "branches"
  ]
};
const recordingLevels = {
  "sounds/cow.mp3": "23444455566666777888998898887776654310",
  "sounds/cow-2.mp3": "134456666778899998643221100",
  "sounds/rooster.mp3": "467521688678998888764457888888777778877766666763110",
  "sounds/rooster-2.mp3": "266543379756788887777666778998764210",
  "sounds/goat.mp3": "1232555657678686865756535434211100",
  "sounds/goat-2.mp3": "255455567887420000000000000000000000454488767874420",
  "sounds/horse-2.mp3": "04556788988787766666654311000",
  "sounds/horse.mp3": "13567887888998788887778777666665443210",
  "sounds/pig.mp3": "6887689886300267756887640",
  "sounds/pig-2.mp3": "1269963226896320001157863224687420",
  "sounds/sheep.mp3": "233467888888888999840",
  "sounds/sheep-2.mp3": "367888999999899888885310",
  "sounds/chick.mp3": "35444456777557789625755663210",
  "sounds/chick-2.mp3": "354677676645677655677875568766668742567640",
  "sounds/dolphin.mp3": "2455799975555555566555555555555555555554310",
  "sounds/dolphin2.mp3": "145799655555556555555555555555555555543210",
  "sounds/dolphin3.mp3": "256666777666797555555566655555555665555556655420",
  "sounds/bird.mp3": "0123568887436888654453234432111111000",
  "sounds/bird2.mp3": "01255676867677766666654546656565664667868755543210",
  "effects/cat.mp3": "12367899888888655554432100"
};
document.querySelector("#audio-sources").textContent="TinyTalk • Thế giới tí hon\n\nTiếng kêu và âm thanh thiên nhiên được trích từ các bản thu dưới đây. Những sinh vật biển ít phát ra tiếng được ghép với tiếng nước xung quanh. Các loài tiền sử dùng tiếng bước chân, cành cây và lá. Tiếng lá khô gợi tiếng vỗ cánh của bướm và tiếng vỏ trứng nứt. Các hiệu ứng đồ vật và nhạc thưởng còn lại được tổng hợp cho TinyTalk.\n\nCat (effects/cat.mp3) — “cat meow” by tuberatanka. Shortened, filtered, faded and levelled, mono MP3.\nhttps://freesound.org/people/tuberatanka/sounds/110011/\nCC0 1.0  https://creativecommons.org/publicdomain/zero/1.0/\n\nTinyTalk | Farm animal recordings\n\nEach track is an excerpt from the credited recording. The audio was converted to mono, filtered, faded, level-matched and encoded as MP3. No pitch or speed changes were applied. The two pig tracks repeat the recorded pair of grunts once, with a short pause.\n\ncow.mp3 — “Cow” by BuffBill84 (SoundBible)\nhttps://soundbible.com/1567-Cow.html\nCC BY 3.0  https://creativecommons.org/licenses/by/3.0/\n\ncow-2.mp3 — “Single Cow” by BuffBill84 (SoundBible)\nhttps://soundbible.com/1572-Single-Cow.html\nCC BY 3.0  https://creativecommons.org/licenses/by/3.0/\n\nrooster.mp3 — “Rooster Crowing” by Mike Koenig (SoundBible)\nhttps://soundbible.com/1134-Rooster-Crowing.html\nCC BY 3.0  https://creativecommons.org/licenses/by/3.0/\n\nrooster-2.mp3 — “Rooster Crowing 2” by Shelley (SoundBible)\nhttps://soundbible.com/2040-Rooster-Crowing-2.html\nCC BY 3.0  https://creativecommons.org/licenses/by/3.0/\n\nsheep.mp3 — “Sheep Bleating” by Mike Koenig (SoundBible)\nhttps://soundbible.com/520-Sheep-Bleating.html\nCC BY 3.0  https://creativecommons.org/licenses/by/3.0/\n\nsheep-2.mp3 — “Sheep” by Caroline Ford (SoundBible)\nhttps://soundbible.com/1012-Sheep.html\nCC BY 3.0  https://creativecommons.org/licenses/by/3.0/\n\ngoat.mp3 — “Bleat” by Mike Koenig (SoundBible)\nhttps://soundbible.com/821-Bleat.html\nCC BY 3.0  https://creativecommons.org/licenses/by/3.0/\n\ngoat-2.mp3 — “Billy Goat Bleat” by Mike Koenig (SoundBible)\nhttps://soundbible.com/852-Billy-Goat-Bleat.html\nCC BY 3.0  https://creativecommons.org/licenses/by/3.0/\n\nhorse.mp3 — “Wiehern.ogg” by Hü (Wikimedia Commons)\nhttps://commons.wikimedia.org/wiki/File:Wiehern.ogg\nReleased into the public domain by the author.\n\nhorse-2.mp3 — “Horse Neigh” by Mike Koenig (SoundBible)\nhttps://soundbible.com/1296-Horse-Neigh.html\nCC BY 3.0  https://creativecommons.org/licenses/by/3.0/\n\nchick.mp3 — “মুরগির বাচ্চার ডাক.oga” by Md. Tahmid Hossain (Wikimedia Commons)\nhttps://commons.wikimedia.org/wiki/File:%E0%A6%AE%E0%A7%81%E0%A6%B0%E0%A6%97%E0%A6%BF%E0%A6%B0_%E0%A6%AC%E0%A6%BE%E0%A6%9A%E0%A7%8D%E0%A6%9A%E0%A6%BE%E0%A6%B0_%E0%A6%A1%E0%A6%BE%E0%A6%95.oga\nCC0 1.0  https://creativecommons.org/publicdomain/zero/1.0/\n\nchick-2.mp3 — “মুরগির বাচ্চার ডাক.oga” by Md. Tahmid Hossain (Wikimedia Commons)\nhttps://commons.wikimedia.org/wiki/File:%E0%A6%AE%E0%A7%81%E0%A6%B0%E0%A6%97%E0%A6%BF%E0%A6%B0_%E0%A6%AC%E0%A6%BE%E0%A6%9A%E0%A7%8D%E0%A6%9A%E0%A6%BE%E0%A6%B0_%E0%A6%A1%E0%A6%BE%E0%A6%95.oga\nCC0 1.0  https://creativecommons.org/publicdomain/zero/1.0/\n\npig.mp3 — “Pig Oinking” by Mike Koenig (SoundBible)\nhttps://soundbible.com/1220-Pig-Oinking.html\nCC BY 3.0  https://creativecommons.org/licenses/by/3.0/\n\npig-2.mp3 — “Double Snort” by Caroline Ford (SoundBible)\nhttps://soundbible.com/1018-Double-Snort.html\nCC BY 3.0  https://creativecommons.org/licenses/by/3.0/\n\nTinyTalk • Wildlife and water field recordings\n\nAdapted from existing recordings as indicated below. All clips use mono MP3. The source recordings retain their original playback speed.\n\ndolphin.mp3\nAtlantic Spotted Dolphin (Stenella frontalis)\nNOAA Fisheries, Northeast Fisheries Science Center, Passive Acoustics Branch (2023). Courtesy: National Oceanic and Atmospheric Administration\nhttps://www.fisheries.noaa.gov/national/science-data/sounds-ocean-mammals\nhttps://www.fisheries.noaa.gov/s3/2023-04/Stfr-Multisound-NOAA-PAGroup-01-atlantic-spotted-dolphin-clip.mp3\nUnited States public domain, US government work. https://www.fisheries.noaa.gov/national/about-us/website-policies-and-disclaimers#copyright-policy\nExcerpt 0.010–2.090 s at original speed. Filtered, levelled, faded at the edges.\n\ndolphin2.mp3\nBottlenose Dolphin (Tursiops truncatus)\nNOAA Fisheries, Northeast Fisheries Science Center, Passive Acoustics Branch (2023). Courtesy: National Oceanic and Atmospheric Administration\nhttps://www.fisheries.noaa.gov/national/science-data/sounds-ocean-mammals\nhttps://www.fisheries.noaa.gov/s3/2023-04/Tutr-multisound-NOAA-PAGroup-03-bottlenose-dolphin-clip.mp3\nUnited States public domain, US government work. https://www.fisheries.noaa.gov/national/about-us/website-policies-and-disclaimers#copyright-policy\nExcerpt 1.105–3.155 s at original speed. Filtered, levelled, faded at the edges.\n\ndolphin3.mp3\nAtlantic White-sided Dolphin (Lagenorhynchus acutus)\nNOAA Fisheries, Northeast Fisheries Science Center, Passive Acoustics Branch (2023). Courtesy: National Oceanic and Atmospheric Administration\nhttps://www.fisheries.noaa.gov/national/science-data/sounds-ocean-mammals\nhttps://www.fisheries.noaa.gov/s3/2023-04/Laac-whistles-NOAA-PAGroup-01-atlantic-white-sided-dolphin-clip.mp3\nUnited States public domain, US government work. https://www.fisheries.noaa.gov/national/about-us/website-policies-and-disclaimers#copyright-policy\nExcerpt 0.250–2.600 s at original speed. Filtered, levelled, faded at the edges.\n\nbird.mp3\nHermit Thrush, Yosemite National Park\nU.S. National Park Service\nhttps://www.nps.gov/subjects/sound/sounds-hermit-thrush.htm\nhttps://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-HermitThrushYOSE.mp3\nUnited States public domain. https://www.nps.gov/subjects/sound/gallery.htm\nExcerpt 4.855–6.645 s at original speed. Filtered, levelled, faded at the edges.\n\nbird2.mp3\nAmerican Robin, Yellowstone National Park\nU.S. National Park Service\nhttps://www.nps.gov/subjects/sound/sounds-american-robin.htm\nhttps://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-AmericanRobinYELL.mp3\nUnited States public domain. https://www.nps.gov/subjects/sound/gallery.htm\nExcerpt 0.160–2.585 s at original speed. Filtered, levelled, faded at the edges.\n\nbubbles.mp3\nFishtank Bubbles 2\namanda\nhttps://soundbible.com/1571-Fishtank-Bubbles-2.html\nhttps://soundbible.com/mp3/Fishtank_Bubbles-SoundBibleco-amanda-1550139304.mp3\nCreative Commons Attribution 3.0 (CC BY 3.0). https://creativecommons.org/licenses/by/3.0/\nExcerpt 3.080–4.770 s at original speed. Filtered, levelled, faded at the edges.\n\nbubbles2.mp3\nFishtank Bubbles 2\namanda\nhttps://soundbible.com/1571-Fishtank-Bubbles-2.html\nhttps://soundbible.com/mp3/Fishtank_Bubbles-SoundBibleco-amanda-1550139304.mp3\nCreative Commons Attribution 3.0 (CC BY 3.0). https://creativecommons.org/licenses/by/3.0/\nExcerpt 10.950–12.240 s at original speed. Filtered, levelled, faded at the edges.\n\nsplash.mp3\nLeaping Salmon at Gloomy Knob\nH. Lentfer / National Park Service, Glacier Bay National Park and Preserve\nhttps://www.nps.gov/glba/learn/nature/lower-bay-soundscape-gallery.htm\nhttps://www.nps.gov/nps-audiovideo/legacy/mp3/akr/avElement/glba-leapingsalmon.mp3\nUnited States public domain, National Park Service work. https://www.nps.gov/aboutus/disclaimer.htm\nExcerpt 42.320–44.310 s at original speed. Filtered, levelled, faded at the edges.\n\nsplash2.mp3\nLeaping Salmon at Gloomy Knob\nH. Lentfer / National Park Service, Glacier Bay National Park and Preserve\nhttps://www.nps.gov/glba/learn/nature/lower-bay-soundscape-gallery.htm\nhttps://www.nps.gov/nps-audiovideo/legacy/mp3/akr/avElement/glba-leapingsalmon.mp3\nUnited States public domain, National Park Service work. https://www.nps.gov/aboutus/disclaimer.htm\nExcerpt 49.470–51.600 s at original speed. Filtered, levelled, faded at the edges.\n\nshore.mp3\nMorning in Sandy Cove\nH. Lentfer / National Park Service, Glacier Bay National Park and Preserve\nhttps://www.nps.gov/glba/learn/nature/lower-bay-soundscape-gallery.htm\nhttps://www.nps.gov/nps-audiovideo/legacy/mp3/akr/avElement/glba-SandyCoveMorning.mp3\nUnited States public domain, National Park Service work. https://www.nps.gov/aboutus/disclaimer.htm\nExcerpt 36.560–38.960 s at original speed. Filtered, levelled, faded at the edges.\n\nshore2.mp3\nOcean, Olympic National Park\nU.S. National Park Service\nhttps://www.nps.gov/subjects/sound/sounds-ocean.htm\nhttps://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-OceanOlympicNP.mp3\nUnited States public domain. https://www.nps.gov/subjects/sound/gallery.htm\nExcerpt 3.670–6.140 s at original speed. Filtered, levelled, faded at the edges.\n\nunderwater.mp3\nRain\nNOAA Fisheries, Northeast Fisheries Science Center, Passive Acoustics Branch (2023). Courtesy: National Oceanic and Atmospheric Administration\nhttps://www.fisheries.noaa.gov/national/science-data/sounds-ocean-environmental-and-anthropogenic\nhttps://www.fisheries.noaa.gov/s3/2023-04/Rain-GRNMS-NOAA-PAGroup-02-rain-clip.mp3\nUnited States public domain, US government work. https://www.fisheries.noaa.gov/national/about-us/website-policies-and-disclaimers#copyright-policy\nExcerpt 0.320–2.370 s at original speed. Filtered, levelled, faded at the edges.\n\nunderwater2.mp3\nSoundscape\nNOAA Fisheries, Northeast Fisheries Science Center, Passive Acoustics Branch (2023). Courtesy: National Oceanic and Atmospheric Administration\nhttps://www.fisheries.noaa.gov/national/science-data/sounds-ocean-environmental-and-anthropogenic\nhttps://www.fisheries.noaa.gov/s3/2023-04/Sdsc01-HourlySancSdCompiled-GRNMS-NOAA-PAGroup-26-amplified-soundscape-clip.mp3\nUnited States public domain, US government work. https://www.fisheries.noaa.gov/national/about-us/website-policies-and-disclaimers#copyright-policy\nExcerpt 13.400–15.640 s at original speed. Filtered, levelled, faded at the edges.\n\nocean-loop.mp3\nSoundscape\nNOAA Fisheries, Northeast Fisheries Science Center, Passive Acoustics Branch (2023). Courtesy: National Oceanic and Atmospheric Administration\nhttps://www.fisheries.noaa.gov/national/science-data/sounds-ocean-environmental-and-anthropogenic\nhttps://www.fisheries.noaa.gov/s3/2023-04/Sdsc01-HourlySancSdCompiled-GRNMS-NOAA-PAGroup-26-amplified-soundscape-clip.mp3\nUnited States public domain, US government work. https://www.fisheries.noaa.gov/national/about-us/website-policies-and-disclaimers#copyright-policy\nExcerpt 3.100–23.100 s at original speed. Filtered, levelled, crossfaded for looping.\n\noutdoors-loop.mp3\nSpring Songbirds\nH. Lentfer / National Park Service, Glacier Bay National Park and Preserve\nhttps://www.nps.gov/glba/learn/nature/bartlett-cove-soundscape-gallery.htm\nhttps://www.nps.gov/nps-audiovideo/legacy/mp3/akr/avElement/glba-soundscapeyrocwarbler.mp3\nUnited States public domain, National Park Service work. https://www.nps.gov/aboutus/disclaimer.htm\nExcerpt 38.200–59.200 s at original speed. Filtered, levelled, crossfaded for looping.\n\nseaside-loop.mp3\nMorning in Sandy Cove\nH. Lentfer / National Park Service, Glacier Bay National Park and Preserve\nhttps://www.nps.gov/glba/learn/nature/lower-bay-soundscape-gallery.htm\nhttps://www.nps.gov/nps-audiovideo/legacy/mp3/akr/avElement/glba-SandyCoveMorning.mp3\nUnited States public domain, National Park Service work. https://www.nps.gov/aboutus/disclaimer.htm\nExcerpt 39.800–58.800 s at original speed. Filtered, levelled, crossfaded for looping.\n\nTinyTalk forest sound effects\nClips were trimmed, lightly filtered and faded, level balanced and converted to mono MP3. Source pitch and speed were preserved.\n\nsoil.mp3 — Two actual rabbit thumps on bare soil, shortened gap between impacts\n  “Rabbit Thump on Soil” by kessir\n  https://freesound.org/people/kessir/sounds/386007/\n  CC0 1.0 • https://creativecommons.org/publicdomain/zero/1.0/\n\nleaf-steps.mp3 — Two steps on leaves, leaves01.ogg and leaves02.ogg joined with a short pause\n  “Different steps on wood, stone, leaves, gravel and mud” by TinyWorlds\n  https://opengameart.org/content/different-steps-on-wood-stone-leaves-gravel-and-mud\n  CC0 1.0 • https://creativecommons.org/publicdomain/zero/1.0/\n\nflutter.mp3 — Light dry leaves fluttering, rustle04.flac, used to suggest a butterfly in flight\n  “20 Rustles of dry leaves” by qubodup\n  https://opengameart.org/content/20-rustles-dry-leaves\n  CC0 1.0 • https://creativecommons.org/publicdomain/zero/1.0/\n\ncrack.mp3 — A crisp dry leaf crackle, rustle13.flac, used to suggest an egg hatching\n  “20 Rustles of dry leaves” by qubodup\n  https://opengameart.org/content/20-rustles-dry-leaves\n  CC0 1.0 • https://creativecommons.org/publicdomain/zero/1.0/\n\nbranches.mp3 — Moving branches and leaves from the first part of a small tree falling\n  “Tree Fall Small” by Daniel Simion\n  https://soundbible.com/2039-Tree-Fall-Small.html\n  CC BY 3.0 • https://creativecommons.org/licenses/by/3.0/\n\ngraze.mp3 — A rabbit grazing on grass\n  “rabbit eating grass.wav” by BeeProductive\n  https://freesound.org/people/BeeProductive/sounds/430027/\n  CC0 1.0 • https://creativecommons.org/publicdomain/zero/1.0/\n";
