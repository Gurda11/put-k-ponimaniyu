/**
 * Complete RU / DE / EN UI localization + Hijri date + Arabic helpers.
 * Strictly UI text only — never invents Quranic translations.
 */

export const LOCALE_MAP = { ru: 'ru-RU', de: 'de-DE', en: 'en-US' };

export const UI = {
  appName: {
    ru: 'Путь к пониманию Корана',
    de: 'Weg zum Verständnis des Korans',
    en: 'Path to Understanding the Quran',
  },
  appNameShort: {
    ru: 'Путь Корана',
    de: 'Koran-Pfad',
    en: 'Quran Path',
  },
  appSubtitle: {
    ru: 'Спокойное изучение слов Корана',
    de: 'Ruhiges Lernen der Koran-Wörter',
    en: 'Calm study of Quranic words',
  },
  greeting: {
    ru: 'السلام عليكم',
    de: 'السلام عليكم',
    en: 'السلام عليكم',
  },
  navHome: { ru: 'Главная', de: 'Start', en: 'Home' },
  navPath: { ru: 'Путь', de: 'Pfad', en: 'Path' },
  navPractice: { ru: 'Практика', de: 'Üben', en: 'Practice' },
  navLibrary: { ru: 'Библиотека', de: 'Bibliothek', en: 'Library' },
  navSettings: { ru: 'Настройки', de: 'Optionen', en: 'Settings' },

  continueBtn: { ru: 'Продолжить', de: 'Weiterlernen', en: 'Continue' },
  startFirstLesson: { ru: 'Начать урок', de: 'Erste Lektion', en: 'Start lesson' },
  startLesson: { ru: 'Новый урок', de: 'Neue Lektion', en: 'New lesson' },
  startReview: { ru: 'Повторить слова', de: 'Wörter wiederholen', en: 'Review words' },
  dueWordsHint: {
    ru: (n) => `${n} ${pluralRu(n, 'слово готово', 'слова готовы', 'слов готовы')} к спокойному повторению`,
    de: (n) => `${n} ${n === 1 ? 'Wort ist' : 'Wörter sind'} bereit zur ruhigen Wiederholung`,
    en: (n) => `${n} ${n === 1 ? 'word is' : 'words are'} ready for calm review`,
  },
  nextLessonHint: {
    ru: (n, lvl) => `Уровень ${lvl} · ${n} новых слов · 4 шага`,
    de: (n, lvl) => `Stufe ${lvl} · ${n} neue Wörter · 4 Schritte`,
    en: (n, lvl) => `Level ${lvl} · ${n} new words · 4 steps`,
  },
  beginnerHint: {
    ru: (done, total) => `Алфавит: изучено ${done} из ${total} букв · затем слова Корана`,
    de: (done, total) => `Alphabet: ${done} von ${total} Buchstaben · danach Koran-Wörter`,
    en: (done, total) => `Alphabet: ${done} of ${total} letters · then Quranic words`,
  },

  daysOnPath: { ru: 'Дней на пути', de: 'Tage auf dem Weg', en: 'Days on the path' },
  coverageLabel: { ru: 'Покрытие текста (по частоте)', de: 'Textabdeckung (nach Häufigkeit)', en: 'Text coverage (by frequency)' },
  learnedEntries: { ru: 'Изучено записей', de: 'Gelernte Einträge', en: 'Learned entries' },
  honestCountShort: {
    ru: (n, total) => `${n.toLocaleString('ru-RU')} из ${total.toLocaleString('ru-RU')} записей таблицы (подсчёт по частям речи; проверенная база — 4 823 слова, словоформ — 18 993)`,
    de: (n, total) => `${n.toLocaleString('de-DE')} von ${total.toLocaleString('de-DE')} Tabelleneinträgen (nach Wortarten; geprüfte Basis: 4.823 Wörter, 18.993 Wortformen)`,
    en: (n, total) => `${n.toLocaleString('en-US')} of ${total.toLocaleString('en-US')} table entries (by part of speech; verified base: 4,823 words, 18,993 word forms)`,
  },
  honestCountCompact: {
    ru: 'Таблица: 5 086 записей по частям речи · база: 4 823 слова · словоформ: 18 993',
    de: 'Tabelle: 5.086 Einträge nach Wortarten · Basis: 4.823 Wörter · 18.993 Formen',
    en: 'Table: 5,086 entries by part of speech · base: 4,823 words · 18,993 forms',
  },

  dailyGuidance: { ru: 'Наставление дня', de: 'Impuls des Tages', en: 'Daily guidance' },
  dailyGuidanceSub: { ru: 'Проверенный аят перед учёбой', de: 'Geprüfter Vers vor dem Lernen', en: 'Verified verse before study' },
  anotherAyah: { ru: 'Другой', de: 'Anderer', en: 'Another' },

  wordOfDay: { ru: 'Слово дня', de: 'Wort des Tages', en: 'Word of the day' },
  gardenPlantsCount: {
    ru: (n) => `В саду растёт ${n} ${pluralRu(n, 'слово', 'слова', 'слов')}`,
    de: (n) => `Im Garten wachsen ${n} ${n === 1 ? 'Wort' : 'Wörter'}`,
    en: (n) => `${n} ${n === 1 ? 'word' : 'words'} growing in your garden`,
  },
  gardenEmptyHint: {
    ru: 'Первые семена уже ждут в земле',
    de: 'Die ersten Samen warten schon in der Erde',
    en: 'Your first seeds are ready to grow',
  },
  unlockAyahTitle: {
    ru: (ref, n) => `Ещё ${n} ${pluralRu(n, 'слово', 'слова', 'слов')} — и откроется аят ${ref}`,
    de: (ref, n) => `Noch ${n} ${n === 1 ? 'Wort' : 'Wörter'} — dann öffnet sich Vers ${ref}`,
    en: (ref, n) => `${n} more ${n === 1 ? 'word' : 'words'} to unlock verse ${ref}`,
  },
  unlockAyahBtn: { ru: 'Выучить', de: 'Lernen', en: 'Learn' },
  surahGoalLine: {
    ru: (name, have, total) => `${name}: знакомо ${have} из ${total} слов`,
    de: (name, have, total) => `${name}: ${have} von ${total} Wörtern bekannt`,
    en: (name, have, total) => `${name}: ${have} of ${total} words known`,
  },
  openSurahBtn: { ru: 'Открыть суру', de: 'Sure öffnen', en: 'Open surah' },
  sectionsTitle: { ru: 'Разделы', de: 'Bereiche', en: 'Sections' },
  milestonesTitle: { ru: 'Вехи пути', de: 'Meilensteine', en: 'Milestones' },
  weeklyRhythm: { ru: 'Ритм этой недели (без серий и штрафов)', de: 'Rhythmus dieser Woche (ohne Druck)', en: 'This week’s rhythm (no streaks or penalties)' },
  formsBoostHint: {
    ru: (n) => `В Коране встречается в ${n} ${pluralRu(n, 'форме', 'формах', 'формах')}`,
    de: (n) => `Kommt im Koran in ${n} Wortformen vor`,
    en: (n) => `Appears in the Quran in ${n} word forms`,
  },
  understoodNext: { ru: 'Понятно, дальше', de: 'Verstanden, weiter', en: 'Got it, next' },
  gateInsight: {
    ru: (toGate, nextGate) => `До ворот (${nextGate} слов) осталось ${toGate} · 500 частых слов покрывают ~80% текста Корана`,
    de: (toGate, nextGate) => `Noch ${toGate} bis Tor ${nextGate} · 500 häufige Wörter decken ~80% des Textes ab`,
    en: (toGate, nextGate) => `${toGate} words to Gate ${nextGate} · 500 frequent words cover ~80% of the Quran`,
  },

  quickSrs: { ru: 'Повторение', de: 'Wiederholen', en: 'Review' },
  quickDictation: { ru: 'Диктант', de: 'Diktat', en: 'Dictation' },
  quickContext: { ru: 'Контекст', de: 'Kontext', en: 'Context' },
  quickRoots: { ru: 'Корни', de: 'Wurzeln', en: 'Roots' },

  // Lesson 4 steps
  stepNewWords: { ru: 'Новые слова', de: 'Neue Wörter', en: 'New words' },
  stepContext: { ru: 'Контекст', de: 'Kontext', en: 'Context' },
  stepPractice: { ru: 'Практика', de: 'Übung', en: 'Practice' },
  stepReflection: { ru: 'Размышление', de: 'Nachdenken', en: 'Reflection' },
  lessonComplete: { ru: 'Урок завершён', de: 'Lektion abgeschlossen', en: 'Lesson complete' },
  lessonCompleteDesc: {
    ru: (n) => `${n} ${pluralRu(n, 'слово добавлено', 'слова добавлены', 'слов добавлены')} в спокойное повторение. Прогресс сохранён в этом браузере.`,
    de: (n) => `${n} ${n === 1 ? 'Wort wurde' : 'Wörter wurden'} zur ruhigen Wiederholung hinzugefügt. Der Fortschritt ist in diesem Browser gespeichert.`,
    en: (n) => `${n} ${n === 1 ? 'word added' : 'words added'} to calm review. Progress is saved in this browser.`,
  },
  backHome: { ru: 'На главную', de: 'Zur Startseite', en: 'Back home' },
  nextStep: { ru: 'Дальше', de: 'Weiter', en: 'Next' },
  prevStep: { ru: 'Назад', de: 'Zurück', en: 'Back' },
  finishLesson: { ru: 'Завершить урок', de: 'Lektion abschließen', en: 'Finish lesson' },
  close: { ru: 'Закрыть', de: 'Schließen', en: 'Close' },
  wrongAnswerPrefix: { ru: 'Неверно — правильный ответ:', de: 'Nicht ganz — richtig ist:', en: 'Not quite — correct answer:' },
  autoNextCorrect: { ru: '✓ Верно — следующее слово…', de: '✓ Richtig — nächstes Wort…', en: '✓ Correct — next word…' },
  autoNextStep: { ru: '✓ Верно — переходим к размышлению…', de: '✓ Richtig — weiter zum Nachdenken…', en: '✓ Correct — moving to reflection…' },
  retryLaterHint: { ru: 'Повторим это слово в конце шага', de: 'Wir wiederholen dieses Wort am Ende kurz', en: 'We will review this word once more at the end' },
  tapCardReveal: { ru: 'Нажми на карточку, чтобы увидеть значение', de: 'Tippe auf die Karte für die Bedeutung', en: 'Tap the card to reveal the meaning' },
  tapWordListen: { ru: 'Нажми на слово, чтобы послушать', de: 'Tippe auf das Wort zum Anhören', en: 'Tap the word to listen' },
  stayOnAyah: { ru: 'Остаться', de: 'Hier bleiben', en: 'Stay' },
  dictAutoNext: { ru: '✓ Верно! Следующий аят…', de: '✓ Richtig! Nächster Vers…', en: '✓ Correct! Next verse…' },
  nextLetter: { ru: 'Следующая', de: 'Nächster', en: 'Next' },
  lessonExamplesSub: {
    ru: 'Аяты с новыми словами этого урока (прочитай их в контексте):',
    de: 'Verse mit den neuen Wörtern dieser Lektion (im Zusammenhang lesen):',
    en: 'Verified verses containing the new words from this lesson:',
  },

  // Word metadata
  rootLabel: { ru: 'Корень', de: 'Wurzel', en: 'Root' },
  freqLabel: {
    ru: (f) => `встречается ${f.toLocaleString('ru-RU')} ${pluralRu(f, 'раз', 'раза', 'раз')}`,
    de: (f) => `kommt ${f.toLocaleString('de-DE')}-mal vor`,
    en: (f) => `occurs ${f.toLocaleString('en-US')} ${f === 1 ? 'time' : 'times'}`,
  },
  inAyah: { ru: 'Пример из Корана', de: 'Beispiel aus dem Koran', en: 'Example from the Quran' },
  learnedBadge: { ru: 'Изучено', de: 'Gelernt', en: 'Learned' },
  markLearned: { ru: 'Отметить как изученное', de: 'Als gelernt markieren', en: 'Mark as learned' },
  openRootFamily: { ru: 'Семья корня', de: 'Wurzelfamilie', en: 'Root family' },
  noMeaningSource: {
    ru: 'В проверенных исходных данных значения пока нет — поле оставлено пустым.',
    de: 'In den geprüften Quelldaten fehlt diese Bedeutung noch — Feld bewusst leer gelassen.',
    en: 'This meaning is not yet in the verified source data — left empty intentionally.',
  },
  noEnAyahSource: {
    ru: 'Английский перевод этого аята пока отсутствует в проверенном источнике.',
    de: 'Die englische Versübersetzung liegt für diesen Vers noch nicht in den geprüften Daten vor.',
    en: 'Verified English verse translation is not yet included for this ayah — left empty rather than generated.',
  },

  // Audio
  listenHusary: { ru: 'Слушать · Хусари', de: 'Anhören · Husary', en: 'Listen · Husary' },
  pauseAudio: { ru: 'Пауза', de: 'Pause', en: 'Pause' },
  loadingAudio: { ru: 'Загрузка…', de: 'Lädt…', en: 'Loading…' },
  slowSpeed: { ru: '0.75× медленно', de: '0,75× langsam', en: '0.75× slow' },
  normalSpeed: { ru: '1.0× обычно', de: '1,0× normal', en: '1.0× normal' },
  openAudioTab: { ru: 'Открыть MP3', de: 'MP3 öffnen', en: 'Open MP3' },
  listenWord: { ru: 'Слушать слово', de: 'Wort anhören', en: 'Listen to word' },
  listenWordSlow: { ru: 'Медленно', de: 'Langsam', en: 'Slowly' },
  teacherNote: {
    ru: 'Произношение учат с учителем. Озвучка устройства — лишь ориентир; аяты читает чтец Махмуд Халиль аль-Хусари.',
    de: 'Aussprache lernt man mit einem Lehrer. Die Gerätestimme ist nur eine Hilfe; Verse rezitiert Scheich Mahmud Chalil al-Husary.',
    en: 'Pronunciation is learned with a teacher. Device voice is only a rough aid; verses are recited by Sheikh Mahmoud Khalil al-Husary.',
  },
  audioErrorHint: {
    ru: 'Аудиофайл Хусари не загрузился в этом браузере. Проверьте интернет или откройте MP3 напрямую.',
    de: 'Die Husary-Audiodatei konnte hier nicht geladen werden. Internet prüfen oder MP3 direkt öffnen.',
    en: 'Husary audio could not load here. Check your connection or open the MP3 directly.',
  },
  ttsUnavailable: {
    ru: 'Голос устройства недоступен в этом браузере — прочитай слово вслух сам.',
    de: 'Gerätestimme in diesem Browser nicht verfügbar — lies das Wort laut selbst.',
    en: 'Device speech is unavailable in this browser — read the word aloud yourself.',
  },

  // SRS
  srsTitle: { ru: 'Повторение', de: 'Wiederholung', en: 'Review' },
  srsDesc: {
    ru: 'Вспомни значение слова, нажми на карточку и спокойно выбери одну из трёх кнопок. Интервалы подбираются автоматически.',
    de: 'Erinnere dich an die Bedeutung, tippe auf die Karte und wähle ruhig eine der drei Tasten. Die Abstände steuert die App im Hintergrund.',
    en: 'Recall the meaning, tap the card, and calmly choose one of three buttons. Intervals are scheduled silently.',
  },
  srsShowAnswer: { ru: 'Показать значение', de: 'Bedeutung zeigen', en: 'Show meaning' },
  srsDontKnow: { ru: 'Не знаю', de: 'Weiß nicht', en: "Don't know" },
  srsLearning: { ru: 'Изучаю', de: 'Lerne noch', en: 'Learning' },
  srsKnow: { ru: 'Знаю', de: 'Weiß ich', en: 'Know' },
  srsEmpty: {
    ru: 'На сейчас повторять нечего — изученные слова вернутся сами, когда придёт их время.',
    de: 'Gerade steht nichts an — gelernte Wörter kehren von selbst zurück, wenn es Zeit ist.',
    en: 'Nothing due right now — learned words will return calmly when it is time.',
  },
  srsDone: {
    ru: (n) => `Спокойное повторение завершено: пройдено ${n} ${pluralRu(n, 'слово', 'слова', 'слов')}.`,
    de: (n) => `Ruhige Wiederholung beendet: ${n} ${n === 1 ? 'Wort' : 'Wörter'} wiederholt.`,
    en: (n) => `Calm review complete: ${n} ${n === 1 ? 'word' : 'words'} reviewed.`,
  },
  srsPracticeAny: { ru: 'Повторить изученные вне очереди', de: 'Gelernte Wörter frei üben', en: 'Practice learned words anytime' },

  // Dictation
  dictTitle: { ru: 'Диктант по аятам', de: 'Diktat nach Versen', en: 'Verse Dictation' },
  dictDesc: {
    ru: 'Слушай аят в чтении Хусари и определи пропущенное слово: можно выбрать вариант или написать слово по-арабски.',
    de: 'Höre den Vers in der Rezitation von Husary und ergänze das fehlende Wort: auswählen oder auf Arabisch schreiben.',
    en: 'Listen to the verse recited by Husary and complete the missing word: choose an option or write the Arabic word.',
  },
  dictModeChoose: { ru: 'Выбрать слово', de: 'Wort wählen', en: 'Choose word' },
  dictModeWrite: { ru: 'Написать слово', de: 'Wort schreiben', en: 'Write word' },
  dictScopeLearned: { ru: 'Из изученных слов', de: 'Aus gelernten Wörtern', en: 'From learned words' },
  dictScopeTop: { ru: 'Из частых слов', de: 'Aus häufigen Wörtern', en: 'From frequent words' },
  dictInputPlaceholder: {
    ru: 'Напиши арабское слово…',
    de: 'Arabisches Wort…',
    en: 'Type Arabic word…',
  },
  dictCheck: { ru: 'Проверить', de: 'Prüfen', en: 'Check' },
  dictShowHint: { ru: 'Подсказать значение', de: 'Bedeutung zeigen', en: 'Show meaning hint' },
  dictCorrect: { ru: 'Верно! Слово найдено точно.', de: 'Richtig! Das Wort passt genau.', en: 'Correct! Exact match.' },
  dictWrong: { ru: 'Неверно — правильное слово из аята:', de: 'Nicht ganz — richtiges Wort:', en: 'Not quite — correct word:' },
  dictNextAyah: { ru: 'Следующий аят', de: 'Nächster Vers', en: 'Next verse' },

  // Context Reading
  ctxTitle: { ru: 'Чтение в контексте', de: 'Lesen im Kontext', en: 'Reading in Context' },
  ctxDesc: {
    ru: (open, total) => `Показываем только проверенные аяты, где все ключевые слова уже изучены. Открыто: ${open} из ${total}.`,
    de: (open, total) => `Es werden nur geprüfte Verse gezeigt, deren Schlüsselwörter alle gelernt sind. Offen: ${open} von ${total}.`,
    en: (open, total) => `Only verified verses whose key words are all learned are shown. Unlocked: ${open} of ${total}.`,
  },
  ctxNearest: {
    ru: (ref, have, total) => `Ближайший аят — ${ref}: изучено ${have} из ${total} слов.`,
    de: (ref, have, total) => `Nächster Vers — ${ref}: ${have} von ${total} Wörtern gelernt.`,
    en: (ref, have, total) => `Nearest verse — ${ref}: ${have} of ${total} words learned.`,
  },
  ctxNoneInLesson: {
    ru: 'Для текущего набора слов пока нет проверенного короткого аята, где знакомы абсолютно все слова. Мы ничего не подменяем — как только все слова аята будут изучены, он откроется здесь.',
    de: 'Für diese Wortgruppe gibt es noch keinen kurzen geprüften Vers, in dem alle Wörter bekannt sind. Wir erfinden nichts — sobald alle Wörter gelernt sind, öffnet sich der Vers hier.',
    en: 'No verified short verse has all its words covered by your current set yet. We never substitute unverified text — once all words of a verse are learned, it unlocks here.',
  },
  reflectionPrompt: {
    ru: 'Прочитай аят медленно, послушай чтение Хусари и найди в нём знакомые слова. Не торопись — понимание приходит со спокойным постоянством.',
    de: 'Lies den Vers langsam, höre Husary zu und entdecke bekannte Wörter darin. Ohne Eile — Verständnis wächst durch ruhige Beständigkeit.',
    en: 'Read the verse slowly, listen to Husary, and spot the familiar words. Take your time — understanding grows through calm consistency.',
  },

  // Roots
  rootsTitle: { ru: 'Корни и семьи слов', de: 'Wurzeln und Wortfamilien', en: 'Roots & Word Families' },
  rootsDesc: {
    ru: 'Один корень объединяет семью родственных слов Корана. Найди корень или выбери ниже:',
    de: 'Eine Wurzel verbindet eine ganze Wortfamilie im Koran. Suche oder wähle unten:',
    en: 'One root unites a whole family of Quranic words. Search or pick below:',
  },
  rootsSearch: { ru: 'Корень, слово или перевод…', de: 'Wurzel, Wort oder Sinn…', en: 'Root, word, or meaning…' },
  rootsCount: {
    ru: (n) => `Слов этого корня в таблице: ${n}`,
    de: (n) => `Wörter dieser Wurzel in der Tabelle: ${n}`,
    en: (n) => `Words of this root in the table: ${n}`,
  },

  // Path
  pathTitle: { ru: 'Путь обучения', de: 'Lernpfad', en: 'Learning Path' },
  pathChooseTitle: { ru: 'Ты умеешь читать по-арабски?', de: 'Kannst du Arabisch lesen?', en: 'Can you read Arabic?' },
  pathChooseDesc: {
    ru: 'Выбери спокойный маршрут под себя. В любой момент ветку можно сменить — весь прогресс сохранится.',
    de: 'Wähle den passenden Weg. Du kannst jederzeit wechseln — dein gesamter Fortschritt bleibt erhalten.',
    en: 'Choose the path that fits you. You can switch anytime — all progress stays intact.',
  },
  branchReader: { ru: 'Умею читать', de: 'Ich kann lesen', en: 'I can read' },
  branchReaderDesc: {
    ru: 'Сразу к 51 уровню слов Корана по частотности — справа налево.',
    de: 'Direkt zu den 51 Stufen der Koran-Wörter nach Häufigkeit — von rechts nach links.',
    en: 'Go straight to the 51 frequency-ordered levels — flowing right to left.',
  },
  branchBeginner: { ru: 'Не умею читать', de: 'Ich lerne erst lesen', en: 'I am learning to read' },
  branchBeginnerDesc: {
    ru: 'Сначала 29 букв алфавита с формами, слогами и голосом, затем первые суры и слова.',
    de: 'Zuerst 29 Buchstaben mit Formen, Silben und Stimme, dann kurze Suren und Wörter.',
    en: 'Start with 29 letters with forms, syllables, and audio, then short surahs and words.',
  },
  switchBranch: { ru: 'Сменить ветку', de: 'Pfad wechseln', en: 'Switch path' },
  levelLabel: { ru: 'Уровень', de: 'Stufe', en: 'Level' },
  gateLabel: { ru: 'Ворота', de: 'Tor', en: 'Gate' },
  youAreHere: { ru: 'Ты здесь', de: 'Du bist hier', en: 'You are here' },
  rtlSnakeHint: {
    ru: 'Уровни идут змейкой справа налево — как читается арабский текст.',
    de: 'Die Stufen verlaufen schlangenförmig von rechts nach links — wie Arabisch gelesen wird.',
    en: 'Levels wind right-to-left — following Arabic reading direction.',
  },

  // Library tabs
  libDict: { ru: 'Словарь', de: 'Wörter', en: 'Dictionary' },
  libAlphabet: { ru: 'Алфавит', de: 'Alphabet', en: 'Alphabet' },
  libSurahs: { ru: '7 сур', de: '7 Suren', en: '7 Surahs' },
  libTajwid: { ru: 'Таджвид', de: 'Tadschwīd', en: 'Tajwid' },
  libGrammar: { ru: 'Грамматика', de: 'Grammatik', en: 'Grammar' },
  libGarden: { ru: 'Сад', de: 'Garten', en: 'Garden' },

  // Dictionary
  dictSearch: { ru: 'Поиск слова, корня или смысла…', de: 'Wort, Wurzel oder Bedeutung…', en: 'Search word, root, meaning…' },
  dictFormsSearch: {
    ru: (n) => `Поиск среди ${Number(n || 18993).toLocaleString('ru-RU')} словоформ…`,
    de: (n) => `${Number(n || 18993).toLocaleString('de-DE')} Wortformen durchsuchen…`,
    en: (n) => `Search ${Number(n || 18993).toLocaleString('en-US')} word forms…`,
  },
  dictModeLemmas: {
    ru: (n) => `Леммы (${Number(n || 5086).toLocaleString('ru-RU')})`,
    de: (n) => `Lemmata (${Number(n || 5086).toLocaleString('de-DE')})`,
    en: (n) => `Lemmas (${Number(n || 5086).toLocaleString('en-US')})`,
  },
  dictModeForms: {
    ru: (n) => `Словоформы (${Number(n || 18993).toLocaleString('ru-RU')})`,
    de: (n) => `Wortformen (${Number(n || 18993).toLocaleString('de-DE')})`,
    en: (n) => `Word forms (${Number(n || 18993).toLocaleString('en-US')})`,
  },
  wordFormsInQuran: { ru: 'Словоформы в Коране', de: 'Wortformen im Koran', en: 'Word forms in the Quran' },
  lemmaLabel: { ru: 'Лемма', de: 'Lemma', en: 'Lemma' },
  filterAll: { ru: 'Все', de: 'Alle', en: 'All' },
  filterLearned: { ru: 'Изученные', de: 'Gelernt', en: 'Learned' },
  filterUnlearned: { ru: 'Новые', de: 'Neu', en: 'New' },
  allLevels: {
    ru: (max) => `Все уровни (1–${max || 51})`,
    de: (max) => `Alle Stufen (1–${max || 51})`,
    en: (max) => `All levels (1–${max || 51})`,
  },
  nothingFound: { ru: 'По этому запросу ничего не найдено.', de: 'Für diese Suche wurde nichts gefunden.', en: 'Nothing matched this search.' },
  showMore: { ru: 'Показать ещё', de: 'Mehr anzeigen', en: 'Show more' },

  // Alphabet
  alphaTitle: { ru: 'Арабский алфавит · 29 букв', de: 'Arabisches Alphabet · 29 Buchstaben', en: 'Arabic Alphabet · 29 Letters' },
  alphaSub: {
    ru: 'Нажми на букву, чтобы услышать голос, увидеть 4 формы написания и слоги с харакатами.',
    de: 'Tippe auf einen Buchstaben für Stimme, 4 Schreibformen und Silben mit Vokalzeichen.',
    en: 'Tap any letter to hear audio, inspect all 4 positional forms, and practice harakat syllables.',
  },
  formIsolated: { ru: 'Отдельно', de: 'Isoliert', en: 'Isolated' },
  formInitial: { ru: 'Начало', de: 'Anfang', en: 'Initial' },
  formMedial: { ru: 'Середина', de: 'Mitte', en: 'Medial' },
  formFinal: { ru: 'Конец', de: 'Ende', en: 'Final' },
  syllablesLabel: { ru: 'Слоги с харакатами', de: 'Silben mit Vokalzeichen', en: 'Harakat syllables' },
  nonConnectorNote: {
    ru: 'Эта буква не соединяется со следующей буквой слева.',
    de: 'Dieser Buchstabe verbindet sich nicht mit dem nächsten Buchstaben links.',
    en: 'This letter does not connect to the following letter on the left.',
  },
  letterLearned: { ru: 'Буква изучена', de: 'Buchstabe gelernt', en: 'Letter learned' },
  markLetterLearned: { ru: 'Отметить букву изученной', de: 'Buchstabe als gelernt markieren', en: 'Mark letter learned' },

  // Surahs
  surahsTitle: { ru: '7 коротких сур', de: '7 kurze Suren', en: '7 Short Surahs' },
  surahsSub: {
    ru: 'Проверенные тексты с чтением Хусари и разбором слов из словаря.',
    de: 'Geprüfte Texte mit Husary-Rezitation und Wortübersicht aus dem Wörterbuch.',
    en: 'Verified surahs with Husary recitation and vocabulary breakdown.',
  },
  surahWordsInAyah: { ru: 'Слова этого аята в таблице', de: 'Wörter dieses Verses in der Tabelle', en: 'Words from this verse in table' },

  // Tajwid
  tajwidTitle: { ru: 'Таджвид · 13 уроков', de: 'Tadschwīd · 13 Lektionen', en: 'Tajwid · 13 Lessons' },
  tajwidSub: {
    ru: 'Основы правильного чтения Корана. Закрепляй произношение с живым учителем.',
    de: 'Grundlagen der korrekten Koranrezitation. Aussprache immer mit einem Lehrer festigen.',
    en: 'Foundations of Quranic recitation. Always verify pronunciation with a qualified teacher.',
  },
  tajGoal: { ru: 'Цель урока', de: 'Lernziel', en: 'Goal' },
  tajRule: { ru: 'Правило', de: 'Regel', en: 'Rule' },
  tajSteps: { ru: 'Пошагово', de: 'Schritt für Schritt', en: 'Step by step' },
  tajExamples: { ru: 'Примеры из Корана', de: 'Beispiele aus dem Koran', en: 'Quranic examples' },
  tajMistake: { ru: 'Частая ошибка', de: 'Häufiger Fehler', en: 'Common mistake' },
  tajCheck: { ru: 'Самопроверка', de: 'Selbstcheck', en: 'Quick check' },
  markDone: { ru: 'Отметить пройденным', de: 'Als erledigt markieren', en: 'Mark completed' },
  completed: { ru: 'Пройдено', de: 'Abgeschlossen', en: 'Completed' },

  // Grammar
  grammarTitle: { ru: 'Грамматика · 7 основ', de: 'Grammatik · 7 Grundlagen', en: 'Grammar · 7 Foundations' },
  grammarSub: {
    ru: 'Спокойное знакомство со строем арабского языка на примерах проверенных сур.',
    de: 'Ruhiger Einstieg in den Bau der arabischen Sprache anhand geprüfter Suren.',
    en: 'Calm introduction to Arabic sentence and verb structure using verified surah examples.',
  },

  // Garden
  gardenTitle: { ru: 'Мой сад', de: 'Mein Garten', en: 'My Garden' },
  gardenSub: {
    ru: 'Каждое изученное слово растёт спокойно — от семени к плоду по мере повторения, без гонок и таймеров.',
    de: 'Jedes gelernte Wort wächst ruhig — vom Samen zur Frucht durch Wiederholung, ohne Druck und Timer.',
    en: 'Every learned word grows calmly — from seed to fruit through review, without pressure or timers.',
  },
  gardenStages: {
    ru: ['Семя', 'Росток', 'Листья', 'Бутон', 'Цветок', 'Плод'],
    de: ['Samen', 'Keimling', 'Blätter', 'Knospe', 'Blüte', 'Frucht'],
    en: ['Seed', 'Sprout', 'Leaves', 'Bud', 'Blossom', 'Fruit'],
  },

  // Settings
  settingsTitle: { ru: 'Настройки', de: 'Einstellungen', en: 'Settings' },
  secAppearance: { ru: 'Язык и оформление', de: 'Sprache & Darstellung', en: 'Language & Appearance' },
  languageLabel: { ru: 'Язык интерфейса и значений', de: 'Sprache für Oberfläche & Bedeutungen', en: 'Interface & meaning language' },
  themeLabel: { ru: 'Тема', de: 'Farbschema', en: 'Theme' },
  themeDay: { ru: 'Светлая · Песок и Изумруд', de: 'Hell · Sand & Smaragd', en: 'Light · Sand & Emerald' },
  themeNight: { ru: 'Тёмная · Ночной Изумруд', de: 'Dunkel · Nacht-Smaragd', en: 'Dark · Night Emerald' },
  lessonSizeLabel: { ru: 'Слов в одном уроке', de: 'Wörter pro Lektion', en: 'Words per lesson' },
  translitLabel: { ru: 'Показывать транскрипцию', de: 'Umschrift anzeigen', en: 'Show transliteration' },
  onLabel: { ru: 'Вкл', de: 'Ein', en: 'On' },
  offLabel: { ru: 'Выкл', de: 'Aus', en: 'Off' },
  previewBanner: {
    ru: 'Это облегчённое превью для чата (первые 300 слов). Полная версия на 5 086 записей — в файле index.html проекта и на GitHub.',
    de: 'Dies ist eine leichte Chat-Vorschau (erste 300 Wörter). Die Vollversion mit 5.086 Einträgen liegt in index.html im Projekt und auf GitHub.',
    en: 'This is a lightweight chat preview (first 300 words). The full 5,086-entry version is in the project index.html and on GitHub.',
  },
  secStorage: { ru: 'Хранение прогресса', de: 'Fortschrittsspeicher', en: 'Progress Storage' },
  storageHonestNote: {
    ru: 'Твой прогресс сохраняется локально в памяти этого браузера (localStorage) — на твоём устройстве, без серверов и аккаунтов. При очистке данных сайта браузер может стереть его, поэтому ниже можно в любой момент скачать резервную копию.',
    de: 'Dein Fortschritt wird lokal in diesem Browser (localStorage) auf deinem Gerät gespeichert — ohne Server und Konto. Beim Löschen von Websitedaten kann er verloren gehen; unten kannst du jederzeit eine Sicherung speichern.',
    en: 'Your progress is saved locally in this browser (localStorage) on your device — no servers or accounts. Clearing site data may erase it, so you can export a backup file anytime below.',
  },
  storageUnavailable: {
    ru: 'Внимание: этот браузер ограничил localStorage (например, приватный режим). Прогресс работает в текущей сессии — используй экспорт JSON, чтобы сохранить его.',
    de: 'Hinweis: Dieser Browser blockiert localStorage (z. B. Privatmodus). Nutze den JSON-Export, um deinen Fortschritt zu sichern.',
    en: 'Notice: this browser restricts localStorage (e.g. private mode). Use JSON export below to keep a copy of your progress.',
  },
  exportBackup: { ru: 'Скачать резервную копию (.json)', de: 'Sicherung herunterladen (.json)', en: 'Download backup (.json)' },
  importBackup: { ru: 'Восстановить из копии (.json)', de: 'Aus Sicherung wiederherstellen (.json)', en: 'Restore from backup (.json)' },
  backupRestored: { ru: 'Прогресс успешно восстановлен.', de: 'Fortschritt erfolgreich wiederhergestellt.', en: 'Progress restored successfully.' },
  backupInvalid: { ru: 'Файл не похож на резервную копию этого приложения.', de: 'Die Datei ist keine gültige Sicherung dieser App.', en: 'This file is not a valid backup for this app.' },
  resetProgress: { ru: 'Сбросить прогресс', de: 'Fortschritt zurücksetzen', en: 'Reset progress' },
  resetConfirm: {
    ru: 'Точно сбросить весь сохранённый прогресс в этом браузере?',
    de: 'Wirklich den gesamten gespeicherten Fortschritt in diesem Browser löschen?',
    en: 'Are you sure you want to reset all saved progress in this browser?',
  },
  cancel: { ru: 'Отмена', de: 'Abbrechen', en: 'Cancel' },
  confirmReset: { ru: 'Да, сбросить', de: 'Ja, zurücksetzen', en: 'Yes, reset' },

  secSources: { ru: 'Честно о цифрах и источниках', de: 'Ehrlich zu Zahlen & Quellen', en: 'Honest Numbers & Sources' },
  sourcesBody: {
    ru: [
      'Проверенная база слов Корана: 4 823 слова. Учебная таблица содержит 5 086 записей (подсчёт по частям речи / леммам; RU/DE/EN заполнены полностью — 5 086 из 5 086). Все уникальные словоформы Корана в Словаре: 18 993 (покрывают все 77 429 токенов Корана из Quranic Arabic Corpus v0.4).',
      'Перевод аятов на русский: Эльмир Кулиев. Перевод аятов на немецкий: Франк Бубенхайм и Надим Эльяс. Пословные английские значения: Quran.com. Корни, морфология и 18 993 словоформы: Quranic Arabic Corpus v0.4. Чтение аятов: шейх Махмуд Халиль аль-Хусари (EveryAyah).',
      'Что честно оставлено пустым (не выдумано): английские переводы аятов имеются для 33 аятов (7 коротких сур), для остальных 2 963 аятов в таблице английский перевод аята пока отсутствует и не подменяется.',
    ],
    de: [
      'Geprüfte Basis der Koran-Wörter: 4.823 Wörter. Die Lerntabelle enthält 5.086 Einträge nach Wortarten/Lemmata (RU/DE/EN vollständig: 5.086 von 5.086). Im Wörterbuch sind zudem alle 18.993 einzigartigen Wortformen des Korans (77.429 Tokens, Quranic Arabic Corpus v0.4) durchsuchbar.',
      'Russische Versübersetzung: Elmir Kuliev. Deutsche Versübersetzung: Frank Bubenheim & Nadeem Elyas. Englische Wortbedeutungen: Quran.com. Wurzeln, Morphologie & 18.993 Wortformen: Quranic Arabic Corpus v0.4. Rezitation: Scheich Mahmud Chalil al-Husary (EveryAyah).',
      'Bewusst leer gelassen (nicht erfunden): Englische Versübersetzungen liegen für 33 Verse (7 kurze Suren) vor; für die übrigen 2.963 Verse fehlt sie noch.',
    ],
    en: [
      'Verified Quranic word base: 4,823 words. The study table has 5,086 entries by part of speech / lemma (RU/DE/EN complete: 5,086 of 5,086). All 18,993 unique Quranic word forms (77,429 tokens, Quranic Arabic Corpus v0.4) are also searchable in the Dictionary.',
      'Russian verse translation: Elmir Kuliev. German verse translation: Frank Bubenheim & Nadeem Elyas. English word meanings: Quran.com. Roots, morphology & 18,993 word forms: Quranic Arabic Corpus v0.4. Recitation: Sheikh Mahmoud Khalil al-Husary (EveryAyah).',
      'Intentionally left empty (never fabricated): English verse translations are currently verified for 33 ayahs (7 short surahs); the other 2,963 ayahs do not yet have a verified English verse translation.',
    ],
  },
};

