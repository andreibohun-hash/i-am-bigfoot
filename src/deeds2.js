/* src/deeds2.js — глава 2 «Трейлер влогера Чеда» таблицами: точки, камеры, стоянки Чеда, дела, реплики, чат. Без DOM и three.js. Одним объектом для общего кода — BOOK внизу.
   Слова парами [en, ru]. Координаты — договор с местом (DESIGN.md, «Глава 2»): приехало место из Blender — точки spot_* главнее (scene.js). */

export const SPOTS = {
  start: [-11, 0, 8.5], drone: [-9.6, 2.3, 6.9], dummy: [-4.5, 0, 4.5], chad_1: [0.3, 0, 0.6], chad_2: [6.5, 0, 2.5], chad_3: [-6.5, 0, 1], bowl: [4.5, 0.7, 6.8], shower: [11, 0, 1.5], gen: [8.5, 0, -6.5], flood: [-7.6, 1.8, -1.5], shadow: [-10, 0, -1.5], sheet: [-14, 0, -1.5],
  board: [0, 1.65, -6.55], desk: [-3.6, 0.88, -5.5], chair: [-2.2, 0.1, -4.4], selfie: [2.4, 1, -3.85], cam_in: [3.75, 2.6, -3.85], cam_yard: [8, 2.9, 9], cam_back: [11.5, 2.9, -9.5], live: [0.3, 0, -1.9], den: [-15.5, 0, 10], rita: [15.5, 0, 10],
  mon_1: [-3.95, 1.8, -6], mon_2: [-3.95, 1.8, -5.4], mon_3: [-3.95, 1.8, -4.8], mon_4: [-3.95, 1.35, -6], mon_5: [-3.95, 1.35, -5.4], mon_6: [-3.95, 1.35, -4.8],
};
/** Трейлер внутри: x, z, пол; здесь тесно — плечи сносят полки. */
export const ROOM = { x: [-4, 4], z: [-6.6, -3.6], floor: 0.1, top: 2.9 };
/** Где Чед ведёт эфир: точка и куда лицом, градусы (0 — на юг). Кадр — то, что у него ЗА спиной. */
export const STAGES = { 1: { at: 'chad_1', yaw: 0 }, 2: { at: 'chad_2', yaw: -90 }, 3: { at: 'chad_3', yaw: 90 } };
/** К какому делу он встаёт так, чтобы было смешно. Остальное — по кругу. */
export const STAGE_OF = { drone: 1, dummy: 1, wave: 1, ears: 1, shower: 2, gen: 2, shadow: 3, live: 1 };
/** Камеры эфира. Чед — живая, остальные стоят: куда смотрят (градусы) и наклон. half — полкадра, far — докуда видно. */
export const CAMS = { chad: { half: 36, far: 10 }, in: { at: 'cam_in', yaw: -106, pitch: -13, half: 42, far: 9 }, yard: { at: 'cam_yard', yaw: -140, pitch: -8, half: 34, far: 13 }, back: { at: 'cam_back', yaw: -40, pitch: -10, half: 34, far: 9 } };
/** Эфир: с до «BEHIND YOU» на камере Чеда и на стоячей · с: остывает · с этого попал в нарезку · с: режиссёр не дёргает камеру · с: на одном месте Чеда · с между репликами · м: чуть за спиной. */
export const STREAM = { heat: 3, heatCam: 4.5, cool: 5, clip: 0.55, cut: 1.3, stay: 17, talk: 7, behind: 2.1, pose: 0.55, poses: 5 };

export const HIDES = [];
export const PEOPLE = {
  chad: { name: ['Chad', 'Чед'], height: 1.85, voice: 'man', walk: 'strut', home: 'chad_1', face: 'start' },
  rita: { name: ['Ranger Rita', 'Рейнджер Рита'], height: 1.72, voice: 'woman', walk: 'stride', home: 'rita', face: 'chad_1' },
};
export const VOICES = { ricky: ['Ricky', 'Рики'], me: ['You', 'Ты'] };

