import { MachineModel } from '../types/stitchspy';

export const MACHINES: MachineModel[] = [
  {
    id: 'juki-ddl-8700',
    brand: 'JUKI',
    model: 'DDL-8700',
    fullName: 'JUKI DDL-8700',
    category: 'lockstitch',
    typeLabel: {
      bn: 'প্লেইন / লকস্টিচ (Single-Needle Lockstitch)',
      en: 'Single-Needle Lockstitch (Plain)',
    },
    needleSystem: 'DB×1 (#11–#18)',
    maxSpeedRpm: 5500,
    stitchLengthMm: '5.0 mm',
    driveType: {
      bn: 'ক্লাচ / সার্ভো বেল্ট ড্রাইভ',
      en: 'Clutch / Servo Belt Drive',
    },
    summary: {
      bn: 'ওভেন ও নিট লাইনের সবচেয়ে জনপ্রিয় হাই-স্পিড প্লেইন মেশিন।',
      en: 'Industry-standard high-speed single-needle plain lockstitch machine.',
    },
    searchKeywords: ['juki', 'ddl', '8700', 'plain', 'lockstitch', 'single needle', 'প্লেইন'],
    hotspots: {
      'needle-bar': {
        id: 'needle-bar',
        code: 'NB-01',
        label: { bn: 'নিডেল বার (Needle Bar)', en: 'Needle Bar' },
        shortLabel: { bn: 'নিডেল বার', en: 'Needle Bar' },
        x: 41.5,
        y: 35,
        primaryMeasurement: '2.4 mm',
        measurementName: {
          bn: 'নিডেল বার রাইজ (BDC থেকে উপরে)',
          en: 'Needle Bar Rise (from BDC)',
        },
        secondaryMeasurement: {
          label: { bn: 'হুক পয়েন্ট ও নিডেল আই গ্যাপ', en: 'Hook Point to Needle Eye' },
          value: '1.0–1.5 mm',
        },
        tolerance: '±0.10 mm',
        feelerGauge: '2.0–2.4 mm timing mark',
        screwLocation: {
          bn: 'ফেস প্লেটের ভেতরে নিডেল বার কানেক্টিং রড ক্ল্যাম্প স্ক্রু',
          en: 'Needle bar connecting rod clamp screw behind face plate',
        },
        screwDirection: {
          bn: 'ঘড়ির কাঁটার বিপরীতে (CCW) ঢিলা করুন, মাপ মিলিয়ে CW টাইট দিন',
          en: 'Turn CCW to loosen; set mark & torque CW',
        },
        timingWindowDeg: [195, 225],
        optimalAngleDeg: 210,
        steps: [
          {
            bn: 'হ্যান্ডহুইল ঘুরিয়ে নিডেল বারকে সর্বনিম্ন অবস্থানে (BDC) আনুন।',
            en: 'Rotate handwheel to bring needle bar to Bottom Dead Center (BDC).',
          },
          {
            bn: 'নিডেল বারকে ঠিক 2.4 mm উপরে তুলুন (নিম্ন টাইমিং মার্ক বুশিংয়ের নিচে মিলবে)।',
            en: 'Raise needle bar exactly 2.4 mm until lower timing mark aligns with bushing.',
          },
          {
            bn: 'ক্ল্যাম্প স্ক্রু ঢিলা করে নিডেল আইয়ের 1.0–1.5 mm উপরে রোটারি হুক পয়েন্ট মিলিয়ে নিন।',
            en: 'Loosen clamp screw and align needle eye 1.0–1.5 mm below the rotary hook point.',
          },
        ],
        wrongTiming: {
          early: {
            deviationMm: '-0.5 mm',
            severity: 'warning',
            headline: {
              bn: 'স্কিপ স্টিচ ও থ্রেড লুপ মিস (Skip Stitch)',
              en: 'Skip Stitch & Missed Thread Loop',
            },
            symptoms: [
              { bn: 'মোটা জয়েন্টে স্টিচ ছেড়ে যাবে (Skip Stitch)', en: 'Frequent skipped stitches over heavy seams' },
              { bn: 'উপরের সুতা ঢিলে বা লুপ জমে যাবে', en: 'Loose loops forming under the throat plate' },
            ],
            mechanicalCause: {
              bn: 'হুক পয়েন্ট আসার আগেই নিডেল বার বেশি নিচে থাকায় লুপ ঠিকমতো গঠিত হয় না।',
              en: 'Hook passes needle eye before the thread loop fully forms at the scarf.',
            },
            quickFix: {
              bn: 'নিডেল বার 0.5 mm উপরে তুলে 2.4 mm রাইজ মার্ক মিলিয়ে স্ক্রু টাইট দিন।',
              en: 'Raise needle bar by 0.5 mm to align the 2.4 mm rise mark and re-torque.',
            },
          },
          optimal: {
            deviationMm: '0.0 mm',
            severity: 'optimal',
            headline: {
              bn: 'সঠিক লুপ ক্যাচিং ও মসৃণ স্টিচ (Optimal)',
              en: 'Clean Loop Capture & Balanced Stitch',
            },
            symptoms: [
              { bn: 'হাই-স্পিডে (5500 RPM) নির্ভুল স্টিচ ফর্মেশন', en: 'Stable stitch formation up to 5500 RPM' },
              { bn: 'কোনো সুতা কাটা বা অস্বাভাবিক শব্দ নেই', en: 'No thread fraying or metallic clicking' },
            ],
            mechanicalCause: {
              bn: 'নিডেল বার BDC থেকে 2.4 mm উপরে উঠলে হুক পয়েন্ট নিডেল স্কার্ফের কেন্দ্রে পৌঁছায়।',
              en: 'Hook point reaches center of needle scarf right as needle rises 2.4 mm from BDC.',
            },
            quickFix: {
              bn: 'টাইমিং ঠিক আছে — কেবল প্রতি সপ্তাহে স্ক্রু টর্ক ও তেল প্রবাহ যাচাই করুন।',
              en: 'Timing is in spec — inspect screw torque and oil flow weekly.',
            },
          },
          late: {
            deviationMm: '+0.5 mm',
            severity: 'critical',
            headline: {
              bn: 'সুতা কাটা ও নিডেল ভাঙার ঝুঁকি (Thread Cut)',
              en: 'Thread Shredding & Needle Break Risk',
            },
            symptoms: [
              { bn: 'উপরের সুতা বারবার ছিঁড়ে যাবে (Thread Cut)', en: 'Repeated upper thread shredding and snapping' },
              { bn: 'হুকের ডগায় নিডেলের ঘর্ষণ বা ভাঙন', en: 'Needle tips dulling or snapping on hook point' },
            ],
            mechanicalCause: {
              bn: 'নিডেল বেশি উপরে থাকায় হুক পয়েন্ট নিডেল আইয়ের নিচের অংশে আঘাত করে।',
              en: 'Hook point arrives too high against the lower edge of the needle eye.',
            },
            quickFix: {
              bn: 'ফেস প্লেট খুলে নিডেল বার 0.5 mm নিচে নামিয়ে পুনরায় টাইমিং চেক করুন।',
              en: 'Lower needle bar 0.5 mm behind face plate and re-verify clearance.',
            },
          },
        },
      },
      'hook-looper': {
        id: 'hook-looper',
        code: 'RH-02',
        label: { bn: 'রোটারি হুক (Rotary Hook)', en: 'Rotary Hook' },
        shortLabel: { bn: 'রোটারি হুক', en: 'Rotary Hook' },
        x: 41.5,
        y: 74,
        primaryMeasurement: '0.05–0.10 mm',
        measurementName: {
          bn: 'হুক-টু-নিডেল ক্লিয়ারেন্স (Clearance)',
          en: 'Hook-to-Needle Clearance',
        },
        secondaryMeasurement: {
          label: { bn: 'নিডেল আইয়ের উপরে হুক পয়েন্ট', en: 'Hook Point Above Eye' },
          value: '1.2 mm',
        },
        tolerance: '±0.02 mm',
        feelerGauge: '0.05 mm / 0.10 mm',
        screwLocation: {
          bn: 'মেশিন বেডের নিচে রোটারি হুক শ্যাফটের ৩টি সেট স্ক্রু',
          en: 'Three set screws on rotary hook collar underneath bed',
        },
        screwDirection: {
          bn: '৩টি স্ক্রু পর্যায়ক্রমে CCW ঢিলা করুন; ফ্ল্যাট শ্যাফটে প্রথম স্ক্রু বসান',
          en: 'Loosen all 3 screws CCW; seat #1 screw on shaft flat',
        },
        timingWindowDeg: [198, 224],
        optimalAngleDeg: 210,
        steps: [
          {
            bn: 'থ্রোট প্লেট ও ফিড ডগ খুলে নিডেল-হুক সংযোগস্থল পরিষ্কার করুন।',
            en: 'Remove throat plate and feed dog for full visibility of the hook point.',
          },
          {
            bn: 'রোটারি হুকের ৩টি সেট স্ক্রু হালকা ঢিলা করে হুক পয়েন্ট নিডেলের কেন্দ্রে আনুন।',
            en: 'Loosen the 3 hook set screws and align hook point directly behind needle scarf.',
          },
          {
            bn: '0.05 mm ফিলার গেজ প্রবেশ করান (0.10 mm যেন টাইট থাকে) এবং স্ক্রু টাইট দিন।',
            en: 'Pass 0.05 mm feeler gauge freely while 0.10 mm drags snugly; torque screws.',
          },
        ],
        wrongTiming: {
          early: {
            deviationMm: '-0.5 mm',
            severity: 'critical',
            headline: {
              bn: 'নিডেল হিট ও হুক ড্যামেজ (Needle Break)',
              en: 'Hook-to-Needle Collision & Break',
            },
            symptoms: [
              { bn: 'টক-টক ধাতব শব্দ ও নিডেল ভেঙে যাওয়া', en: 'Metallic clicking and instant needle snapping' },
              { bn: 'রোটারি হুকের পয়েন্ট ভোঁতা হয়ে যাওয়া', en: 'Burred or blunted rotary hook point' },
            ],
            mechanicalCause: {
              bn: 'হুক নিডেলের খুব কাছে (0.00 mm বা নেগেটিভ) চলে আসায় সরাসরি সংঘর্ষ হয়।',
              en: 'Zero or negative clearance forces the hook tip directly into the needle shaft.',
            },
            quickFix: {
              bn: 'অবিলম্বে হুক 0.08 mm পেছনে সরান এবং হুক পয়েন্ট পাথর দিয়ে পালিশ করুন।',
              en: 'Back rotary hook off to 0.08 mm gap and polish any burrs with fine stone.',
            },
          },
          optimal: {
            deviationMm: '0.0 mm',
            severity: 'optimal',
            headline: {
              bn: 'নিখুঁত ক্লিয়ারেন্স ও নিরাপদ লুপ ট্রান্সফার',
              en: 'Precision Clearance & Safe Loop Pick-up',
            },
            symptoms: [
              { bn: '0.05 mm গেজ সহজেই পার হবে', en: '0.05 mm blade slips cleanly without flexing needle' },
              { bn: 'উচ্চ গতিতেও কোনো বার-মিস বা ঘর্ষণ নেই', en: 'Quiet high-speed running with zero heat buildup' },
            ],
            mechanicalCause: {
              bn: 'সুতা পার হওয়ার ন্যূনতম ফাঁকা ও নিডেল ডিফ্লেকশন ব্যালেন্স থাকে।',
              en: 'Balanced gap allows thread loop clearance while compensating needle flex.',
            },
            quickFix: {
              bn: 'সব স্ক্রু সমান টর্কে টাইট আছে কি না নিশ্চিত করুন।',
              en: 'Confirm all 3 collar set screws are torqued evenly.',
            },
          },
          late: {
            deviationMm: '+0.5 mm',
            severity: 'warning',
            headline: {
              bn: 'ধারাবাহিক স্কিপ স্টিচ (Skip Stitch)',
              en: 'Continuous Skipped Stitches',
            },
            symptoms: [
              { bn: 'প্রতি ৪–৫ স্টিচ পরপর ফাঁকা পড়ে যাবে', en: 'Every 4th–5th stitch skips on thin fabrics' },
              { bn: 'ববিন সুতা লক হবে না', en: 'Bobbin thread fails to interlock cleanly' },
            ],
            mechanicalCause: {
              bn: 'হুক নিডেল থেকে অনেক দূরে সরে যাওয়ায় সুতার লুপ ধরতে পারে না।',
              en: 'Excessive gap allows the needle thread loop to drift past the hook tip.',
            },
            quickFix: {
              bn: 'রোটারি হুক সামনের দিকে এগিয়ে 0.05–0.10 mm ক্লিয়ারেন্সে সেট করুন।',
              en: 'Slide rotary hook closer to needle to restore 0.05–0.10 mm gap.',
            },
          },
        },
      },
      'feed-dog': {
        id: 'feed-dog',
        code: 'FD-03',
        label: { bn: 'ফিড ডগ (Feed Dog)', en: 'Feed Dog' },
        shortLabel: { bn: 'ফিড ডগ', en: 'Feed Dog' },
        x: 52,
        y: 66,
        primaryMeasurement: '0.8 mm',
        measurementName: {
          bn: 'থ্রোট প্লেটের উপরে ফিড ডগের উচ্চতা',
          en: 'Feed Dog Height Above Throat Plate',
        },
        secondaryMeasurement: {
          label: { bn: 'অক্সিলিয়ারি টিল্ট (সামান্য উঁচু)', en: 'Feed Dog Pitch / Tilt' },
          value: 'Level (0°)',
        },
        tolerance: '±0.05 mm',
        feelerGauge: '0.8 mm height gauge',
        screwLocation: {
          bn: 'মেশিনের নিচে ফিড রকিং শ্যাফট ও লিফটিং ফর্ক ক্ল্যাম্প স্ক্রু',
          en: 'Feed lifting fork clamp screw under bed plate',
        },
        screwDirection: {
          bn: 'লিফট স্ক্রু CCW ঢিলা করে উচ্চতা মিলিয়ে CW টাইট দিন',
          en: 'Loosen lift clamp CCW, level teeth, torque CW',
        },
        timingWindowDeg: [300, 345],
        optimalAngleDeg: 325,
        steps: [
          {
            bn: 'হ্যান্ডহুইল ঘুরিয়ে ফিড ডগকে সর্বোচ্চ অবস্থানে আনুন।',
            en: 'Turn handwheel until feed dog reaches maximum height.',
          },
          {
            bn: 'থ্রোট প্লেটের উপর থেকে দাঁতের উচ্চতা 0.8 mm মাপুন (লাইট ফ্যাব্রিক 0.7 mm)।',
            en: 'Verify teeth protrude 0.8 mm above throat plate (0.7 mm for light fabric).',
          },
          {
            bn: 'নিডেল কাপড়ে ঢোকার আগেই ফিড ডগ নিচে নেমে যাচ্ছে কি না নিশ্চিত করুন।',
            en: 'Confirm feed dog drops flush below plate as needle enters fabric.',
          },
        ],
        wrongTiming: {
          early: {
            deviationMm: '-0.5 mm',
            severity: 'warning',
            headline: {
              bn: 'কাপড় আটকে যাওয়া ও স্টিচ ছোট হওয়া',
              en: 'Fabric Jamming & Shortened Stitches',
            },
            symptoms: [
              { bn: 'কাপড় ঠিকমতো সামনে এগোয় না (Feeding Slip)', en: 'Fabric stalls or piles under presser foot' },
              { bn: 'জয়েন্টে স্টিচ ঘন ও অসম হয়', en: 'Uneven dense stitching over seam transitions' },
            ],
            mechanicalCause: {
              bn: 'ফিড ডগ 0.5 mm নিচু থাকায় ফ্যাব্রিকে পর্যাপ্ত গ্রিপ পায় না।',
              en: 'Low tooth projection loses friction against the fabric under presser foot.',
            },
            quickFix: {
              bn: 'লিফটিং ফর্ক থেকে ফিড ডগ 0.8 mm উচ্চতায় তুলে নিন।',
              en: 'Raise feed lifting arm to restore 0.8 mm height above throat plate.',
            },
          },
          optimal: {
            deviationMm: '0.0 mm',
            severity: 'optimal',
            headline: {
              bn: 'সমান কাপড় ফিডিং ও সোজা সিম (Optimal)',
              en: 'Even Fabric Feeding & Flat Seams',
            },
            symptoms: [
              { bn: 'উপর ও নিচের কাপড় একসাথে সমান চলে', en: 'Top and bottom plies feed identically' },
              { bn: 'কোনো পাকারিং বা দাঁতের দাগ পড়ে না', en: 'No seam puckering or tooth marks' },
            ],
            mechanicalCause: {
              bn: 'ফিড ডগ 0.8 mm উচ্চতায় নিডেল বারের সাথে সঠিক ফেজে চলে।',
              en: 'Feed dog travels smoothly with 0.8 mm rise synchronized to needle lift.',
            },
            quickFix: {
              bn: 'প্রতি শিফটে ফিড ডগের দাঁতের লিন্ট/ধুলো পরিষ্কার করুন।',
              en: 'Brush lint from between feed dog teeth every shift.',
            },
          },
          late: {
            deviationMm: '+0.5 mm',
            severity: 'critical',
            headline: {
              bn: 'নিডেল বাঁকা হওয়া ও কাপড় কুঁচকে যাওয়া',
              en: 'Needle Deflection & Puckered Seams',
            },
            symptoms: [
              { bn: 'হালকা কাপড়ে দাঁতের দাগ ও পাকারিং', en: 'Puckering and visible feed marks on delicate fabric' },
              { bn: 'নিডেল কাপড়ের সাথে টেনে ভেঙে যাওয়া', en: 'Fabric pulls while needle is still in cloth, bending needle' },
            ],
            mechanicalCause: {
              bn: 'ফিড ডগ অতিরিক্ত উঁচু (1.3 mm) বা দেরিতে নিচে নামায় কাপড়কে টেনে ধরে।',
              en: 'Excess height drags fabric against the needle shaft during penetration.',
            },
            quickFix: {
              bn: 'ফিড ডগ 0.5 mm নিচে নামান এবং প্রেশার ফুট প্রেশার যাচাই করুন।',
              en: 'Lower feed dog by 0.5 mm and balance presser foot pressure.',
            },
          },
        },
      },
      'take-up': {
        id: 'take-up',
        code: 'TU-04',
        label: { bn: 'থ্রেড টেক-আপ (Take-up)', en: 'Thread Take-up' },
        shortLabel: { bn: 'টেক-আপ লিভার', en: 'Take-up' },
        x: 34,
        y: 19,
        primaryMeasurement: '59.0 mm',
        measurementName: {
          bn: 'টেক-আপ লিভার স্ট্রোক ও স্প্রিং টেনশন',
          en: 'Take-up Lever Stroke',
        },
        secondaryMeasurement: {
          label: { bn: 'চেক স্প্রিং স্ট্রোক', en: 'Check Spring Stroke' },
          value: '8–10 mm',
        },
        tolerance: '±0.50 mm',
        feelerGauge: '8–10 mm scale check',
        screwLocation: {
          bn: 'আর্মের সামনের টেনশন ডায়াল ও টেক-আপ ক্র্যাঙ্ক কভার',
          en: 'Front tension assembly & take-up cam cover',
        },
        screwDirection: {
          bn: 'টেনশন নাট CCW কমান, CW বাড়ান; চেক স্প্রিং প্লেট স্ক্রু সাবধানে ঘোরান',
          en: 'Turn tension dial CCW softer / CW tighter',
        },
        timingWindowDeg: [345, 25],
        optimalAngleDeg: 0,
        steps: [
          {
            bn: 'হ্যান্ডহুইল ঘুরিয়ে টেক-আপ লিভারকে সর্বোচ্চ অবস্থানে (TDC) রাখুন।',
            en: 'Position take-up lever at its highest peak (TDC).',
          },
          {
            bn: 'থ্রেড চেক স্প্রিং স্ট্রোক 8–10 mm এবং হালকা রিটার্ন টেনশনে সেট করুন।',
            en: 'Adjust take-up spring stroke to 8–10 mm with crisp return snap.',
          },
          {
            bn: 'সুতা ববিন কেস থেকে বের হওয়ার মুহূর্তে লিভার যেন ঢিলে না থাকে তা নিশ্চিত করুন।',
            en: 'Ensure lever keeps controlled thread tension as loop slips off rotary hook.',
          },
        ],
        wrongTiming: {
          early: {
            deviationMm: '-0.5 mm',
            severity: 'warning',
            headline: {
              bn: 'ববিন সুতা জট ও লুপ তৈরি (Birdnesting)',
              en: 'Thread Jam & Birdnesting Underneath',
            },
            symptoms: [
              { bn: 'থ্রোট প্লেটের নিচে সুতার গুচ্ছ জমে যাবে', en: 'Heavy thread tangle underneath fabric start' },
              { bn: 'শুরুর স্টিচ ঢিলে থাকবে', en: 'Loose slack loops on seam entry' },
            ],
            mechanicalCause: {
              bn: 'চেক স্প্রিং স্ট্রোক কম থাকায় হুক থেকে বেরোনো অতিরিক্ত সুতা টানতে পারে না।',
              en: 'Insufficient take-up stroke fails to pull slack thread clear of the hook.',
            },
            quickFix: {
              bn: 'চেক স্প্রিং স্ট্রোক বাড়িয়ে 8–10 mm করুন ও টেনশন ডিস্ক পরিষ্কার করুন।',
              en: 'Increase check spring travel to 8–10 mm and clean tension discs.',
            },
          },
          optimal: {
            deviationMm: '0.0 mm',
            severity: 'optimal',
            headline: {
              bn: 'সঠিক লক-পয়েন্ট ও সমান টেনশন (Optimal)',
              en: 'Centered Stitch Lock & Even Tension',
            },
            symptoms: [
              { bn: 'সুতার গিঁট ঠিক কাপড়ের মাঝখানে লক হয়', en: 'Lock knot sits squarely inside fabric layers' },
              { bn: 'শুরু ও শেষে পরিচ্ছন্ন ট্রিম টেইল থাকে', en: 'Clean thread tails after backtack and cut' },
            ],
            mechanicalCause: {
              bn: 'লিভারের উচ্চতা ও স্প্রিং রিটার্ন সঠিকভাবে সমন্বিত।',
              en: 'Take-up peak and spring return are balanced with hook release.',
            },
            quickFix: {
              bn: 'টেনশন ডিস্কে জমে থাকা মোম ও লিন্ট নিয়মিত পরিষ্কার রাখুন।',
              en: 'Clean wax and lint buildup from tension discs regularly.',
            },
          },
          late: {
            deviationMm: '+0.5 mm',
            severity: 'critical',
            headline: {
              bn: 'সুতা ছিঁড়ে যাওয়া ও সিম পাকারিং',
              en: 'Upper Thread Snap & Tight Puckering',
            },
            symptoms: [
              { bn: 'জোরে টান পড়ে সুতা ছিঁড়ে যায়', en: 'Thread snaps under excessive pull during lock' },
              { bn: 'উপরের সুতা বেশি টাইট হয়ে কাপড় কুঁচকায়', en: 'Tight upper tension pulls bobbin thread to top' },
            ],
            mechanicalCause: {
              bn: 'সুতা হুক ছাড়ার আগেই অতিরিক্ত টান প্রয়োগ হচ্ছে।',
              en: 'Excess tension pulls thread taut before loop clears the rotary hook.',
            },
            quickFix: {
              bn: 'টেনশন স্প্রিং প্রেশার কমান এবং থ্রেড পাথ গাইড চেক করুন।',
              en: 'Reduce spring tension and inspect thread guides for sharp burrs.',
            },
          },
        },
      },
    },
  },
  {
    id: 'juki-mo-6714s',
    brand: 'JUKI',
    model: 'MO-6714S',
    fullName: 'JUKI MO-6714S',
    category: 'overlock',
    typeLabel: {
      bn: '৪-থ্রেড ওভারলক (4-Thread Overlock)',
      en: '4-Thread Super High-Speed Overlock',
    },
    needleSystem: 'DC×27 (#11)',
    maxSpeedRpm: 7000,
    stitchLengthMm: '0.8–4.0 mm',
    driveType: {
      bn: 'হাই-স্পিড ডাইরেক্ট/বেল্ট ড্রাইভ',
      en: 'High-Speed Industrial Drive',
    },
    summary: {
      bn: 'নিট গার্মেন্টস (টি-শার্ট, পোলো) সাইড-সিম ও শোল্ডার জয়েন্টের নির্ভরযোগ্য ওভারলক।',
      en: 'High-speed 4-thread overlock built for knitwear side seams and sleeve assembly.',
    },
    searchKeywords: ['juki', 'mo', '6714', '6714s', 'overlock', '4 thread', 'ওভারলক'],
    hotspots: {
      'needle-bar': {
        id: 'needle-bar',
        code: 'NB-OL',
        label: { bn: 'নিডেল বার (Needle Bar)', en: 'Needle Bar' },
        shortLabel: { bn: 'নিডেল বার', en: 'Needle Bar' },
        x: 44,
        y: 32,
        primaryMeasurement: '9.8 mm',
        measurementName: {
          bn: 'থ্রোট প্লেট থেকে নিডেল টিপের উচ্চতা (TDC)',
          en: 'Needle Tip Height Above Throat Plate (TDC)',
        },
        secondaryMeasurement: {
          label: { bn: 'নিডেল গার্ড ক্লিয়ারেন্স', en: 'Needle Guard Gap' },
          value: '0.05 mm',
        },
        tolerance: '±0.10 mm',
        feelerGauge: '9.8 mm gauge block',
        screwLocation: {
          bn: 'সাইড কভারের ভেতরে নিডেল বার হাইট অ্যাডজাস্ট ক্ল্যাম্প',
          en: 'Needle bar height clamp inside top left arm cover',
        },
        screwDirection: {
          bn: 'CCW ঢিলা করে নিডেল টিপ 9.8 mm উচ্চতায় সেট করে CW টাইট দিন',
          en: 'Loosen CCW, measure 9.8 mm at TDC, torque CW',
        },
        timingWindowDeg: [345, 15],
        optimalAngleDeg: 0,
        steps: [
          {
            bn: 'DC×27 নতুন #11 নিডেল সঠিকভাবে উপরে ঠেকিয়ে বসান।',
            en: 'Install fresh DC×27 #11 needles seated fully upward.',
          },
          {
            bn: 'নিডেল বার TDC-তে তুলে থ্রোট প্লেট থেকে ডান/বাম নিডেল টিপ 9.8–10.0 mm মাপুন।',
            en: 'At TDC verify needle tip sits 9.8–10.0 mm above throat plate surface.',
          },
          {
            bn: 'নিচের লুপারের সাথে নিডেলের পেছনের খাঁজ ঠিকমতো মিলছে কি না ঘুরিয়ে দেখুন।',
            en: 'Slowly turn handwheel to confirm lower looper meets needle scarf.',
          },
        ],
        wrongTiming: {
          early: {
            deviationMm: '-0.5 mm',
            severity: 'warning',
            headline: {
              bn: 'লুপার স্কিপ স্টিচ ও ওভারলক চেইন খুলে যাওয়া',
              en: 'Looper Skips & Unraveling Chain',
            },
            symptoms: [
              { bn: 'বাম নিডেল প্রায়ই স্কিপ স্টিচ দেবে', en: 'Left needle repeatedly skips stitches on thick seams' },
              { bn: 'চেইন স্টিচ শক্তভাবে লক হবে না', en: 'Unstable overlock chain along edges' },
            ],
            mechanicalCause: {
              bn: 'নিডেল 0.5 mm নিচু থাকায় লোয়ার লুপার নিডেল স্কার্ফের উপরে দিয়ে যায়।',
              en: 'Low needle causes lower looper tip to pass above the optimal scarf zone.',
            },
            quickFix: {
              bn: 'নিডেল বার 0.5 mm উপরে তুলে 9.8 mm উচ্চতা সেট করুন।',
              en: 'Raise needle bar 0.5 mm back to the 9.8 mm TDC height mark.',
            },
          },
          optimal: {
            deviationMm: '0.0 mm',
            severity: 'optimal',
            headline: {
              bn: '৭০০০ RPM-এ পরিচ্ছন্ন ৪-থ্রেড চেইন (Optimal)',
              en: 'Clean 4-Thread Chain at 7000 RPM',
            },
            symptoms: [
              { bn: 'দুই নিডেল ও লুপার সুতা নিখুঁতভাবে গাঁথা থাকে', en: 'Tightly interlocked dual-needle and looper chain' },
              { bn: 'নিট কাপড়ে কোনো ফ্লাগিং বা সুতা কাটা নেই', en: 'Zero fabric flagging or thread snaps' },
            ],
            mechanicalCause: {
              bn: '9.8 mm উচ্চতায় দুই লুপারের ক্রসিং উইন্ডো নিখুঁত থাকে।',
              en: '9.8 mm height maintains ideal needle scarf alignment for both loopers.',
            },
            quickFix: {
              bn: 'প্রতিদিন দুইটি নিডেল সমান্তরাল আছে কি না চোখ দিয়ে যাচাই করুন।',
              en: 'Check twin needles remain straight and level at shift start.',
            },
          },
          late: {
            deviationMm: '+0.5 mm',
            severity: 'critical',
            headline: {
              bn: 'নিডেল ভাঙন ও লোয়ার লুপার স্ক্র্যাচ',
              en: 'Needle Snap & Lower Looper Damage',
            },
            symptoms: [
              { bn: 'নিডেলের ডগা লুপারের গায়ে ধাক্কা খেয়ে ভেঙে যাবে', en: 'Needles clip the lower looper point and shatter' },
              { bn: 'লুপার থ্রেড ছিঁড়ে মেশিন বন্ধ হবে', en: 'Constant looper thread snapping mid-seam' },
            ],
            mechanicalCause: {
              bn: 'নিডেল বেশি উপরে থাকায় লুপার নিডেলের মোটা অংশে বা আইতে লাগে।',
              en: 'Excess height puts lower looper against the thick lower needle blade.',
            },
            quickFix: {
              bn: 'নিডেল বার 0.5 mm নিচে নামিয়ে লুপার-নিডেল গ্যাপ 0.05 mm সেট করুন।',
              en: 'Lower needle bar 0.5 mm and re-check 0.05 mm looper clearance.',
            },
          },
        },
      },
      'hook-looper': {
        id: 'hook-looper',
        code: 'LP-OL',
        label: { bn: 'আপার ও লোয়ার লুপার (Loopers)', en: 'Upper & Lower Loopers' },
        shortLabel: { bn: 'লুপার সেট', en: 'Loopers' },
        x: 52,
        y: 68,
        primaryMeasurement: '0.05–0.10 mm',
        measurementName: {
          bn: 'লোয়ার লুপার-টু-নিডেল ক্লিয়ারেন্স',
          en: 'Lower Looper-to-Needle Clearance',
        },
        secondaryMeasurement: {
          label: { bn: 'বাম শেষ অবস্থান (Looper Return)', en: 'Looper Back Distance' },
          value: '3.1–3.4 mm',
        },
        tolerance: '±0.02 mm',
        feelerGauge: '0.05 mm blade',
        screwLocation: {
          bn: 'ফ্রন্ট লুপার কভারের নিচে লুপার হোল্ডার হেক্স স্ক্রু',
          en: 'Looper holder hex socket screws inside front looper cover',
        },
        screwDirection: {
          bn: 'হেক্স স্ক্রু CCW ঢিলা করে বাম প্রান্ত থেকে 3.2 mm সেট করে টাইট দিন',
          en: 'Loosen hex screw CCW, set 3.2 mm return, tighten CW',
        },
        timingWindowDeg: [185, 225],
        optimalAngleDeg: 205,
        steps: [
          {
            bn: 'ফ্রন্ট কভার ও প্রেশার ফুট সরিয়ে লোয়ার লুপার পুরো বাম দিকে আনুন।',
            en: 'Open front cover and swing lower looper fully to its left dead end.',
          },
          {
            bn: 'বাম নিডেল সেন্টার থেকে লুপার টিপের দূরত্ব 3.1–3.4 mm মিলিয়ে নিন।',
            en: 'Set lower looper tip distance 3.1–3.4 mm from left needle center.',
          },
          {
            bn: 'হ্যান্ডহুইল ঘুরিয়ে লুপার টিপ নিডেলের ঠিক পেছনে এলে 0.05–0.10 mm গ্যাপ মাপুন।',
            en: 'At crossing point verify 0.05–0.10 mm clearance with feeler gauge.',
          },
        ],
        wrongTiming: {
          early: {
            deviationMm: '-0.5 mm',
            severity: 'critical',
            headline: {
              bn: 'লুপার-নিডেল সংঘর্ষ ও ডগা ভাঙন',
              en: 'Looper-Needle Collision & Burrs',
            },
            symptoms: [
              { bn: 'উচ্চ শব্দ ও নিডেল সঙ্গে সঙ্গে বেঁকে যাওয়া', en: 'Loud snap and bent DC×27 needles' },
              { bn: 'সুতা লুপারের দাগে লেগে ছিঁড়ে যাওয়া', en: 'Shredded thread catching on looper burrs' },
            ],
            mechanicalCause: {
              bn: 'লোয়ার লুপার খুব কাছে চলে আসায় নিডেলের পেছনে চাপ দেয়।',
              en: 'Looper pushes directly into the needle shaft during the crossing stroke.',
            },
            quickFix: {
              bn: 'লুপার সামান্য পেছনে সরিয়ে 0.05–0.10 mm ক্লিয়ারেন্স তৈরি করুন।',
              en: 'Move lower looper rearward to restore 0.05–0.10 mm clearance.',
            },
          },
          optimal: {
            deviationMm: '0.0 mm',
            severity: 'optimal',
            headline: {
              bn: 'মসৃণ ডুয়াল-লুপার ক্রসিং (Optimal)',
              en: 'Balanced Dual-Looper Crossing',
            },
            symptoms: [
              { bn: 'আপার ও লোয়ার লুপারের মাঝে 0.1 mm নিরাপদ ফাঁকা', en: 'Safe 0.1 mm pass-through between upper and lower loopers' },
              { bn: 'ইলাস্টিক ও নিট ফ্যাব্রিকে নিখুঁত স্ট্রেচ স্টিচ', en: 'Strong elastic seams with zero skips' },
            ],
            mechanicalCause: {
              bn: 'লোয়ার লুপার 3.2 mm ব্যাক ডিস্টেন্সে সঠিক লুপ খুলে দেয়।',
              en: '3.2 mm return distance opens an exact triangle loop for upper looper entry.',
            },
            quickFix: {
              bn: 'লুপারের ডগায় তেলের দাগ বা লিন্ট জমতে দেবেন না।',
              en: 'Keep both looper tips clean and free of adhesive lint.',
            },
          },
          late: {
            deviationMm: '+0.5 mm',
            severity: 'warning',
            headline: {
              bn: 'ওভারলক স্কিপ ও আলগা এজ স্টিচ',
              en: 'Skipped Looper Loops & Loose Edge',
            },
            symptoms: [
              { bn: 'কাপড়ের ধারে লুপ খুলে যাবে (Edge Skip)', en: 'Edge overlock loops detach intermittently' },
              { bn: 'আপার লুপার লোয়ার লুপারের লুপ মিস করবে', en: 'Upper looper misses triangle from lower looper' },
            ],
            mechanicalCause: {
              bn: 'লুপার বেশি দূরে থাকায় সুতার লুপের ভেতর ঢুকতে পারে না।',
              en: 'Excessive gap prevents reliable entry into the needle thread loop.',
            },
            quickFix: {
              bn: 'লোয়ার লুপার 0.5 mm কাছে এনে বাম প্রান্তের 3.2 mm মাপ পুনঃযাচাই করুন।',
              en: 'Advance lower looper 0.5 mm and re-confirm 3.2 mm return distance.',
            },
          },
        },
      },
      'feed-dog': {
        id: 'feed-dog',
        code: 'FD-OL',
        label: { bn: 'ডিফারেনশিয়াল ফিড ডগ', en: 'Differential Feed Dog' },
        shortLabel: { bn: 'ফিড ডগ', en: 'Feed Dog' },
        x: 34,
        y: 72,
        primaryMeasurement: '0.9 mm',
        measurementName: {
          bn: 'থ্রোট প্লেট থেকে ফিড ডগের উচ্চতা',
          en: 'Main Feed Dog Height',
        },
        secondaryMeasurement: {
          label: { bn: 'ডিফারেনশিয়াল রেশিও রেঞ্জ', en: 'Differential Ratio' },
          value: '1:0.7–1:2.0',
        },
        tolerance: '±0.10 mm',
        feelerGauge: '0.9–1.0 mm gauge',
        screwLocation: {
          bn: 'ডান পাশের ডিফারেনশিয়াল লিভার ও ফিড বার হাইট স্ক্রু',
          en: 'Side differential lever & front feed bar height clamp',
        },
        screwDirection: {
          bn: 'ক্ল্যাম্প স্ক্রু CCW ঢিলা করে মেইন ও ফ্রন্ট ডগ সমান উচ্চতায় সেট করুন',
          en: 'Loosen CCW, level main & front dogs, torque CW',
        },
        timingWindowDeg: [295, 340],
        optimalAngleDeg: 320,
        steps: [
          {
            bn: 'ডিফারেনশিয়াল লিভার ১:১ অবস্থানে (মাঝখানে) রেখে পরীক্ষা শুরু করুন।',
            en: 'Set differential feed lever to neutral 1:1 position.',
          },
          {
            bn: 'মেইন ও ডিফারেনশিয়াল ফিড ডগকে থ্রোট প্লেট থেকে 0.9 mm সমান উচ্চতায় আনুন।',
            en: 'Bring both main and front dogs to 0.9 mm height above throat plate.',
          },
          {
            bn: 'সফট সিঙ্গেল জার্সির ক্ষেত্রে প্রেশার ফুটের চাপ কমিয়ে চেক করুন।',
            en: 'Test feed smoothness on jersey knit and tune presser foot pressure.',
          },
        ],
        wrongTiming: {
          early: {
            deviationMm: '-0.5 mm',
            severity: 'warning',
            headline: {
              bn: 'নিট কাপড় ঢেউ খেলানো (Wavy Seam)',
              en: 'Wavy / Stretched Knit Seams',
            },
            symptoms: [
              { bn: 'টি-শার্টের সাইড সিম ঢেউয়ের মতো বড় হয়ে যাবে', en: 'Knit side seams stretch into ripples' },
              { bn: 'নাইফ কাটার সাথে কাপড় জমে যায়', en: 'Fabric bunches behind upper knife' },
            ],
            mechanicalCause: {
              bn: 'ফিড ডগ নিচু থাকায় ফ্রন্ট ও মেইন ফিডের সমন্বয় কমে যায়।',
              en: 'Low feed height reduces differential gathering control on stretch knit.',
            },
            quickFix: {
              bn: 'দুটি ফিড ডগ সমান 0.9 mm উচ্চতায় তুলে 1:1.2 রেশিও পরীক্ষা করুন।',
              en: 'Raise both dogs to 0.9 mm level and test at 1:1.2 differential.',
            },
          },
          optimal: {
            deviationMm: '0.0 mm',
            severity: 'optimal',
            headline: {
              bn: 'ফ্ল্যাট নিট সিম ও সমান কাটিং (Optimal)',
              en: 'Flat Knit Seams & Clean Trimming',
            },
            symptoms: [
              { bn: 'নাইফ এজ ও ওভারলক প্রান্ত সমান্তরাল থাকে', en: 'Trimmed fabric edge aligns flush inside overlock width' },
              { bn: 'কোনো স্ট্রেচিং বা পাকারিং নেই', en: 'Flat recovery on jersey and rib fabrics' },
            ],
            mechanicalCause: {
              bn: '0.9 mm উচ্চতায় দুই ফিড ডগ সমান গতিতে কাপড় সাপ্লাই করে।',
              en: 'Balanced 0.9 mm tooth projection guides soft knits smoothly.',
            },
            quickFix: {
              bn: 'ফেব্রিক জিএসএম বদলালে কেবল ডিফারেনশিয়াল লিভার অ্যাডজাস্ট করুন।',
              en: 'Fine-tune only the external differential lever when switching GSM.',
            },
          },
          late: {
            deviationMm: '+0.5 mm',
            severity: 'critical',
            headline: {
              bn: 'কাপড় কুঁচকানো ও লোয়ার নাইফ ঘর্ষণ',
              en: 'Heavy Puckering & Blade Contact',
            },
            symptoms: [
              { bn: 'কাপড় অতিরিক্ত গ্যাদার হয়ে সেলাই বাঁকা হয়', en: 'Excess gathering twists garment panel' },
              { bn: 'ফিড ডগ প্রেশার ফুটে ধাক্কা খায়', en: 'Feed teeth strike underside of presser foot' },
            ],
            mechanicalCause: {
              bn: 'অতিরিক্ত 1.4 mm উচ্চতা নিডেল ও ফুটের মাঝে চাপ বাড়িয়ে দেয়।',
              en: 'Excess 1.4 mm projection jams fabric firmly against presser foot sole.',
            },
            quickFix: {
              bn: 'ফিড ডগ 0.5 mm নিচে নামিয়ে 0.9 mm উচ্চতায় লক করুন।',
              en: 'Lower feed dog by 0.5 mm and lock at 0.9 mm protrusion.',
            },
          },
        },
      },
      'take-up': {
        id: 'take-up',
        code: 'TU-OL',
        label: { bn: 'থ্রেড গাইড ও টেক-আপ', en: 'Thread Guides & Take-up' },
        shortLabel: { bn: 'টেক-আপ', en: 'Take-up' },
        x: 37,
        y: 17,
        primaryMeasurement: '1.5 mm',
        measurementName: {
          bn: 'নিডেল থ্রেড আইলেট ও টেক-আপ গ্যাপ',
          en: 'Needle Thread Take-up Eyelet Gap',
        },
        secondaryMeasurement: {
          label: { bn: 'লুপার থ্রেড গাইড', en: 'Looper Guide Offset' },
          value: 'Standard Mid',
        },
        tolerance: '±0.20 mm',
        feelerGauge: '1.5 mm visual scale',
        screwLocation: {
          bn: 'আপার হেডের থ্রেড টেক-আপ আইলেট স্ক্রু',
          en: 'Upper arm thread take-up eyelet set screw',
        },
        screwDirection: {
          bn: 'গাইড স্ক্রু CCW ঢিলা করে স্টিচ টাইটনেস অনুযায়ী উঁচু-নিচু করুন',
          en: 'Loosen CCW, slide eyelet up for more slack / down tighter',
        },
        timingWindowDeg: [330, 30],
        optimalAngleDeg: 0,
        steps: [
          {
            bn: 'চারটি থ্রেড পাথ সঠিকভাবে কালার-কোড অনুযায়ী গাঁথুন।',
            en: 'Verify all 4 threads match color-coded path through tension discs.',
          },
          {
            bn: 'নিডেল থ্রেড আইলেট গ্যাপ 1.5 mm-এ রেখে লুপারের সুতার টান ভারসাম্য করুন।',
            en: 'Set needle thread take-up eyelet gap to 1.5 mm for balanced loop slack.',
          },
          {
            bn: 'ফ্রি চেইন চালিয়ে দেখুন নিডেল সুতা কাপড়ের মাঝে সুন্দরভাবে বসেছে কি না।',
            en: 'Run test chain to confirm needle knots sit clean without pulling tight.',
          },
        ],
        wrongTiming: {
          early: {
            deviationMm: '-0.5 mm',
            severity: 'warning',
            headline: {
              bn: 'গ্রিনিং / ঢিলে ওভারলক স্টিচ (Grinning)',
              en: 'Grinning / Loose Overlock Seam',
            },
            symptoms: [
              { bn: 'কাপড় টানলে সেলাইয়ের ফাঁক দিয়ে সুতা দেখা যায়', en: 'Seam grins open exposing ladder threads when stretched' },
              { bn: 'চেইনে অতিরিক্ত ঢিলে লুপ জমে', en: 'Slack loops float loosely along trimmed edge' },
            ],
            mechanicalCause: {
              bn: 'টেক-আপ আইলেট অতিরিক্ত ঢিলে থাকায় পর্যাপ্ত টান দেয় না।',
              en: 'Excess slack prevents needle thread from locking firmly into looper chain.',
            },
            quickFix: {
              bn: 'টেক-আপ গাইড সামান্য নিচে নামান ও নিডেল টেনশন ১ ধাপ বাড়ান।',
              en: 'Lower eyelet guide slightly and increase needle dial tension slightly.',
            },
          },
          optimal: {
            deviationMm: '0.0 mm',
            severity: 'optimal',
            headline: {
              bn: 'ব্যালেন্সড ৪-থ্রেড লক (Optimal)',
              en: 'Balanced 4-Thread Edge Lock',
            },
            symptoms: [
              { bn: 'আপার ও লোয়ার লুপার সুতা ঠিক কাপড়ের প্রান্তে মিলে', en: 'Upper and lower looper threads interlock right on fabric edge' },
              { bn: 'স্ট্রেচ করলেও সেলাই ফাটে না বা ঢিলে হয় না', en: 'Elastic seam holds tight without cracking or grinning' },
            ],
            mechanicalCause: {
              bn: '1.5 mm আইলেট গ্যাপে চারটি সুতার গতি সমানুপাতিক থাকে।',
              en: '1.5 mm eyelet setting synchronizes slack release with looper crossing.',
            },
            quickFix: {
              bn: 'টেনশন ডিস্ক নিয়মিত এয়ার গান দিয়ে পরিষ্কার করুন।',
              en: 'Blow lint out of tension assemblies between color changes.',
            },
          },
          late: {
            deviationMm: '+0.5 mm',
            severity: 'critical',
            headline: {
              bn: 'নিডেল থ্রেড ছিঁড়ে যাওয়া ও কাপড় কার্লিং',
              en: 'Thread Snap & Curled Fabric Edge',
            },
            symptoms: [
              { bn: 'হাই-স্পিডে নিডেল সুতা হঠাৎ কেটে যাবে', en: 'Needle threads snap suddenly at high speed' },
              { bn: 'কাপড়ের ধার গোল হয়ে কুঁকড়ে যাবে (Edge Curl)', en: 'Trimmed knit edge rolls tightly inside chain' },
            ],
            mechanicalCause: {
              bn: 'অতিরিক্ত টানে লুপার ও নিডেল সুতার ভারসাম্য ভেঙে যায়।',
              en: 'Over-tension collapses fabric edge and fatigues needle thread.',
            },
            quickFix: {
              bn: 'টেক-আপ আইলেট 0.5 mm উপরে তুলে টেনশন ডায়াল ঢিলে করুন।',
              en: 'Raise eyelet 0.5 mm and back off looper tension dials evenly.',
            },
          },
        },
      },
    },
  },
  {
    id: 'jack-a4',
    brand: 'JACK',
    model: 'A4',
    fullName: 'JACK A4',
    category: 'lockstitch',
    typeLabel: {
      bn: 'ডাইরেক্ট ড্রাইভ অটো-ট্রিমিং লকস্টিচ',
      en: 'Direct Drive Auto-Trimmer Lockstitch',
    },
    needleSystem: 'DB×1 (#11–#14)',
    maxSpeedRpm: 5000,
    stitchLengthMm: '5.0 mm',
    driveType: {
      bn: 'ইন্টিগ্রেটেড ডাইরেক্ট ড্রাইভ সার্ভো',
      en: 'Integrated Direct Drive Servo',
    },
    summary: {
      bn: 'ভয়েস গাইড ও অটো থ্রেড কাটারসহ আধুনিক কম-শব্দের ডাইরেক্ট ড্রাইভ মেশিন।',
      en: 'Quiet direct-drive lockstitch with automatic thread trimmer and digital stitch control.',
    },
    searchKeywords: ['jack', 'a4', 'direct drive', 'auto trimmer', 'lockstitch', 'জ্যাক'],
    hotspots: {
      'needle-bar': {
        id: 'needle-bar',
        code: 'NB-A4',
        label: { bn: 'নিডেল বার (Needle Bar)', en: 'Needle Bar' },
        shortLabel: { bn: 'নিডেল বার', en: 'Needle Bar' },
        x: 41.5,
        y: 35,
        primaryMeasurement: '2.3 mm',
        measurementName: {
          bn: 'নিডেল বার রাইজ (BDC থেকে উপরে)',
          en: 'Needle Bar Rise (from BDC)',
        },
        secondaryMeasurement: {
          label: { bn: 'হুক পয়েন্ট ও আই দূরত্ব', en: 'Hook Point to Needle Eye' },
          value: '1.1–1.5 mm',
        },
        tolerance: '±0.10 mm',
        feelerGauge: '2.3 mm mark',
        screwLocation: {
          bn: 'ফেস প্লেটের ভেতরে নিডেল বার ক্ল্যাম্প স্ক্রু',
          en: 'Needle bar clamp screw inside front face plate',
        },
        screwDirection: {
          bn: 'CCW ঢিলা করে 2.3 mm মার্ক মিলিয়ে CW টাইট দিন',
          en: 'Loosen CCW, match 2.3 mm line, tighten CW',
        },
        timingWindowDeg: [195, 225],
        optimalAngleDeg: 210,
        steps: [
          {
            bn: 'মেশিন পাওয়ার অফ করে হ্যান্ডহুইল ঘুরিয়ে BDC-তে আনুন।',
            en: 'Power off machine and rotate handwheel to Bottom Dead Center.',
          },
          {
            bn: 'নিডেল বার 2.3 mm উপরে তুলে বুশিংয়ের সাথে মার্ক মিলিয়ে নিন।',
            en: 'Raise needle bar 2.3 mm to align timing mark with lower bushing.',
          },
          {
            bn: 'হুক পয়েন্ট নিডেল আইয়ের 1.2 mm উপরে আছে কি না দেখে স্ক্রু টাইট দিন।',
            en: 'Verify hook point crosses 1.2 mm above needle eye and torque clamp.',
          },
        ],
        wrongTiming: {
          early: {
            deviationMm: '-0.5 mm',
            severity: 'warning',
            headline: { bn: 'স্কিপ স্টিচ ও অটো-ট্রিমার লুপ মিস', en: 'Skip Stitch & Missed Trim Pickup' },
            symptoms: [
              { bn: 'শুরুর স্টিচ ও বারট্যাকে স্কিপ স্টিচ', en: 'Skipped stitches right after auto-backtack' },
              { bn: 'অটো-কাটার সুতা অর্ধেক কাটে', en: 'Auto-trimmer leaves uncut long tails' },
            ],
            mechanicalCause: {
              bn: 'লুপ দেরিতে গঠিত হওয়ায় হুক ও ট্রিমার ক্যাম সিঙ্ক হারায়।',
              en: 'Late loop formation disrupts both hook pickup and trimmer cam sequence.',
            },
            quickFix: {
              bn: 'নিডেল বার 0.5 mm উপরে তুলে 2.3 mm রাইজ নিশ্চিত করুন।',
              en: 'Raise needle bar 0.5 mm to restore 2.3 mm rise mark.',
            },
          },
          optimal: {
            deviationMm: '0.0 mm',
            severity: 'optimal',
            headline: { bn: 'মসৃণ সেলাই ও ক্লিন অটো-ট্রিম (Optimal)', en: 'Balanced Stitch & Crisp Auto-Trim' },
            symptoms: [
              { bn: '৩.৫ mm ছোট নিখুঁত থ্রেড টেইল', en: 'Clean short thread tails after automatic cut' },
              { bn: 'হালকা ওভারলে কাপড়ে কোনো স্কিপ নেই', en: 'Zero skipped stitches on lightweight wovens' },
            ],
            mechanicalCause: {
              bn: '2.3 mm রাইজ ট্রিমার ও হুকের জন্য নিখুঁত উইন্ডো তৈরি করে।',
              en: '2.3 mm rise synchronizes both rotary hook and auto-trim cam.',
            },
            quickFix: {
              bn: 'নিয়মিত পাওয়ার অফ করে ববিন কেস পরিষ্কার করুন।',
              en: 'Keep power off while clearing lint around trimmer knives.',
            },
          },
          late: {
            deviationMm: '+0.5 mm',
            severity: 'critical',
            headline: { bn: 'সুতা কাটা ও নিডেল ভাঙন', en: 'Thread Cut & Needle Strike' },
            symptoms: [
              { bn: 'হুক পয়েন্ট নিডেল আইয়ে ঘষা খায়', en: 'Hook point rubs lower lip of needle eye' },
              { bn: 'বারবার সুতা কাটে ও এরর সতর্কতা আসে', en: 'Repeated thread breaks triggering stop errors' },
            ],
            mechanicalCause: {
              bn: 'নিডেল বেশি উপরে থাকায় হুক পয়েন্ট ভুল পয়েন্টে আঘাত করে।',
              en: 'Needle sits too high during hook pass, striking lower edge of eye.',
            },
            quickFix: {
              bn: 'নিডেল বার 0.5 mm নিচে নামিয়ে রাইজ রি-চেক করুন।',
              en: 'Lower needle bar by 0.5 mm and re-check timing clearance.',
            },
          },
        },
      },
      'hook-looper': {
        id: 'hook-looper',
        code: 'RH-A4',
        label: { bn: 'রোটারি হুক ও ট্রিমার', en: 'Rotary Hook & Trimmer' },
        shortLabel: { bn: 'রোটারি হুক', en: 'Rotary Hook' },
        x: 41.5,
        y: 74,
        primaryMeasurement: '0.05–0.10 mm',
        measurementName: {
          bn: 'হুক-টু-নিডেল ক্লিয়ারেন্স (Clearance)',
          en: 'Hook-to-Needle Clearance',
        },
        secondaryMeasurement: {
          label: { bn: 'ফিক্সড ও মুভিং নাইফ ওভারল্যাপ', en: 'Trimmer Knife Overlap' },
          value: '1.0–1.5 mm',
        },
        tolerance: '±0.02 mm',
        feelerGauge: '0.05 mm blade',
        screwLocation: {
          bn: 'বেডের নিচে রোটারি হুক কলারের ৩টি সেট স্ক্রু',
          en: 'Three set screws on hook shaft collar beneath bed',
        },
        screwDirection: {
          bn: 'CCW ঢিলা করে 0.05–0.10 mm গ্যাপ রেখে CW টাইট দিন',
          en: 'Loosen CCW, gap at 0.05–0.10 mm, torque evenly CW',
        },
        timingWindowDeg: [198, 224],
        optimalAngleDeg: 210,
        steps: [
          {
            bn: 'মেশিন বন্ধ করে থ্রোট প্লেট খুলে মুভিং নাইফ রেস্ট পজিশন দেখুন।',
            en: 'Switch power off, remove throat plate, verify moving knife is parked.',
          },
          {
            bn: 'রোটারি হুক সেট স্ক্রু ঢিলা করে নিডেল স্কার্ফের কেন্দ্রে আনুন।',
            en: 'Align rotary hook point squarely behind needle scarf.',
          },
          {
            bn: '0.05 mm গেজ পার হবে এবং 0.10 mm স্পর্শ করবে — এই মাপে টাইট দিন।',
            en: 'Pass 0.05 mm gauge freely while 0.10 mm contacts snugly; torque screws.',
          },
        ],
        wrongTiming: {
          early: {
            deviationMm: '-0.5 mm',
            severity: 'critical',
            headline: { bn: 'হুক-নিডেল ও নাইফ সংঘর্ষ', en: 'Hook Strike & Trimmer Jam' },
            symptoms: [
              { bn: 'সেলাই শুরুর সাথে সাথে নিডেল ভেঙে যায়', en: 'Instant needle breakage on start' },
              { bn: 'হুকের ডগায় ধার উঠে সুতা কাটে', en: 'Hook point burrs shred upper thread' },
            ],
            mechanicalCause: {
              bn: 'ক্লিয়ারেন্স শূন্যের নিচে নেমে আসায় সরাসরি ধাতব সংঘর্ষ হয়।',
              en: 'Zero clearance drives hook tip straight into needle shaft.',
            },
            quickFix: {
              bn: 'হুক 0.08 mm পেছনে সরিয়ে 0.05–0.10 mm মাপ ঠিক করুন।',
              en: 'Set hook back to 0.08 mm clearance and inspect tip for burrs.',
            },
          },
          optimal: {
            deviationMm: '0.0 mm',
            severity: 'optimal',
            headline: { bn: 'নীরব ও নিখুঁত হুক অপারেশন (Optimal)', en: 'Quiet Precision Hook Capture' },
            symptoms: [
              { bn: 'কম শব্দে দ্রুত স্টিচ ও পরিষ্কার কাটিং', en: 'Whisper-quiet operation with clean trim' },
              { bn: 'ববিন সুতার টান একদম স্থির', en: 'Stable bobbin tension across speed range' },
            ],
            mechanicalCause: {
              bn: 'হুক ক্লিয়ারেন্স ও নাইফ পজিশন সম্পূর্ণ সামঞ্জস্যপূর্ণ।',
              en: 'Hook gap and trimmer parking clearance stay clear under load.',
            },
            quickFix: {
              bn: 'সপ্তাহে একবার ট্রিমার ব্লেডের আশেপাশে হালকা তেল দিন।',
              en: 'Apply light drop of machine oil near trimmer linkage weekly.',
            },
          },
          late: {
            deviationMm: '+0.5 mm',
            severity: 'warning',
            headline: { bn: 'মিসড লুপ ও স্কিপ স্টিচ', en: 'Skipped Stitches & Loose Loops' },
            symptoms: [
              { bn: 'হালকা শার্ট ফ্যাব্রিকে বারবার স্কিপ স্টিচ', en: 'Frequent skips on thin woven shirting' },
              { bn: 'অটো-ট্রিমিংয়ের পর সুতা বের হয়ে যায়', en: 'Thread unthreads from needle eye after trim' },
            ],
            mechanicalCause: {
              bn: 'ফাঁকা বেশি হওয়ায় হুক সুতার লুপ ধরতে ব্যর্থ হয়।',
              en: 'Oversized clearance lets thread loop slip outside hook point.',
            },
            quickFix: {
              bn: 'রোটারি হুক সামনের দিকে এনে 0.05–0.10 mm গ্যাপে টাইট দিন।',
              en: 'Advance rotary hook forward to restore 0.05–0.10 mm clearance.',
            },
          },
        },
      },
      'feed-dog': {
        id: 'feed-dog',
        code: 'FD-A4',
        label: { bn: 'ফিড ডগ (Feed Dog)', en: 'Feed Dog' },
        shortLabel: { bn: 'ফিড ডগ', en: 'Feed Dog' },
        x: 52,
        y: 66,
        primaryMeasurement: '0.8 mm',
        measurementName: {
          bn: 'থ্রোট প্লেটের উপরে ফিড ডগের উচ্চতা',
          en: 'Feed Dog Height Above Plate',
        },
        secondaryMeasurement: {
          label: { bn: 'হালকা কাপড়ের জন্য', en: 'Light Fabric Spec' },
          value: '0.7 mm',
        },
        tolerance: '±0.05 mm',
        feelerGauge: '0.8 mm height gauge',
        screwLocation: {
          bn: 'বেডের নিচে ফিড লিফটিং আর্ম ক্ল্যাম্প স্ক্রু',
          en: 'Feed lifting arm clamp screw under bed',
        },
        screwDirection: {
          bn: 'CCW ঢিলা করে 0.8 mm উচ্চতায় তুলে CW টাইট দিন',
          en: 'Loosen CCW, raise to 0.8 mm, torque CW',
        },
        timingWindowDeg: [300, 345],
        optimalAngleDeg: 325,
        steps: [
          {
            bn: 'ফিড ডগকে সর্বোচ্চ অবস্থানে তুলে স্কেল/গেজ দিয়ে 0.8 mm মাপুন।',
            en: 'Raise feed dog to highest point and gauge 0.8 mm above plate.',
          },
          {
            bn: 'ডিজিটাল স্টিচ লেন্থ 3.0 mm করে কাপড় সমান এগোচ্ছে কি না পরীক্ষা করুন।',
            en: 'Verify even stitch pitch at 3.0 mm on digital panel.',
          },
        ],
        wrongTiming: {
          early: {
            deviationMm: '-0.5 mm',
            severity: 'warning',
            headline: { bn: 'স্লিপ ফিডিং ও অসম স্টিচ', en: 'Feed Slip & Uneven Pitch' },
            symptoms: [{ bn: 'কাপড় এক জায়গায় দাঁড়িয়ে থাকে', en: 'Fabric drags and bunches under foot' }],
            mechanicalCause: { bn: 'দাঁত নিচু থাকায় গ্রিপ কমে যায়।', en: 'Insufficient tooth height reduces grip.' },
            quickFix: { bn: 'ফিড ডগ 0.8 mm উচ্চতায় তুলুন।', en: 'Raise feed dog back to 0.8 mm.' },
          },
          optimal: {
            deviationMm: '0.0 mm',
            severity: 'optimal',
            headline: { bn: 'সমান ডিজিটাল ফিডিং (Optimal)', en: 'Consistent Digital Feeding' },
            symptoms: [{ bn: 'মোটা ও পাতলা দুই কাপড়েই সমান স্টিচ', en: 'Uniform stitch pitch across seam layers' }],
            mechanicalCause: { bn: 'উচ্চতা ও টাইমিং সঠিক।', en: 'Feed height and timing align precisely.' },
            quickFix: { bn: 'নিয়মিত দাঁতের ফাঁক পরিষ্কার রাখুন।', en: 'Clean lint from teeth regularly.' },
          },
          late: {
            deviationMm: '+0.5 mm',
            severity: 'critical',
            headline: { bn: 'পাকারিং ও কাপড়ে দাঁতের দাগ', en: 'Seam Puckering & Tooth Marks' },
            symptoms: [{ bn: 'সিম কুঁচকে যায় ও নিডেল বাঁকে', en: 'Puckered fabric and needle deflection' }],
            mechanicalCause: { bn: 'দাঁত অতিরিক্ত উঁচু থাকায় কাপড় আটকে টানে।', en: 'Excess height drags fabric past needle.' },
            quickFix: { bn: 'ফিড ডগ 0.5 mm নিচে নামান।', en: 'Lower feed dog by 0.5 mm.' },
          },
        },
      },
      'take-up': {
        id: 'take-up',
        code: 'TU-A4',
        label: { bn: 'থ্রেড টেক-আপ ও টেনশন', en: 'Thread Take-up' },
        shortLabel: { bn: 'টেক-আপ', en: 'Take-up' },
        x: 34,
        y: 19,
        primaryMeasurement: '58.0 mm',
        measurementName: { bn: 'টেক-আপ স্ট্রোক ও ইলেকট্রনিক টেনশন রিলিজ', en: 'Take-up Stroke' },
        secondaryMeasurement: { label: { bn: 'চেক স্প্রিং স্ট্রোক', en: 'Check Spring' }, value: '8–10 mm' },
        tolerance: '±0.50 mm',
        feelerGauge: '8–10 mm spring travel',
        screwLocation: { bn: 'ফ্রন্ট টেনশন প্লেট ও চেক স্প্রিং স্টপার', en: 'Front tension unit & check spring stopper' },
        screwDirection: { bn: 'টেনশন ডায়াল CCW কমান / CW বাড়ান', en: 'Turn dial CCW softer / CW tighter' },
        timingWindowDeg: [345, 25],
        optimalAngleDeg: 0,
        steps: [
          { bn: 'টেক-আপ লিভার সর্বোচ্চ অবস্থানে রেখে থ্রেড পাথ যাচাই করুন।', en: 'Position lever at TDC and inspect complete thread path.' },
          { bn: 'চেক স্প্রিং স্ট্রোক 8–10 mm-এ সেট করুন।', en: 'Set check spring travel to 8–10 mm.' },
        ],
        wrongTiming: {
          early: {
            deviationMm: '-0.5 mm',
            severity: 'warning',
            headline: { bn: 'নিচে সুতার জট (Birdnesting)', en: 'Thread Nesting at Seam Start' },
            symptoms: [{ bn: 'শুরুতে ববিনের নিচে সুতা জমে', en: 'Slack loops bunch under fabric start' }],
            mechanicalCause: { bn: 'চেক স্প্রিং পর্যাপ্ত সুতা টানতে পারে না।', en: 'Weak spring action leaves slack thread.' },
            quickFix: { bn: 'স্প্রিং স্ট্রোক বাড়ান ও ক্ল্যাম্প সোলেনয়েড দেখুন।', en: 'Increase spring stroke and check thread wiper.' },
          },
          optimal: {
            deviationMm: '0.0 mm',
            severity: 'optimal',
            headline: { bn: 'সমান গিঁট ও শর্ট টেইল (Optimal)', en: 'Balanced Knot & Short Tails' },
            symptoms: [{ bn: 'উপর-নিচে একদম সমান স্টিচ', en: 'Clean centered lock inside layers' }],
            mechanicalCause: { bn: 'টেনশন ও স্প্রিং সঠিক।', en: 'Spring release synced with auto-trim.' },
            quickFix: { bn: 'টেনশন ডিস্ক পরিষ্কার রাখুন।', en: 'Keep tension discs free of thread dust.' },
          },
          late: {
            deviationMm: '+0.5 mm',
            severity: 'critical',
            headline: { bn: 'সুতা কাটা ও নিডেল আনথ্রেড', en: 'Thread Snap & Unthreading' },
            symptoms: [{ bn: 'ট্রিমিংয়ের পর সুতা নিডেল থেকে বেরিয়ে যায়', en: 'Needle unthreads right after automatic cut' }],
            mechanicalCause: { bn: 'টেনশন অতিরিক্ত বেশি।', en: 'Excessive upper tension drags tail free.' },
            quickFix: { bn: 'টেনশন নাট CCW ঢিলা করুন।', en: 'Back off tension dial CCW slightly.' },
          },
        },
      },
    },
  },
  {
    id: 'brother-s7100a',
    brand: 'BROTHER',
    model: 'S-7100A',
    fullName: 'BROTHER S-7100A',
    category: 'lockstitch',
    typeLabel: {
      bn: 'ডাইরেক্ট ড্রাইভ প্লেইন মেশিন',
      en: 'Direct Drive Single-Needle Plain',
    },
    needleSystem: 'DB×1 (#11–#14)',
    maxSpeedRpm: 5000,
    stitchLengthMm: '5.0 mm',
    driveType: {
      bn: 'ডাইরেক্ট ড্রাইভ এসি সার্ভো',
      en: 'Direct Drive AC Servo',
    },
    summary: {
      bn: 'লো-অয়েল / সেমি-ড্রাই ডিজাইনের ব্রাদার প্লেইন মেশিন — শার্ট ও সাদা কাপড়ে আদর্শ।',
      en: 'Clean semi-dry direct drive lockstitch favored for dress shirts and stain-sensitive garments.',
    },
    searchKeywords: ['brother', 's7100', 's-7100a', '7100', 'plain', 'lockstitch', 'ব্রাদার'],
    hotspots: {
      'needle-bar': {
        id: 'needle-bar',
        code: 'NB-BR',
        label: { bn: 'নিডেল বার (Needle Bar)', en: 'Needle Bar' },
        shortLabel: { bn: 'নিডেল বার', en: 'Needle Bar' },
        x: 41.5,
        y: 35,
        primaryMeasurement: '2.4 mm',
        measurementName: { bn: 'নিডেল বার রাইজ (BDC থেকে)', en: 'Needle Bar Rise (from BDC)' },
        secondaryMeasurement: { label: { bn: 'হুক পয়েন্ট ও আই গ্যাপ', en: 'Hook Point to Eye' }, value: '1.0–1.5 mm' },
        tolerance: '±0.10 mm',
        feelerGauge: '2.4 mm reference mark',
        screwLocation: { bn: 'ফেস প্লেটের ভেতরে নিডেল বার ক্ল্যাম্প স্ক্রু', en: 'Needle bar clamp screw inside face plate' },
        screwDirection: { bn: 'CCW ঢিলা করে বুশিং মার্ক মিলিয়ে CW টাইট দিন', en: 'Loosen CCW, align lower reference groove, torque CW' },
        timingWindowDeg: [195, 225],
        optimalAngleDeg: 210,
        steps: [
          { bn: 'হ্যান্ডহুইল ঘুরিয়ে BDC অবস্থান থেকে ঠিক 2.4 mm উপরে তুলুন।', en: 'Rotate handwheel from BDC up 2.4 mm to reference mark.' },
          { bn: 'নিডেল আইয়ের ঠিক 1.2 mm উপরে রোটারি হুক পয়েন্ট মিলিয়ে টাইট দিন।', en: 'Align hook point 1.2 mm above needle eye and lock screw.' },
        ],
        wrongTiming: {
          early: {
            deviationMm: '-0.5 mm',
            severity: 'warning',
            headline: { bn: 'স্কিপ স্টিচ (Skip Stitch)', en: 'Skip Stitch on Fine Fabrics' },
            symptoms: [{ bn: 'পাতলা শার্টের কাপড়ে স্টিচ ছেড়ে দেয়', en: 'Skips stitches along thin plies' }],
            mechanicalCause: { bn: 'হুক লুপের আগে পৌঁছে যায়।', en: 'Hook passes before loop widens sufficiently.' },
            quickFix: { bn: 'নিডেল বার 0.5 mm উপরে তুলুন।', en: 'Raise needle bar 0.5 mm to 2.4 mm spec.' },
          },
          optimal: {
            deviationMm: '0.0 mm',
            severity: 'optimal',
            headline: { bn: 'তেলমুক্ত ও নিখুঁত সেলাই (Optimal)', en: 'Clean Oil-Free Stitching' },
            symptoms: [{ bn: 'সাদা কাপড়ে কোনো তেলের দাগ বা স্কিপ নেই', en: 'Stain-free stitch formation on bright fabrics' }],
            mechanicalCause: { bn: 'রাইজ ও হুক ক্লিয়ারেন্স সঠিক।', en: 'Optimal 2.4 mm rise timing.' },
            quickFix: { bn: 'সেমি-ড্রাই বার শুষ্ক ও পরিষ্কার রাখুন।', en: 'Keep semi-dry needle bar wiped clean.' },
          },
          late: {
            deviationMm: '+0.5 mm',
            severity: 'critical',
            headline: { bn: 'সুতা কাটা ও নিডেল ভাঙন', en: 'Thread Cut & Needle Break' },
            symptoms: [{ bn: 'হুক পয়েন্ট নিডেলে ধাক্কা মারে', en: 'Hook strikes needle lower eye rim' }],
            mechanicalCause: { bn: 'নিডেল অতিরিক্ত উঁচুতে রয়েছে।', en: 'Needle bar sits 0.5 mm too high.' },
            quickFix: { bn: 'নিডেল বার 0.5 mm নিচে নামান।', en: 'Lower needle bar by 0.5 mm.' },
          },
        },
      },
      'hook-looper': {
        id: 'hook-looper',
        code: 'RH-BR',
        label: { bn: 'রোটারি হুক (Rotary Hook)', en: 'Rotary Hook' },
        shortLabel: { bn: 'রোটারি হুক', en: 'Rotary Hook' },
        x: 41.5,
        y: 74,
        primaryMeasurement: '0.05–0.10 mm',
        measurementName: { bn: 'হুক-টু-নিডেল ক্লিয়ারেন্স', en: 'Hook-to-Needle Clearance' },
        secondaryMeasurement: { label: { bn: 'রেস অয়েল স্ট্যাটাস', en: 'Hook Race Type' }, value: 'Minimum-Oil' },
        tolerance: '±0.02 mm',
        feelerGauge: '0.05 mm / 0.10 mm',
        screwLocation: { bn: 'বেডের নিচে হুক শ্যাফটের ৩টি সেট স্ক্রু', en: 'Three hook shaft collar screws under bed' },
        screwDirection: { bn: 'CCW ঢিলা করে 0.05–0.10 mm রেখে সমানভাবে CW টাইট দিন', en: 'Loosen CCW, gap 0.05–0.10 mm, torque evenly' },
        timingWindowDeg: [198, 224],
        optimalAngleDeg: 210,
        steps: [
          { bn: 'থ্রোট প্লেট খুলে নিডেল-হুক সংযোগস্থল পরিষ্কার করুন।', en: 'Open throat plate and clear dust from hook race.' },
          { bn: '0.05 mm ফিলার গেজ দিয়ে ক্লিয়ারেন্স যাচাই করে ৩টি স্ক্রু টাইট দিন।', en: 'Set clearance using 0.05 mm feeler gauge and torque screws.' },
        ],
        wrongTiming: {
          early: {
            deviationMm: '-0.5 mm',
            severity: 'critical',
            headline: { bn: 'নিডেল হিট ও হুক ড্যামেজ', en: 'Hook Collision & Needle Break' },
            symptoms: [{ bn: 'টক-টক শব্দ ও নিডেল ভাঙা', en: 'Clicking sound and broken DB×1 needles' }],
            mechanicalCause: { bn: 'হুক নিডেলের গায়ে লেগে যাচ্ছে।', en: 'Negative clearance collides with needle.' },
            quickFix: { bn: 'হুক 0.08 mm পেছনে সরান।', en: 'Back off hook to 0.08 mm clearance.' },
          },
          optimal: {
            deviationMm: '0.0 mm',
            severity: 'optimal',
            headline: { bn: 'স্মুথ ও নিরাপদ লুপ ক্যাচিং', en: 'Smooth Low-Noise Loop Capture' },
            symptoms: [{ bn: 'কম ঘর্ষণে দীর্ঘস্থায়ী পারফরম্যান্স', en: 'Cool, low-vibration running at 5000 RPM' }],
            mechanicalCause: { bn: 'সঠিক 0.05–0.10 mm গ্যাপ।', en: 'Precise clearance maintained.' },
            quickFix: { bn: 'সপ্তাহে ১বার হুক রেস ব্রাশ করুন।', en: 'Brush hook race lint weekly.' },
          },
          late: {
            deviationMm: '+0.5 mm',
            severity: 'warning',
            headline: { bn: 'ধারাবাহিক স্কিপ স্টিচ', en: 'Repeated Skip Stitches' },
            symptoms: [{ bn: 'লুপ মিস হয়ে ফাঁকা স্টিচ পড়ে', en: 'Intermittent skipped stitches' }],
            mechanicalCause: { bn: 'ফাঁকা অতিরিক্ত বড়।', en: 'Hook sits too far from needle scarf.' },
            quickFix: { bn: 'হুক সামনে এগিয়ে আনুন।', en: 'Move hook forward to 0.05–0.10 mm.' },
          },
        },
      },
      'feed-dog': {
        id: 'feed-dog',
        code: 'FD-BR',
        label: { bn: 'ফিড ডগ (Feed Dog)', en: 'Feed Dog' },
        shortLabel: { bn: 'ফিড ডগ', en: 'Feed Dog' },
        x: 52,
        y: 66,
        primaryMeasurement: '0.8–0.9 mm',
        measurementName: { bn: 'থ্রোট প্লেটের উপরে ফিড ডগের উচ্চতা', en: 'Feed Dog Height' },
        secondaryMeasurement: { label: { bn: 'টিল্ট অ্যাডজাস্টমেন্ট', en: 'Pitch Angle' }, value: '0° Level' },
        tolerance: '±0.05 mm',
        feelerGauge: '0.8 mm gauge',
        screwLocation: { bn: 'বেডের নিচে ফিড লিফটিং ফর্ক ক্ল্যাম্প', en: 'Feed lifting fork clamp under bed' },
        screwDirection: { bn: 'CCW ঢিলা করে সমান উচ্চতায় রেখে CW টাইট দিন', en: 'Loosen CCW, level at 0.8 mm, torque CW' },
        timingWindowDeg: [300, 345],
        optimalAngleDeg: 325,
        steps: [
          { bn: 'ফিড ডগ সর্বোচ্চ অবস্থানে 0.8–0.9 mm মাপুন।', en: 'Check maximum tooth height equals 0.8–0.9 mm.' },
          { bn: 'নিডেল ঢোকার মুহূর্তে দাঁত যেন প্লেটের সমতলে নেমে যায় তা দেখুন।', en: 'Confirm teeth recede flush below plate as needle descends.' },
        ],
        wrongTiming: {
          early: {
            deviationMm: '-0.5 mm',
            severity: 'warning',
            headline: { bn: 'কাপড় স্লিপ ও ছোট স্টিচ', en: 'Slipping Fabric Feed' },
            symptoms: [{ bn: 'হালকা কাপড় এগোতে দেরি করে', en: 'Fabric pauses or bunches' }],
            mechanicalCause: { bn: 'দাঁত নিচু।', en: 'Low feed projection.' },
            quickFix: { bn: 'উচ্চতা বাড়িয়ে 0.8 mm করুন।', en: 'Raise to 0.8–0.9 mm.' },
          },
          optimal: {
            deviationMm: '0.0 mm',
            severity: 'optimal',
            headline: { bn: 'সমান ও মসৃণ ফিডিং', en: 'Flat Even Feeding' },
            symptoms: [{ bn: 'শার্টের প্ল্যাকেট সোজা ও মসৃণ থাকে', en: 'Flat plackets with zero pucker' }],
            mechanicalCause: { bn: 'সঠিক উচ্চতা ও ফেজ।', en: 'Aligned height and elliptical motion.' },
            quickFix: { bn: 'সিম বদলালে ফুট প্রেশার সামান্য মিলিয়ে নিন।', en: 'Adjust foot pressure for fabric weight.' },
          },
          late: {
            deviationMm: '+0.5 mm',
            severity: 'critical',
            headline: { bn: 'পাকারিং ও কাপড় টানা', en: 'Fabric Puckering' },
            symptoms: [{ bn: 'পাতলা কাপড়ে দাঁতের দাগ পড়ে', en: 'Visible feed marks on smooth poplin' }],
            mechanicalCause: { bn: 'অতিরিক্ত উচ্চতা।', en: 'Teeth protrude too aggressively.' },
            quickFix: { bn: '0.5 mm নিচে নামান।', en: 'Lower teeth by 0.5 mm.' },
          },
        },
      },
      'take-up': {
        id: 'take-up',
        code: 'TU-BR',
        label: { bn: 'থ্রেড টেক-আপ (Take-up)', en: 'Thread Take-up' },
        shortLabel: { bn: 'টেক-আপ', en: 'Take-up' },
        x: 34,
        y: 19,
        primaryMeasurement: '58.5 mm',
        measurementName: { bn: 'টেক-আপ লিভার স্ট্রোক', en: 'Take-up Lever Stroke' },
        secondaryMeasurement: { label: { bn: 'চেক স্প্রিং স্ট্রোক', en: 'Check Spring' }, value: '8–10 mm' },
        tolerance: '±0.50 mm',
        feelerGauge: '8–10 mm ruler',
        screwLocation: { bn: 'টেনশন ইউনিট ও চেক স্প্রিং স্টপ প্লেট', en: 'Front tension unit & check spring plate' },
        screwDirection: { bn: 'ডায়াল CCW কম, CW বেশি টেনশন', en: 'CCW softer / CW tighter' },
        timingWindowDeg: [345, 25],
        optimalAngleDeg: 0,
        steps: [
          { bn: 'টেক-আপ লিভার TDC অবস্থানে চেক স্প্রিং 8–10 mm সেট করুন।', en: 'Set check spring travel to 8–10 mm with lever at peak.' },
        ],
        wrongTiming: {
          early: {
            deviationMm: '-0.5 mm',
            severity: 'warning',
            headline: { bn: 'ববিন সাইডে ঢিলে লুপ', en: 'Slack Bobbin Loops' },
            symptoms: [{ bn: 'নিচে সুতা জট পাকে', en: 'Birdnesting underneath seam start' }],
            mechanicalCause: { bn: 'কম টেক-আপ টান।', en: 'Insufficient slack recovery.' },
            quickFix: { bn: 'স্প্রিং স্ট্রোক বাড়ান।', en: 'Increase check spring stroke.' },
          },
          optimal: {
            deviationMm: '0.0 mm',
            severity: 'optimal',
            headline: { bn: 'ব্যালেন্সড টেনশন', en: 'Balanced Stitch Lock' },
            symptoms: [{ bn: 'সমান গিঁট ও পরিচ্ছন্ন সিম', en: 'Even lock inside fabric layers' }],
            mechanicalCause: { bn: 'সঠিক স্প্রিং রিটার্ন।', en: 'Synchronized spring recovery.' },
            quickFix: { bn: 'নিয়মিত ডিস্ক পরিষ্কার রাখুন।', en: 'Keep tension discs dust-free.' },
          },
          late: {
            deviationMm: '+0.5 mm',
            severity: 'critical',
            headline: { bn: 'সুতা কাটা ও কুঁচকানো', en: 'Thread Snap & Pucker' },
            symptoms: [{ bn: 'জোরে টানে সুতা ছিঁড়ে যায়', en: 'Snapped upper thread under load' }],
            mechanicalCause: { bn: 'অতিরিক্ত টেনশন।', en: 'Excess tension before hook release.' },
            quickFix: { bn: 'টেনশন ডায়াল CCW ঘোরান।', en: 'Reduce dial tension CCW.' },
          },
        },
      },
    },
  },
  {
    id: 'pegasus-m700',
    brand: 'PEGASUS',
    model: 'M700',
    fullName: 'PEGASUS M700',
    category: 'overlock',
    typeLabel: {
      bn: '৪-থ্রেড ওভারলক (4-Thread Overlock)',
      en: '4-Thread Industrial Overlock',
    },
    needleSystem: 'DC×27 (#11)',
    maxSpeedRpm: 7000,
    stitchLengthMm: '1.0–4.0 mm',
    driveType: {
      bn: 'হাই-স্পিড ওভারলক ড্রাইভ',
      en: 'High-Speed Overlock Drive',
    },
    summary: {
      bn: 'নিট ও হেভি ফ্লিস লাইনে দ্রুত ওভারলক সেলাইয়ের জন্য সুপরিচিত পেগাসাস সিরিজ।',
      en: 'Durable high-speed overlock widely deployed across knitwear and fleece lines.',
    },
    searchKeywords: ['pegasus', 'm700', 'm-700', 'overlock', '4 thread', 'পেগাসাস', 'ওভারলক'],
    hotspots: {
      'needle-bar': {
        id: 'needle-bar',
        code: 'NB-PG',
        label: { bn: 'নিডেল বার (Needle Bar)', en: 'Needle Bar' },
        shortLabel: { bn: 'নিডেল বার', en: 'Needle Bar' },
        x: 44,
        y: 32,
        primaryMeasurement: '9.5 mm',
        measurementName: { bn: 'থ্রোট প্লেট থেকে নিডেল টিপের উচ্চতা (TDC)', en: 'Needle Height Above Throat Plate' },
        secondaryMeasurement: { label: { bn: 'নিডেল গার্ড গ্যাপ', en: 'Rear Needle Guard' }, value: '0.05 mm' },
        tolerance: '±0.10 mm',
        feelerGauge: '9.5 mm block',
        screwLocation: { bn: 'টপ কভারের ভেতরে নিডেল বার ক্ল্যাম্প', en: 'Needle bar height clamp under top cover' },
        screwDirection: { bn: 'CCW ঢিলা করে 9.5 mm মিলিয়ে CW টাইট দিন', en: 'Loosen CCW, measure 9.5 mm at TDC, torque CW' },
        timingWindowDeg: [345, 15],
        optimalAngleDeg: 0,
        steps: [
          { bn: 'DC×27 #11 নিডেল সম্পূর্ণ উপরে ঢুকিয়ে টাইট দিন।', en: 'Seat DC×27 #11 needles completely upward.' },
          { bn: 'TDC অবস্থানে থ্রোট প্লেট থেকে 9.5 mm উচ্চতা নিশ্চিত করুন।', en: 'Measure 9.5 mm needle tip height above plate at TDC.' },
        ],
        wrongTiming: {
          early: {
            deviationMm: '-0.5 mm',
            severity: 'warning',
            headline: { bn: 'বাম নিডেলে স্কিপ স্টিচ', en: 'Left Needle Skip Stitch' },
            symptoms: [{ bn: 'হালকা-ভারি জয়েন্টে স্টিচ ছেড়ে দেয়', en: 'Skips over crossed seams' }],
            mechanicalCause: { bn: 'নিডেল বার নিচু থাকায় লুপ সরে যায়।', en: 'Low needle shifts loop above looper tip.' },
            quickFix: { bn: 'নিডেল বার 0.5 mm উপরে তুলুন।', en: 'Raise needle bar 0.5 mm to 9.5 mm.' },
          },
          optimal: {
            deviationMm: '0.0 mm',
            severity: 'optimal',
            headline: { bn: 'সঠিক ওভারলক হাইট (Optimal)', en: 'Precision Overlock Height' },
            symptoms: [{ bn: 'হেভি ফ্লিসেও নির্ভুল স্টিচ', en: 'Clean stitches across fleece and jersey' }],
            mechanicalCause: { bn: '9.5 mm মাপ উভয় লুপারের সাথে সিঙ্কড।', en: '9.5 mm height matches M700 looper arc.' },
            quickFix: { bn: 'প্রতি শিফটে নিডেল সোজা আছে কি না দেখুন।', en: 'Check twin needles are straight every shift.' },
          },
          late: {
            deviationMm: '+0.5 mm',
            severity: 'critical',
            headline: { bn: 'নিডেল ভাঙন ও লুপার আঘাত', en: 'Needle Break & Looper Strike' },
            symptoms: [{ bn: 'লোয়ার লুপারে নিডেল লেগে ভেঙে যায়', en: 'Needle strikes lower looper point' }],
            mechanicalCause: { bn: 'নিডেল বেশি উপরে রয়েছে।', en: 'Needle sits 0.5 mm too high.' },
            quickFix: { bn: 'নিডেল বার 0.5 mm নিচে নামান।', en: 'Lower needle bar by 0.5 mm.' },
          },
        },
      },
      'hook-looper': {
        id: 'hook-looper',
        code: 'LP-PG',
        label: { bn: 'আপার ও লোয়ার লুপার (Loopers)', en: 'Upper & Lower Loopers' },
        shortLabel: { bn: 'লুপার সেট', en: 'Loopers' },
        x: 52,
        y: 68,
        primaryMeasurement: '0.05 mm',
        measurementName: { bn: 'লোয়ার লুপার-টু-নিডেল ক্লিয়ারেন্স', en: 'Lower Looper-to-Needle Gap' },
        secondaryMeasurement: { label: { bn: 'ব্যাক ডিস্টেন্স', en: 'Looper Back Distance' }, value: '3.2–3.5 mm' },
        tolerance: '±0.02 mm',
        feelerGauge: '0.05 mm blade',
        screwLocation: { bn: 'লুপার কভারের নিচে হোল্ডার হেক্স স্ক্রু', en: 'Looper holder hex screw behind front cover' },
        screwDirection: { bn: 'CCW ঢিলা করে 3.3 mm ব্যাক ও 0.05 mm গ্যাপ রাখুন', en: 'Loosen CCW, set 3.3 mm return & 0.05 mm gap' },
        timingWindowDeg: [185, 225],
        optimalAngleDeg: 205,
        steps: [
          { bn: 'বাম নিডেল সেন্টার থেকে লুপার টিপের দূরত্ব 3.2–3.5 mm সেট করুন।', en: 'Set left dead end distance to 3.2–3.5 mm.' },
          { bn: 'নিডেল স্কার্ফে 0.05 mm ফিলার গেজ দিয়ে গ্যাপ মাপুন।', en: 'Verify 0.05 mm clearance behind needle scarf.' },
        ],
        wrongTiming: {
          early: {
            deviationMm: '-0.5 mm',
            severity: 'critical',
            headline: { bn: 'লুপার ও নিডেলের সরাসরি সংঘর্ষ', en: 'Looper-Needle Collision' },
            symptoms: [{ bn: 'নিডেল ভেঙে যায় ও লুপারে দাগ পড়ে', en: 'Bent needles and burred looper tip' }],
            mechanicalCause: { bn: 'ক্লিয়ারেন্স শূন্যের নিচে।', en: 'Negative gap impacts needle.' },
            quickFix: { bn: 'লুপার পেছনে সরিয়ে 0.05 mm করুন।', en: 'Back off looper to 0.05 mm gap.' },
          },
          optimal: {
            deviationMm: '0.0 mm',
            severity: 'optimal',
            headline: { bn: 'সঠিক লুপার ওভারল্যাপ (Optimal)', en: 'Balanced Looper Overlap' },
            symptoms: [{ bn: 'মসৃণ ও শক্ত ওভারলক এজ', en: 'Consistent clean chain at full RPM' }],
            mechanicalCause: { bn: 'আপার ও লোয়ার লুপারের মাঝে 0.05–0.15 mm গ্যাপ।', en: 'Optimal 0.05–0.15 mm looper-to-looper clearance.' },
            quickFix: { bn: 'লুপারের ধুলো নিয়মিত পরিষ্কার করুন।', en: 'Keep loopers brushed clean of fleece lint.' },
          },
          late: {
            deviationMm: '+0.5 mm',
            severity: 'warning',
            headline: { bn: 'চেইন স্কিপ ও ঢিলে এজ', en: 'Chain Skip & Loose Loops' },
            symptoms: [{ bn: 'প্রান্তের সেলাই খুলে যায়', en: 'Skipped looper loops along seam edge' }],
            mechanicalCause: { bn: 'লুপার বেশি দূরে।', en: 'Excess gap misses needle loop.' },
            quickFix: { bn: 'লুপার 0.5 mm কাছে আনুন।', en: 'Advance looper closer to needle.' },
          },
        },
      },
      'feed-dog': {
        id: 'feed-dog',
        code: 'FD-PG',
        label: { bn: 'ডিফারেনশিয়াল ফিড ডগ', en: 'Differential Feed Dog' },
        shortLabel: { bn: 'ফিড ডগ', en: 'Feed Dog' },
        x: 34,
        y: 72,
        primaryMeasurement: '0.9–1.1 mm',
        measurementName: { bn: 'থ্রোট প্লেটের উপরে ফিড ডগের উচ্চতা', en: 'Feed Dog Height' },
        secondaryMeasurement: { label: { bn: 'হেভি ফ্লিস স্পেক', en: 'Heavy Fleece Spec' }, value: '1.1 mm' },
        tolerance: '±0.10 mm',
        feelerGauge: '1.0 mm gauge',
        screwLocation: { bn: 'সামনের ফিড বার হাইট ক্ল্যাম্প স্ক্রু', en: 'Front feed bar height clamp' },
        screwDirection: { bn: 'CCW ঢিলা করে সমান উচ্চতা রেখে CW টাইট দিন', en: 'Loosen CCW, level teeth, torque CW' },
        timingWindowDeg: [295, 340],
        optimalAngleDeg: 320,
        steps: [
          { bn: 'মেইন ও ডিফারেনশিয়াল ডগ সমান 1.0 mm উচ্চতায় আনুন।', en: 'Level both feed dogs to ~1.0 mm above throat plate.' },
          { bn: 'ভারী ফ্লিস কাপড়ে 1:1.1 রেশিও দিয়ে টেস্ট করুন।', en: 'Test feed traction on fleece sample at 1:1.1.' },
        ],
        wrongTiming: {
          early: {
            deviationMm: '-0.5 mm',
            severity: 'warning',
            headline: { bn: 'ফ্লিস কাপড় পিছলে যাওয়া', en: 'Fabric Slip on Fleece' },
            symptoms: [{ bn: 'মোটা জয়েন্টে কাপড় দাঁড়ায়', en: 'Heavy seams stall at presser foot' }],
            mechanicalCause: { bn: 'দাঁত নিচু।', en: 'Low tooth projection.' },
            quickFix: { bn: '1.0 mm উচ্চতায় তুলুন।', en: 'Raise to 0.9–1.1 mm.' },
          },
          optimal: {
            deviationMm: '0.0 mm',
            severity: 'optimal',
            headline: { bn: 'শক্তিশালী সমান ফিডিং', en: 'Strong Even Feeding' },
            symptoms: [{ bn: 'হালকা ও ভারী দুই কাপড়েই নিখুঁত', en: 'Smooth feeding on knit and fleece' }],
            mechanicalCause: { bn: 'উচ্চতা সঠিক।', en: 'Balanced tooth height.' },
            quickFix: { bn: 'নাইফের আশেপাশের ফ্লিস পরিষ্কার রাখুন।', en: 'Clear fleece fibers around knives.' },
          },
          late: {
            deviationMm: '+0.5 mm',
            severity: 'critical',
            headline: { bn: 'অতিরিক্ত পাকারিং ও ফুট হিট', en: 'Heavy Gather & Foot Contact' },
            symptoms: [{ bn: 'কাপড় কুঁকড়ে যায়', en: 'Severe seam twisting' }],
            mechanicalCause: { bn: 'অতিরিক্ত উঁচু দাঁত।', en: 'Excess tooth protrusion.' },
            quickFix: { bn: '0.5 mm নিচে নামান।', en: 'Lower teeth by 0.5 mm.' },
          },
        },
      },
      'take-up': {
        id: 'take-up',
        code: 'TU-PG',
        label: { bn: 'থ্রেড গাইড ও টেক-আপ', en: 'Thread Guides & Take-up' },
        shortLabel: { bn: 'টেক-আপ', en: 'Take-up' },
        x: 37,
        y: 17,
        primaryMeasurement: '1.5 mm',
        measurementName: { bn: 'নিডেল থ্রেড আইলেট গ্যাপ', en: 'Needle Eyelet Gap' },
        secondaryMeasurement: { label: { bn: 'লুপার টেনশন', en: 'Looper Tension' }, value: 'Balanced Mid' },
        tolerance: '±0.20 mm',
        feelerGauge: '1.5 mm check',
        screwLocation: { bn: 'আপার আর্মের থ্রেড টেক-আপ আইলেট স্ক্রু', en: 'Upper arm thread eyelet set screw' },
        screwDirection: { bn: 'CCW ঢিলা করে আইলেট উঁচু-নিচু করুন', en: 'Loosen CCW to adjust slack height' },
        timingWindowDeg: [330, 30],
        optimalAngleDeg: 0,
        steps: [
          { bn: 'আইলেট গ্যাপ 1.5 mm-এ রেখে চারটি সুতার টেনশন চেক করুন।', en: 'Set eyelet gap to 1.5 mm and balance all 4 tensions.' },
        ],
        wrongTiming: {
          early: {
            deviationMm: '-0.5 mm',
            severity: 'warning',
            headline: { bn: 'ঢিলে ওভারলক চেইন', en: 'Loose Grinning Chain' },
            symptoms: [{ bn: 'টানলে সুতা ফাঁকা হয়ে যায়', en: 'Seam ladders open under stretch' }],
            mechanicalCause: { bn: 'কম টান।', en: 'Too much slack.' },
            quickFix: { bn: 'আইলেট নিচে নামান।', en: 'Lower eyelet slightly.' },
          },
          optimal: {
            deviationMm: '0.0 mm',
            severity: 'optimal',
            headline: { bn: 'ব্যালেন্সড ৪-থ্রেড লক', en: 'Balanced Edge Lock' },
            symptoms: [{ bn: 'প্রান্তে পরিষ্কার গিঁট থাকে', en: 'Clean interlock along trimmed edge' }],
            mechanicalCause: { bn: 'সঠিক গ্যাপ।', en: 'Balanced slack timing.' },
            quickFix: { bn: 'টেনশন ডিস্ক পরিষ্কার রাখুন।', en: 'Keep tension dials clean.' },
          },
          late: {
            deviationMm: '+0.5 mm',
            severity: 'critical',
            headline: { bn: 'সুতা কাটা ও এজ কার্ল', en: 'Thread Break & Curl' },
            symptoms: [{ bn: 'কাপড়ের ধার গোল হয়ে যায়', en: 'Edge rolls tightly inside stitch' }],
            mechanicalCause: { bn: 'অতিরিক্ত টান।', en: 'Over-tensioned needle path.' },
            quickFix: { bn: 'আইলেট উপরে তুলুন ও ডায়াল ঢিলে করুন।', en: 'Raise eyelet 0.5 mm and loosen dials.' },
          },
        },
      },
    },
  },
];

export const DEFAULT_MACHINE_ID = 'juki-ddl-8700';