export function t(key, lang, ...args) {
  const entry = UI[key];
  if (!entry) return key;
  const val = entry[lang] ?? entry.ru;
  return typeof val === 'function' ? val(...args) : val;
}

export function pluralRu(n, one, few, many) {
  const abs = Math.abs(n) % 100;
  const last = abs % 10;
  if (abs >= 11 && abs <= 19) return many;
  if (last === 1) return one;
  if (last >= 2 && last <= 4) return few;
  return many;
}

/**
 * Clean Hijri date with a single, non-duplicated era suffix (fixes "г. AH г.х.").
 */
export function formatHijriDate(lang, date = new Date()) {
  try {
    const loc = LOCALE_MAP[lang] || 'ru-RU';
    const raw = new Intl.DateTimeFormat(`${loc}-u-ca-islamic-umalqura`, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
    // Strip any duplicate/mixed era markers generated by ICU (e.g. "г. AH", "AH", "г.х.", "n. H.")
    const cleaned = raw
      .replace(/\s*(г\.\s*AH|г\.\s*х\.|AH|A\.H\.|n\.\s*H\.|г\.)\s*/gi, ' ')
      .replace(/\s{2,}/g, ' ')
      .trim();
    if (lang === 'ru') return `${cleaned} г.х.`;
    if (lang === 'de') return `${cleaned} n. H.`;
    return `${cleaned} AH`;
  } catch {
    return '';
  }
}

export function formatSurahAyah(ref, lang) {
  const [s, a] = String(ref || '').split(':');
  if (!s || !a) return String(ref || '');
  if (lang === 'de') return `Sure ${s}, Vers ${a} (${s}:${a})`;
  if (lang === 'en') return `Surah ${s}, verse ${a} (${s}:${a})`;
  return `Сура ${s}, аят ${a} (${s}:${a})`;
}

export function attributionForAyah(lang, hasEn) {
  if (lang === 'ru') return 'Перевод: Кулиев';
  if (lang === 'de') return 'Übersetzung: Bubenheim & Elyas';
  return hasEn ? 'Verified English translation' : '';
}

/**
 * Normalize Arabic text for matching (strips tashkeel/Uthmani marks, unifies alif/ya/ta marbuta).
 */
export function normalizeArabic(str) {
  return String(str || '')
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/[ٱأإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^\u0621-\u064A\s]/g, '')
    .trim();
}

