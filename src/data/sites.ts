import type { HistoricalSite, Language } from '../types';
import { getDayIndex } from '../utils/geez';

export const ETHIOPIAN_SITES: HistoricalSite[] = [
  {
    id: 'lalibela',
    name: 'Church of St. George',
    amharicName: 'ቤተ ጊዮርጊስ',
    region: 'Lalibela, Amhara',
    amharicRegion: 'ላሊበላ፣ አማራ',
    era: '12th–13th Century',
    amharicEra: '12ኛ–13ኛ ክፍለ ዘመን',
    imageUrl: '/src/assets/images/site_lalibela_1797928763021.jpg',
    tagline: 'Monolithic cruciform church carved downward into solid volcanic rock.',
    amharicTagline: 'ከአንድ ወጥ የእሳተ ገሞራ ዓለት ወደ ታች ተፈልፍሎ የተሠራ የመስቀል ቅርጽ ያለው ቤተክርስቲያን።',
    description:
      'Bete Giyorgis is the most celebrated of the eleven rock-hewn churches of Lalibela. Hewn from a single block of red volcanic tuff, it sits inside a deep subterranean trench connected by carved drainage channels and tunnels.',
    amharicDescription:
      'ቤተ ጊዮርጊስ ከላሊበላ አስራ አንድ ውቅር አብያተ ክርስቲያናት እጅግ የታወቀው ነው። ከአንድ ወጥ ቀይ ዓለት ተፈልፍሎ የተሠራ ሲሆን በጥልቅ የመሬት ውስጥ ጉድጓድና መተላለፊያዎች ተገናኝቶ ይገኛል።',
    facts: [
      'Carved top-down out of a single piece of rock — zero mortar or bricks used.',
      'Stands roughly 15 meters high inside a courtyard matching its exact cross shape.',
      'Inscribed as one of Ethiopia’s earliest UNESCO World Heritage Sites in 1978.',
    ],
    amharicFacts: [
      'ከአንድ ወጥ ድንጋይ ከላይ ወደ ታች ተፈልፍሎ የተሠራ ሲሆን ሲሚንቶ ወይም ጡብ አልተጠቀመም።',
      '15 ሜትር ያህል ቁመት ያለው ሲሆን ግቢውም ከመስቀል ቅርጹ ጋር በትክክል ይመሳሰላል።',
      'በ1978 እ.ኤ.አ. በዩኔስኮ የዓለም ቅርስነት ተመዝግቧል።',
    ],
    accentColor: '#D97706',
  },
  {
    id: 'axum',
    name: 'Obelisk of Axum',
    amharicName: 'የአክሱም ሐውልት',
    region: 'Axum, Tigray',
    amharicRegion: 'አክሱም፣ ትግራይ',
    era: '4th Century CE',
    amharicEra: '4ኛው ክፍለ ዘመን',
    imageUrl: '/src/assets/images/site_axum_1797928761760.jpg',
    tagline: 'Towering carved granite stele marking the ancient Kingdom of Aksum.',
    amharicTagline: 'የጥንታዊውን የአክሱም መንግሥት ገናናነት የሚያሳይ ከአንድ ወጥ ግራናይት የተቀረጸ ግዙፍ ሐውልት።',
    description:
      'The Aksumite Empire was one of the great trading civilizations of the ancient world and developed the Ge’ez script and numeral system. Its monumental stelae were carved from single granite slabs depicting multi-story towers.',
    amharicDescription:
      'የአክሱም መንግሥት በጥንቱ ዓለም ታላቅ የንግድ ሥልጣኔ ከነበሩት አንዱ ሲሆን የግእዝ ፊደልንና ቁጥሮችን ያበረከተ ነው። ሐውልቶቹ ባለብዙ ፎቅ ሕንፃ ቅርፅ ተቀርጸዋል።',
    facts: [
      'The re-erected stele reaches 24 meters tall and weighs about 160 metric tons.',
      'Aksum introduced Ge’ez numerals still honored across Ethiopian heritage today.',
      'Carved false doors and windows echo classical Aksumite palace architecture.',
    ],
    amharicFacts: [
      'ተመልሶ የቆመው ሐውልት 24 ሜትር ቁመት እና 160 ቶን ያህል ክብደት አለው።',
      'አክሱም ዛሬም በኢትዮጵያ ቅርስ ውስጥ የሚከበሩትን የግእዝ ቁጥሮች አስተዋውቋል።',
      'በላዩ ላይ የተቀረጹት በሮችና መስኮቶች የአክሱም ቤተመንግሥቶችን አርክቴክቸር ያንጸባርቃሉ።',
    ],
    accentColor: '#047857',
  },
  {
    id: 'gondar',
    name: 'Fasil Ghebbi Castles',
    amharicName: 'ፋሲል ግቢ',
    region: 'Gondar, Amhara',
    amharicRegion: 'ጎንደር፣ አማራ',
    era: '1636 CE',
    amharicEra: '1636 እ.ኤ.አ.',
    imageUrl: '/src/assets/images/site_gondar_1797928763826.jpg',
    tagline: 'Walled royal fortress city founded by Emperor Fasilides.',
    amharicTagline: 'በአጼ ፋሲለደስ የተመሠረተ የድንጋይ ግንብ ያለው ታሪካዊ ቤተመንግሥት።',
    description:
      'Known as the Royal Enclosure, Fasil Ghebbi served as the imperial residence of Ethiopian emperors during the 17th and 18th centuries. Its basalt stone castles blend Aksumite, Arab, and European architectural influences.',
    amharicDescription:
      'ፋሲል ግቢ በ17ኛው እና 18ኛው ክፍለ ዘመን የኢትዮጵያ ነገሥታት መቀመጫ ሆኖ አገልግሏል። የጥቁር ድንጋይ ግንቦቹ የአክሱም፣ የአረብና የአውሮፓ አርክቴክቸር ውህደት ይታይባቸዋል።',
    facts: [
      'Surrounded by a 900-meter stone fortress wall pierced by twelve historic gates.',
      'Emperor Fasilides’ Castle features domed corner towers and crenellated battlements.',
      'Includes banquet halls, royal libraries, churches, and ceremonial pools.',
    ],
    amharicFacts: [
      'አስራ ሁለት ታሪካዊ በሮች ባሉት የ900 ሜትር ድንጋይ ግንብ የተከበበ ነው።',
      'የአጼ ፋሲለደስ ቤተመንግሥት ክብ ማማዎችና ባለቅስት መስኮቶች አሉት።',
      'የግብር አዳራሾችን፣ ቤተመጻሕፍትን፣ አብያተ ክርስቲያናትንና የመታጠቢያ ገንዳዎችን ያካትታል።',
    ],
    accentColor: '#BE123C',
  },
  {
    id: 'simien',
    name: 'Simien Mountains',
    amharicName: 'ሰሜን ተራሮች',
    region: 'North Gondar Highlands',
    amharicRegion: 'ሰሜን ጎንደር፣ አማራ',
    era: 'Natural Heritage',
    amharicEra: 'የተፈጥሮ ቅርስ',
    imageUrl: '/src/assets/images/site_simien_1797928762366.jpg',
    tagline: 'Dramatic volcanic escarpments rising toward the Roof of Africa.',
    amharicTagline: 'ወደ አፍሪካ ጣሪያ የሚወጡ አስደናቂ ገደሎችና የደጋ ሰንሰለታማ ተራሮች።',
    description:
      'Sculpted by millions of years of erosion, the Simien Mountains host jagged pinnacles, sheer 1,500-meter precipices, and high Afro-alpine meadows home to rare species found nowhere else on Earth.',
    amharicDescription:
      'በሚሊዮን በሚቆጠሩ ዓመታት የተፈጥሮ ሂደት የተቀረጹት የሰሜን ተራሮች ጥልቅ ገደሎች፣ አስደናቂ ተራራማ ጫፎች እና በኢትዮጵያ ብቻ የሚገኙ ብርቅዬ እንስሳት መኖሪያ ናቸው።',
    facts: [
      'Contains Ras Dashen, Ethiopia’s highest summit at 4,550 meters above sea level.',
      'Sanctuary for endemic Walia ibex, Gelada baboons, and the Ethiopian wolf.',
      'Recognized for dramatic mountain scenery visible from dozens of kilometers away.',
    ],
    amharicFacts: [
      'ከባሕር ጠለል በላይ 4,550 ሜትር ከፍታ ያለውን የራስ ዳሸን ተራራ ይይዛል።',
      'ለዋልያ አይቤክስ፣ ለጭላዳ ዝንጀሮና ለቀይ ቀበሮ መጠለያ ነው።',
      'ከበርካታ ኪሎ ሜትሮች ርቀት የሚታይ አስደናቂ የተፈጥሮ ውበት አለው።',
    ],
    accentColor: '#0F766E',
  },
  {
    id: 'tis_abay',
    name: 'Blue Nile Falls',
    amharicName: 'ጥስ አባይ',
    region: 'Near Bahir Dar, Amhara',
    amharicRegion: 'ባሕር ዳር አቅራቢያ፣ አማራ',
    era: 'Natural Wonder',
    amharicEra: 'የተፈጥሮ ድንቅ',
    imageUrl: '/src/assets/images/site_tis_abay_1797928762129.jpg',
    tagline: 'The thunderous "Great Smoke" cascading out of Lake Tana’s basin.',
    amharicTagline: 'ከጣና ሐይቅ ተነስቶ በኃይል የሚወርድ "ታላቅ ጭስ" የተሰኘ አስደናቂ ፏፏቴ።',
    description:
      'Locally known as Tis Abay ("Great Smoke"), the Blue Nile plunges roughly 42 meters down mossy basalt ledges, throwing shimmering mist clouds and vivid rainbows across a lush emerald gorge.',
    amharicDescription:
      'በአካባቢው "ጥስ አባይ" ተብሎ የሚታወቀው ፏፏቴ 42 ሜትር ያህል ከቁልቁል ሲወርድ የሚፈጥረው ጭጋግና ቀስተደመና አካባቢውን ውብና አረንጓዴ ያደርገዋል።',
    facts: [
      'Historically spanned up to 400 meters wide during the height of the rainy season.',
      'Feeds the Blue Nile, which contributes the majority of water to the main Nile River.',
      'Its constant mist nourishes a miniature rainforest microclimate inside the gorge.',
    ],
    amharicFacts: [
      'በክረምት ወራት ስፋቱ እስከ 400 ሜትር ይደርስ ነበር።',
      'ለዋናው የዓባይ ወንዝ አብዛኛውን የውሃ መጠን የሚያቀርበው የጥቁር ዓባይ አካል ነው።',
      'የሚፈጥረው ጭጋግ በሸለቆው ውስጥ ለምለም ደን እንዲያብብ ያደርጋል።',
    ],
    accentColor: '#0284C7',
  },
  {
    id: 'harar',
    name: 'Harar Jugol',
    amharicName: 'ሐረር ጀጎል',
    region: 'Harar, Eastern Ethiopia',
    amharicRegion: 'ሐረር፣ ምሥራቅ ኢትዮጵያ',
    era: '16th Century Walls',
    amharicEra: 'የ16ኛው ክፍለ ዘመን ግንብ',
    imageUrl: '/src/assets/images/site_harar_1797928762751.jpg',
    tagline: 'Labyrinthine walled city famed for colorful alleys and basketry.',
    amharicTagline: 'በቀለማት ያሸበረቁ መንገዶችና ባህላዊ ስፌቶች የሚታወቅ የታጠረ ጥንታዊ ከተማ።',
    description:
      'Harar Jugol is a living museum of vibrant ochre, cobalt, emerald, and whitewashed courtyards enclosed by 16th-century limestone fortifications. Its narrow lanes bustle with spice markets, carved wooden doors, and woven Adare crafts.',
    amharicDescription:
      'ሐረር ጀጎል በ16ኛው ክፍለ ዘመን በተገነባ ግንብ የተከበበ፣ በሰማያዊ፣ አረንጓዴና ቢጫ ቀለም የተዋቡ ባህላዊ ቤቶችና ጠባብ መንገዶች የሚገኙበት ሕያው ሙዚየም ነው።',
    facts: [
      'Encircled by a historic 3.5-kilometer fortified wall with five ancient gateways.',
      'Houses over 80 mosques and more than 100 shrines within one compact square kilometer.',
      'Celebrated for ornate multi-colored Harari woven baskets displayed inside homes.',
    ],
    amharicFacts: [
      'አምስት ጥንታዊ በሮች ባሉት የ3.5 ኪሎ ሜትር ግንብ የተከበበ ከተማ ነው።',
      'በአንድ ስኩዌር ኪሎ ሜትር ውስጥ ከ80 በላይ መስጊዶችና ከ100 በላይ ጥንታዊ መካነ ቅርሶች ይገኙበታል።',
      'በቤት ውስጥ በሚሰቀሉ ውብና ባለብዙ ቀለም የሐረሪ ቅርጫት ስፌቶች ይታወቃል።',
    ],
    accentColor: '#B45309',
  },
  {
    id: 'danakil',
    name: 'Danakil Depression',
    amharicName: 'ዳናኪል ዝቅተኛ ስፍራ',
    region: 'Afar, Northeastern Ethiopia',
    amharicRegion: 'አፋር፣ ሰሜን ምሥራቅ ኢትዮጵያ',
    era: 'Natural Wonder',
    amharicEra: 'የተፈጥሮ ድንቅ',
    imageUrl: '/src/assets/images/site_danakil_1798138046003.jpg',
    tagline: 'Otherworldly salt flats, sulfur springs, and colorful hydrothermal terraces.',
    amharicTagline: 'በድንጋይ ጨው፣ በሰልፈር ምንጮችና በቀለማት ያሸበረቁ የማዕድን ገንዳዎች የሚታወቅ ዝቅተኛ ስፍራ።',
    description:
      'Set in the Afar Triangle more than 100 meters below sea level, the Danakil Depression is one of the hottest and most geologically active places on Earth. At Dallol, mineral-rich hot springs paint vast neon-yellow, emerald, and terracotta salt formations.',
    amharicDescription:
      'ከባሕር ጠለል በታች ከ100 ሜትር በላይ የሚገኘው የዳናኪል ዝቅተኛ ስፍራ በዓለም ላይ እጅግ ሞቃታማና ልዩ የሆነ የጂኦሎጂ ቦታ ነው። በዳሎል የሚገኙት ፍል ውሃዎች ቢጫ፣ አረንጓዴና ቀይ የጨው ቅርጾችን ይፈጥራሉ።',
    facts: [
      'Drops down to roughly 125 meters below sea level in the East African Rift.',
      'Afar salt caravans have mined and transported slabs of salt across the desert for centuries.',
      'Home to the glowing Dallol hydrothermal fields and the Erta Ale active shield volcano.',
    ],
    amharicFacts: [
      'በምሥራቅ አፍሪካ ስምጥ ሸለቆ ውስጥ ከባሕር ጠለል በታች እስከ 125 ሜትር ዝቅ ይላል።',
      'የአፋር የጨው ቅፍለቶች ለዘመናት ከበረሃው የጨው አሞሌዎችን ሲያጓጉዙ ቆይተዋል።',
      'በቀለማት ያሸበረቁትን የዳሎል ምንጮችና የኤርታሌ እሳተ ገሞራን ይይዛል።',
    ],
    accentColor: '#CA8A04',
  },
  {
    id: 'wonchi',
    name: 'Wonchi Crater Lake',
    amharicName: 'ወንጪ ሐይቅ',
    region: 'Oromia, Central Highlands',
    amharicRegion: 'ኦሮሚያ፣ መካከለኛው ኢትዮጵያ',
    era: 'Natural Heritage',
    amharicEra: 'የተፈጥሮ ቅርስ',
    imageUrl: '/src/assets/images/site_wonchi_1798138046428.jpg',
    tagline: 'Emerald volcanic caldera lake ringed by terraced hills and an island monastery.',
    amharicTagline: 'በአረንጓዴ ተራሮችና በጥንታዊ የደሴት ገዳም የተከበበ ውብ የእሳተ ገሞራ ሐይቅ።',
    description:
      'High in the central highlands between Ambo and Waliso, Wonchi sits inside an ancient volcanic crater at over 3,000 meters elevation. Calm turquoise waters shelter hot springs, waterfalls, hiking paths, and the historic Cherkos monastery island.',
    amharicDescription:
      'በአምቦና በወሊሶ መካከል ከባሕር ጠለል በላይ ከ3,000 ሜትር ከፍታ ላይ የሚገኘው የወንጪ ሐይቅ በጥንታዊ የእሳተ ገሞራ ጎድጓዳ ሥፍራ የተፈጠረ ነው። ፍል ውሃዎችን፣ ፏፏቴዎችንና የወንጪ ቂርቆስ ገዳምን ያካትታል።',
    facts: [
      'Formed inside a volcanic caldera standing roughly 3,380 meters above sea level.',
      'Traditional carved wooden boats ferry visitors to the historic Cherkos island monastery.',
      'Awarded Best Tourism Village recognition for its community-led highland conservation.',
    ],
    amharicFacts: [
      'ከባሕር ጠለል በላይ 3,380 ሜትር ከፍታ ላይ በሚገኝ የእሳተ ገሞራ ጎድጓዳ ሥፍራ ተፈጥሯል።',
      'ባህላዊ የእንጨት ጀልባዎች ጎብኚዎችን ወደ ታሪካዊው የወንጪ ቂርቆስ ገዳም ያሻግራሉ።',
      'በማኅበረሰብ መሪነት በሚካሄደው የተፈጥሮ ጥበቃ በዓለም ምርጥ የቱሪዝም መንደርነት ተሸልሟል።',
    ],
    accentColor: '#0F766E',
  },
];

export function getSiteById(id: string): HistoricalSite {
  return ETHIOPIAN_SITES.find((s) => s.id === id) ?? ETHIOPIAN_SITES[0];
}

export function getDailySite(dateKey: string): HistoricalSite {
  const index = getDayIndex(dateKey) % ETHIOPIAN_SITES.length;
  return ETHIOPIAN_SITES[index];
}

export function getSiteText(site: HistoricalSite, language: Language) {
  if (language === 'am') {
    return {
      name: site.amharicName,
      altName: site.name,
      region: site.amharicRegion,
      era: site.amharicEra,
      tagline: site.amharicTagline,
      description: site.amharicDescription,
      facts: site.amharicFacts,
    };
  }
  return {
    name: site.name,
    altName: site.amharicName,
    region: site.region,
    era: site.era,
    tagline: site.tagline,
    description: site.description,
    facts: site.facts,
  };
}
