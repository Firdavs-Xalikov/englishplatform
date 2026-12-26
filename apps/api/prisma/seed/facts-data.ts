// Seed facts: verified, simple, A0-A1 friendly. Sources are real reference works.
export interface FactSeed {
  slug: string;
  category: string;
  imageUrl?: string;
  source: string;
  translations: {
    lang: string;
    title: string;
    text: string;
    question: string;
    answer: string;
    vocab: { word: string; translation: string }[];
  }[];
}

export const FACTS: FactSeed[] = [
  {
    slug: 'octopus-three-hearts',
    category: 'animals',
    source: 'Smithsonian Ocean / Monterey Bay Aquarium',
    translations: [
      {
        lang: 'en',
        title: 'Octopuses Have Three Hearts!',
        text: 'An octopus has three hearts. Two hearts move blood to its gills. One heart moves blood to its body. When an octopus swims, its main heart stops!',
        question: 'How many hearts does an octopus have?',
        answer: 'Three',
        vocab: [
          { word: 'heart', translation: 'сердце / yurak' },
          { word: 'blood', translation: 'кровь / qon' },
          { word: 'body', translation: 'тело / tana' },
          { word: 'swim', translation: 'плавать / suzmoq' },
        ],
      },
      {
        lang: 'ru',
        title: 'У осьминога три сердца!',
        text: 'У осьминога три сердца. Два сердца гонят кровь к жабрам. Одно сердце гонит кровь по телу. Когда осьминог плавает, главное сердце останавливается!',
        question: 'Сколько сердец у осьминога?',
        answer: 'Три',
        vocab: [
          { word: 'heart', translation: 'сердце' },
          { word: 'blood', translation: 'кровь' },
          { word: 'body', translation: 'тело' },
        ],
      },
      {
        lang: 'uz',
        title: 'Sakkizoyoqning uchta yuragi bor!',
        text: 'Sakkizoyoqning uchta yuragi bor. Ikki yuraq qonni jabralarga haydaydi. Bitta yuraq esa tana bo‘ylab qon haydaydi. Sakkizoyoq suzayotganda asosiy yuragi to‘xtaydi!',
        question: 'Sakkizoyoqning nechta yuragi bor?',
        answer: 'Uchta',
        vocab: [
          { word: 'heart', translation: 'yurak' },
          { word: 'blood', translation: 'qon' },
          { word: 'body', translation: 'tana' },
        ],
      },
    ],
  },
  {
    slug: 'honey-never-spoils',
    category: 'food',
    source: 'National Honey Board / USDA',
    translations: [
      {
        lang: 'en',
        title: 'Honey Never Spoils!',
        text: 'Honey is a special food. It has very little water, so bacteria cannot live in it. Archaeologists found 3,000-year-old honey in Egyptian tombs — and it was still good!',
        question: 'How old was the honey found in Egypt?',
        answer: 'About 3,000 years',
        vocab: [
          { word: 'honey', translation: 'мёд / asal' },
          { word: 'water', translation: 'вода / suv' },
          { word: 'old', translation: 'старый / eski' },
        ],
      },
      {
        lang: 'ru',
        title: 'Мёд не портится!',
        text: 'Мёд — особенная еда. В нём почти нет воды, поэтому бактерии в нём не живут. Археологи нашли мёд возрастом 3000 лет в египетских гробницах — и он был ещё хорош!',
        question: 'Сколько лет мёду, найденному в Египте?',
        answer: 'Около 3000 лет',
        vocab: [{ word: 'honey', translation: 'мёд' }, { word: 'water', translation: 'вода' }],
      },
      {
        lang: 'uz',
        title: 'Asal buzilmaydi!',
        text: 'Asal maxsus ovqat. Unda juda kam suv bor, shuning uchun bakteriyalar unda yashay olmaydi. Arxeologlar Misr maqbaralarida 3000 yillik asal topdi — va u hali ham yaxshi edi!',
        question: 'Misrda topilgan asal nechta yil oldin?',
        answer: 'Taxminan 3000 yil',
        vocab: [{ word: 'honey', translation: 'asal' }, { word: 'water', translation: 'suv' }],
      },
    ],
  },
  {
    slug: 'bananas-berries',
    category: 'food',
    source: 'Botanical Society of America',
    translations: [
      {
        lang: 'en',
        title: 'Botanically, Bananas Are Berries!',
        text: 'A banana grows from one flower with many small flowers. Each small flower makes one banana. Botanists call a fruit with seeds inside "berries" — so bananas are berries!',
        question: 'Are bananas berries?',
        answer: 'Yes!',
        vocab: [
          { word: 'banana', translation: 'банан / banan' },
          { word: 'berry', translation: 'ягода / meva' },
          { word: 'flower', translation: 'цветок / gul' },
        ],
      },
      {
        lang: 'ru',
        title: 'Бананы — это ягоды!',
        text: 'Банан растёт из одного цветка с множеством маленьких цветов. Каждый цветок даёт один банан. Ботаники называют ягодой плод с семенами внутри — поэтому бананы — ягоды!',
        question: 'Бананы — это ягоды?',
        answer: 'Да!',
        vocab: [{ word: 'banana', translation: 'банан' }, { word: 'berry', translation: 'ягода' }],
      },
      {
        lang: 'uz',
        title: 'Botanika bo‘yicha bananlar rezavor meva!',
        text: 'Banan bitta guldan o‘sadi, unda ko‘plab kichik gullar bor. Har bir kichik gul bitta banan beradi. Botanlar ichida urug‘i bor mevalarni rezavor meva deb ataydi — demak, bananlar rezavor meva!',
        question: 'Bananlar rezavor meva mi?',
        answer: 'Ha!',
        vocab: [{ word: 'banana', translation: 'banan' }, { word: 'berry', translation: 'rezavor meva' }],
      },
    ],
  },
  {
    slug: 'sharks-older-than-trees',
    category: 'animals',
    source: 'American Museum of Natural History',
    translations: [
      {
        lang: 'en',
        title: 'Sharks Are Older Than Trees!',
        text: 'Sharks appeared about 450 million years ago. Trees appeared about 350 million years ago. So sharks lived in the ocean long before the first trees grew on land!',
        question: 'Which is older: sharks or trees?',
        answer: 'Sharks',
        vocab: [
          { word: 'shark', translation: 'акула / akula' },
          { word: 'tree', translation: 'дерево / daraxt' },
          { word: 'ocean', translation: 'океан / okean' },
        ],
      },
      {
        lang: 'ru',
        title: 'Акулы старше деревьев!',
        text: 'Акулы появились около 450 миллионов лет назад. Деревья — около 350 миллионов лет назад. Значит, акулы жили в океане задолго до того, как на суше выросли первые деревья!',
        question: 'Что старше: акулы или деревья?',
        answer: 'Акулы',
        vocab: [{ word: 'shark', translation: 'акула' }, { word: 'tree', translation: 'дерево' }],
      },
      {
        lang: 'uz',
        title: 'Akulalar daraxtlardan eskiroq!',
        text: 'Akulalar taxminan 450 million yil oldin paydo bo‘lgan. Daraxtlar esa 350 million yil oldin. Demak, akulalar quruqlikda birinchi daraxtlar o‘sganidan ancha oldin okeanda yashagan!',
        question: 'Nima eskiroq: akulalarmi yoki daraxtlarmi?',
        answer: 'Akulalar',
        vocab: [{ word: 'shark', translation: 'akula' }, { word: 'tree', translation: 'daraxt' }],
      },
    ],
  },
  {
    slug: 'light-speed',
    category: 'science',
    source: 'NASA',
    translations: [
      {
        lang: 'en',
        title: 'Light Is the Fastest Thing!',
        text: 'Light travels at about 300,000 kilometers per second. Nothing in the universe can travel faster than light. Sunlight takes about 8 minutes to reach Earth!',
        question: 'How fast is light?',
        answer: '300,000 km per second',
        vocab: [
          { word: 'light', translation: 'свет / yorug‘lik' },
          { word: 'fast', translation: 'быстрый / tez' },
          { word: 'second', translation: 'секунда / soniya' },
        ],
      },
      {
        lang: 'ru',
        title: 'Свет — самое быстрое!',
        text: 'Свет движется со скоростью около 300 000 километров в секунду. Ничто во Вселенной не может двигаться быстрее света. Солнечный свет доходит до Земли за 8 минут!',
        question: 'Как быстро движется свет?',
        answer: '300 000 км в секунду',
        vocab: [{ word: 'light', translation: 'свет' }, { word: 'fast', translation: 'быстрый' }],
      },
      {
        lang: 'uz',
        title: 'Yorug‘lik eng tez narsa!',
        text: 'Yorug‘lik sekundiga taxminan 300 000 kilometr tezlikda harakatlanadi. Koinotda hech narsa yorug‘likdan tez harakatlanmaydi. Quyosh nuri Yerga 8 daqiqada yetib boradi!',
        question: 'Yorug‘lik qanchalik tez?',
        answer: 'Sekundiga 300 000 km',
        vocab: [{ word: 'light', translation: 'yorug‘lik' }, { word: 'fast', translation: 'tez' }],
      },
    ],
  },
  {
    slug: 'human-body-water',
    category: 'body',
    source: 'Mayo Clinic',
    translations: [
      {
        lang: 'en',
        title: 'Your Body Is Mostly Water!',
        text: 'An adult human body is about 60% water. Your brain is about 75% water. This is why drinking water is so important every day!',
        question: 'How much of your body is water?',
        answer: 'About 60%',
        vocab: [
          { word: 'body', translation: 'тело / tana' },
          { word: 'water', translation: 'вода / suv' },
          { word: 'brain', translation: 'мозг / miya' },
        ],
      },
      {
        lang: 'ru',
        title: 'Твоё тело в основном — вода!',
        text: 'Тело взрослого человека примерно на 60% состоит из воды. Мозг — примерно на 75%. Поэтому пить воду каждый день так важно!',
        question: 'Сколько воды в твоём теле?',
        answer: 'Около 60%',
        vocab: [{ word: 'body', translation: 'тело' }, { word: 'water', translation: 'вода' }],
      },
      {
        lang: 'uz',
        title: 'Taning majority qismi suv!',
        text: 'Voyaga yetgan inson tanasi taxminan 60% suvdan iborat. Miyang taxminan 75% suv. Shuning uchun har kuni suv ichish juda muhim!',
        question: 'Taning qancha qismi suv?',
        answer: 'Taxminan 60%',
        vocab: [{ word: 'body', translation: 'tana' }, { word: 'water', translation: 'suv' }],
      },
    ],
  },
  {
    slug: 'great-wall-visible',
    category: 'geography',
    source: 'NASA Earth Observatory',
    translations: [
      {
        lang: 'en',
        title: 'Can You See the Great Wall from Space?',
        text: 'Many people say the Great Wall of China is visible from space. But astronauts say it is very hard to see with your eyes. You need special cameras!',
        question: 'Is the Great Wall easy to see from space?',
        answer: 'No, it is very hard',
        vocab: [
          { word: 'wall', translation: 'стена / devor' },
          { word: 'space', translation: 'космос / koinot' },
          { word: 'see', translation: 'видеть / ko‘rmoq' },
        ],
      },
      {
        lang: 'ru',
        title: 'Видна ли Великая стена из космоса?',
        text: 'Многие говорят, что Великую Китайскую стену видно из космоса. Но космонавты говорят: её очень трудно разглядеть глазами. Нужны специальные камеры!',
        question: 'Легко ли увидеть Великую стену из космоса?',
        answer: 'Нет, очень трудно',
        vocab: [{ word: 'wall', translation: 'стена' }, { word: 'space', translation: 'космос' }],
      },
      {
        lang: 'uz',
        title: 'Buyuk devor kosmosdan ko‘rinadimi?',
        text: 'Ko‘pchilik Xitoyning Buyuk devorini kosmosdan ko‘rinadi deb o‘ylaydi. Lekin kosmonavtlar uni ko‘z bilan ko‘rish juda qiyin ekanini aytadi. Maxsus kameralar kerak!',
        question: 'Buyuk devorni kosmosdan ko‘rish osonmi?',
        answer: 'Yo‘q, juda qiyin',
        vocab: [{ word: 'wall', translation: 'devor' }, { word: 'space', translation: 'koinot' }],
      },
    ],
  },
  {
    slug: 'sleep-brain',
    category: 'body',
    source: 'National Sleep Foundation',
    translations: [
      {
        lang: 'en',
        title: 'Your Brain Cleans Itself While You Sleep!',
        text: 'When you sleep, your brain washes away waste products. Scientists discovered this "brainwashing" system in 2012. Good sleep helps your memory and your mood!',
        question: 'What does your brain do while you sleep?',
        answer: 'It cleans itself',
        vocab: [
          { word: 'sleep', translation: 'сон / uyqu' },
          { word: 'brain', translation: 'мозг / miya' },
          { word: 'memory', translation: 'память / xotira' },
        ],
      },
      {
        lang: 'ru',
        title: 'Мозг чистит себя во время сна!',
        text: 'Когда ты спишь, мозг вымывает вредные вещества. Учёные открыли эту систему "промывки мозга" в 2012 году. Хороший сон помогает памяти и настроению!',
        question: 'Что делает мозг, пока ты спишь?',
        answer: 'Очищает себя',
        vocab: [{ word: 'sleep', translation: 'сон' }, { word: 'brain', translation: 'мозг' }],
      },
      {
        lang: 'uz',
        title: 'Miya uyqu paytida o‘zini tozalaydi!',
        text: 'Siz uxlayotganingizda miyangiz zararli moddalarni yuvib tashlaydi. Olimlar bu "miya yuvish" tizimini 2012 yilda kashf qildi. Yaxshi uyku xotira va kayfiyatga yordam beradi!',
        question: 'Miya siz uxlaganda nima qiladi?',
        answer: 'O‘zini tozalaydi',
        vocab: [{ word: 'sleep', translation: 'uyqu' }, { word: 'brain', translation: 'miya' }],
      },
    ],
  },
  {
    slug: 'fire-oxygen',
    category: 'science',
    source: 'US Forest Service',
    translations: [
      {
        lang: 'en',
        title: 'Fire Needs Three Things!',
        text: 'Fire needs fuel (wood or gas), heat, and oxygen. Remove one of them and the fire goes out. That is why water stops fire — it cools the fuel.',
        question: 'What does fire need?',
        answer: 'Fuel, heat, and oxygen',
        vocab: [
          { word: 'fire', translation: 'огонь / olov' },
          { word: 'oxygen', translation: 'кислород / kislorod' },
          { word: 'wood', translation: 'дерево / yog‘och' },
        ],
      },
      {
        lang: 'ru',
        title: 'Огню нужны три вещи!',
        text: 'Огню нужны топливо (дерево или газ), тепло и кислород. Убери одно — и огонь погаснет. Поэтому вода тушит огонь: она охлаждает топливо.',
        question: 'Что нужно огню?',
        answer: 'Топливо, тепло и кислород',
        vocab: [{ word: 'fire', translation: 'огонь' }, { word: 'oxygen', translation: 'кислород' }],
      },
      {
        lang: 'uz',
        title: 'Olovga uchta narsa kerak!',
        text: 'Olovga yoqilg‘i (yog‘och yoki gaz), issiqlik va kislorod kerak. bittasini olib tashlasangiz, olov o‘chadi. Shuning uchun suv olovni o‘chiradi — u yoqilg‘ini sovutadi.',
        question: 'Olovga nima kerak?',
        answer: 'Yoqilg‘i, issiqlik va kislorod',
        vocab: [{ word: 'fire', translation: 'olov' }, { word: 'oxygen', translation: 'kislorod' }],
      },
    ],
  },
  {
    slug: 'volcanoes-new-land',
    category: 'geography',
    source: 'USGS',
    translations: [
      {
        lang: 'en',
        title: 'Volcanoes Create New Land!',
        text: 'When a volcano erupts, hot lava flows out and cools into rock. Over thousands of years, this rock builds new islands and mountains. Hawaii is made of volcanoes!',
        question: 'What is Hawaii made of?',
        answer: 'Volcanoes',
        vocab: [
          { word: 'volcano', translation: 'вулкан / vulkan' },
          { word: 'lava', translation: 'лава / lava' },
          { word: 'island', translation: 'остров / oroll' },
        ],
      },
      {
        lang: 'ru',
        title: 'Вулканы создают новую землю!',
        text: 'Когда вулкан извергается, горячая лава вытекает и застывает в камень. За тысячи лет этот камень строит новые острова и горы. Гавайи состоят из вулканов!',
        question: 'Из чего состоят Гавайи?',
        answer: 'Из вулканов',
        vocab: [{ word: 'volcano', translation: 'вулкан' }, { word: 'island', translation: 'остров' }],
      },
      {
        lang: 'uz',
        title: 'Vulkanlar yangi yer yaratadi!',
        text: 'Vulkan otilganda issiq lava oqib chiqib, toshga aylanadi. Minglab yillar davomida bu tosh yangi orollar va tog‘lar quradi. Gawaii vulkanlardan iborat!',
        question: 'Gawaii nimadan iborat?',
        answer: 'Vulkanlardan',
        vocab: [{ word: 'volcano', translation: 'vulkan' }, { word: 'island', translation: 'oroll' }],
      },
    ],
  },
  {
    slug: 'dolphins-sleep',
    category: 'animals',
    source: 'NOAA / Woods Hole Oceanographic Institution',
    translations: [
      {
        lang: 'en',
        title: 'Dolphins Sleep with Half a Brain!',
        text: 'Dolphins cannot fully sleep like humans. One half of the brain sleeps while the other stays awake. This helps them breathe and watch for danger!',
        question: 'How do dolphins sleep?',
        answer: 'With half a brain awake',
        vocab: [
          { word: 'dolphin', translation: 'дельфин / delfin' },
          { word: 'sleep', translation: 'сон / uyqu' },
          { word: 'brain', translation: 'мозг / miya' },
        ],
      },
      {
        lang: 'ru',
        title: 'Дельфины спят половиной мозга!',
        text: 'Дельфины не могут полностью спать как люди. Одна половина мозга спит, а другая бодрствует. Это помогает им дышать и замечать опасность!',
        question: 'Как спят дельфины?',
        answer: 'Половиной мозга бодрствуя',
        vocab: [{ word: 'dolphin', translation: 'дельфин' }, { word: 'sleep', translation: 'сон' }],
      },
      {
        lang: 'uz',
        title: 'Delfinlar miyaning yarmi bilan uxlaydi!',
        text: 'Delfinlar inson kabi to‘liq uyqida bo‘la olmaydi. Miyaning bir yarmi uxlaydi, ikkinchisi esa uxlamaydi. Bu ularga nafas olish va xavfni sezishda yordam beradi!',
        question: 'Delfinlar qanday uxlaydi?',
        answer: 'Miyaning yarmi bilan',
        vocab: [{ word: 'dolphin', translation: 'delfin' }, { word: 'sleep', translation: 'uyqu' }],
      },
    ],
  },
];