/**
 * Find the exact token index inside an ayah matching a target Arabic word.
 * Fixes the bug where "مِن" matched inside "يُؤۡمِنُونَ".
 * Priority: 1) exact normalized match, 2) prefix+word match (e.g. و/ف/ب/ل/ال + word), 3) suffix/inflected form match.
 */
export function findWordTokenIndex(ayahAr, targetWordAr) {
  const tokens = String(ayahAr || '').split(/\s+/).filter(Boolean);
  const target = normalizeArabic(targetWordAr);
  if (!target || !tokens.length) return -1;

  // 1. Exact normalized token match
  for (let i = 0; i < tokens.length; i++) {
    if (normalizeArabic(tokens[i]) === target) return i;
  }

  // 2. Common Arabic prefixes/proclitics (و، ف، ب، ل، ك، ال، وال، فال، بال، لل) + exact word
  const prefixes = ['و', 'ف', 'ب', 'ل', 'ك', 'ال', 'وال', 'فال', 'بال', 'لل', 'س'];
  for (let i = 0; i < tokens.length; i++) {
    const nt = normalizeArabic(tokens[i]);
    for (const p of prefixes) {
      if (nt === p + target) return i;
    }
  }

  // 3. Token starts with target + attached pronoun suffix (e.g. إِلَيۡكَ for إِلَىٰ, فِيهِ for فِى)
  if (target.length >= 2) {
    for (let i = 0; i < tokens.length; i++) {
      const nt = normalizeArabic(tokens[i]);
      if (nt.startsWith(target) && nt.length <= target.length + 3) return i;
      for (const p of prefixes) {
        if (nt.startsWith(p + target) && nt.length <= p.length + target.length + 3) return i;
      }
    }
  }

  // 4. Root-ish containment only for >= 3-letter content words (never 2-letter particles like مِن!)
  if (target.length >= 3) {
    for (let i = 0; i < tokens.length; i++) {
      if (normalizeArabic(tokens[i]).includes(target)) return i;
    }
  }

  return -1;
}

