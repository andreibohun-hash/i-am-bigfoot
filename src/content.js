/* src/content.js — всё, что можно поправить числом или словом: настройки, точки лагеря, укрытия, люди, дела, реплики. Без DOM и three.js.
   Слова парами [en, ru]. Координаты — договор с местом (DESIGN.md): приехало место из Blender — точки spot_* главнее (scene.js). */

export const CFG = {
  player: { eye: 2.35, radius: 0.45, speed: 4.4, jump: 0.9, climb: 0.5, reach: 3, strength: 90 },
  near: 2.1,           // м: с такого расстояния работает главная кнопка
  goPace: 1,           // доля стика, когда идёт сам
  /** «Играет игрок, а не игра» (правило серии, 01.01.2027). on: false — вернуть прежнее: «Go» всегда, взгляд доводится сам. */
  hands: { on: true, lead: 3, back: 6, short: 1.5, aim: 0.62, combo: 2.6, rage: 6, crowd: 12 },      // дел с «Go» на кнопке · с: стоишь столько — «Go» вернулось · м: тап по метке не доводит · рад: дело под кнопкой, если на него смотришь · с: серия погрома жива · ударов-вещей в серии до «БУЙСТВА» · с: люди ахают не чаще
  idle: 4,             // с: стоишь без дела — светлячки появляются сами
  show: 14,            // с: сколько летят светлячки после нового дела
  score: { deed: 5, per: 4, wreckMax: 25, first: 4, blur: 1, blurMax: 4, evade: 1, evadeMax: 6, mark: 2, nap: 5, final: 95 },      // шкала «Legend», проценты; first — первый размытый снимок каждого автора; final — с этого открыт большой шатёр
  hunt: {
    every: 90,         // с: чаще визитов не бывает — только ругань издалека
    wake: 0.9,         // с: услышал, поднял голову
    hide: 9, hideFirst: 15,      // с: отсчёт на кнопке HIDE; первый раз дольше
    react: 3.4,        // с: ахает над разгромом
    scan: 4.2,         // с: светит вокруг
    see: 0.4,          // с: вылез, пока ищут, — столько до телефона
    post: 2.8,         // с: смотрит, что вышло, и уходит
    rest: 3,           // с: после визита тихо
    strikes: 3,        // чётких снимков до Риты
  },
  cam: {
    person: { beep: 1.7, half: 0.7, light: 0.6 }, growl: { beep: 1.7, half: 0.7, light: 0.45 }, trap: { beep: 1.3, half: 0.9, light: 0.3 }, tripod: { beep: 2.4, half: 0.6, light: 0.55 },      // с: от писка до щелчка; рад: полкадра; свет
    dash: 1.7,         // во столько раз быстрее ходит, пока пищит
    need: 0.45,        // с: в уроке щелчок ждёт, пока столько бежишь
    enough: 0.3,       // с: столько пробежал сам — снимок точно смазан
    lessonMax: 16,     // с: дольше урок не ждёт — щёлкает, снимок всё равно смазан
    bob: 2,            // столько снимков тебя принимают за дядю Боба, потом рубашка рвётся
    again: 26,         // с: один и тот же после рыка снимает не чаще
  },
  growl: { range: 8, cooldown: 3 },
  smash: { reach: 3, angle: 48, take: 7 },      // м, градусов, вещей за удар
  loose: 90,           // столько рассыпанных вещей держим в мире
  drag: { swing: 0.14, pull: 0.16, turn: 0.05, far: 0.16, string: 0.07, idle: 1.1, beat: 0.5 },      // жест, в долях высоты экрана: взмах · рывок · размах тряски до разворота · и без разворота · шаг струн; палец стоит idle с — лапа шевелится сама, раз в beat с
  hold: 0.8,           // с: удержание, чтобы вылезти, пока ищут
};

