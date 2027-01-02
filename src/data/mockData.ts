import type {
  Activity,
  ActivationCode,
  Assignment,
  CenterAttendance,
  Course,
  Exam,
  IepGoal,
  LoginAttempt,
  PaymentRequest,
  Specialist,
  Student,
  TrainingCourse,
} from '../types';

export const WHATSAPP_NUMBER = '201000000000';
export const whatsappLink = (text: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

export const GOVERNORATES = [
  'القاهرة', 'الجيزة', 'القليوبية', 'الإسكندرية', 'المنوفية', 'الغربية',
  'الدقهلية', 'الشرقية', 'القليوبية / العبور', 'الفيوم', 'بني سويف', 'المنيا',
  'أسيوط', 'سوهاج', 'قنا', 'الأقصر', 'أسوان', 'البحر الأحمر', 'مطروح', 'كفر الشيخ',
];

export const STUDENTS: Student[] = [
  {
    id: 'st-1', name: 'يوسف أحمد محمود', phone: '01023456789', code: 'MD-20481',
    grade: 'الصف الثالث الابتدائي', governorate: 'القليوبية', center: 'سنتر النور – العبور',
    parentName: 'أحمد محمود', parentPhone: '01098765432', avatarColor: '#0EA5E9',
    stars: 248, activeDays: 19, subscriptionPlan: 'باقة 3 شهور',
    subscriptionEnds: '2027-03-15', deviceId: 'DEV-9F3A-21', deviceLabel: 'هاتف الأب · Samsung A54',
    secondDevice: 'DEV-77C1-04',
  },
  {
    id: 'st-2', name: 'مريم أحمد محمود', phone: '01023456790', code: 'MD-20482',
    grade: 'الصف الأول الإعدادي', governorate: 'القليوبية', center: 'سنتر النور – العبور',
    parentName: 'أحمد محمود', parentPhone: '01098765432', avatarColor: '#EC4899',
    stars: 312, activeDays: 22, subscriptionPlan: 'باقة سنة',
    subscriptionEnds: '2027-11-01', deviceId: 'DEV-3B81-90', deviceLabel: 'آيباد المنزل',
  },
  {
    id: 'st-3', name: 'عمر خالد السيد', phone: '01114567890', code: 'MD-20513',
    grade: 'الصف الرابع الابتدائي', governorate: 'الجيزة', center: 'أكاديمية الرواد – الهرم',
    parentName: 'خالد السيد', parentPhone: '01122334455', avatarColor: '#10B981',
    stars: 176, activeDays: 12, subscriptionPlan: 'باقة شهر',
    subscriptionEnds: '2027-01-28', deviceId: 'DEV-55E2-12', deviceLabel: 'هاتف الأم · Redmi Note',
  },
  {
    id: 'st-4', name: 'جنى محمد علي', phone: '01288765432', code: 'MD-20590',
    grade: 'الصف الثاني الابتدائي', governorate: 'القاهرة', center: 'مركز الإبداع – مدينة نصر',
    parentName: 'محمد علي', parentPhone: '01233445566', avatarColor: '#8B5CF6',
    stars: 95, activeDays: 8, subscriptionPlan: 'تجربة يومين',
    subscriptionEnds: '2027-01-04', deviceId: 'DEV-A191-88', deviceLabel: 'هاتف الأم · iPhone 13',
  },
];

export const COURSES: Course[] = [
  {
    id: 'c-1', title: 'الرياضيات برعاية «مِداد»', subject: 'رياضيات', stage: 'الثالث الابتدائي',
    teacher: 'أ. محمود عبد الرحمن', teacherRole: 'مدرس رياضيات · 12 سنة خبرة',
    tone: 'blue', coverEmoji: '📐', lessonsCount: 24, completedLessons: 9, duration: '18 ساعة', rating: 4.9, price: 350,
    units: [
      {
        id: 'u-1', title: 'الوحدة الأولى: الأعداد والعمليات', lessons: [
          { id: 'l-1', title: 'العدد من 1000 إلى 10000', durationMin: 16, videoSource: 'demo', hlsEnabled: true, pdfAttachment: 'ورقة عمل الأعداد.pdf', requiresPrevious: false },
          { id: 'l-2', title: 'الجمع والطرح باستعادة التجميع', durationMin: 21, videoSource: 'demo', hlsEnabled: true, pdfAttachment: 'تمارين الجمع والطرح.pdf', requiresPrevious: true, hasQuiz: true },
          { id: 'l-3', title: 'الضرب في عدد من رقمين', durationMin: 24, videoSource: 'demo', hlsEnabled: true, requiresPrevious: true },
        ],
      },
      {
        id: 'u-2', title: 'الوحدة الثانية: الكسور والأشكال', lessons: [
          { id: 'l-4', title: 'مفهوم الكسر البسيط', durationMin: 19, videoSource: 'demo', hlsEnabled: true, pdfAttachment: 'بطاقات الكسور.pdf', requiresPrevious: true, hasQuiz: true },
          { id: 'l-5', title: 'الأشكال الهندسية ومحيطها', durationMin: 22, videoSource: 'demo', hlsEnabled: true, requiresPrevious: true },
        ],
      },
    ],
  },
  {
    id: 'c-2', title: 'اللغة العربية: القراءة والتعبير', subject: 'عربي', stage: 'الثالث الابتدائي',
    teacher: 'أ. سارة إبراهيم', teacherRole: 'مدرسة لغة عربية · معلم تخاطب',
    tone: 'apricot', coverEmoji: '📖', lessonsCount: 20, completedLessons: 6, duration: '14 ساعة', rating: 4.8, price: 300,
    units: [
      {
        id: 'u-3', title: 'الوحدة الأولى: مهارات القراءة', lessons: [
          { id: 'l-6', title: 'القراءة الجهرية بطلاقة', durationMin: 15, videoSource: 'demo', hlsEnabled: true, requiresPrevious: false },
          { id: 'l-7', title: 'استخراج الأفكار الرئيسية', durationMin: 18, videoSource: 'demo', hlsEnabled: true, pdfAttachment: 'نص القراءة.pdf', requiresPrevious: true },
        ],
      },
    ],
  },
  {
    id: 'c-3', title: 'الإنجليزية باللعب (Phonics)', subject: 'إنجليزي', stage: 'الثالث الابتدائي',
    teacher: 'أ. نورهان فتحي', teacherRole: 'مدرسة إنجليزي · CELTA',
    tone: 'mint', coverEmoji: '🔤', lessonsCount: 16, completedLessons: 2, duration: '11 ساعة', rating: 4.9, price: 280,
    units: [
      {
        id: 'u-4', title: 'الأصوات والحروف', lessons: [
          { id: 'l-8', title: 'A–Z Sound Journey', durationMin: 14, videoSource: 'demo', hlsEnabled: true, requiresPrevious: false },
        ],
      },
    ],
  },
  {
    id: 'c-4', title: 'مهارات التفكير وحل المشكلات', subject: 'تنمية مهارات', stage: 'المرحلة الابتدائية',
    teacher: 'د. هبة مصطفى', teacherRole: 'أخصائية تربوية وتنمية معرفية',
    tone: 'violet', coverEmoji: '🧠', lessonsCount: 12, completedLessons: 0, duration: '8 ساعات', rating: 5.0, price: 0, isFree: true,
    units: [
      {
        id: 'u-5', title: 'التفكير المنطقي', lessons: [
          { id: 'l-9', title: 'إيجاد النمط والعلاقات', durationMin: 17, videoSource: 'demo', hlsEnabled: true, requiresPrevious: false },
        ],
      },
    ],
  },
];

export const ACTIVITIES: Activity[] = [
  {
    id: 'a-1', title: '/spelling/ تحدي الكلمات', domain: 'اللغة والتخاطب',
    description: 'رتّب الحروف لتكوين الكلمة الصحيحة مع نطق صوتي مشجّع.',
    ageRange: '6 – 10 سنوات', starsReward: 15, emoji: '🔊', tone: 'blue', plays: 1820,
    questions: [
      { id: 'q1', text: 'اختر الكلمة الصحيحة: «يكتب» بـ…', options: ['الياء', 'النون', 'التاء'], correctIndex: 0, explanation: 'الفعل المضارع «يكتب» يبدأ بحرف الياء.' },
      { id: 'q2', text: 'ما جمع كلمة «كتاب»؟', options: ['كتب', 'كتابون', 'كتبي'], correctIndex: 0, explanation: 'كتاب ← كتب جمع تكسير.' },
    ],
  },
  {
    id: 'a-2', title: 'رحلة الأعداد الفضائية', domain: 'أكاديمية',
    description: 'أجب عن مسائل الجمع والطرح لتصل بالمركبة إلى الكوكب.',
    ageRange: '7 – 11 سنوات', starsReward: 20, emoji: '🚀', tone: 'violet', plays: 2410,
    questions: [
      { id: 'q3', text: 'كم ناتج ٢٤ + ١٨ ؟', options: ['٤٢', '٣٢', '٤٤'], correctIndex: 0, explanation: '٢٤ + ١٨ = ٤٢.' },
      { id: 'q4', text: 'إذا كان معك ٥٠ جنيهاً واشتريت كتاباً بـ ١٨ جنيهاً، كم تبقى؟', options: ['٣٢ جنيهاً', '٢٨ جنيهاً', '٤٢ جنيهاً'], correctIndex: 0, explanation: '٥٠ − ١٨ = ٣٢.' },
    ],
  },
  {
    id: 'a-3', title: 'مغامرة الذاكرة والأشكال', domain: 'المعرفية',
    description: 'طابق الأشكال والألوان لتقوية الذاكرة البصرية والانتباه.',
    ageRange: '5 – 9 سنوات', starsReward: 12, emoji: '🧩', tone: 'mint', plays: 1540,
    questions: [
      { id: 'q5', text: 'أي شكل له ٣ أضلاع؟', options: ['المثلث', 'المربع', 'الدائرة'], correctIndex: 0, explanation: 'المثلث له ثلاثة أضلاع وثلاث زوايا.' },
    ],
  },
  {
    id: 'a-4', title: 'بطل القيم الحميدة', domain: 'السلوك والقيم',
    description: 'مواقف حياتية قصيرة تعلّم الصدق والتعاون واحترام الآخرين.',
    ageRange: '6 – 12 سنة', starsReward: 18, emoji: '🌟', tone: 'apricot', plays: 990,
    questions: [
      { id: 'q6', text: 'وجدت محفظة زميلك في الفصل، ماذا تفعل؟', options: ['أسلّمها للمعلم أو صاحبها', 'أتركها مكانها', 'آخذ ما بداخلها'], correctIndex: 0, explanation: 'الأمانة والصدق من أهم القيم، نسلّم الأمانة لصاحبها.' },
    ],
  },
  {
    id: 'a-5', title: 'أمني على الإنترنت', domain: 'التأهيل التكنولوجي',
    description: 'تعرّف على كلمة المرور القوية والتعامل الآمن مع الأجهزة.',
    ageRange: '8 – 14 سنة', starsReward: 16, emoji: '🔐', tone: 'pink', plays: 1210,
    questions: [
      { id: 'q7', text: 'أي كلمة مرور تُعد الأقوى؟', options: ['Midad#2027!', '123456', 'اسمي'], correctIndex: 0, explanation: 'كلمة المرور القوية تجمع حروفاً كبيرة وصغيرة وأرقاماً ورموزاً.' },
    ],
  },
];

export const EXAMS: Exam[] = [
  {
    id: 'ex-1', title: 'اختبار الوحدة الأولى: الأعداد والعمليات', course: 'الرياضيات', durationMin: 20,
    questions: [
      {
        id: 'e-1', type: 'mcq', text: 'ما قيمة الرقم ٧ في العدد ٧٤٢٥؟',
        options: ['آلاف', 'مئات', 'عشرات', 'آحاد'], correctIndex: 0,
        explanation: 'الرقم ٧ في منزلة الآلاف، وقيمته ٧٠٠٠.', points: 2,
      },
      {
        id: 'e-2', type: 'mcq', text: 'ناتج ٣٦ ÷ ٤ يساوي:',
        options: ['٨', '٩', '١٠', '٧'], correctIndex: 1,
        explanation: 'لأن ٩ × ٤ = ٣٦.', points: 2,
      },
      {
        id: 'e-3', type: 'mcq', text: 'أي الأعداد التالي أكبر من ٤٩٩٩؟',
        options: ['٤٩٩٠', '٥٠٠١', '٤٩٨٩', '٤٩٩٨'], correctIndex: 1,
        explanation: '٥٠٠١ أكبر من ٤٩٩٩ بمقدار ٢.', points: 2,
      },
      {
        id: 'e-4', type: 'essay', text: 'اشرح بخطوات كيف تحسب ٢٣ × ١٢، واكتب الناتج.', points: 4,
      },
    ],
  },
  {
    id: 'ex-2', title: 'اختبار القراءة والفهم', course: 'اللغة العربية', durationMin: 15,
    questions: [
      {
        id: 'e-5', type: 'mcq', text: 'ما الفكرة الرئيسة في نص «النحلة المجتهدة»؟',
        options: ['أهمية العمل الجماعي والاجتهاد', 'وصف ألوان النحل', 'أنواع الزهور'], correctIndex: 0,
        explanation: 'النص يبرز قيمة الاجتهاد والتعاون.', points: 2,
      },
      {
        id: 'e-6', type: 'essay', text: 'اكتب جملة من إنشائك تحتوي على فعل ماضٍ وفاعل.', points: 3,
      },
    ],
  },
];

export const ASSIGNMENTS: Assignment[] = [
  { id: 'as-1', title: 'ورقة عمل: الضرب في عدد من رقمين', course: 'الرياضيات', student: 'يوسف أحمد', dueDate: '2027-01-05', status: 'مُصحّح', fileName: 'واجب_يوسف_الضرب.pdf', grade: 18, feedback: 'ممتاز يا يوسف! رتّب خطوات الضرب بشكل واضح، راجع مسألة رقم ٥ فقط.' },
  { id: 'as-2', title: 'تلخيص نص «النحلة المجتهدة»', course: 'اللغة العربية', student: 'يوسف أحمد', dueDate: '2027-01-08', status: 'قيد التصحيح', fileName: 'تلخيص_يوسف.jpg' },
  { id: 'as-3', title: 'تمارين الكسور البسيطة', course: 'الرياضيات', student: 'عمر خالد', dueDate: '2027-01-03', status: 'مطلوب' },
  { id: 'as-4', title: 'قراءة صفحة ١٤ واستخراج الكلمات الجديدة', course: 'اللغة العربية', student: 'مريم أحمد', dueDate: '2027-01-06', status: 'قيد التصحيح', fileName: 'قراءة_مريم.pdf' },
];

export const PAYMENT_REQUESTS: PaymentRequest[] = [
  { id: 'PAY-1042', student: 'يوسف أحمد محمود', phone: '01098765432', method: 'فودافون كاش', senderNumber: '01098765432', amount: 950, plan: 'باقة 3 شهور', receiptName: 'إيصال_فودافون_1042.jpg', date: '2027-01-02', status: 'قيد المراجعة' },
  { id: 'PAY-1041', student: 'عمر خالد السيد', phone: '01122334455', method: 'إنستاباي', senderNumber: '01122334455', amount: 350, plan: 'باقة شهر', receiptName: 'تحويل_انستاباي.png', date: '2027-01-01', status: 'مقبول' },
  { id: 'PAY-1040', student: 'جنى محمد علي', phone: '01233445566', method: 'أورنج كاش', senderNumber: '01233445566', amount: 250, plan: 'باقة شهر', receiptName: 'ايصال_اورنج.jpg', date: '2026-12-30', status: 'مرفوض' },
  { id: 'PAY-1039', student: 'مريم أحمد محمود', phone: '01098765432', method: 'فوري', senderNumber: '01098765432', amount: 2900, plan: 'باقة سنة', receiptName: 'فوري_1039.pdf', date: '2026-12-28', status: 'مقبول' },
];

export const ACTIVATION_CODES: ActivationCode[] = [
  { code: 'MIDAD-2DAYS-7482', plan: 'تجربة مجانية يومين', days: 2, expires: '2027-06-30', active: true },
  { code: 'MIDAD-MONTH-3391', plan: 'باقة شهر', days: 30, expires: '2027-12-31', active: true },
  { code: 'MIDAD-YEAR-9055', plan: 'باقة سنة', days: 365, usedBy: 'مريم أحمد محمود', expires: '2027-12-31', active: false },
  { code: 'GIFT-NOUR-1122', plan: 'باقة 3 شهور (هدية)', days: 90, expires: '2027-09-01', active: true },
];

export const LOGIN_ATTEMPTS: LoginAttempt[] = [
  { id: 'LA-1', student: 'يوسف أحمد محمود', device: 'Samsung A54 · القليوبية', ip: '41.33.XX.XX', governorate: 'القليوبية', time: '2027-01-02 09:14', status: 'مسموح' },
  { id: 'LA-2', student: 'يوسف أحمد محمود', device: 'Chrome / Windows · غير معروف', ip: '197.45.XX.XX', governorate: 'الجيزة', time: '2027-01-01 22:47', status: 'مشبوه', reason: 'محاولة دخول من جهاز ثانٍ غير مرتبط' },
  { id: 'LA-3', student: 'عمر خالد السيد', device: 'Redmi Note · الجيزة', ip: '41.54.XX.XX', governorate: 'الجيزة', time: '2027-01-01 17:02', status: 'مسموح' },
  { id: 'LA-4', student: 'جنى محمد علي', device: 'iPhone 13 · القاهرة', ip: '156.203.XX.XX', governorate: 'القاهرة', time: '2026-12-31 19:30', status: 'محظور', reason: 'انتهت فترة التجربة المجانية' },
];

export const SPECIALISTS: Specialist[] = [
  { id: 'sp-1', name: 'د. هبة مصطفى', title: 'أخصائية تربوية وتنمية معرفية', specialty: 'تقييم وخطة فردية', governorate: 'القليوبية', years: 9, rating: 4.9, reviews: 86, sessions: 420, tone: 'violet', avatar: 'د.ه', bio: 'تقييم شامل للقدرات المعرفية وإعداد برامج فردية (IEP) للأطفال بأسلوب لطيف ومهني', available: true, price: 350 },
  { id: 'sp-2', name: 'أ. منى عبد الله', title: 'أخصائية تخاطب ونطق', specialty: 'اللغة والتخاطب', governorate: 'القاهرة', years: 7, rating: 4.8, reviews: 64, sessions: 310, tone: 'blue', avatar: 'أ.م', bio: 'جلسات تخاطب وتنمية لغة للأطفال من ٣ إلى ١٠ سنوات مع تدريب الأسرة بالمنزل.', available: true, price: 300 },
  { id: 'sp-3', name: 'د. كريم فؤاد', title: 'أخصائي نفسي تربوي', specialty: 'السلوك والقيم', governorate: 'الجيزة', years: 12, rating: 5.0, reviews: 112, sessions: 600, tone: 'mint', avatar: 'د.ك', bio: 'استشارات سلوكية للأطفال والمراهقين ودعم الأسر في إدارة السلوك الإيجابي.', available: false, price: 450 },
  { id: 'sp-4', name: 'أ. رانيا سعيد', title: 'مدرسة تكنولوجيا وتعليم رقمي', specialty: 'التأهيل التكنولوجي', governorate: 'الإسكندرية', years: 6, rating: 4.7, reviews: 41, sessions: 190, tone: 'apricot', avatar: 'أ.ر', bio: 'تعليم مهارات الحاسوب والبرمجة للأطفال وأمن استخدام الإنترنت.', available: true, price: 250 },
  { id: 'sp-5', name: 'أ. محمود عبد الرحمن', title: 'مدرس رياضيات', specialty: 'المهارات الأكاديمية', governorate: 'القليوبية', years: 12, rating: 4.9, reviews: 130, sessions: 780, tone: 'pink', avatar: 'أ.م', bio: 'تبسيط الرياضيات للمرحلة الابتدائية بأساليب تفاعلية وبنك أسئلة تدريجي.', available: true, price: 200 },
];

export const IEP_GOALS: IepGoal[] = [
  { id: 'g-1', domain: 'المهارات الأكاديمية', goal: 'يحل مسائل الجمع والطرح حتى ١٠٠٠ بصورة صحيحة', score: 4, notes: 'يحتاج تدريباً إضافياً على استعادة التجميع' },
  { id: 'g-2', domain: 'اللغة والتخاطب', goal: 'يقرأ فقرة قصيرة بطلاقة وبدون تردد', score: 3, notes: 'تحسن ملحوظ خلال آخر أسبوعين' },
  { id: 'g-3', domain: 'المهارات المعرفية', goal: 'يصنّف الأشكال حسب الخصائص ويعبّر عن السبب', score: 5 },
  { id: 'g-4', domain: 'السلوك والقيم', goal: 'يلتزم بقواعد الفصل ويشارك بإيجابية', score: 4 },
  { id: 'g-5', domain: 'التأهيل التكنولوجي', goal: 'يستخدم المنصة والعارض بأمان وباستقلالية', score: 5 },
];

export const TRAINING_COURSES: TrainingCourse[] = [
  { id: 't-1', title: 'التعليم التفاعلي وبناء الكورس المصوّر', audience: 'المدرسون', hours: 12, lessons: 8, tone: 'blue', emoji: '🎥', trainer: 'أ. محمود عبد الرحمن', certificate: true, enrolled: 340 },
  { id: 't-2', title: 'إعداد البرنامج الفردي (IEP) وتقييم الأهداف', audience: 'الأخصائيون', hours: 16, lessons: 10, tone: 'violet', emoji: '📋', trainer: 'د. هبة مصطفى', certificate: true, enrolled: 210 },
  { id: 't-3', title: 'دعم الطفل دراسياً ومتابعته من المنزل', audience: 'أولياء الأمور', hours: 6, lessons: 5, tone: 'mint', emoji: '🏡', trainer: 'د. كريم فؤاد', certificate: true, enrolled: 890 },
  { id: 't-4', title: 'استخدام الذكاء الاصطناعي في بنك الأسئلة', audience: 'المدرسون والفرق التعليمية', hours: 8, lessons: 6, tone: 'apricot', emoji: '🤖', trainer: 'أ. رانيا سعيد', certificate: true, enrolled: 155 },
];

export const ATTENDANCE: CenterAttendance[] = [
  { date: '2027-01-02', status: 'حاضر' },
  { date: '2027-01-01', status: 'حاضر' },
  { date: '2026-12-31', status: 'حاضر' },
  { date: '2026-12-30', status: 'متأخر', notes: 'تأخر ١٠ دقائق' },
  { date: '2026-12-29', status: 'حاضر' },
  { date: '2026-12-28', status: 'غائب', notes: 'إجازة بطلب من ولي الأمر' },
  { date: '2026-12-27', status: 'حاضر' },
  { date: '2026-12-26', status: 'حاضر' },
];

export const SUBSCRIPTION_PLANS = [
  { id: 'trial', name: 'تجربة مجانية', period: 'يومان', price: 0, days: 2, desc: 'جرّب المنصة والأنشطة قبل الاشتراك', badge: 'ابدأ مجاناً', tone: 'mint' as const },
  { id: 'month', name: 'باقة شهر', period: '٣٠ يوم', price: 350, days: 30, desc: 'كورسات + أنشطة + امتحانات', badge: 'الأكثر طلباً', tone: 'blue' as const },
  { id: 'quarter', name: 'باقة ٣ شهور', period: '٩٠ يوم', price: 950, days: 90, desc: 'توفير ١٠٪ + تقرير شهري لولي الأمر', badge: 'الأفضل قيمة', tone: 'violet' as const },
  { id: 'year', name: 'باقة سنة', period: '٣٦٥ يوم', price: 2900, days: 365, desc: 'توفير ٣١٪ + استشارة أسرية مجانية', badge: 'وفر ١٠٠٠ جنيه', tone: 'apricot' as const },
];

export const ROLE_META = [
  { id: 'student' as const, title: 'أنا طالب', subtitle: 'كورساتي، أنشطة، امتحانات ونجومي', emoji: '🎒', tone: 'blue' as const },
  { id: 'parent' as const, title: 'أنا ولي أمر', subtitle: 'متابعة الأبناء والتقرير الموحّد', emoji: '👨‍👩‍👧', tone: 'mint' as const },
  { id: 'specialist' as const, title: 'أخصائي أو مدرس', subtitle: 'الكورسات، الخطط الفردية وبنك الأسئلة', emoji: '👩‍🏫', tone: 'violet' as const },
  { id: 'institution' as const, title: 'مدرسة / مؤسسة', subtitle: 'باقات الطلاب، الفريق والتقارير', emoji: '🏫', tone: 'apricot' as const },
  { id: 'assistant' as const, title: 'المساعد الإداري', subtitle: 'الإيصالات، الواجبات والحضور', emoji: '🧾', tone: 'pink' as const },
  { id: 'support' as const, title: 'صندوق الدعم المجتمعي', subtitle: 'طلب منحة بسرية وكرامة', emoji: '🤝', tone: 'mint' as const },
];