const RU_MAP = {
  'ا': 'а', 'ب': 'б', 'ت': 'т', 'ث': 'с', 'ج': 'дж', 'ح': 'х', 'خ': 'х',
  'د': 'д', 'ذ': 'з', 'ر': 'р', 'ز': 'з', 'س': 'с', 'ش': 'ш', 'ص': 'с',
  'ض': 'д', 'ط': 'т', 'ظ': 'з', 'ع': '‘', 'غ': 'г', 'ف': 'ф', 'ق': 'к',
  'ك': 'к', 'ل': 'л', 'م': 'м', 'ن': 'н', 'ه': 'х', 'و': 'в', 'ي': 'й',
  'ة': 'а', 'ى': 'а', 'ء': '’', 'أ': 'а', 'إ': 'и', 'آ': 'а', 'ؤ': 'у',
  'ئ': 'и', 'ٱ': 'а', 'ٰ': 'а', 'َ': 'а', 'ِ': 'и', 'ُ': 'у', 'ً': 'ан',
  'ٍ': 'ин', 'ٌ': 'ун',
};

const LAT_MAP = {
  'ا': 'ā', 'ب': 'b', 'ت': 't', 'ث': 'th', 'ج': 'j', 'ح': 'ḥ', 'خ': 'kh',
  'د': 'd', 'ذ': 'dh', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sh', 'ص': 'ṣ',
  'ض': 'ḍ', 'ط': 'ṭ', 'ظ': 'ẓ', 'ع': 'ʿ', 'غ': 'gh', 'ف': 'f', 'ق': 'q',
  'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'و': 'w', 'ي': 'y',
  'ة': 'a', 'ى': 'ā', 'ء': 'ʾ', 'أ': 'a', 'إ': 'i', 'آ': 'ā', 'ؤ': 'u',
  'ئ': 'i', 'ٱ': 'a', 'ٰ': 'ā', 'َ': 'a', 'ِ': 'i', 'ُ': 'u', 'ً': 'an',
  'ٍ': 'in', 'ٌ': 'un',
};