/** Точки лагеря: [x, y, z]. Имя совпадает со spot_<имя> в месте. */
export const SPOTS = {
  start: [-3.75, 0, 0.7], table: [-1, 0, 0.6], grill: [4.6, 0, -2.6], gary: [5.4, 0, -1.5], fire: [8, 0, 3], chairs: [5, 0, 7], guitar: [12, 0, 3.2],
  tent: [1.5, 0, -9], tent_dale: [8, 0, -12], big: [17, 0, -5], rope: [12.6, 0, -5], shirt: [-5, 0, -7], mud: [-13, 0, -2], outhouse: [-9, 0, 9.5], canoe: [2, 0, 13], bag: [21.5, 0, 3.5],
  flock: [0.9, 0, -6.1], tripod: [17, 0, 11], family: [21.5, 0, 11], trap_1: [-12, 1.5, 4.5], trap_2: [-2, 1.5, 11], trap_3: [12.5, 1.5, -14], cave: [-25, 0, -13], rita: [26, 0, -17], pier: [12.8, 0, 14],
  linda: [9.6, 0, 1.4], josh: [6.2, 0, 4.8], lily: [13.6, 0, -2.8], dale: [6.4, 0, -9.6],
};
/** Фламинго Линды: [x, z, поворот]. */
export const FLOCK = [[-1.7, -5.9, 20], [-0.5, -6.9, -30], [0.9, -6.1, 60], [3, -6.7, 10], [4.3, -5.8, -50]];
/** Камеры-ловушки: куда смотрит объектив (градусы, 0 — на юг, как yaw людей). */
export const TRAPS = [['trap_1', 60], ['trap_2', 150], ['trap_3', 0]];
export const CAMP = { x: [-29, 29], z: [-24, 21], water: 15.5, pier: { x: [12, 13.6], z: [13.5, 21] } };

/** Укрытия: где ноги внутри, куда смотреть, передний план, что говорят, когда не нашли. */
export const HIDES = [
  { id: 'a', at: [-8, 0, -2.5], look: [-1, 0, 0.6], front: 'fir' }, { id: 'b', at: [1, 0, 4.6], look: [5, 0, 1], front: 'fir' }, { id: 'c', at: [13, 0, -0.5], look: [8, 0, 3], front: 'fir' },
  { id: 'd', at: [17.5, 0, 7.8], look: [21, 0, 4], front: 'fir' }, { id: 'e', at: [-5.5, 0, 12], look: [-9, 0, 9.5], front: 'fir' },
  { id: 'f', at: [1.5, 0, -12.2], look: [1.5, 0, 0], eye: 1.9, low: 1.75, tent: true }, { id: 'g', at: [8, 0, -15], look: [8, 0, 0], eye: 1.9, low: 1.75, tent: true },
  { id: 'h', at: [11.5, 0, 7], look: [7, 0, 6], eye: 1.7, low: 1.6, wood: true }, { id: 'i', at: [-15.5, 0, -6], look: [-13, 0, -2], eye: 1.8, rock: true },
];

/** Люди. look — лепная фигура, пока нет модели цеха (people.js). home — чем занят в покое. */
export const PEOPLE = {
  gary: { name: ['Gary', 'Гэри'], height: 1.78, voice: 'man', walk: 'waddle', home: 'gary', face: 'fire' },
  linda: { name: ['Linda', 'Линда'], height: 1.68, voice: 'woman', walk: 'normal', home: 'linda', face: 'fire' },
  josh: { name: ['Josh', 'Джош'], height: 1.6, voice: 'kid', walk: 'shuffle', home: 'josh', face: 'fire' },
  lily: { name: ['Lily', 'Лили'], height: 1.1, voice: 'tiny', walk: 'bouncy', home: 'lily', face: 'fire' },
  dale: { name: ['Dale', 'Дейл'], height: 1.74, voice: 'grumpy', walk: 'sneak', home: 'dale', face: 'table' },
  rita: { name: ['Ranger Rita', 'Рейнджер Рита'], height: 1.72, voice: 'woman', walk: 'stride', home: 'rita', face: 'big' },
};
export const FAMILY = ['gary', 'linda', 'josh', 'lily'];
/** Имя на субтитрах у тех, кого нет среди людей. */
export const VOICES = { ricky: ['Ricky', 'Рики'], me: ['You', 'Ты'] };