/** Дела по порядку карточек. say — что Чед говорит в эфир; loud — идёт смотреть. */
export const DEEDS = [
  { id: 'drone', title: ['Swat the drone', 'Сбей дрон'], sub: ['It’s filming YOU', 'Он снимает ТЕБЯ'], owner: 'chad', say: ['Lost the drone, chat. Birds.', 'Дрон потерян, чат. Птицы.'] },
  { id: 'dummy', title: ['Take the dummy’s place', 'Встань вместо чучела'], sub: ['Nobody will notice', 'Никто не заметит'], owner: 'chad', say: ['So realistic. Smells real, too.', 'Как живой. И пахнет как живой.'] },
  { id: 'wave', title: ['Wave to his viewers', 'Помаши его зрителям'], sub: ['Stand in the light of his phone', 'Встань в свет его телефона'], owner: 'chad', say: ['Hi? Hi to you too, chat!', 'Привет? И тебе привет, чат!'] },
  { id: 'board', title: ['Pull the red string', 'Дёрни красную нитку'], sub: ['Evidence board, in the trailer', 'Доска улик в трейлере'], owner: 'chad', say: ['It was ALL connected! Now NOTHING is!', 'Всё было СВЯЗАНО! Теперь — НИЧЕГО!'] },
  { id: 'bowl', title: ['Leave a drool sample', 'Оставь образец слюны'], sub: ['He hid a bowl. Follow the STINK', 'Он спрятал миску. Иди на ВОНЬ'], owner: 'chad', say: ['That’s a GALLON of evidence!', 'Да тут ВЕДРО улик!'] },
  { id: 'ears', title: ['Give Chad bunny ears', 'Поставь Чеду рожки'], sub: ['Watch yourself in the stream', 'Смотри на себя в эфире'], owner: 'chad', say: ['Why are you laughing? I’m SERIOUS.', 'Чего вы ржёте? Я СЕРЬЁЗНО.'] },
  { id: 'selfie', title: ['Pose for 3 hidden cameras', 'Позируй 3 скрытым камерам'], sub: ['Find RED lights. Strike a pose', 'Найди КРАСНЫЕ огоньки и позируй'], owner: 'chad', say: ['Camera six… is that a NOSTRIL?', 'Камера шесть… это что, НОЗДРЯ?'] },
  { id: 'chair', title: ['Spin in his gaming chair', 'Покрутись в его кресле'], sub: ['Mind your shoulders. Or don’t', 'Береги плечи. Или нет'], owner: 'chad', loud: true, say: ['We had a TORNADO. INDOORS.', 'У нас был ТОРНАДО. В КОМНАТЕ.'] },
  { id: 'type', title: ['Type in his chat', 'Напиши в его чат'], sub: ['Big paws, small keys', 'Лапы большие, клавиши маленькие'], owner: 'chad', say: ['Chat, I did NOT write that.', 'Чат, это НЕ Я написал.'] },
  { id: 'shower', title: ['Use his shower', 'Прими его душ'], sub: ['You smell like a bear', 'Ты пахнешь медведем'], owner: 'chad', say: ['Who used ALL my shampoo?!', 'Кто вылил ВЕСЬ мой шампунь?!'] },
  { id: 'gen', title: ['Rev up the generator', 'Разгони генератор'], sub: ['Follow the cable. It hums', 'Иди по кабелю. Он гудит'], owner: 'chad', loud: true, say: ['It eats ELECTRICITY!', 'Он жрёт ЭЛЕКТРИЧЕСТВО!'] },
  { id: 'shadow', title: ['Make a GIANT shadow', 'Покажи ОГРОМНУЮ тень'], sub: ['Stand in the spotlight', 'Встань в луч прожектора'], owner: 'chad', say: ['Chat. It’s TEN METERS tall.', 'Чат. В нём ДЕСЯТЬ МЕТРОВ.'] },
];
export const FINAL = { id: 'live', title: ['Crash his BIG live stream', 'Испорти БОЛЬШОЙ эфир'], sub: ['Stand right behind Chad', 'Встань прямо за Чедом'], owner: 'chad', goal: ['BIG STREAM', 'БОЛЬШОЙ ЭФИР'] };
/** Порядок карточек: шумное и смешное — пораньше, поиски — через одно. */
export const ORDER = ['drone', 'dummy', 'wave', 'shower', 'board', 'gen', 'bowl', 'ears', 'selfie', 'chair', 'type', 'shadow'];

