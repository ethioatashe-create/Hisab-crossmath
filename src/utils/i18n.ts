import type { Difficulty, Language } from '../types';

export interface Translations {
  brand: string;
  brandShort: string;
  nav: {
    home: string;
    leaderboard: string;
    leaderboardShort: string;
    guide: string;
    guideShort: string;
    settings: string;
  };
  difficulty: Record<Difficulty, string>;
  difficultyBlanks: Record<Difficulty, string>;
  home: {
    dailyChallenge: string;
    heroTitle: (siteName: string) => string;
    heroSubtitle: (region: string) => string;
    playDaily: string;
    replayDaily: string;
    completedNext: (time: string) => string;
    resetsIn: (time: string) => string;
    classicMode: string;
    quickCrossmath: string;
    quickSubtitle: string;
    startGame: (diffLabel: string) => string;
    startNewGame: string;
    resumeGame: string;
    timedPractice: string;
    zenMode: string;
    journeyMode: string;
    nextPhoto: string;
    geezReferenceLink: string;
    geezReferenceSub: string;
  };
  journey: {
    kicker: string;
    title: string;
    subtitle: string;
    stageLabel: (num: string) => string;
    starsProgress: (earned: number, total: number) => string;
    lockedNote: string;
    playStage: string;
    replayStage: string;
    backHome: string;
    nextLandmark: string;
    allComplete: string;
  };
  crossmath: {
    dailyChallenge: string;
    modeTitle: (diffLabel: string) => string;
    filled: string;
    miss: string;
    misses: string;
    helperOn: string;
    pureGeez: string;
    undo: string;
    erase: string;
    clue: string;
    hint: (count: number) => string;
    check: string;
    numberBank: string;
    tapEmpty: string;
    tapNumber: string;
    tapOrDrag: string;
    clearPlacedTiles: string;
    backHome: string;
    openGuide: string;
    muteSound: string;
    unmuteSound: string;
    dismissMessage: string;
    closeGuide: string;
    givenNumber: (n: number) => string;
    placedNumber: (n: number) => string;
    emptyCell: string;
    hundredUnit: string;
    noHintsLeft: string;
    focusSlot: string;
    rowEquation: string;
    columnEquation: string;
    placedIntoSlot: (geez: string, arabic: string) => string;
    equationsNeedAttention: (count: number) => string;
    allGoodRemaining: (count: number) => string;
    guideTitle: string;
    guideIntro: string;
    onesLabel: string;
    tensAndHundred: string;
    victoryKicker: string;
    score: string;
    time: string;
    bonusHints: string;
    recordedNote: string;
    newCrossmath: string;
    homeDashboard: string;
    heartsLabel: (remaining: number, total: number) => string;
    outOfHeartsTitle: string;
    outOfHeartsDesc: string;
    tryAgain: string;
    timedPracticeTitle: string;
    timedVictoryNote: string;
    timesUpTitle: string;
    timesUpDesc: string;
    nextDrill: string;
    timeLeft: string;
    drillsSolved: (count: number) => string;
    pause: string;
    resume: string;
    pausedTitle: string;
    shareCard: string;
    cardSaved: string;
    cardShared: string;
    cardFailed: string;
    drillLevel: (level: number, diffLabel: string) => string;
    pureGeezBonus: string;
    tutorialTitle: string;
    tutorialBody: string;
    gotIt: string;
    zenTitle: string;
    zenStatus: string;
    zenVictoryNote: string;
    zenNoLimits: string;
    challengeFriend: string;
    linkCopied: string;
    notes: string;
    notesActiveHint: string;
    journeyTitle: (siteName: string) => string;
    journeyVictoryNote: string;
  };
  leaderboard: {
    kicker: string;
    title: string;
    subtitle: string;
    gamesWon: string;
    topScore: string;
    fastestSolve: string;
    bestStreak: string;
    tabScores: string;
    tabFastest: string;
    tabDaily: string;
    filterAll: string;
    emptyTitle: string;
    emptyFiltered: string;
    emptyFirst: string;
    playDaily: string;
    daily: string;
    hintsLabel: (n: number) => string;
    badgesTitle: string;
    badgeFirstWin: string;
    badgeStreak3: string;
    badgeStreak7: string;
    badgePureGeez: string;
    badgeFlawless: string;
    badgeMaster: string;
    calendarTitle: string;
    calendarPrev: string;
    calendarNext: string;
    calendarWinsLabel: (count: number) => string;
  };
  guide: {
    kicker: string;
    title: string;
    subtitle: string;
    inputLabel: string;
    geezNumeral: string;
    onesTitle: string;
    tensTitle: string;
    hundredsTitle: string;
    calendarTitle: string;
    calendarToday: string;
    calendarGcToEc: string;
    calendarEcToGc: string;
    calendarYearInput: string;
    calendarMonth: string;
    calendarDay: string;
    calendarDateInput: string;
    calendarTodayBtn: string;
    calendarBeforeNewYear: string;
    calendarAfterNewYear: string;
    calendarResultEc: string;
    calendarResultGc: string;
    calendarLeapNote: (ethYear: number) => string;
    calendarNoteGc: (day: number, startYear: number) => string;
    calendarNoteEc: (day: number, startYear: number, endYear: number) => string;
    quizTitle: string;
    quizGeezToNum: string;
    quizNumToGeez: string;
    quizMixed: string;
    quizStreak: string;
    quizBest: string;
    quizPromptGeez: string;
    quizPromptNum: string;
    quizCorrect: string;
    quizWrong: string;
    quizNext: string;
  };
  settings: {
    kicker: string;
    title: string;
    subtitle: string;
    languageTitle: string;
    languageDesc: string;
    progressTitle: string;
    streak: string;
    hintsLeft: string;
    bestScore: string;
    gamesWon: string;
    last7Days: string;
    quickLinksTitle: string;
    viewLeaderboards: string;
    viewLeaderboardsSub: (wins: number, bestStreak: number) => string;
    profileTitle: string;
    displayNameLabel: string;
    appearanceTitle: string;
    light: string;
    dark: string;
    system: string;
    soundTitle: string;
    customSound: string;
    customSoundDesc: string;
    volume: string;
    test: string;
    haptics: string;
    hapticsDesc: string;
    gameplayTitle: string;
    arabicHelper: string;
    arabicHelperDesc: string;
    autoCheck: string;
    autoCheckDesc: string;
    resetTitle: string;
    resetDesc: string;
    resetButton: string;
    confirmReset: string;
    cancel: string;
    aboutTitle: string;
    aboutDesc: string;
    aboutVersion: string;
    aboutCreator: string;
    close: string;
    soundThemeLabel: string;
    soundKrar: string;
    soundCoffee: string;
    howToPlayTitle: string;
    howToPlaySteps: string[];
    operatorsTitle: string;
    largeText: string;
    highContrast: string;
    homeCaption: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brand: 'Geez Crossmath',
    brandShort: 'Geez Crossmath',
    nav: {
      home: 'Home',
      leaderboard: 'Leaderboard',
      leaderboardShort: 'Ranks',
      guide: "Ge'ez Guide",
      guideShort: "Ge'ez",
      settings: 'Settings',
    },
    difficulty: {
      easy: 'Easy',
      medium: 'Medium',
      hard: 'Expert',
      master: 'Master',
    },
    difficultyBlanks: {
      easy: '4 blanks',
      medium: '7 blanks',
      hard: '8 blanks',
      master: '10 blanks',
    },
    home: {
      dailyChallenge: 'Daily Challenge',
      heroTitle: (siteName) => `Solve in Ge'ez · ${siteName}`,
      heroSubtitle: () =>
        `Complete today's crossmath puzzle in Ge'ez numerals and grow your streak.`,
      playDaily: 'Play Daily',
      replayDaily: 'Replay Daily',
      completedNext: (time) => `Completed · Next puzzle in ${time}`,
      resetsIn: (time) => `Resets in ${time} · +2 bonus hints`,
      classicMode: 'Classic Mode',
      quickCrossmath: 'Quick Crossmath',
      quickSubtitle:
        "Choose a grid size and sharpen your fluency with authentic Ge'ez numerals.",
      startGame: (diffLabel) => `Start ${diffLabel} Game`,
      startNewGame: 'Start New Game',
      resumeGame: 'Resume Game',
      timedPractice: '1-Min Drill',
      zenMode: 'Zen Mode',
      journeyMode: 'Landmark Journey',
      nextPhoto: 'Change background photo',
      geezReferenceLink: "Ge'ez Numerals Guide",
      geezReferenceSub: 'Chart & interactive converter',
    },
    journey: {
      kicker: '8 Ethiopian Landmarks',
      title: 'Landmark Journey',
      subtitle: 'Solve each site to unlock the next destination and collect up to 3 stars.',
      stageLabel: (num) => `Stage ${num}`,
      starsProgress: (earned, total) => `${earned} / ${total} stars`,
      lockedNote: 'Complete the previous landmark to unlock',
      playStage: 'Play Stage',
      replayStage: 'Replay',
      backHome: 'Home',
      nextLandmark: 'Next Landmark',
      allComplete: 'All landmarks completed!',
    },
    crossmath: {
      dailyChallenge: 'Daily Challenge',
      modeTitle: (diffLabel) => `${diffLabel} Crossmath`,
      filled: 'filled',
      miss: 'miss',
      misses: 'misses',
      helperOn: 'Helper On',
      pureGeez: "Pure Ge'ez",
      undo: 'Undo',
      erase: 'Erase',
      clue: 'Clue',
      hint: (count) => `Hint (${count})`,
      check: 'Check',
      numberBank: 'Number Bank',
      tapEmpty: 'Tap an empty cell to place',
      tapNumber: 'Tap a number to fill selected cell',
      tapOrDrag: "Tap or drag a Ge'ez tile",
      clearPlacedTiles: 'Clear placed tiles',
      backHome: 'Back to home',
      openGuide: "Open Ge'ez numeral guide",
      muteSound: 'Mute sound',
      unmuteSound: 'Unmute sound',
      dismissMessage: 'Dismiss message',
      closeGuide: 'Close guide',
      givenNumber: (n) => `Given number ${n}`,
      placedNumber: (n) => `Placed number ${n}, tap to select or clear`,
      emptyCell: 'Empty cell, tap to place a number',
      hundredUnit: "100 (Mi'et)",
      noHintsLeft:
        'No reveal hints left — complete a puzzle or return tomorrow for +3 hints!',
      focusSlot: 'Focus on the highlighted slot to unlock this equation.',
      rowEquation: 'row',
      columnEquation: 'column',
      placedIntoSlot: (geez, arabic) => `Placed ${geez}${arabic} into the highlighted slot.`,
      equationsNeedAttention: (count) =>
        `${count} ${count === 1 ? 'equation needs' : 'equations need'} attention (marked with !).`,
      allGoodRemaining: (count) =>
        `All completed equations look great so far · ${count} ${
          count === 1 ? 'slot' : 'slots'
        } remaining.`,
      guideTitle: "Ge'ez Numerals Quick Guide",
      guideIntro: 'Combine tens + ones directly: e.g.',
      onesLabel: 'Ones (1–9)',
      tensAndHundred: 'Tens (10–90) & Hundred',
      victoryKicker: 'Crossmath Solved!',
      score: 'Score',
      time: 'Time',
      bonusHints: 'Bonus Hints',
      recordedNote: 'Recorded on your personal leaderboard.',
      newCrossmath: 'New Crossmath',
      homeDashboard: 'Home Dashboard',
      heartsLabel: (remaining, total) => `${remaining} of ${total} mistakes left`,
      outOfHeartsTitle: 'Out of Hearts',
      outOfHeartsDesc: 'You reached 3 mistakes. Try again or start a new puzzle.',
      tryAgain: 'Try Again',
      timedPracticeTitle: '1-Min Drill',
      timedVictoryNote: 'Practice mode — daily stats unchanged.',
      timesUpTitle: "Time's Up!",
      timesUpDesc: 'Your 1-minute drill ended. Ready for another round?',
      nextDrill: 'Next Drill',
      timeLeft: 'Left',
      drillsSolved: (count) => `${count} solved`,
      pause: 'Pause',
      resume: 'Resume',
      pausedTitle: 'Paused',
      shareCard: 'Share Card',
      cardSaved: 'Image saved!',
      cardShared: 'Shared!',
      cardFailed: 'Could not create image.',
      drillLevel: (level, diffLabel) => `Lvl ${level} · ${diffLabel}`,
      pureGeezBonus: "+200 Pure Ge'ez Bonus",
      tutorialTitle: 'Quick Tip',
      tutorialBody:
        "Tap a blank slot (or use arrow keys), then place a Ge'ez tile to balance both the row and column equations. Solve without Arabic helper for +200 bonus points!",
      gotIt: 'Got it',
      zenTitle: 'Zen Mode',
      zenStatus: 'Relaxed · No limits',
      zenVictoryNote: 'Zen mode — calm solve, daily stats unchanged.',
      zenNoLimits: 'No timer or hearts',
      challengeFriend: 'Challenge Friend',
      linkCopied: 'Link copied!',
      notes: 'Notes',
      notesActiveHint: 'Tap numbers to toggle draft notes',
      journeyTitle: (siteName) => siteName,
      journeyVictoryNote: 'Journey stage saved with your best stars.',
    },
    leaderboard: {
      kicker: 'Personal Records · Saved on this device',
      title: 'Leaderboards',
      subtitle:
        "Track your top Ge'ez crossmath scores, fastest solves, and daily challenge streaks.",
      gamesWon: 'Games Won',
      topScore: 'Top Score',
      fastestSolve: 'Fastest Solve',
      bestStreak: 'Best Streak',
      tabScores: 'Top Scores',
      tabFastest: 'Fastest',
      tabDaily: 'Daily Log',
      filterAll: 'All',
      emptyTitle: 'No records yet',
      emptyFiltered:
        'Try changing the filter or finish a matching puzzle to record your first entry.',
      emptyFirst:
        "Complete your first Ge'ez Crossmath puzzle to claim the number one spot.",
      playDaily: 'Play Daily Challenge',
      daily: 'Daily',
      hintsLabel: (n) => `${n} hints`,
      badgesTitle: 'Badges',
      badgeFirstWin: 'First Win',
      badgeStreak3: '3-Day',
      badgeStreak7: '7-Day',
      badgePureGeez: "Pure Ge'ez",
      badgeFlawless: 'Flawless',
      badgeMaster: 'Master',
      calendarTitle: 'Daily Wins',
      calendarPrev: 'Previous month',
      calendarNext: 'Next month',
      calendarWinsLabel: (count) => `${count} solved this month`,
    },
    guide: {
      kicker: 'Interactive Reference',
      title: "Ge'ez Numerals Guide",
      subtitle:
        "Originating in the ancient Kingdom of Aksum, Ge'ez numerals pair base signs for ones, tens, hundreds, and ten-thousands.",
      inputLabel: 'Type a number (1 – 99,999)',
      geezNumeral: "Ge'ez Numeral",
      onesTitle: 'Ones (፩ – ፱)',
      tensTitle: 'Tens (፲ – ፺)',
      hundredsTitle: 'Hundreds & Larger Values',
      calendarTitle: 'Ethiopian Date Converter',
      calendarToday: 'Today in Ethiopia',
      calendarGcToEc: 'Gregorian → Ethiopian',
      calendarEcToGc: 'Ethiopian → Gregorian',
      calendarYearInput: 'Year',
      calendarMonth: 'Month',
      calendarDay: 'Day',
      calendarDateInput: 'Pick a Gregorian date',
      calendarTodayBtn: 'Today',
      calendarBeforeNewYear: 'Jan – Sep 10',
      calendarAfterNewYear: 'Sep 11 – Dec',
      calendarResultEc: 'Ethiopian Date (E.C.)',
      calendarResultGc: 'Gregorian Date (G.C.)',
      calendarLeapNote: (ethYear) => `Ethiopian leap year (${ethYear} E.C. · Pagume has 6 days)`,
      calendarNoteGc: (day, startYear) =>
        `Enkutatash (Meskerem 1) falls on Sep ${day}, ${startYear}.`,
      calendarNoteEc: (day, startYear, endYear) =>
        `Runs from Sep ${day}, ${startYear} to Sep ${day - 1}, ${endYear}.`,
      quizTitle: "Quick Ge'ez Numeral Quiz",
      quizGeezToNum: "Ge'ez → 123",
      quizNumToGeez: "123 → Ge'ez",
      quizMixed: 'Mixed',
      quizStreak: 'Streak',
      quizBest: 'Best',
      quizPromptGeez: "What number is this Ge'ez numeral?",
      quizPromptNum: "Pick the matching Ge'ez numeral:",
      quizCorrect: 'Correct!',
      quizWrong: 'Answer:',
      quizNext: 'Next',
    },
    settings: {
      kicker: 'Preferences',
      title: 'Settings',
      subtitle: '',
      languageTitle: 'Language',
      languageDesc: '',
      progressTitle: 'Progress',
      streak: 'Streak',
      hintsLeft: 'Hints',
      bestScore: 'Best',
      gamesWon: 'Wins',
      last7Days: 'Last 7 days',
      quickLinksTitle: 'Records',
      viewLeaderboards: 'Leaderboards',
      viewLeaderboardsSub: (wins, bestStreak) =>
        wins === 0 ? 'No records yet' : `${wins} wins · ${bestStreak}d`,
      profileTitle: 'Name',
      displayNameLabel: 'Player name',
      appearanceTitle: 'Theme',
      light: 'Light',
      dark: 'Dark',
      system: 'System',
      soundTitle: 'Sound',
      customSound: 'Sound Effects',
      customSoundDesc: '',
      volume: 'Volume',
      test: 'Test',
      haptics: 'Vibration',
      hapticsDesc: '',
      gameplayTitle: 'Gameplay',
      arabicHelper: 'Arabic Helper',
      arabicHelperDesc: '',
      autoCheck: 'Auto-Check',
      autoCheckDesc: '',
      resetTitle: 'Reset Progress',
      resetDesc: '',
      resetButton: 'Reset',
      confirmReset: 'Confirm',
      cancel: 'Cancel',
      aboutTitle: 'About',
      aboutDesc:
        "A bilingual Ethiopian crossmath puzzle game celebrating authentic Ge'ez numerals, quick 1-minute drills, daily challenges, and Ethiopian heritage backdrops.",
      aboutVersion: 'Version',
      aboutCreator: 'By Frezer Asfaw',
      close: 'Close',
      soundThemeLabel: 'Sound Style',
      soundKrar: 'Krar',
      soundCoffee: 'Buna',
      howToPlayTitle: 'How to Play',
      howToPlaySteps: [
        "Fill empty cells using Ge'ez numerals from the bank so every row and column equation is true.",
        'Active row and column equations highlight automatically when you select a cell.',
        'You have 3 hearts per game. Disable Arabic helper for a +200 Pure Ge\'ez bonus.',
        'Desktop shortcuts: arrows to move, digits to place, Z undo, H clue, P pause, M mute.',
      ],
      operatorsTitle: 'Math Operators',
      largeText: 'Large Text',
      highContrast: 'High Contrast',
      homeCaption: 'Home Photo Caption',
    },
  },
  am: {
    brand: 'የግእዝ ሂሳብ ጫወታ',
    brandShort: 'የግእዝ ሂሳብ ጫወታ',
    nav: {
      home: 'መነሻ',
      leaderboard: 'ደረጃ ሰንጠረዥ',
      leaderboardShort: 'ደረጃ',
      guide: 'የግእዝ መመሪያ',
      guideShort: 'ግእዝ',
      settings: 'ቅንብሮች',
    },
    difficulty: {
      easy: 'ቀላል',
      medium: 'መካከለኛ',
      hard: 'ባለሙያ',
      master: 'ሊቅ',
    },
    difficultyBlanks: {
      easy: '4 ባዶ ቦታዎች',
      medium: '7 ባዶ ቦታዎች',
      hard: '8 ባዶ ቦታዎች',
      master: '10 ባዶ ቦታዎች',
    },
    home: {
      dailyChallenge: 'የዕለቱ ፈተና',
      heroTitle: (siteName) => `በግእዝ ይፍቱ · ${siteName}`,
      heroSubtitle: () => `የዛሬውን የግእዝ ሂሳብ ጫወታ በማጠናቀቅ ተከታታይ ቀናትዎን ያሳድጉ።`,
      playDaily: 'የዕለቱን ይጫወቱ',
      replayDaily: 'እንደገና ይጫወቱ',
      completedNext: (time) => `ተጠናቋል · ቀጣዩ ፈተና በ${time}`,
      resetsIn: (time) => `በ${time} ይታደሳል · +2 ተጨማሪ ፍንጮች`,
      classicMode: 'መደበኛ ጨዋታ',
      quickCrossmath: 'ፈጣን ሂሳብ',
      quickSubtitle: 'የጨዋታውን ደረጃ ይምረጡና በግእዝ ቁጥሮች ችሎታዎን ያዳብሩ።',
      startGame: (diffLabel) => `${diffLabel} ጨዋታ ጀምር`,
      startNewGame: 'አዲስ ጨዋታ ጀምር',
      resumeGame: 'ጨዋታውን ቀጥል',
      timedPractice: '1-ደቂቃ ልምምድ',
      zenMode: 'የእረፍት ጨዋታ',
      journeyMode: 'የቅርስ ጉዞ',
      nextPhoto: 'የጀርባ ምስል ቀይር',
      geezReferenceLink: 'የግእዝ ቁጥሮች መመሪያ',
      geezReferenceSub: 'ሰንጠረዥ እና ፈጣን መቀየሪያ',
    },
    journey: {
      kicker: '8 የኢትዮጵያ ታሪካዊ ስፍራዎች',
      title: 'የቅርስ ጉዞ',
      subtitle: 'እያንዳንዱን ታሪካዊ ስፍራ በመፍታት ቀጣዩን ይክፈቱና እስከ 3 ኮከቦች ይሰብስቡ።',
      stageLabel: (num) => `ምዕራፍ ${num}`,
      starsProgress: (earned, total) => `${earned} / ${total} ኮከቦች`,
      lockedNote: 'ይህንን ለመክፈት ያለፈውን ስፍራ ያጠናቅቁ',
      playStage: 'ጀምር',
      replayStage: 'እንደገና',
      backHome: 'መነሻ',
      nextLandmark: 'ቀጣይ ስፍራ',
      allComplete: 'ሁሉንም ስፍራዎች አጠናቅቀዋል!',
    },
    crossmath: {
      dailyChallenge: 'የዕለቱ ፈተና',
      modeTitle: (diffLabel) => `${diffLabel} ሂሳብ ጫወታ`,
      filled: 'ተሞልቷል',
      miss: 'ስህተት',
      misses: 'ስህተቶች',
      helperOn: 'ረዳት በርቷል',
      pureGeez: 'ግእዝ ብቻ',
      undo: 'ቀልብስ',
      erase: 'አጥፋ',
      clue: 'ጠቋሚ',
      hint: (count) => `ፍንጭ (${count})`,
      check: 'አረጋግጥ',
      numberBank: 'የቁጥር ባንክ',
      tapEmpty: 'ባዶ ቦታ ላይ ይንኩ',
      tapNumber: 'ለተመረጠው ቦታ ቁጥር ይምረጡ',
      tapOrDrag: 'የግእዝ ቁጥር ይንኩ ወይም ይጎትቱ',
      clearPlacedTiles: 'የተቀመጡ ቁጥሮችን አጽዳ',
      backHome: 'ወደ መነሻ ተመለስ',
      openGuide: 'የግእዝ ቁጥሮች መመሪያ ክፈት',
      muteSound: 'ድምፅ አጥፋ',
      unmuteSound: 'ድምፅ አብራ',
      dismissMessage: 'መልዕክቱን ዝጋ',
      closeGuide: 'መመሪያውን ዝጋ',
      givenNumber: (n) => `የተሰጠ ቁጥር ${n}`,
      placedNumber: (n) => `የተቀመጠ ቁጥር ${n}፣ ለመምረጥ ወይም ለማጥፋት ይንኩ`,
      emptyCell: 'ባዶ ቦታ፣ ቁጥር ለማስቀመጥ ይንኩ',
      hundredUnit: '100 (ምእት)',
      noHintsLeft: 'ፍንጭ አልቋል — ጨዋታ በማሸነፍ ወይም ነገ ተመልሰው +3 ፍንጮች ያግኙ!',
      focusSlot: 'ይህን እኩልታ ለመፍታት በተደመቀው ቦታ ላይ ያተኩሩ።',
      rowEquation: 'ረድፍ',
      columnEquation: 'አምድ',
      placedIntoSlot: (geez, arabic) => `${geez}${arabic} በተመረጠው ቦታ ላይ ተቀምጧል።`,
      equationsNeedAttention: (count) =>
        `${count} ${count === 1 ? 'እኩልታ' : 'እኩልታዎች'} ማስተካከያ ያስፈልጋቸዋል (! ምልክት ያለበት)።`,
      allGoodRemaining: (count) => `የተሞሉት እኩልታዎች ትክክል ናቸው · ${count} ቦታዎች ይቀራሉ።`,
      guideTitle: 'ፈጣን የግእዝ ቁጥሮች መመሪያ',
      guideIntro: 'አስሮችንና አሃዶችን በቀጥታ ያጣምሩ፡ ለምሳሌ',
      onesLabel: 'አሃዶች (1–9)',
      tensAndHundred: 'አስሮች (10–90) እና መቶ',
      victoryKicker: 'የግእዝ ሂሳብ ጫወታው ተፈትቷል!',
      score: 'ነጥብ',
      time: 'ጊዜ',
      bonusHints: 'ተጨማሪ ፍንጭ',
      recordedNote: 'ውጤትዎ በደረጃ ሰንጠረዥ ላይ ተመዝግቧል።',
      newCrossmath: 'አዲስ ሂሳብ',
      homeDashboard: 'ወደ መነሻ',
      heartsLabel: (remaining, total) => `ከ${total} ውስጥ ${remaining} ልቦች ቀርተዋል`,
      outOfHeartsTitle: 'ልቦች አልቀዋል',
      outOfHeartsDesc: '3 ስህተቶች ተፈጽመዋል። እንደገና ይሞክሩ ወይም አዲስ ጨዋታ ይጀምሩ።',
      tryAgain: 'እንደገና ይሞክሩ',
      timedPracticeTitle: '1-ደቂቃ ልምምድ',
      timedVictoryNote: 'ልምምድ — የዕለት መዝገብ አይቀየርም።',
      timesUpTitle: 'ጊዜው አልቋል!',
      timesUpDesc: 'የ1-ደቂቃ ልምምዱ ተጠናቋል። ሌላ ዙር ይሞክሩ?',
      nextDrill: 'ቀጣይ ልምምድ',
      timeLeft: 'ቀሪ',
      drillsSolved: (count) => `${count} ተፈትቷል`,
      pause: 'አቁም',
      resume: 'ቀጥል',
      pausedTitle: 'ለጊዜው ቆሟል',
      shareCard: 'ካርድ አጋራ',
      cardSaved: 'ምስሉ ተቀምጧል!',
      cardShared: 'ተጋርቷል!',
      cardFailed: 'ምስሉን መፍጠር አልተቻለም።',
      drillLevel: (level, diffLabel) => `ደረጃ ${level} · ${diffLabel}`,
      pureGeezBonus: '+200 ግእዝ ብቻ ቦነስ',
      tutorialTitle: 'ፈጣን ምክር',
      tutorialBody:
        'ባዶ ቦታ ይንኩና የረድፉንና የአምዱን እኩልታ የሚያስተካክል የግእዝ ቁጥር ያስቀምጡ። ያለ አረብኛ ረዳት ሲጨርሱ +200 ተጨማሪ ነጥብ ያገኛሉ!',
      gotIt: 'ገባኝ',
      zenTitle: 'የእረፍት ጨዋታ',
      zenStatus: 'ዘና ያለ · ያለ ገደብ',
      zenVictoryNote: 'የእረፍት ጨዋታ — የዕለት መዝገብ አይቀየርም።',
      zenNoLimits: 'ሰዓትና ልብ ገደብ የለም',
      challengeFriend: 'ጓደኛ ጋብዝ',
      linkCopied: 'አገናኙ ተቀድቷል!',
      notes: 'ማስታወሻ',
      notesActiveHint: 'ረቂቅ ማስታወሻ ለመጻፍ ቁጥር ይንኩ',
      journeyTitle: (siteName) => siteName,
      journeyVictoryNote: 'የቅርስ ጉዞ ኮከቦችዎ ተቀምጠዋል።',
    },
    leaderboard: {
      kicker: 'የግል ውጤቶች · በዚህ መሳሪያ ላይ የተቀመጠ',
      title: 'የደረጃ ሰንጠረዥ',
      subtitle: 'ከፍተኛ የግእዝ ሂሳብ ጫወታ ነጥቦችዎን፣ ፈጣን ጊዜዎችንና የዕለት ተከታታይነትዎን ይከታተሉ።',
      gamesWon: 'ያሸነፏቸው ጨዋታዎች',
      topScore: 'ከፍተኛ ነጥብ',
      fastestSolve: 'ፈጣኑ ሰዓት',
      bestStreak: 'ምርጥ ተከታታይ',
      tabScores: 'ከፍተኛ ነጥብ',
      tabFastest: 'ፈጣኑ',
      tabDaily: 'የዕለት መዝገብ',
      filterAll: 'ሁሉም',
      emptyTitle: 'እስካሁን ምንም መዝገብ የለም',
      emptyFiltered: 'ማጣሪያውን ይቀይሩ ወይም የመጀመሪያውን ውጤት ለመመዝገብ ጨዋታ ያጠናቅቁ።',
      emptyFirst: 'የመጀመሪያውን የግእዝ ሂሳብ ጫወታ አጠናቅቀው አንደኛ ደረጃን ይያዙ።',
      playDaily: 'የዕለቱን ይጫወቱ',
      daily: 'የዕለት',
      hintsLabel: (n) => `${n} ፍንጭ`,
      badgesTitle: 'ሽልማቶች',
      badgeFirstWin: 'የመጀመሪያ ድል',
      badgeStreak3: '3 ቀን',
      badgeStreak7: '7 ቀን',
      badgePureGeez: 'ግእዝ ብቻ',
      badgeFlawless: 'ያለ ስህተት',
      badgeMaster: 'ሊቅ',
      calendarTitle: 'የዕለት ድሎች',
      calendarPrev: 'ያለፈው ወር',
      calendarNext: 'ቀጣዩ ወር',
      calendarWinsLabel: (count) => `በዚህ ወር ${count} ተፈትቷል`,
    },
    guide: {
      kicker: 'መስተጋብራዊ መመሪያ',
      title: 'የግእዝ ቁጥሮች መመሪያ',
      subtitle:
        'በጥንታዊው የአክሱም መንግሥት የተፈጠሩት የግእዝ ቁጥሮች አሃዶችን፣ አስሮችን፣ መቶዎችንና አእላፍትን በማጣመር ይጻፋሉ።',
      inputLabel: 'ቁጥር ያስገቡ (1 – 99,999)',
      geezNumeral: 'በግእዝ',
      onesTitle: 'አሃዶች (፩ – ፱)',
      tensTitle: 'አስሮች (፲ – ፺)',
      hundredsTitle: 'መቶዎች እና ትላልቅ ቁጥሮች',
      calendarTitle: 'የኢትዮጵያ ቀን መቀየሪያ',
      calendarToday: 'ዛሬ በኢትዮጵያ',
      calendarGcToEc: 'እ.ኤ.አ → ዓ.ም',
      calendarEcToGc: 'ዓ.ም → እ.ኤ.አ',
      calendarYearInput: 'ዓመት',
      calendarMonth: 'ወር',
      calendarDay: 'ቀን',
      calendarDateInput: 'የፈረንጆች ቀን ይምረጡ',
      calendarTodayBtn: 'ዛሬ',
      calendarBeforeNewYear: 'ጃን – መስከረም 1 በፊት',
      calendarAfterNewYear: 'መስከረም 1 – ዲሴ',
      calendarResultEc: 'የኢትዮጵያ ቀን (ዓ.ም)',
      calendarResultGc: 'የፈረንጆች ቀን (እ.ኤ.አ)',
      calendarLeapNote: (ethYear) => `ዘመነ ሉቃስ (${ethYear} ዓ.ም · ጳጉሜ 6 ቀን አላት)`,
      calendarNoteGc: (day, startYear) =>
        `እንቁጣጣሽ (መስከረም ፩) በሴፕቴምበር ${day}፣ ${startYear} ይውላል።`,
      calendarNoteEc: (day, startYear, endYear) =>
        `ከሴፕቴምበር ${day}፣ ${startYear} እስከ ሴፕቴምበር ${day - 1}፣ ${endYear} ይቆያል።`,
      quizTitle: 'ፈጣን የግእዝ ቁጥሮች ፈተና',
      quizGeezToNum: 'ግእዝ → 123',
      quizNumToGeez: '123 → ግእዝ',
      quizMixed: 'ድብልቅ',
      quizStreak: 'ተከታታይ',
      quizBest: 'ከፍተኛ',
      quizPromptGeez: 'ይህ የግእዝ ቁጥር ስንት ነው?',
      quizPromptNum: 'ትክክለኛውን የግእዝ ቁጥር ይምረጡ፡',
      quizCorrect: 'ትክክል!',
      quizWrong: 'መልሱ፡',
      quizNext: 'ቀጣይ',
    },
    settings: {
      kicker: 'ምርጫዎች',
      title: 'ቅንብሮች',
      subtitle: '',
      languageTitle: 'ቋንቋ',
      languageDesc: '',
      progressTitle: 'እድገት',
      streak: 'ተከታታይ',
      hintsLeft: 'ፍንጭ',
      bestScore: 'ከፍተኛ',
      gamesWon: 'ድሎች',
      last7Days: 'ያለፉት 7 ቀናት',
      quickLinksTitle: 'መዝገቦች',
      viewLeaderboards: 'የደረጃ ሰንጠረዥ',
      viewLeaderboardsSub: (wins, bestStreak) =>
        wins === 0 ? 'መዝገብ የለም' : `${wins} ድል · ${bestStreak} ቀን`,
      profileTitle: 'ስም',
      displayNameLabel: 'የተጫዋች ስም',
      appearanceTitle: 'ገፅታ',
      light: 'ብሩህ',
      dark: 'ጨለማ',
      system: 'ስርዓት',
      soundTitle: 'ድምፅ',
      customSound: 'የድምፅ ተፅዕኖዎች',
      customSoundDesc: '',
      volume: 'መጠን',
      test: 'ሞክር',
      haptics: 'ንዝረት',
      hapticsDesc: '',
      gameplayTitle: 'ጨዋታ',
      arabicHelper: 'የአረብኛ ረዳት',
      arabicHelperDesc: '',
      autoCheck: 'ወዲያው አረጋግጥ',
      autoCheckDesc: '',
      resetTitle: 'መረጃ አጽዳ',
      resetDesc: '',
      resetButton: 'አጽዳ',
      confirmReset: 'አረጋግጥ',
      cancel: 'ሰርዝ',
      aboutTitle: 'ስለ ጨዋታው',
      aboutDesc:
        'የግእዝ ቁጥሮችን በመጠቀም የዕለት ፈተናዎችንና የ1-ደቂቃ ልምምዶችን የሚያቀርብ የኢትዮጵያ የሂሳብ ጫወታ ነው።',
      aboutVersion: 'ስሪት',
      aboutCreator: 'በፍሬዘር አስፋው',
      close: 'ዝጋ',
      soundThemeLabel: 'የድምፅ ዓይነት',
      soundKrar: 'ክራር',
      soundCoffee: 'ቡና',
      howToPlayTitle: 'እንዴት እንደሚጫወት',
      howToPlaySteps: [
        'እያንዳንዱ ረድፍና አምድ ትክክል እንዲሆን ባዶ ቦታዎችን በግእዝ ቁጥሮች ይሙሉ።',
        'አንድ ቦታ ሲመርጡ የሚመለከታቸው ረድፍና አምድ እኩልታዎች በቀለም ይደምቃሉ።',
        'በእያንዳንዱ ጨዋታ 3 ልቦች አሉዎት። ያለ አረብኛ ረዳት ሲጨርሱ +200 ተጨማሪ ነጥብ ያገኛሉ።',
        'በኮምፒዩተር፡ ቀስት ቁልፎች ለመንቀሳቀስ፣ ቁጥሮች ለመሙላት፣ Z ለመቀልበስ፣ P ለማቆም፣ M ድምፅ ለማጥፋት።',
      ],
      operatorsTitle: 'የሂሳብ ምልክቶች',
      largeText: 'ትልቅ ጽሑፍ',
      highContrast: 'ከፍተኛ ንጽጽር',
      homeCaption: 'የመነሻ ምስል መግለጫ',
    },
  },
};

export function getTranslations(language: Language): Translations {
  return TRANSLATIONS[language];
}
