// Memory techniques for core vocabulary words.
// Keyed by lowercase English word -> [hint EN, hint RU, hint UZ].
// Techniques use visual associations, everyday situations and personal
// connections — no invented etymologies.
export const MEMORY_HINTS: Record<string, [string, string, string]> = {
  // greetings & basics
  hello: [
    'Imagine waving at a friend and saying "Hello!" — the double "l" looks like two waves.',
    'Представь, как машешь другу и говоришь "Hello!" — две буквы l похожи на два взмаха.',
    'Do‘stga qo‘l siltab "Hello!" deying — ikki ta l harfi ikki marta silkitishga o‘xshaydi.',
  ],
  goodbye: [
    'Think "God be with you" — the old meaning of goodbye. Picture someone leaving with a small wave.',
    'Вспомни "God be with you" — старое значение goodbye. Представь, как кто-то уходит и машет.',
    '"God be with you" degan eski ma\'noni eslang — goodbye shundan kelgan. Kimdir ketayotganda qo‘l silkitayotganini tasavvur qiling.',
  ],
  apple: [
    'Picture a red apple with the word APPLE written on it. Connect the English word directly with the image.',
    'Представь красное яблоко со словом APPLE на нём. Свяжи английское слово напрямую с образом.',
    'Qizil olma tasavvur qiling va unda APPLE so‘zi yozilganini tasodiflang. Inglizcha so‘zni bevosita tasvir bilan bog‘lang.',
  ],
  bread: [
    'Bread sounds like "bred" — picture a baker who bred (raised) too many loaves.',
    'Bread звучит как "bred" — представь пекаря, который "вырастил" слишком много буханок.',
    'Bread "bred" kabi eshitiladi — nonvoy tasavvur qiling, u juda ko‘p non pishirdi.',
  ],
  water: [
    'Water starts with "w" like a wave. Picture a glass of water with waves inside.',
    'Water начинается с "w" как волна. Представь стакан воды с волнами внутри.',
    'Water "w" bilan boshlanadi — to‘lqin kabi. Ichida to‘lqinlar bor suv stakanini tasavvur qiling.',
  ],
  hungry: [
    'Imagine opening an empty refrigerator and saying, "I am hungry."',
    'Представь, что открываешь пустой холодильник и говоришь: "I am hungry" (я голоден).',
    'Bo‘sh muzlatgichni ochib "I am hungry" (men ochman) deyapsiz deb tasavvur qiling.',
  ],
  house: [
    'House has "h" at the start like a roof peak. Picture your house with a big H on the door.',
    'House начинается с "h" как конёк крыши. Представь свой дом с большой буквой H на двери.',
    'House "h" bilan boshlanadi — tom cho‘qqisi kabi. Eshikda katta H harfi bor uyni tasavvur qiling.',
  ],
  school: [
    'School contains "cool" — school is a cool place to learn. Picture a cool backpack at school.',
    'В слове school прячется "cool" — школа это классное место. Представь классный рюкзак в школе.',
    'School ichida "cool" so‘zi yashiringan — maktab zo‘r joy. Maktabda salqin ryukzakni tasavvur qiling.',
  ],
  friend: [
    'Friend ends like "end" — a friend is with you to the end. Picture two friends at the end of a road.',
    'Friend оканчивается как "end" — друг остаётся с тобой до конца. Представь двух друзей в конце дороги.',
    'Friend "end" bilan tugaydi — do‘st oxirigacha yoningda bo‘ladi. Yo‘l oxirida ikki do‘stni tasavvur qiling.',
  ],
  family: [
    'Family = "fam" sounds like "mum". Picture your family around mum at dinner.',
    'Family звучит как "fam" — как "mum" (мама). Представь семью за ужином вокруг мамы.',
    'Family "fam" deb eshitiladi — ona kabi. Oila a\'zolarini onasining atrofida kechki ovqat paytida tasavvur qiling.',
  ],
  mother: [
    'Mother starts with "moth-" like a mother moth protecting her babies. Picture a mother moth with babies.',
    'Mother начинается с "moth-" как бабочка-мать, защищающая детёнышей. Представь бабочку-маму с малышами.',
    'Mother "moth-" bilan boshlanadi — bolalarini himoya qiluvchi ona kapalak kabi. Ona kapalak va chaqaloqlarni tasavvur qiling.',
  ],
  father: [
    'Father starts with "fa-" like "family". Picture dad as the head of the family.',
    'Father начинается с "fa-" как "family". Представь папу — главу семьи.',
    'Father "fa-" bilan boshlanadi — "family" kabi. Oila boshlig‘i sifatida otani tasavvur qiling.',
  ],
  dog: [
    'Dog is short — picture a small dog barking "woof! woof!". D-o-g, three letters, three barks.',
    'Dog — короткое слово. Представь маленькую собаку, которая лает "гав! гав!". D-o-g — три буквы, три гавка.',
    'Dog qisqa so‘z — kichik it "vov! vov!" deb hovlayotganini tasavvur qiling. D-o-g — uch harf, uch marta hov.',
  ],
  cat: [
    'Cat starts with "c" — picture a cat saying "meow". C-a-t sounds like "cat" with a soft c.',
    'Cat начинается с "c" — представь кошку, которая говорит "мяу". C-a-t звучит как "cat".',
    'Cat "c" bilan boshlanadi — "miyov" deb meowing qilayotgan mushukni tasavvur qiling.',
  ],
  book: [
  'Book sounds like "book" — picture opening a book and hearing pages flip. B-oo-k, the "oo" is the sound of pages.',
    'Book звучит как "книга" — представь, как открываешь книгу и слышишь шелест страниц.',
    'Book "kitob" kabi eshitiladi — kitobni ochib, sahifalar shovqinini tasavvur qiling.',
  ],
  pen: [
    'Pen is tiny — picture a pen writing on your hand. P-e-n, three letters for a small tool.',
    'Pen — крошечное слово. Представь ручку, пишущую на твоей руке. Три буквы для маленького предмета.',
    'Pen juda kichik so‘z — qo‘lingizda yozayotgan ruchkani tasavvur qiling. Kichik narsa uchun uch harf.',
  ],
  table: [
    'Table starts with "t" like a table top. Picture a table with four legs and a "T" on top.',
    'Table начинается с "t" как столешница. Представь стол с четырьмя ножками и буквой T сверху.',
    'Table "t" bilan boshlanadi — stol usti kabi. To‘rt oyoqli stolni va ustida T harfini tasavvur qiling.',
  ],
  chair: [
    'Chair starts with "ch" — picture sitting on a chair: c-h-a-i-r spells the seat you sit on.',
    'Chair начинается с "ch" как русское "стул". Представь, что сидишь на стуле — c-h-a-i-r.',
    'Chair "ch" bilan boshlanadi — "stul" kabi. Stulda o‘tirayotganingizni tasavvur qiling — c-h-a-i-r.',
  ],
  door: [
    'Door sounds like "door" — picture opening a door to a new room. D-oo-r, the "oo" is the sound of opening.',
    'Door звучит как "дверь" — представь, как открываешь дверь в новую комнату.',
    'Door "esik" kabi eshitiladi — yangi xonaga eshik ochayotganingizni tasavvur qiling.',
  ],
  window: [
    'Window has "win" at the start — picture winning a view through a window. Win-dow.',
    'Window начинается с "win" — представь, что выигрываешь вид из окна. Win-dow.',
    'Window "win" bilan boshlanadi — derazadan g‘alaba qozongan manzarani tasavvur qiling. Win-dow.',
  ],
  money: [
    'Money starts with "mon-" like "month". Picture counting money at the end of the month.',
    'Money начинается с "mon-" как "month" (месяц). Представь, как считаешь деньги в конце месяца.',
    'Money "mon-" bilan boshlanadi — "oy" kabi. Oy oxirida pulni sanayotganingizni tasavvur qiling.',
  ],
  time: [
    'Time is short — picture a clock with the word TIME on its face. T-i-m-e, tick-tock.',
    'Time — короткое слово. Представь часы со словом TIME на циферблате. T-i-m-e, тик-так.',
    'Time qisqa so‘z — ustida TIME yozilgan soatni tasavvur qiling. T-i-m-e, tik-tak.',
  ],
  day: [
    'Day is bright — picture the sun rising for a new day. D-ay sounds like "day" with a smile.',
    'Day — светлое слово. Представь, как солнце встаёт на новый день. D-ay звучит как "день" с улыбкой.',
    'Day yorug‘ so‘z — yangi kun uchun chiqayotgan quyoshni tasavvur qiling. D-ay "kun" kabi eshitiladi.',
  ],
  night: [
    'Night starts with "n" like "noir" (black in French). Picture a dark night with stars.',
    'Night начинается с "n" как "noir" (чёрный по-французски). Представь тёмную ночь со звёздами.',
    'Night "n" bilan boshlanadi — "noir" (qora) kabi. Yulduzli qorong‘u tunni tasavvur qiling.',
  ],
  // verbs
  eat: [
    'Eat sounds like "it" — picture eating it quickly. E-at, three letters, three bites.',
    'Eat звучит как "it" — представь, как быстро съедаешь это. Три буквы, три укуса.',
    'Eat "uni" kabi eshitiladi — tezda yeb qo‘yganingizni tasavvur qiling. Uch harf, uch tishlash.',
  ],
  drink: [
    'Drink starts with "dr" like "drop". Picture drinking a drop of water. Dr-ink.',
    'Drink начинается с "dr" как "drop" (капля). Представь, как пьёшь каплю воды. Dr-ink.',
    'Drink "dr" bilan boshlanadi — "tomchi" kabi. Tomchi suv ichayotganingizni tasavvur qiling. Dr-ink.',
  ],
  sleep: [
    'Sleep starts with "sl" like "slow". Picture sleeping slowly in a bed. Sl-eep.',
    'Sleep начинается с "sl" как "slow" (медленно). Представь, как медленно спишь в кровати. Sl-eep.',
    'Sleep "sl" bilan boshlanadi — "sekin" kabi. To‘shakda sekin uxlayotganingizni tasavvur qiling. Sl-eep.',
  ],
  run: [
    'Run is fast — picture running with the word RUN on your shirt. R-u-n, three letters, three steps.',
    'Run — быстрое слово. Представь, что бежишь с надписью RUN на футболке. Три буквы, три шага.',
    'Run tez so‘z — ustingizda RUN yozilgan holda yugurayotganingizni tasavvur qiling. Uch harf, uch qadam.',
  ],
  walk: [
    'Walk sounds like "walk" — picture walking slowly down a street. W-a-l-k, four steps.',
    'Walk звучит как "гулять" — представь, как медленно идёшь по улице. Четыре буквы, четыре шага.',
    'Walk "yurmoq" kabi eshitiladi — ko‘chada sekin yurayotganingizni tasavvur qiling. To‘rt harf, to‘rt qadam.',
  ],
  read: [
    'Read sounds like "reed" — picture reading a book made of reeds. R-e-a-d.',
    'Read звучит как "reed" (тростник) — представь, что читаешь книгу из тростника. R-e-a-d.',
    'Read "qamish" kabi eshitiladi — qamishdan yasalgan kitobni o‘qayotganingizni tasavvur qiling. R-e-a-d.',
  ],
  write: [
    'Write starts with "wr" — picture writing with a wrench (wr). W-r-i-t-e.',
    'Write начинается с "wr" — представь, что пишешь гаечным ключом (wr). W-r-i-t-e.',
    'Write "wr" bilan boshlanadi — kalit bilan yozayotganingizni tasavvur qiling. W-r-i-t-e.',
  ],
  speak: [
    'Speak starts with "sp" like "speak" — picture speaking into a microphone. Sp-e-a-k.',
    'Speak начинается с "sp" — представь, что говоришь в микрофон. Sp-e-a-k.',
    'Speak "sp" bilan boshlanadi — mikrofonga gapirayotganingizni tasavvur qiling. Sp-e-a-k.',
  ],
  listen: [
    'Listen starts with "li" like "lip". Picture listening with your lips closed. L-i-s-t-e-n.',
    'Listen начинается с "li" как "lip" (губа). Представь, что слушаешь с закрытыми губами. L-i-s-t-e-n.',
    'Listen "li" bilan boshlanadi — "lip" (lab) kabi. Lablaringizni yopib tinglayotganingizni tasavvur qiling. L-i-s-t-e-n.',
  ],
  buy: [
    'Buy sounds like "by" — picture buying something by the shop. B-u-y.',
    'Buy звучит как "by" — представь, что покупаешь что-то у магазина. B-u-y.',
    'Buy "tomonida" kabi eshitiladi — do‘kon yonida biror narsa sotib olayotganingizni tasavvur qiling. B-u-y.',
  ],
  borrow: [
    'Imagine asking a friend for a pen and returning it after class. Connect "borrow" with temporarily taking something.',
    'Представь, что просишь у друга ручку и возвращаешь её после урока. Свяжи "borrow" с временным взятием вещи.',
    'Do‘stdan ruchka so‘rab, darsdan keyin qaytarayotganingizni tasavvur qiling. "Borrow"ni vaqtincha olish bilan bog‘lang.',
  ],
  // adjectives
  big: [
    'Big is huge — picture a big elephant next to a small mouse. B-i-g, three letters for something large.',
    'Big — огромное слово. Представь большого слона рядом с маленькой мышкой. Три буквы для большого.',
    'Big juda katta so‘z — kichik sichqon yonidagi katta filni tasavvur qiling. Katta narsa uchun uch harf.',
  ],
  small: [
    'Small starts with "sm" like "small" — picture a small ant. S-m-a-l-l.',
    'Small начинается с "sm" — представь маленького муравья. S-m-a-l-l.',
    'Small "sm" bilan boshlanadi — kichik chumolini tasavvur qiling. S-m-a-l-l.',
  ],
  happy: [
    'Happy has "hap" like "happen" — picture happening to be happy. H-a-p-p-y.',
    'Happy содержит "hap" как "happen" — представь, что случилось быть счастливым. H-a-p-p-y.',
    'Happy ichida "hap" bor — "hodisa" kabi. Baxtli bo‘lganingizni tasavvur qiling. H-a-p-p-y.',
  ],
  sad: [
    'Sad is short — picture a sad face with tears. S-a-d, three letters for a feeling.',
    'Sad — короткое слово. Представь грустное лицо со слезами. Три буквы для чувства.',
    'Sad qisqa so‘z — yoshli xafa yuzni tasavvur qiling. His uchun uch harf.',
  ],
  tired: [
    'Tired sounds like "tire" + "d" — picture being tired after a long day. T-i-r-e-d.',
    'Tired звучит как "tire" + "d" — представь усталость после долгого дня. T-i-r-e-d.',
    'Tired "tire" + "d" kabi eshitiladi — uzun kundan keyingi charchoqni tasavvur qiling. T-i-r-e-d.',
  ],
  beautiful: [
    'Beautiful starts with "beau" like "beauty". Picture a beautiful sunset. B-e-a-u-t-i-f-u-l.',
    'Beautiful начинается с "beau" как "beauty". Представь красивый закат. B-e-a-u-t-i-f-u-l.',
    'Beautiful "beau" bilan boshlanadi — "beauty" kabi. Chiroyli quyosh botishini tasavvur qiling. B-e-a-u-t-i-f-u-l.',
  ],
  // places & things
  city: [
    'City starts with "ci" like "city" — picture a busy city with tall buildings. C-i-t-y.',
    'City начинается с "ci" — представь оживлённый город с высокими зданиями. C-i-t-y.',
    'City "ci" bilan boshlanadi — baland binolarga ega gavjum shaharni tasavvur qiling. C-i-t-y.',
  ],
  street: [
    'Street starts with "str" like "street" — picture a street with cars. S-t-r-e-e-t.',
    'Street начинается с "str" — представь улицу с машинами. S-t-r-e-e-t.',
    'Street "str" bilan boshlanadi — mashinalarga ega ko‘chani tasavvur qiling. S-t-r-e-e-t.',
  ],
  car: [
    'Car is short — picture a car driving fast. C-a-r, three letters for a vehicle.',
    'Car — короткое слово. Представь машину, едущую быстро. Три буквы для транспорта.',
    'Car qisqa so‘z — tez harakatlanuvchi mashinani tasavvur qiling. Transport uchun uch harf.',
  ],
  bus: [
    'Bus is tiny — picture a bus with many people inside. B-u-s, three letters for public transport.',
    'Bus — крошечное слово. Представь автобус со множеством людей внутри. Три буквы для общественного транспорта.',
    'Bus juda kichik so‘z — ichida ko‘p odam bo‘lgan avtobusni tasavvur qiling. Jamoat transporti uchun uch harf.',
  ],
  train: [
    'Train starts with "tr" like "track". Picture a train on tracks. T-r-a-i-n.',
    'Train начинается с "tr" как "track" (путь). Представь поезд на путях. T-r-a-i-n.',
    'Train "tr" bilan boshlanadi — "yo‘l" kabi. Relslarda ketayotgan poyezdni tasavvur qiling. T-r-a-i-n.',
  ],
  airport: [
    'Airport = air + port. Picture planes at a port in the air. A-i-r-p-o-r-t.',
    'Airport = air + port (воздушный порт). Представь самолёты в порту в небе. A-i-r-p-o-r-t.',
    'Airport = air + port (havo porti). Osmonda portdagi samolyotlarni tasavvur qiling. A-i-r-p-o-r-t.',
  ],
  hotel: [
    'Hotel starts with "ho" like "home". Picture a hotel as a home away from home. H-o-t-e-l.',
    'Hotel начинается с "ho" как "home" (дом). Представь отель как дом вдали от дома. H-o-t-e-l.',
    'Hotel "ho" bilan boshlanadi — "home" (uy) kabi. Uy kabi mehmonxona tasavvur qiling. H-o-t-e-l.',
  ],
  restaurant: [
    'Restaurant starts with "rest" — picture resting after a good meal. R-e-s-t-a-u-r-a-n-t.',
    'Restaurant начинается с "rest" — представь отдых после хорошей еды. R-e-s-t-a-u-r-a-n-t.',
    'Restaurant "rest" bilan boshlanadi — yaxshi ovqatdan keyingi dam olish kabi. R-e-s-t-a-u-r-a-n-t.',
  ],
  coffee: [
    'Coffee starts with "co" like "cold". Picture a cold coffee in the morning. C-o-f-f-e-e.',
    'Coffee начинается с "co" как "cold" (холодный). Представь холодный кофе утром. C-o-f-f-e-e.',
    'Coffee "co" bilan boshlanadi — "cold" (sovuq) kabi. Ertalabdagi sovuq qahvani tasavvur qiling. C-o-f-f-e-e.',
  ],
  tea: [
    'Tea is tiny — picture a cup of tea with steam. T-e-a, three letters for a drink.',
    'Tea — крошечное слово. Представь чашку чая с паром. Три буквы для напитка.',
    'Tea juda kichik so‘z — bug‘ chiqqan choy stakanini tasavvur qiling. Ichimlik uchun uch harf.',
  ],
  milk: [
    'Milk starts with "mi" like "middle". Picture a glass of milk in the middle of the table. M-i-l-k.',
    'Milk начинается с "mi" как "middle" (середина). Представь стакан молока посреди стола. M-i-l-k.',
    'Milk "mi" bilan boshlanadi — "middle" (o‘rta) kabi. Stol o‘rtasidagi sut stakanini tasavvur qiling. M-i-l-k.',
  ],
  // more verbs & concepts
  want: [
    'Want sounds like "want" — picture wanting something badly. W-a-n-t.',
    'Want звучит как "хотеть" — представь, что очень чего-то хочешь. W-a-n-t.',
    'Want "xohlamoq" kabi eshitiladi — biror narsani juda xohlayotganingizni tasavvur qiling. W-a-n-t.',
  ],
  need: [
    'Need starts with "ne" like "new". Picture needing something new. N-e-e-d.',
    'Need начинается с "ne" как "new" (новый). Представь, что тебе нужно что-то новое. N-e-e-d.',
    'Need "ne" bilan boshlanadi — "new" (yangi) kabi. Yangi biror narsa kerakligini tasavvur qiling. N-e-e-d.',
  ],
  like: [
    'Like sounds like "like" — picture liking something with a thumbs up. L-i-k-e.',
    'Like звучит как "нравиться" — представь, что тебе нравится что-то с поднятым большим пальцем. L-i-k-e.',
    'Like "yoqmoq" kabi eshitiladi — bosh barmoqni ko‘tarib biror narsa yoqganingizni tasavvur qiling. L-i-k-e.',
  ],
  love: [
    'Love starts with "lo" like "long". Picture loving someone for a long time. L-o-v-e.',
    'Love начинается с "lo" как "long" (долгий). Представь, что любишь кого-то долгое время. L-o-v-e.',
    'Love "lo" bilan boshlanadi — "long" (uzun) kabi. Biror kishini uzoq vaqtdan beri sevayotganingizni tasavvur qiling. L-o-v-e.',
  ],
  work: [
    'Work starts with "wo" like "world". Picture working in the world. W-o-r-k.',
    'Work начинается с "wo" как "world" (мир). Представь, что работаешь в мире. W-o-r-k.',
    'Work "wo" bilan boshlanadi — "world" (dunyo) kabi. Dunyo bo‘ylab ishlayotganingizni tasavvur qiling. W-o-r-k.',
  ],
  play: [
    'Play starts with "pl" like "play" — picture playing with toys. P-l-a-y.',
    'Play начинается с "pl" — представь, что играешь с игрушками. P-l-a-y.',
    'Play "pl" bilan boshlanadi — o‘yinchoqlar bilan o‘ynayotganingizni tasavvur qiling. P-l-a-y.',
  ],
  watch: [
    'Watch starts with "wa" like "water". Picture watching water flow. W-a-t-c-h.',
    'Watch начинается с "wa" как "water" (вода). Представь, что смотришь, как течёт вода. W-a-t-c-h.',
    'Watch "wa" bilan boshlanadi — "water" (suv) kabi. Oqayotgan suvni tomosha qilayotganingizni tasavvur qiling. W-a-t-c-h.',
  ],
  learn: [
    'Learn starts with "lea" like "leaf". Picture learning like a leaf growing. L-e-a-r-n.',
    'Learn начинается с "lea" как "leaf" (лист). Представь, что учишься как лист, который растёт. L-e-a-r-n.',
    'Learn "lea" bilan boshlanadi — "leaf" (barg) kabi. Barg kabi o‘sayotganingizni o‘rganyotganingizni tasavvur qiling. L-e-a-r-n.',
  ],
  teach: [
    'Teach starts with "tea" — picture teaching over a cup of tea. T-e-a-c-h.',
    'Teach начинается с "tea" (чай) — представь, что учишь за чашкой чая. T-e-a-c-h.',
    'Teach "tea" bilan boshlanadi — choy stakani ustida o‘rgatayotganingizni tasavvur qiling. T-e-a-c-h.',
  ],
  help: [
    'Help starts with "he" like "hello". Picture helping a friend say hello. H-e-l-p.',
    'Help начинается с "he" как "hello" — представь, что помогаешь другу сказать привет. H-e-l-p.',
    'Help "he" bilan boshlanadi — "hello" kabi. Do‘stga salom aytishda yordam berayotganingizni tasavvur qiling. H-e-l-p.',
  ],
  give: [
    'Give sounds like "give" — picture giving a gift with both hands. G-i-v-e.',
    'Give звучит как "давать" — представь, что даёшь подарок обеими руками. G-i-v-e.',
    'Give "bermoq" kabi eshitiladi — sovg‘ani ikki qo‘l bilan berayotganingizni tasavvur qiling. G-i-v-e.',
  ],
  take: [
    'Take starts with "ta" like "table". Picture taking something from the table. T-a-k-e.',
    'Take начинается с "ta" как "table" (стол) — представь, что берёшь что-то со стола. T-a-k-e.',
    'Take "ta" bilan boshlanadi — "table" (stol) kabi. Stol ustidan biror narsa olayotganingizni tasavvur qiling. T-a-k-e.',
  ],
  // numbers & time
  one: [
    'One looks like a single finger. Picture holding up one finger. O-n-e.',
    'One похожа на один палец. Представь, что показываешь один палец. O-n-e.',
    'One bitta barmoqga o‘xshaydi. Bitta barmoqni ko‘rsatganingizni tasavvur qiling. O-n-e.',
  ],
  two: [
    'Two looks like a swan or number 2. Picture two swans on a lake. T-w-o.',
    'Two похожа на лебедя или цифру 2. Представь двух лебедей на озере. T-w-o.',
    'Two oq qushga yoki 2 raqamiga o‘xshaydi. Ko‘lda ikki oq qushni tasavvur qiling. T-w-o.',
  ],
  three: [
    'Three has "three" letters — picture three candles on a cake. T-h-r-e-e.',
    'Three содержит три буквы "h-r-e" — представь три свечи на торте. T-h-r-e-e.',
    'Three uch harf "h-r-e" ga ega — tortda uchta shamni tasavvur qiling. T-h-r-e-e.',
  ],
  thank: [
    'Thank starts with "th" like "think". Picture thinking of someone and saying thank you. T-h-a-n-k.',
    'Thank начинается с "th" как "think" — представь, что думаешь о ком-то и говоришь спасибо. T-h-a-n-k.',
    'Thank "th" bilan boshlanadi — "think" kabi. Biror kishi haqida o‘ylab, rahmat aytayotganingizni tasavvur qiling. T-h-a-n-k.',
  ],
  please: [
    'Please starts with "plea" like "plead". Picture pleading politely for something. P-l-e-a-s-e.',
    'Please начинается с "plea" как "plead" (умолять) — представь вежливую просьбу. P-l-e-a-s-e.',
    'Please "plea" bilan boshlanadi — "iltimos" kabi. O‘ta odob bilan so‘rayotganingizni tasavvur qiling. P-l-e-a-s-e.',
  ],
  sorry: [
    'Sorry starts with "so" like "so" — picture saying sorry with a small bow. S-o-r-r-y.',
    'Sorry начинается с "so" — представь, что извиняешься с лёгким поклоном. S-o-r-r-y.',
    'Sorry "so" bilan boshlanadi — kichik egilish bilan uzr so‘raganingizni tasavvur qiling. S-o-r-r-y.',
  ],
  yes: [
    'Yes is positive — picture nodding yes with a big smile. Y-e-s.',
    'Yes — положительное слово. Представь, что киваешь "да" с большой улыбкой. Y-e-s.',
    'Yes ijobiy so‘z — katta tabassum bilan "ha" deb bosh egayotganingizni tasavvur qiling. Y-e-s.',
  ],
  no: [
    'No is negative — picture shaking head no. N-o, two letters for a clear refusal.',
    'No — отрицательное слово. Представь, что качаешь головой "нет". Две буквы для чёткого отказа.',
    'No salbiy so‘z — boshni "yo‘q" deb silkityotganingizni tasavvur qiling. Aniqlash uchun ikki harf.',
  ],
};