/** Дела по порядку карточек. owner — кто находит и говорит say; loud — может прийти с фонариком; snap — увидел и хватается за телефон. */
export const DEEDS = [
  { id: 'table', title: ['Smash the picnic table', 'Снеси стол для пикника'], owner: 'linda', say: ['Gary! Your chair did it AGAIN!', 'Гэри! Твой стул ОПЯТЬ это сделал!'] },
  { id: 'sausage', title: ['Steal Gary’s sausages', 'Стащи сосиски у Гэри'], sub: ['He’s looking the other way', 'Он смотрит в другую сторону'], owner: 'gary', say: ['…There were SIX.', '…Их было ШЕСТЬ.'] },
  { id: 'chairs', title: ['Knock down the chair row', 'Повали ряд стульев'], sub: ['One big swing', 'Один широкий взмах'], owner: 'josh', loud: true, say: ['I sat on ONE! ONE!', 'Я сел на ОДИН! ОДИН!'] },
  { id: 'bag', title: ['Get the bear-proof food bag', 'Достань мешок от медведей'], sub: ['You are not a bear', 'А ты не медведь'], owner: 'gary', snap: true, say: ['It says BEAR-proof!', 'Написано же: ОТ МЕДВЕДЕЙ!'] },
  { id: 'guitar', title: ['Play the guitar', 'Сыграй на гитаре'], owner: 'linda', say: ['Josh, that was beautiful!', 'Джош, это было прекрасно!'] },
  { id: 'tent', title: ['Sit on the green tent', 'Сядь на зелёную палатку'], owner: 'josh', loud: true, say: ['MY ROOM!', 'МОЯ КОМНАТА!'] },
  { id: 'flock', title: ['Launch Linda’s 5 flamingos', 'Запусти 5 фламинго Линды'], sub: ['Swing. Any direction', 'Взмах. В любую сторону'], owner: 'linda', say: ['My FLOCK! They… flew?', 'Моя СТАЯ! Они… улетели?'] },
  { id: 'shirt', title: ['Try on Gary’s shirt', 'Примерь рубашку Гэри'], sub: ['On the clothesline', 'На бельевой верёвке'], owner: 'linda', say: ['Uncle Bob! You need a shave.', 'Дядя Боб! Побрился бы.'] },
  { id: 'mud', title: ['Leave 3 huge footprints', 'Оставь 3 огромных следа'], sub: ['Stomp in the mud', 'Топай по грязи'], owner: 'dale', snap: true, say: ['Size… forty-nine. WIDE.', 'Размер… восемьдесят. ШИРОКИЙ.'] },
  { id: 'outhouse', title: ['Shake the outhouse', 'Потряси туалет'], sub: ['Somebody’s in there', 'Там кто-то есть'], owner: 'dale', loud: true, say: ['It knocked. It KNOCKED!', 'Он постучал. ПОСТУЧАЛ!'] },
  { id: 'traps', title: ['Crunch 3 trail cameras', 'Раздави 3 фотоловушки'], sub: ['Sneak up from behind', 'Подходи сзади'], owner: 'dale', say: ['It ate the EVIDENCE!', 'Оно съело УЛИКИ!'] },
  { id: 'canoe', title: ['Launch the canoe', 'Спусти каноэ на воду'], sub: ['Push!', 'Толкай!'], owner: 'gary', loud: true, say: ['That’s a RENTAL!', 'Оно же ПРОКАТНОЕ!'] },
  { id: 'photobomb', title: ['Ruin the family photo', 'Испорти семейное фото'], sub: ['Run behind them', 'Пробеги за спинами'], owner: 'linda', say: ['Who… is THAT?', 'А это… КТО?'] },
];
export const FINAL = { id: 'big', title: ['Bring down the BIG tent', 'Урони БОЛЬШОЙ шатёр'], sub: ['Pull the main rope', 'Тяни главный канат'], owner: 'gary' };
export const ORDER = DEEDS.map((d) => d.id);
export const deedOf = (id) => (id === FINAL.id ? FINAL : DEEDS.find((d) => d.id === id));