export function transliterateArabic(ar, lang) {
  const map = lang === 'ru' ? RU_MAP : LAT_MAP;
  const chars = Array.from(String(ar || ''));
  let out = '';
  let prev = '';
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const next = chars[i + 1] || '';
    if (ch === 'ّ') {
      const last = out.slice(-2) === 'дж' ? 'дж' : out.slice(-1);
      if (last && !'ауиauiā'.includes(last)) out += last;
      prev = ch;
      continue;
    }
    if ('ْٕ۪ۭٓٔۡۢۖۗۘۙۚۛۜ۟۠ۤۧۨ۫۬ـ'.includes(ch)) {
      prev = ch;
      continue;
    }
    // Leading hamza before a vowel (e.g. ءَامَنَ -> амана, ءَايَة -> айа)
    if (ch === 'ء' && i === 0 && 'َُِ'.includes(next)) {
      prev = ch;
      continue;
    }
    // Alif/alif-wasla carrying damma or kasra (e.g. أُنزِلَ -> унзила)
    if ((ch === 'أ' || ch === 'ٱ') && (next === 'ُ' || next === 'ِ')) {
      prev = ch;
      continue;
    }
    // Skip redundant vowel mark right after hamza-bearing alif/waw/ya (e.g. أَ -> а, إِ -> и, أُ -> у)
    if ((ch === 'َ' && (prev === 'أ' || prev === 'ٱ' || prev === 'آ')) || (ch === 'ِ' && prev === 'إ') || (ch === 'ُ' && prev === 'ؤ')) {
      prev = ch;
      continue;
    }
    if ((ch === 'ا' && prev === 'َ') || (ch === 'و' && prev === 'ُ') || (ch === 'ي' && prev === 'ِ')) {
      prev = ch;
      continue;
    }
    // Dotless ya / alif maqsura
    if (ch === 'ى') {
      if (prev === 'ِ') {
        prev = ch;
        continue;
      }
      if (next === 'ْ' || next === 'ۡ') {
        out += lang === 'ru' ? 'й' : 'y';
        prev = ch;
        continue;
      }
      if (prev === 'َ') {
        prev = ch;
        continue;
      }
      out += map['ى'];
      prev = ch;
      continue;
    }
    // Dagger alif
    if (ch === 'ٰ') {
      if (out.endsWith('а') || out.endsWith('ā')) {
        prev = ch;
        continue;
      }
      if (out.endsWith('a')) {
        if (lang !== 'ru') out = out.slice(0, -1) + 'ā';
        prev = ch;
        continue;
      }
      out += map['ٰ'];
      prev = ch;
      continue;
    }
    // Ta marbuta
    if (ch === 'ة') {
      if (next && 'ًٌٍَُِ'.includes(next)) {
        out += lang === 'ru' ? 'т' : 't';
      } else if (prev !== 'َ') {
        out += map['ة'];
      }
      prev = ch;
      continue;
    }
    if (map[ch] !== undefined) out += map[ch];
    prev = ch;
  }
  return out.replace(/(.)\1\1+/g, '$1$1').replace(/^аа/, 'а');
}

