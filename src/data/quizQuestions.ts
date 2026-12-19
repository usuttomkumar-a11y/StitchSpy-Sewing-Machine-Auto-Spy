import { QuizQuestion } from '../types/database';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q-hook-gap',
    topic: { bn: 'টাইমিং মাপ', en: 'Timing Clearance' },
    question: {
      bn: 'JUKI DDL-8700 প্লেইন মেশিনে রোটারি হুক ও নিডেলের সঠিক ক্লিয়ারেন্স (ফিলার গেজ মাপ) কত?',
      en: 'What is the correct rotary hook-to-needle clearance on a JUKI DDL-8700 lockstitch machine?',
    },
    options: [
      { bn: '0.05–0.10 mm', en: '0.05–0.10 mm' },
      { bn: '0.80–1.20 mm', en: '0.80–1.20 mm' },
      { bn: '2.40–3.00 mm', en: '2.40–3.00 mm' },
      { bn: '0.50–0.65 mm', en: '0.50–0.65 mm' },
    ],
    correctIndex: 0,
    explanation: {
      bn: '0.05 mm ফিলার গেজ সহজে পার হবে এবং 0.10 mm হালকা টাইট থাকলে স্কিপ স্টিচ ও নিডেল হিট হবে না।',
      en: 'A 0.05 mm feeler gauge should slip freely while 0.10 mm drags snugly to prevent skipped stitches and hook collision.',
    },
  },
  {
    id: 'q-needle-rise',
    topic: { bn: 'নিডেল বার', en: 'Needle Bar' },
    question: {
      bn: 'লকস্টিচ মেশিনে নিডেল সর্বনিম্ন অবস্থান (BDC) থেকে কত mm উপরে উঠলে হুক পয়েন্ট নিডেলের কেন্দ্রে আসে?',
      en: 'How far does the needle bar rise from BDC before the rotary hook point meets the needle scarf?',
    },
    options: [
      { bn: '0.8 mm', en: '0.8 mm' },
      { bn: '2.4 mm', en: '2.4 mm' },
      { bn: '5.5 mm', en: '5.5 mm' },
      { bn: '9.8 mm', en: '9.8 mm' },
    ],
    correctIndex: 1,
    explanation: {
      bn: 'প্লেইন মেশিনে সাধারণত BDC থেকে 2.4 mm উপরে উঠলে সুতার লুপ ঠিকমতো তৈরি হয় (ওভারলকে TDC থেকে 9.8 mm মাপা হয়)।',
      en: 'Standard lockstitch timing aligns at 2.4 mm rise from BDC (whereas 4-thread overlocks measure 9.8 mm from TDC).',
    },
  },
  {
    id: 'q-e07',
    topic: { bn: 'বোর্ড এরর (E-07)', en: 'Control Box E-07' },
    question: {
      bn: 'Ho Hsing বা Jack A4 কন্ট্রোল বক্সে "E-07" এরর দেখালে প্রথমে কী পরীক্ষা করবেন?',
      en: 'When a Ho Hsing or Jack A4 control box shows "E-07", what should you check first?',
    },
    options: [
      { bn: 'প্যাডেল স্প্রিং আলগা কি না', en: 'Pedal return spring tension' },
      { bn: 'হ্যান্ডহুইল জ্যাম বা IGBT শর্ট (ওভারকারেন্ট)', en: 'Jammed handwheel or shorted IGBT (overcurrent)' },
      { bn: 'ফিড ডগের উচ্চতা', en: 'Feed dog tooth height' },
      { bn: 'থ্রেড চেক স্প্রিং', en: 'Thread check spring stroke' },
    ],
    correctIndex: 1,
    explanation: {
      bn: 'E-07 মানে Motor Lock / Overcurrent। CN-MTR খুলে হ্যান্ডহুইল ফ্রি ঘোরে কি না এবং IGBT শর্ট আছে কি না মাপুন।',
      en: 'E-07 indicates Motor Lock / Overcurrent. Unplug CN-MTR to test mechanical freedom and check IGBT phase resistance.',
    },
  },
  {
    id: 'q-ism-err02',
    topic: { bn: 'ISM এরর (Err-02)', en: 'ISM Err-02' },
    question: {
      bn: 'ISM ডাইরেক্ট ড্রাইভ সার্ভো বক্সে "Err-02" এররের মূল কারণ সাধারণত কী?',
      en: 'What is the primary root cause of "Err-02" on an ISM Direct Drive Servo control box?',
    },
    options: [
      { bn: 'পাওয়ার অন করার সময় স্পিড প্যাডেল চাপা বা সেন্সর ঢিলে', en: 'Foot pedal pressed at power-up or loose pedal sensor' },
      { bn: 'ববিন সুতা শেষ হয়ে যাওয়া', en: 'Empty bobbin spool' },
      { bn: 'নিডেল ভাঙা', en: 'Broken needle tip' },
      { bn: 'ওভারহিট ফ্যান বন্ধ', en: 'Cooling fan blocked' },
    ],
    correctIndex: 0,
    explanation: {
      bn: 'CN-PED কানেক্টর চেক করে নিউট্রাল অবস্থায় 1.8–2.5V DC নিশ্চিত করুন এবং পা সরিয়ে রিস্টার্ট দিন।',
      en: 'Inspect CN-PED for 1.8–2.5V DC at neutral rest and keep foot off the treadle during power-on.',
    },
  },
  {
    id: 'q-safety-lock',
    topic: { bn: 'বোর্ড নিরাপত্তা', en: 'High-Voltage Safety' },
    question: {
      bn: 'কন্ট্রোল বক্স PCB খোলার আগে মেইন প্লাগ খুলে অন্তত কতক্ষণ অপেক্ষা করা নিরাপদ?',
      en: 'After unplugging a sewing machine control box, how long must you wait before touching the PCB?',
    },
    options: [
      { bn: '৫ সেকেন্ড যথেষ্ট', en: '5 seconds is enough' },
      { bn: 'অন্তত ২ মিনিট (ক্যাপাসিটর ডিসচার্জের জন্য)', en: 'At least 2 minutes for bulk capacitor discharge' },
      { bn: 'অপেক্ষা করার দরকার নেই', en: 'No wait required' },
      { bn: 'শুধু পাওয়ার সুইচ অফ করলেই হবে', en: 'Turning off the switch alone is safe' },
    ],
    correctIndex: 1,
    explanation: {
      bn: 'ভেতরের 400V DC বাল্ক ক্যাপাসিটরে চার্জ জমা থাকে, তাই প্লাগ খুলে অন্তত ২ মিনিট অপেক্ষা না করলে শক লাগার ঝুঁকি থাকে।',
      en: 'Internal 400V DC bulk capacitors hold lethal charge even after switch-off; always unplug and wait 2+ minutes.',
    },
  },
];