/** Кого винят, когда никого не нашли. По очереди, нарастает. */
export const BLAME = [['Raccoons.', 'Еноты.'], ['BIG raccoons.', 'БОЛЬШИЕ еноты.'], ['Raccoons… with a plan.', 'Еноты… с планом.'], ['It’s the wind, Linda. WIND.', 'Это ветер, Линда. ВЕТЕР.'], ['Okay. Who invited the raccoons?', 'Так. Кто позвал енотов?']];
export const LINES = {
  heard: [['Hello…?', 'Эй…?'], ['What was THAT?', 'Что ЭТО было?'], ['Who’s out there?', 'Кто там?']],
  see: [['Oh my… HOLD STILL!', 'Ой мама… НЕ ДВИГАЙСЯ!'], ['Say CHEESE!', 'Скажи СЫЫЫР!'], ['Nobody will believe this!', 'Мне никто не поверит!']],
  blurry: [['I GOT HIM! …What is it?', 'СНЯЛ! …А что это?'], ['It’s perfect! It’s… a smudge.', 'Идеально! Это… пятно.'], ['My thumb. Again.', 'Опять мой палец.'], ['That could be my mother.', 'Это может быть моя мама.']],
  sharp: [['I GOT HIM! In FOCUS!', 'СНЯЛ! И РЕЗКО!'], ['You can see his NOSTRILS!', 'Видно даже НОЗДРИ!']],
  empty: [['…That’s a stump.', '…Это пень.'], ['Nice bush, though.', 'Зато куст красивый.']],
  bob: [['Oh. Hi, Uncle Bob.', 'А. Привет, дядя Боб.'], ['Bob! Smile!', 'Боб! Улыбочку!']],
  scared: [['AAAH!', 'ААА!'], ['BEAR! No. WORSE!', 'МЕДВЕДЬ! Нет. ХУЖЕ!'], ['MY CAMERA! WHERE’S MY…', 'КАМЕРА! ГДЕ МОЯ…']],
  wreck: [['My STUFF!', 'Мои ВЕЩИ!'], ['Is that a TORNADO?!', 'Это ТОРНАДО?!'], ['Everything is FLYING!', 'Всё ЛЕТАЕТ!'], ['We’re calling a hotel.', 'Звоним в гостиницу.']],
  lily: [['Do it again!', 'Ещё раз!'], ['BIG DOG!', 'БОЛЬШАЯ СОБАКА!'], ['Rawr!', 'Ррр!']],
  tents: [['OCCUPIED!', 'ЗАНЯТО!'], ['I said OCCUPIED!', 'Я сказал: ЗАНЯТО!'], ['Is this an EARTHQUAKE?!', 'Это ЗЕМЛЕТРЯСЕНИЕ?!']],
  inside: [['Is it windy?', 'Там ветер?'], ['It’s the pole, Linda.', 'Это палка, Линда.'], ['GARY. The ceiling is leaving.', 'ГЭРИ. Потолок уходит.'], ['I read the instructions!', 'Я читал инструкцию!']],
  rita: [['Easy, big fella.', 'Тихо, здоровяк.'], ['Three clear photos? Nap time.', 'Три чётких снимка? Пора баиньки.']],
};
/** Подпись под снимком: заголовок для размытых, штамп для чётких. */
export const HEAD = [['“PROOF AT LAST!”', '«НАКОНЕЦ-ТО ДОКАЗАНО!»'], ['“IT’S REAL! (probably)”', '«ОН ЕСТЬ! (наверное)»'], ['“DEFINITELY NOT A BEAR”', '«ТОЧНО НЕ МЕДВЕДЬ»'], ['“EXPERTS SAY: HAIRY”', '«УЧЁНЫЕ: ВОЛОСАТЫЙ»'], ['“STOLE MY SAUSAGE”', '«УКРАЛ МОЮ СОСИСКУ»'], ['“LOCAL SMUDGE FAMOUS”', '«ПЯТНО СТАЛО ЗВЕЗДОЙ»']];
/** Ступени счётчика «Things smashed». */
export const MARKS = [[10, ['Clumsy giant', 'Неуклюжий великан']], [25, ['One-paw hurricane', 'Ураган в одну лапу']], [50, ['Nothing left standing', 'Ничего не устояло']]];