export const GRAMMAR_I18N = [
  {
    ru: ['Именное и глагольное предложение', 'В арабском языке предложение строится иначе, чем в русском: оно может начинаться с имени (подлежащего) или с глагола.'],
    de: ['Nominal- und Verbalsatz', 'Im Arabischen kann ein Satz mit einem Nomen (Nominalsatz) oder mit einem Verb (Verbalsatz) beginnen.'],
    en: ['Nominal and Verbal Sentences', 'In Arabic, a sentence can begin with a noun (nominal sentence) or with a verb (verbal sentence).'],
  },
  {
    ru: ['Идафа (притяжательная связка)', 'Два имени рядом образуют единый смысл: «имя Аллаха», «Господь миров». Первое слово без артикля ال, второе — в родительном падеже.'],
    de: ['Idāfa (Genitivverbindung)', 'Zwei Nomen verbinden sich zu einer Einheit, z. B. „Name Allahs“, „Herr der Welten“. Das erste steht ohne Artikel ال.'],
    en: ['Iḍāfah (Possessive Construct)', 'Two nouns combine into one phrase, e.g. “Name of Allah”, “Lord of the worlds”. The first noun drops ال.'],
  },
  {
    ru: ['Местоимения и слитные окончания', 'Местоимения бывают отдельными («мы», «ты») и слитными — они присоединяются в конец слова («к Тебе», «наш Господь»).'],
    de: ['Pronomen und angehängte Endungen', 'Pronomen stehen allein („wir“, „du“) oder hängen direkt am Wortende („Dir“, „unser Herr“).'],
    en: ['Independent and Attached Pronouns', 'Pronouns can stand alone (“we”, “you”) or attach directly to the end of words (“You”, “our Lord”).'],
  },
  {
    ru: ['Корень из трёх букв', 'Почти каждое арабское слово строится от корня из 3 согласных: меняя огласовки и приставки, корень рождает целую семью родственных слов.'],
    de: ['Dreiradikalige Wortwurzeln', 'Fast jedes arabische Wort entsteht aus 3 Wurzelkonsonanten: über Vokale und Vorsilben wächst daraus eine ganze Wortfamilie.'],
    en: ['Trilateral Roots', 'Most Arabic words grow from a 3-consonant root: shifting vowel patterns and prefixes creates a whole family of related words.'],
  },
  {
    ru: ['Настоящее время глагола', 'У глагола настоящего времени приставка в начале показывает лицо: نَـ («мы»), يَـ («он»), تَـ («ты / она»), أَ («я»).'],
    de: ['Gegenwartsform des Verbs', 'Vorsilben zeigen die Person im Präsens: نَـ („wir“), يَـ („er“), تَـ („du / sie“), أَ („ich“).'],
    en: ['Present Tense Verbs', 'Prefixes mark the subject in present tense: نَـ (“we”), يَـ (“he”), تَـ (“you / she”), أَ (“I”).'],
  },
  {
    ru: ['Прошедшее время глагола', 'В прошедшем времени лицо показывается окончанием в конце глагола — например, ـتَ («ты сделал»), ـوا («они сделали»).'],
    de: ['Vergangenheitsform des Verbs', 'In der Vergangenheit zeigt die Endung am Verb die Person — z. B. ـتَ („du hast …“), ـوا („sie haben …“).'],
    en: ['Past Tense Verbs', 'In past tense, suffixes at the end of the verb show who acted — e.g. ـتَ (“you”), ـوا (“they”).'],
  },
  {
    ru: ['Повелительное наклонение (просьба / приказ)', 'Форма обращения и дуа: «веди нас» (ٱهْدِنَا), «скажи» (قُلْ). В Коране часто звучит и как обращение к человеку, и как молитва к Аллаху.'],
    de: ['Imperativ (Bitte & Aufforderung)', 'Die Form der Anrede und des Bittgebets: „leite uns“ (ٱهْدِنَا), „sprich“ (قُلْ).'],
    en: ['Imperative (Command & Supplication)', 'Used both for instruction and duʿāʾ: “guide us” (ٱهْدِنَا), “say” (قُلْ).'],
  },
];
