import { Language, TabId } from '../types/stitchspy';

export interface TranslationStrings {
  brand: string;
  tabs: Record<TabId, { short: string; full: string }>;
  search: {
    label: string;
    placeholder: string;
    quickModels: string;
    noResults: string;
    clear: string;
    resultsCount: (n: number) => string;
  };
  schematic: {
    title: string;
    subtitle: string;
    tapHint: string;
    activePart: string;
    lockstitchView: string;
    overlockView: string;
  };
  simulation: {
    title: string;
    crankAngle: string;
    play: string;
    pause: string;
    slowMo: string;
    stepSlider: string;
    zoom: string;
    reset: string;
    feelerGaugeLabel: string;
    screwLoosenLabel: string;
    timingWindowActive: string;
    needleToHookGap: string;
    phases: {
      tdc: string;
      downstroke: string;
      bdc: string;
      catching: string;
      upstroke: string;
    };
  };
  measurement: {
    exactSpec: string;
    tolerance: string;
    feelerGauge: string;
    screwGuide: string;
    direction: string;
    procedure: string;
    optimalWindow: string;
    needleSystem: string;
    maxSpeed: string;
  };
  wrongTiming: {
    title: string;
    earlyBtn: string;
    optimalBtn: string;
    lateBtn: string;
    symptomsLabel: string;
    causeLabel: string;
    fixLabel: string;
    statusOptimal: string;
    statusWarning: string;
    statusCritical: string;
    syncedNote: string;
  };
  pwa: {
    installBtn: string;
    iosBtn: string;
    iosTitle: string;
    iosStep1: string;
    iosStep2: string;
    close: string;
    offlineBanner: string;
  };
  upcoming: {
    errorTitle: string;
    errorDesc: string;
    errorItems: { code: string; title: string; note: string }[];
    catalogTitle: string;
    catalogDesc: string;
    openTiming: string;
    learnTitle: string;
    learnDesc: string;
    glossaryTitle: string;
    pwaCardTitle: string;
    pwaCardDesc: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationStrings> = {
  bn: {
    brand: 'StitchSpy',
    tabs: {
      timing: { short: 'টাইমিং', full: 'টাইমিং (Timing)' },
      errors: { short: 'বোর্ড এরর', full: 'বোর্ড এরর (Error Solver)' },
      catalog: { short: 'ক্যাটালগ', full: 'ক্যাটালগ ও অ্যাসেম্বলি (Catalog)' },
      learn: { short: 'শিখুন', full: 'শিখুন ও অ্যাডমিন (Learn & Update)' },
    },
    search: {
      label: 'মেশিন মডেল খুঁজুন (Model-First Search)',
      placeholder: 'মডেল লিখুন — যেমন DDL-8700, MO-6714S, A4...',
      quickModels: 'জনপ্রিয় মডেল:',
      noResults: 'কোনো মেশিন মডেল পাওয়া যায়নি। অন্য নাম লিখে চেষ্টা করুন।',
      clear: 'মুছুন',
      resultsCount: (n: number) => `${n}টি মডেল পাওয়া গেছে`,
    },
    schematic: {
      title: 'ইন্টারেক্টিভ টাইমিং ম্যাপ (Schematic)',
      subtitle: 'যেকোনো জ্বলন্ত পয়েন্টে ট্যাপ করে পরিমাপ ও অ্যানিমেশন দেখুন',
      tapHint: 'হটস্পট নির্বাচন করুন',
      activePart: 'নির্বাচিত অংশ:',
      lockstitchView: 'লকস্টিচ হেড (Lockstitch)',
      overlockView: '৪-থ্রেড ওভারলক (Overlock)',
    },
    simulation: {
      title: 'মেকানিক্যাল মোশন সিমুলেটর',
      crankAngle: 'ক্র্যাঙ্ক কোণ',
      play: 'চালান',
      pause: 'থামান',
      slowMo: '0.5x স্লো মোশন',
      stepSlider: 'ধাপে ধাপে স্লাইডার (Step-by-Step)',
      zoom: 'জুম',
      reset: 'রিসেট',
      feelerGaugeLabel: 'ফিলার গেজ পয়েন্ট',
      screwLoosenLabel: 'স্ক্রু ঢিলা করুন',
      timingWindowActive: 'সঠিক মাপের অবস্থান',
      needleToHookGap: 'লাইভ গ্যাপ',
      phases: {
        tdc: 'TDC (সর্বোচ্চ অবস্থান)',
        downstroke: 'নিডেল নিচে নামছে',
        bdc: 'BDC (সর্বনিম্ন অবস্থান)',
        catching: 'হুক / লুপার ক্যাচিং',
        upstroke: 'নিডেল উপরে উঠছে',
      },
    },
    measurement: {
      exactSpec: 'সঠিক মাপ (mm)',
      tolerance: 'সহনশীলতা (Tolerance)',
      feelerGauge: 'ফিলার গেজ',
      screwGuide: 'স্ক্রু লোকেশন',
      direction: 'ঘোরানোর দিক',
      procedure: 'সেটিং ধাপসমূহ',
      optimalWindow: 'মাপের কোণ',
      needleSystem: 'নিডেল সিস্টেম',
      maxSpeed: 'সর্বোচ্চ স্পিড',
    },
    wrongTiming: {
      title: 'ভুল টাইমিংয়ের ফলাফল (Wrong Timing Comparison)',
      earlyBtn: '-0.5mm আগে (Early)',
      optimalBtn: '0.0mm সঠিক (Optimal)',
      lateBtn: '+0.5mm দেরিতে (Late)',
      symptomsLabel: 'সম্ভাব্য সমস্যা',
      causeLabel: 'মেকানিক্যাল কারণ',
      fixLabel: 'দ্রুত সমাধান',
      statusOptimal: 'সঠিক সেটিং',
      statusWarning: 'সতর্কতা — বিচ্যুতি',
      statusCritical: 'মারাত্মক ঝুঁকি',
      syncedNote: 'বাটন চাপলে উপরের সিমুলেশনেও পরিবর্তন দেখা যাবে।',
    },
    pwa: {
      installBtn: 'অ্যাপ ইনস্টল করুন',
      iosBtn: 'iOS ইনস্টল গাইড',
      iosTitle: 'iPhone / iPad-এ ইনস্টল করুন',
      iosStep1: '১. Safari ব্রাউজারের নিচে Share বাটনে ট্যাপ করুন।',
      iosStep2: '২. নিচে স্ক্রল করে "Add to Home Screen" নির্বাচন করুন।',
      close: 'বন্ধ করুন',
      offlineBanner: 'অফলাইন মোড — সংরক্ষিত মাপ দেখানো হচ্ছে।',
    },
    upcoming: {
      errorTitle: 'বোর্ড এরর সলভার (Error Solver)',
      errorDesc: 'পরবর্তী মডিউলে JUKI, JACK, BROTHER ও PEGASUS কন্ট্রোল বক্সের এরর কোড, প্যারামিটার রিসেট ও PCB চেকলিস্ট যুক্ত করা হবে।',
      errorItems: [
        { code: 'E07', title: 'মোটর লক / ওভারকারেন্ট', note: 'মডিউল ২-এ স্টেপ-বাই-স্টেপ চেকলিস্ট আসবে' },
        { code: 'E15', title: 'অপারেটর সেফটি সুইচ ওপেন', note: 'সেন্সর টেস্ট ভোল্টেজ ও ওয়্যারিং ডায়াগ্রাম' },
        { code: 'E01', title: 'কন্ট্রোল বক্স ভোল্টেজ এরর', note: 'পাওয়ার সাপ্লাই ও ব্রিজ রেকটিফায়ার টেস্ট' },
      ],
      catalogTitle: 'ক্যাটালগ ও অ্যাসেম্বলি (Catalog)',
      catalogDesc: 'বর্তমানে যুক্ত ৫টি প্রধান মেশিন। সরাসরি টাইমিং ম্যাপ খুলতে যেকোনো মডেলে ট্যাপ করুন। পূর্ণাঙ্গ স্পেয়ার পার্টস নম্বর পরবর্তী মডিউলে যুক্ত হবে।',
      openTiming: 'টাইমিং ম্যাপ খুলুন',
      learnTitle: 'শিখুন ও অ্যাডমিন (Learn & Update)',
      learnDesc: 'ফ্যাক্টরি টেকনিশিয়ানদের জন্য প্রয়োজনীয় বাংলা/ইংরেজি টার্ম গাইড ও অফলাইন PWA সেটআপ। নতুন মডেল আপডেট ও অ্যাডমিন প্যানেল পরবর্তী মডিউলে আসবে।',
      glossaryTitle: 'জরুরি টেকনিক্যাল পরিভাষা',
      pwaCardTitle: 'ফ্যাক্টরি ফ্লোরে অফলাইন ব্যবহার',
      pwaCardDesc: 'একবার লোড হলে ইন্টারনেট ছাড়াই ৫টি মেশিনের সব মিলিমিটার মাপ ও সিমুলেশন চলবে।',
    },
  },
  en: {
    brand: 'StitchSpy',
    tabs: {
      timing: { short: 'Timing', full: 'Timing Map' },
      errors: { short: 'Error Solver', full: 'Error Solver' },
      catalog: { short: 'Catalog', full: 'Catalog & Assembly' },
      learn: { short: 'Learn', full: 'Learn & Update' },
    },
    search: {
      label: 'Model-First Search',
      placeholder: 'Search model — e.g. DDL-8700, MO-6714S, A4...',
      quickModels: 'Popular models:',
      noResults: 'No machine models found. Try another model number.',
      clear: 'Clear',
      resultsCount: (n: number) => `${n} model${n === 1 ? '' : 's'} found`,
    },
    schematic: {
      title: 'Interactive Timing Map',
      subtitle: 'Tap any pulsing hotspot to inspect specs and mechanical animation',
      tapHint: 'Select a hotspot',
      activePart: 'Selected part:',
      lockstitchView: 'Lockstitch Head',
      overlockView: '4-Thread Overlock',
    },
    simulation: {
      title: 'Mechanical Motion Simulator',
      crankAngle: 'Crank angle',
      play: 'Play',
      pause: 'Pause',
      slowMo: '0.5x Slow Mo',
      stepSlider: 'Step-by-Step Slider',
      zoom: 'Zoom',
      reset: 'Reset',
      feelerGaugeLabel: 'Feeler gauge zone',
      screwLoosenLabel: 'Loosen screw',
      timingWindowActive: 'Gauge window aligned',
      needleToHookGap: 'Live gap',
      phases: {
        tdc: 'TDC (Top Dead Center)',
        downstroke: 'Needle descending',
        bdc: 'BDC (Bottom Dead Center)',
        catching: 'Hook / looper catching',
        upstroke: 'Needle ascending',
      },
    },
    measurement: {
      exactSpec: 'Target spec (mm)',
      tolerance: 'Tolerance',
      feelerGauge: 'Feeler gauge',
      screwGuide: 'Screw location',
      direction: 'Turn direction',
      procedure: 'Adjustment steps',
      optimalWindow: 'Gauge angle',
      needleSystem: 'Needle system',
      maxSpeed: 'Max speed',
    },
    wrongTiming: {
      title: 'Wrong Timing Comparison (±0.5mm)',
      earlyBtn: '-0.5mm Early',
      optimalBtn: '0.0mm Optimal',
      lateBtn: '+0.5mm Late',
      symptomsLabel: 'Likely defects',
      causeLabel: 'Mechanical cause',
      fixLabel: 'Quick fix',
      statusOptimal: 'Optimal timing',
      statusWarning: 'Caution — off spec',
      statusCritical: 'Critical risk',
      syncedNote: 'Selection updates the live simulation clearance above.',
    },
    pwa: {
      installBtn: 'Install App',
      iosBtn: 'iOS Install Guide',
      iosTitle: 'Install on iPhone / iPad',
      iosStep1: '1. Tap the Share button in the Safari toolbar.',
      iosStep2: '2. Scroll down and select "Add to Home Screen".',
      close: 'Close',
      offlineBanner: 'Offline mode — cached timing specs active.',
    },
    upcoming: {
      errorTitle: 'Control Box Error Solver',
      errorDesc: 'Module 2 will add JUKI, JACK, BROTHER, and PEGASUS error codes, parameter resets, and PCB troubleshooting checklists.',
      errorItems: [
        { code: 'E07', title: 'Motor Lock / Overcurrent', note: 'Step-by-step checklist arrives in Module 2' },
        { code: 'E15', title: 'Safety Switch Open', note: 'Sensor test voltages and wiring diagrams' },
        { code: 'E01', title: 'Control Box Voltage Fault', note: 'Power rail and bridge rectifier checks' },
      ],
      catalogTitle: 'Catalog & Assembly',
      catalogDesc: '5 core factory machines with full spare parts catalogs, exploded views, and step-by-step disassemble/assemble guides.',
      openTiming: 'Open Timing Map',
      learnTitle: 'Learn & Update',
      learnDesc: 'Quick Bangla/English shop-floor terminology reference, skill quiz, model requests, and live Admin Mode updates.',
      glossaryTitle: 'Essential Timing Terms',
      pwaCardTitle: 'Offline Floor Readiness',
      pwaCardDesc: 'Once loaded, all 5 machine timing maps, millimeter specs, and animations work without internet.',
    },
  },
};

export const TIMING_GLOSSARY = [
  {
    term: 'TDC / BDC',
    bn: 'নিডেল বারের সর্বোচ্চ (Top Dead Center) ও সর্বনিম্ন (Bottom Dead Center) অবস্থান।',
    en: 'Highest (Top Dead Center) and lowest (Bottom Dead Center) point of the needle bar stroke.',
  },
  {
    term: 'Scarf / খাঁজ',
    bn: 'নিডেলের চোখের উপরের কাটা অংশ যেখানে হুক বা লুপারের পয়েন্ট খুব কাছ দিয়ে যায়।',
    en: 'The recessed groove above the needle eye where the hook or looper point passes closely.',
  },
  {
    term: 'Feeler Gauge',
    bn: 'হুক ও নিডেলের মধ্যবর্তী সূক্ষ্ম ফাঁকা (0.05–0.10mm) মাপার পাতলা স্টিল ব্লেড।',
    en: 'Precision thin steel blade used to verify the 0.05–0.10mm clearance between hook and needle.',
  },
  {
    term: 'Backlash / ক্লিয়ারেন্স',
    bn: 'দুটি চলমান পার্টসের মধ্যবর্তী সামান্য নিরাপদ ফাঁকা জায়গা যা ঘর্ষণ ও ভাঙন রোধ করে।',
    en: 'Controlled clearance between mating moving parts to prevent friction, heat, and collision.',
  },
];