/** Ложные ходы дел «ищи сам»: смешно и тоже платит (по разу). */
export const DECOY = {
  cereal: { deed: 'bowl', at: [2.4, 1, -3.85], tip: [['Those were his CEREAL.', 'Это были его ХЛОПЬЯ.'], ['Now extra slimy', 'Теперь со слизью']], say: ['Mmm. Breakfast is… thick today.', 'М-м. Завтрак сегодня… густой.'] },
  bath: { deed: 'bowl', at: [6.9, 0, 5.2], tip: [['That was his FOOT BATH.', 'Это была его ВАННОЧКА ДЛЯ НОГ.'], ['You made it better', 'Стало даже лучше']], say: ['My foot bath feels SO silky, chat.', 'Ванночка сегодня ШЕЛКОВИСТАЯ, чат.'] },
  plug: { deed: 'gen', at: [-5.4, 0, -2.9], tip: [['That was his PHONE CHARGER.', 'Это была его ЗАРЯДКА.'], ['Two percent left', 'Осталось два процента']], say: ['Two percent?! Nobody panic!', 'Два процента?! Без паники!'] },
};
/** Что Чед рассказывает между делом. По очереди. */
export const TALK = [['Day ninety-one. Still no Bigfoot.', 'День девяносто первый. Бигфута нет.'], ['I have a sixth sense, chat. NOTHING gets past me.', 'У меня шестое чувство. МИМО меня никто не пройдёт.'], ['Smash that button. Any button.', 'Жмите на кнопку. На любую.'], ['My trailer is a fortress. An organized fortress.', 'Мой трейлер — крепость. Идеальный порядок.'], ['Scientists say he’s shy. I say: LAZY.', 'Учёные говорят: он стеснительный. Я говорю: ЛЕНИВЫЙ.'], ['Do I smell wet dog? …That’s the forest, chat.', 'Пахнет мокрой собакой? …Это лес, чат.'], ['If he was here, I’d KNOW.', 'Был бы он тут, я бы ЗНАЛ.'], ['I never look back. That’s my motto.', 'Я никогда не оборачиваюсь. Это мой девиз.']];
/** Обернулся, а там «чучело»: по очереди — что говорит и что с тобой делает. put — что на тебя вешает. */
export const GAGS = [
  { say: ['Chat. That’s just BARRY. My dummy.', 'Чат. Это же БАРРИ. Моё чучело.'], then: ['Hold my jacket, Barry.', 'Подержи куртку, Барри.'], put: 'jacket' },
  { say: ['Barry! …Did I put you HERE?', 'Барри! …Я тебя СЮДА ставил?'], then: ['You need a hat, buddy.', 'Тебе нужна шапка, дружище.'], put: 'hat' },
  { say: ['Wow. He looks even WORSE up close.', 'Ого. Вблизи он ещё СТРАШНЕЕ.'], then: ['Property of Chad. There.', 'Собственность Чеда. Вот так.'], put: 'sticker' },
  { say: ['Barry moves at night. Ha! …Ha.', 'Барри ходит по ночам. Ха! …Ха.'], then: ['Say hi to chat, Barry!', 'Барри, скажи привет чату!'], put: 'glasses' },
  { say: ['My only real friend, chat.', 'Мой единственный друг, чат.'], then: ['*hugs the dummy*', '*обнимает чучело*'], put: null },
];
export const BLAME = [['Just the dummy, chat!', 'Просто чучело, чат!'], ['You guys scare easy.', 'Какие вы пугливые.'], ['Every time! It’s BARRY!', 'Каждый раз! Это БАРРИ!'], ['There is NOTHING behind me. Ever.', 'За мной НИКОГО нет. Никогда.']];
export const LINES = {
  heard: [['What, chat? …Behind ME?', 'Что, чат? …За МНОЙ?'], ['Behind me? Again?', 'За мной? Опять?'], ['Ha-ha. Fine. I’ll look.', 'Ха-ха. Ладно. Смотрю.'], ['CAPS LOCK, chat! What is it?', 'Чего КАПСОМ, чат?']],
  noise: [['Did you HEAR that, chat?!', 'Вы СЛЫШАЛИ, чат?!'], ['That came from BACK THERE.', 'Это ОТТУДА.']],
  see: [['THAT’S NOT BARRY!', 'ЭТО НЕ БАРРИ!'], ['CHAT! CHAT! CHAAAT!', 'ЧАТ! ЧАТ! ЧААААТ!']],
  blurry: [['I GOT HIM! …It’s my thumb.', 'СНЯЛ! …Это мой палец.'], ['Ninety-one days. And it’s a SMUDGE.', 'Девяносто один день. И это ПЯТНО.']],
  sharp: [['In 4K! I can see his PORES!', 'В 4K! Видно ПОРЫ!'], ['FOCUS! I had FOCUS!', 'РЕЗКО! Было РЕЗКО!']],
  empty: [['…That’s Barry.', '…Это Барри.']], bob: [['Hi, Barry.', 'Привет, Барри.']],
  scared: [['AAAH! …That was my STOMACH, chat.', 'ААА! …Это мой ЖИВОТ, чат.'], ['Who ROARED? …The fridge. It’s old.', 'Кто РЫЧИТ? …Холодильник. Старый.']],
  wreck: [['That’s my MERCH!', 'Это мой МЕРЧ!'], ['Windy tonight, chat.', 'Ветрено сегодня, чат.'], ['Everything I own is LOUD.', 'Всё, что у меня есть, ГРЕМИТ.']],
  rita: [['Easy, big fella.', 'Тихо, здоровяк.'], ['Three clear clips? Nap time.', 'Три чётких клипа? Пора баиньки.']],
};
export const HEAD = [['“LOCAL SMUDGE GOES VIRAL”', '«ПЯТНО СТАЛО ЗВЕЗДОЙ»'], ['“EXPERTS SAY: A THUMB”', '«УЧЁНЫЕ: ЭТО ПАЛЕЦ»'], ['“TOO HAIRY TO BE FAKE”', '«СЛИШКОМ ВОЛОСАТО»'], ['“IS IT A RUG?”', '«ЭТО КОВЁР?»'], ['“RUG SPOTTED AGAIN”', '«СНОВА КОВЁР»'], ['“RUG WANTED”', '«РОЗЫСК: КОВЁР»']];
/** Что бигфут печатает: по куску за клавишу. */
export const TYPED = [['BIGFOOT ', 'БИГФУТ '], ['IS ', 'ОЧЕНЬ '], ['NICE. ', 'ХОРОШИЙ. '], ['SEND ', 'ШЛИТЕ '], ['SAU', 'СО'], ['SA', 'СИС'], ['GES', 'КИ'], ['!!1', '!!1']];
/** Кто сидит в чате и что пишет. Пулы по случаю; дела — по своим именам. */
export const NICKS = ['mossy_dan', 'TrailMix', 'grandma_jo', 'xX_Yeti_Xx', 'pinecone42', 'NotABear', 'lil_gary', 'FrogFacts', 'owl_lady', 'sleepy_ken', 'SmudgeFan1', 'Debra'];
export const CHAT = {
  idle: [['first', 'первый'], ['nice trees', 'красивые деревья'], ['day 91 lol', 'день 91 лол'], ['is this live?', 'это прямой эфир?'], ['show the dummy', 'покажи чучело'], ['my dog is watching', 'моя собака смотрит'], ['where snacks', 'где еда'], ['zzz', 'zzz']],
  see: [['wait', 'стоп'], ['what is that', 'что это'], ['uh', 'эм'], ['chad', 'чед'], ['pause', 'пауза'], ['is that a rug', 'это ковёр?'], ['zoom', 'приблизь']],
  behind: [['BEHIND YOU', 'СЗАДИ'], ['CHAD BEHIND YOU', 'ЧЕД, СЗАДИ!'], ['TURN AROUND', 'ОБЕРНИСЬ'], ['BEHIND!!!', 'СЗАДИ!!!'], ['HE IS HUGE', 'ОН ОГРОМНЫЙ']],
  cam: [['LOOK AT THE CAMERA', 'СМОТРИ КАМЕРУ'], ['HE’S IN YOUR STUFF', 'ОН В ТВОИХ ВЕЩАХ'], ['OTHER CAMERA!!!', 'ДРУГАЯ КАМЕРА!!!'], ['CHAD. CHAD. CHAD.', 'ЧЕД. ЧЕД. ЧЕД.']],
  turn: [['FINALLY', 'НАКОНЕЦ-ТО'], ['he looks', 'смотрит'], ['OMG', 'МАМА'], ['dont move', 'не двигайся']],
  dummy: [['oh its the dummy', 'а, это чучело'], ['lol barry', 'лол, барри'], ['BARRY!!', 'БАРРИ!!'], ['same dummy', 'то же чучело'], ['false alarm', 'ложная тревога']],
  pose: [['THE DUMMY MOVED', 'ЧУЧЕЛО ШЕВЕЛИТСЯ'], ['IT MOVED', 'ОНО ДВИНУЛОСЬ'], ['BARRY??', 'БАРРИ??'], ['new pose!!', 'новая поза!!'], ['is nobody seeing this', 'это что, вижу только я']],
  trust: [['just barry', 'просто барри'], ['hi barry', 'привет, барри'], ['barry again lol', 'опять барри лол'], ['barry walks??', 'барри ходит??']],
  dead: [['rip camera', 'прощай, камера'], ['it ate the camera', 'оно съело камеру'], ['static…', 'помехи…']],
  drone: [['THAT FACE', 'ЭТО ЛИЦО'], ['big bird', 'крупная птица'], ['birds have HANDS?', 'у птиц есть РУКИ?']],
  wave: [['HI BIGFOOT', 'ПРИВЕТ, БИГФУТ'], ['he waved at ME', 'он помахал МНЕ'], ['hiii', 'привееет'], ['so polite', 'какой вежливый']],
  board: [['case closed', 'дело закрыто'], ['rip 91 days', 'минус 91 день'], ['the string!!', 'нитка!!']],
  bowl: [['ew', 'фу'], ['EWWW', 'ФУУУ'], ['thats a lot', 'это много'], ['dont touch it chad', 'чед, не трогай']],
  ears: [['LOL', 'ЛОЛ'], ['BUNNY CHAD', 'ЧЕД-ЗАЙКА'], ['hahaha', 'хахаха'], ['best stream ever', 'лучший эфир']],
  selfie: [['NOSTRIL', 'НОЗДРЯ'], ['he found the camera', 'он нашёл камеру'], ['good angle', 'удачный ракурс']],
  chair: [['WHEEEE', 'УИИИИ'], ['he’s having fun', 'ему весело'], ['my chair does that', 'моё так же может']],
  type: [['who is typing??', 'кто печатает??'], ['sending sausages', 'высылаю сосиски'], ['nice guy', 'хороший парень']],
  shower: [['PRIVACY', 'НЕ ПОДГЛЯДЫВАТЬ'], ['fluffy!!', 'пушистый!!'], ['conditioner next', 'теперь бальзам']],
  gen: [['my eyes', 'мои глаза'], ['who paid the bill', 'кто платил за свет'], ['lights out', 'темнота']],
  shadow: [['TEN METERS', 'ДЕСЯТЬ МЕТРОВ'], ['im moving to the city', 'переезжаю в город'], ['nope nope nope', 'нет нет нет']],
  fake: [['FAKE', 'ФЕЙК'], ['nice costume', 'классный костюм'], ['so fake lol', 'такой фейк'], ['0/10 costume', 'костюм 0/10'], ['i can see the zipper', 'вижу молнию'], ['my uncle made one', 'мой дядя такой шил']],
};

/** Глава одним объектом для общих правил (core, play, scene, ui). */
export const BOOK = {
  n: 2, key: 'coreB', place: 'trailer', start: 'start', startYaw: -41, SPOTS, AREA: { x: [-17, 17], z: [-12, 12] }, HIDES, PEOPLE, VOICES, DEEDS, FINAL, ORDER, BLAME, LINES, HEAD, need: 'dummy', intro: 2, lead: 3, nap: 'den', napYaw: -60, DECOY, lamp: 'chad_1', crowd: ['chad'],
  score: { wreckMax: 14, evadeMax: 3, first: 3, blurMax: 1, final: 75 }, hunt: { every: 70, hide: 5, hideFirst: 12, react: 2.9, scan: 3.3 },
};
