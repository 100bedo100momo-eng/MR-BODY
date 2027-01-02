import type { BookItem, Coupon, ExamSlot, Lecture, LoginAttempt, Reservation, Stage, Student, WorkshopSlot } from '../types';

export const BRAND = {
  name: 'Physics Pros',
  teacherAr: 'مستر عمر خالد رعية',
  teacherEn: 'Mr. Omar Khaled Raeia',
  whatsapp: '201223263346',
  whatsappLabel: '+20 12 23263346',
  facebook: 'https://www.facebook.com/mr.omarraeia',
  instagram: 'https://www.instagram.com/mr.omarraeia/',
};

export const waLink = (text: string) => `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(text)}`;

export const STAGES: { id: Stage; en: string; title: string; mode: string; badge: string; bullets: string[]; note: string }[] = [
  {
    id: '3rd', en: '3rd SECONDARY', title: 'الصف الثالث الثانوي', mode: 'في السنتر + أونلاين', badge: 'الأكثر تسجيلاً',
    bullets: ['المحاضرات', 'المراجعات', 'الامتحانات', 'Workshops', 'ليلة الامتحان', 'إلحق نفسك'],
    note: 'نفس الشرح بطريقتين: تحضر في السنتر أو تذاكر أونلاين من التطبيق بنفس النظام.',
  },
  {
    id: '2nd', en: '2nd SECONDARY · BACCALAUREATE', title: 'الصف الثاني الثانوي – بكالوريا', mode: 'أونلاين فقط', badge: 'أونلاين',
    bullets: ['المحاضرات', 'المراجعات', 'الامتحانات', 'فيديو الواجب', 'Workshops أونلاين'],
    note: 'محاضرات مسجّلة ومقسّمة لأجزاء، بتفتح بعد حل الكويز التراكمي ومتاحة أسبوع كامل.',
  },
];

export const STUDENTS: Student[] = [
  {
    id: 'PP-3042', name: 'يوسف أحمد محمود', phone: '01023456789', parentPhone: '01098765432', parentName: 'أحمد محمود',
    stage: '3rd', track: 'center', active: true, compensationLeft: 3, extensionLeft: 2,
    deviceId: 'DEV-9F3A-21', deviceLabel: 'Samsung A54 · العبور',
    notifications: { father: true, mother: true, desktop: false },
    attendance: [
      { date: '2026-12-26', status: 'حاضر' }, { date: '2026-12-19', status: 'حاضر' },
      { date: '2026-12-12', status: 'تعويض أونلاين' }, { date: '2026-12-05', status: 'حاضر' },
    ],
    quizScores: [
      { lectureId: 'L-W1', title: 'كويز الميكانيكا التراكمي', score: 34, total: 40, date: '2026-12-26' },
      { lectureId: 'L-W2', title: 'كويز الشغل والطاقة', score: 29, total: 40, date: '2027-01-01' },
    ],
    examScores: [
      { title: 'امتحان شهر ديسمبر', score: 27, total: 30, date: '2026-12-28' },
      { title: 'امتحان شهر نوفمبر', score: 25, total: 30, date: '2026-11-29' },
    ],
  },
  {
    id: 'PP-2187', name: 'مريم خالد السيد', phone: '01114567890', parentPhone: '01122334455', parentName: 'خالد السيد',
    stage: '2nd', track: 'online', active: true, compensationLeft: 0, extensionLeft: 1,
    deviceId: 'DEV-3B81-90', deviceLabel: 'iPad · مدينة نصر',
    notifications: { father: true, mother: false, desktop: true },
    attendance: [
      { date: '2026-12-27', status: 'حاضر' }, { date: '2026-12-20', status: 'حاضر' },
    ],
    quizScores: [
      { lectureId: 'L-B1', title: 'كويز الق KA & الكهرباء', score: 37, total: 40, date: '2026-12-27' },
    ],
    examScores: [{ title: 'امتحان شهر ديسمبر', score: 28, total: 30, date: '2026-12-29' }],
  },
  {
    id: 'PP-3059', name: 'عمر محمد علي', phone: '01288765432', parentPhone: '01233445566', parentName: 'محمد علي',
    stage: '3rd', track: 'center', active: true, compensationLeft: 1, extensionLeft: 0,
    deviceId: 'DEV-A191-88', deviceLabel: 'iPhone 13 · القاهرة',
    notifications: { father: true, mother: true, desktop: true },
    attendance: [
      { date: '2026-12-26', status: 'تعويض أونلاين' }, { date: '2026-12-19', status: 'حاضر' },
    ],
    quizScores: [{ lectureId: 'L-W1', title: 'كويز الميكانيكا التراكمي', score: 26, total: 40, date: '2026-12-24' }],
    examScores: [{ title: 'امتحان شهر ديسمبر', score: 21, total: 30, date: '2026-12-28' }],
  },
];

export const LECTURES: Lecture[] = [
  {
    id: 'L-W2', title: 'الشغل والطاقة الحركية · محاضرة الأسبوع ٢', week: 'الأسبوع ٢', date: '2027-01-02',
    stage: '3rd', category: 'محاضرة', durationLabel: '٣ – ٤ ساعات', validDays: 7, activatedAt: '2026-12-30', extendedHours: 0,
    quiz: {
      title: 'كويز تراكمي قبل المحاضرة · ٤٠ دقيقة', durationMin: 40,
      questions: [
        { id: 'q1', text: 'جسم كتلته ٢ كجم تحرّك بسرعة ٤ م/ث، ما قيمة طاقته الحركية؟', options: ['٨ جول', '١٦ جول', '٣٢ جول', '٤ جول'], correctIndex: 1, explanation: 'ط = ½ ك س² = ½ × ٢ × ٤² = ١٦ جول.' },
        { id: 'q2', text: 'قوة ١٠ نيوتن دفعت جسماً مسافة ٣ أمتار في اتجاه القوة، فما الشغل المبذول؟', options: ['٣٠ جول', '١٣ جول', '٧ جول', '٣ جول'], correctIndex: 0, explanation: 'الشغل = القوة × الإزاحة × جا الزاوية = ١٠ × ٣ × ١ = ٣٠ جول.' },
        { id: 'q3', text: 'أي من الكميات التالية تُقاس بوحدة الواط؟', options: ['الشغل', 'القدرة', 'الزخم', 'التسارع'], correctIndex: 1, explanation: 'الواط وحدة قياس القدرة، والقدرة = الشغل ÷ الزمن.' },
      ],
    },
    parts: [
      { id: 'p1', title: 'الجزء ١: مفهوم الشغل وحسابه بالمتجهات', durationMin: 48, source: 'demo', pdf: 'شيت_الشغل_والطاقة.pdf' },
      { id: 'p2', title: 'الجزء ٢: الطاقة الحركية والكامنة ونظرية الشغل والطاقة', durationMin: 55, source: 'demo' },
      { id: 'p3', title: 'الجزء ٣: أفكار المسائل وطرق الحل على الامتحان', durationMin: 62, source: 'demo', pdf: 'أفكار_مسائل_الطاقة.pdf' },
    ],
    homeworkVideoTitle: 'فيديو حل واجب الشغل والطاقة (١٢ مسألة)',
    classSheet: 'Class Sheet · تدريب على ٤٥ سؤالاً من بنك المعرفة والجمهورية',
  },
  {
    id: 'L-W1', title: 'قوانين نيوتن وتطبيقاتها · محاضرة الأسبوع ١', week: 'الأسبوع ١', date: '2026-12-26',
    stage: '3rd', category: 'محاضرة', durationLabel: '٣ – ٤ ساعات', validDays: 7, activatedAt: '2026-12-25', extendedHours: 0,
    quiz: {
      title: 'كويز تراكمي قبل المحاضرة · ٤٠ دقيقة', durationMin: 40,
      questions: [
        { id: 'q4', text: 'قوة محصلة ٦ نيوتن أثرت على كتلة ٣ كجم، فما التسارع؟', options: ['٢ م/ث²', '١٨ م/ث²', '٣ م/ث²', '٩ م/ث²'], correctIndex: 0, explanation: 'من قانون نيوتن الثاني: ق = ك × ت ← ت = ٦ ÷ ٣ = ٢ م/ث².' },
        { id: 'q5', text: 'قانون نيوتن الثالث ينص على أن لكل فعل رد فعل…', options: ['مساوٍ له في المقدار ومعاكس في الاتجاه', 'أكبر منه', 'أصغر منه', 'في نفس الاتجاه'], correctIndex: 0, explanation: 'الفعل ورد الفعل متساويان في المقدار ومتعاكسان في الاتجاه ويسريان على جسمين مختلفين.' },
      ],
    },
    parts: [
      { id: 'p4', title: 'الجزء ١: القوة وقوانين نيوتن الثلاثة', durationMin: 52, source: 'demo' },
      { id: 'p5', title: 'الجزء ٢: مسائل السلك والبكرة والمستوى المائل', durationMin: 58, source: 'demo' },
    ],
    homeworkVideoTitle: 'فيديو حل واجب قوانين نيوتن',
    classSheet: 'Class Sheet · مسائل نيوتن المتقدمة',
  },
  {
    id: 'L-B1', title: 'قانون أوم والدوائر الكهربائية · بكالوريا', week: 'الأسبوع ٢', date: '2026-12-27',
    stage: '2nd', category: 'محاضرة', durationLabel: 'فيديوهات مقسّمة', validDays: 7, activatedAt: '2027-01-01', extendedHours: 0,
    quiz: {
      title: 'كويز تراكمي قبل المحاضرة · ٣٨ دقيقة', durationMin: 38,
      questions: [
        { id: 'q6', text: 'مقاومة ٤ أوم يمر بها تيار ٣ أمبير، ما فرق الجهد بين طرفيها؟', options: ['٧ فولت', '١٢ فولت', '١ فولت', '٤٣ فولت'], correctIndex: 1, explanation: 'من قانون أوم: ف = ت × م = ٣ × ٤ = ١٢ فولت.' },
        { id: 'q7', text: 'عند توصيل مقاومتين على التوازي فإن المقاومة المكافئة…', options: ['تكون أصغر من أصغر مقاومة', 'تكون أكبر من أكبر مقاومة', 'تساوي مجموعهما', 'لا تتغير'], correctIndex: 0, explanation: 'في التوازي يزيد مسار التيار فتقل المقاومة المكافئة عن أصغر مقاومة.' },
      ],
    },
    parts: [
      { id: 'p6', title: 'الجزء ١: قانون أوم وعلاقة الجهد والتيار', durationMin: 42, source: 'demo' },
      { id: 'p7', title: 'الجزء ٢: التوالي والتوازي وقياس المقاومة', durationMin: 49, source: 'demo' },
    ],
    homeworkVideoTitle: 'فيديو حل واجب الدوائر الكهربائية',
    classSheet: 'Class Sheet · تدريب على دوائر التوالي والتوازي',
  },
];

export const WORKSHOP_SLOTS: WorkshopSlot[] = [
  { id: 'ws-1', title: 'Workshop: أفكار مسائل الميكانيكا', mode: 'center', date: '2027-01-06', time: '٥:٠٠ م', seatsLeft: 8, stage: '3rd' },
  { id: 'ws-2', title: 'Zoom Workshop: حل أسئلة الجمهورية', mode: 'Zoom workshop', date: '2027-01-08', time: '٨:٠٠ م', seatsLeft: 24, stage: '3rd' },
  { id: 'ws-3', title: 'Zoom Workshop: الدوائر الكهربائية', mode: 'Zoom workshop', date: '2027-01-09', time: '٧:٣٠ م', seatsLeft: 32, stage: '2nd' },
  { id: 'ws-4', title: 'Workshop: ليلة الامتحان · مراجعة شاملة', mode: 'center', date: '2027-01-13', time: '٤:٠٠ م', seatsLeft: 5, stage: '3rd' },
];

export const EXAM_SLOTS: ExamSlot[] = [
  { id: 'ex-1', title: 'امتحان شهر يناير · تالتة ثانوي', date: '2027-01-16', time: '١١:٠٠ ص', center: 'سنتر Physics Pros – العبور', seatsLeft: 14 },
  { id: 'ex-2', title: 'امتحان شهر يناير · تالتة ثانوي (ميعاد ثانٍ)', date: '2027-01-17', time: '٣:٠٠ م', center: 'سنتر Physics Pros – العبور', seatsLeft: 9 },
  { id: 'ex-3', title: 'امتحان شهر يناير · تانية ثانوي بكالوريا', date: '2027-01-18', time: '١١:٠٠ ص', center: 'سنتر Physics Pros – العبور', seatsLeft: 18 },
];

export const BOOKS: BookItem[] = [
  { id: 'bk-1', title: 'ملزمة الميكانيكا والشغل والطاقة', stage: '3rd', price: 180, desc: 'أسئلة بنك المعرفة + حصص مصر + الكتب الخارجية + أسئلة الجمهورية' },
  { id: 'bk-2', title: 'ملزمة الكهرباء والموجات', stage: '3rd', price: 165, desc: 'تدريجات امتحانية كاملة مع نماذج الإجابة' },
  { id: 'bk-3', title: 'ملزمة بكالوريا · الفيزياء', stage: '2nd', price: 150, desc: 'كل المصادر في كتاب واحد لتانية ثانوي بكالوريا' },
];

export const INITIAL_RESERVATIONS: Reservation[] = [
  { id: 'RSV-1042', type: 'book', itemTitle: 'ملزمة الميكانيكا والشغل والطاقة', detail: 'الشحن عبر البريد السريع · العبور', studentId: 'PP-3042', date: '2026-12-28', status: 'قيد الشحن' },
  { id: 'RSV-1038', type: 'exam', itemTitle: 'امتحان شهر ديسمبر · تالتة ثانوي', detail: 'سنتر Physics Pros – العبور · ١١:٠٠ ص', studentId: 'PP-3042', date: '2026-12-28', status: 'مؤكّد' },
];

export const COUPONS: Coupon[] = [
  { code: 'PP-TRIAL7', title: 'تفعيل أسبوع كامل (٧ أيام)', days: 7, active: true, expires: '2027-12-31' },
  { code: 'PP-PHYSICS30', title: 'اشتراك ٣٠ يوم', days: 30, active: true, expires: '2027-12-31' },
  { code: 'PP-WORKSHOP', title: 'دعوة Workshop مجانية', days: 7, usedBy: 'مريم خالد السيد', active: false, expires: '2027-06-30' },
];

export const LOGIN_ATTEMPTS: LoginAttempt[] = [
  { id: 'A1', student: 'يوسف أحمد محمود · PP-3042', device: 'Samsung A54 · القليوبية', time: '2027-01-02 09:12', status: 'مسموح', ip: '41.33.XX.XX' },
  { id: 'A2', student: 'يوسف أحمد محمود · PP-3042', device: 'Chrome / Windows · الجيزة', time: '2027-01-01 21:40', status: 'مشبوه', ip: '197.45.XX.XX' },
  { id: 'A3', student: 'مريم خالد السيد · PP-2187', device: 'iPad · القاهرة', time: '2027-01-02 10:05', status: 'مسموح', ip: '156.203.XX.XX' },
];

export const FAQ = [
  {
    q: 'نظام المحاضرة بيمشي إزاي؟',
    a: 'طلاب السنتر: محاضرة واحدة في الأسبوع من ٣ لـ ٤ ساعات، قبلها كويز أسبوعي ٤٠ دقيقة، وبعدين شرح مفصل للدرس وأفكار المسائل وطرق الحل. طلاب الأونلاين: المحاضرة فيديوهات مقسمة لأجزاء على التطبيق، متاحة أسبوع كامل من يوم الشراء، وبتفتح بعد ما تحل كويز تراكمي الأول.',
  },
  {
    q: 'لو معرفتش أحضر محاضرتي في ميعادها (طلاب السنتر)؟',
    a: 'تواصل معانا علشان نبلغك بمواعيد التعويض المتاحة خلال الأسبوع، أو عوّضها أونلاين من حسابك. لكل طالب ٣ مرات بس لتعويض الحصة أونلاين على مدار السنة، وبعدها الحساب بيتحول أونلاين تلقائياً.',
  },
  {
    q: 'مدة الحصة خلصت وأنا محتاجها؟',
    a: 'ليك مرتين في السنة تمدّ فيهم أي حصة، وكل تمديد بيفتح الحصة ٢٤ ساعة إضافية من البروفايل مباشرة.',
  },
  {
    q: 'لو عندي سؤال علمي أسأل إزاي؟',
    a: 'طالب السنتر يقابل المساعدين الأكاديميين قبل المحاضرة، وفيه واتساب للدعم العلمي طول الأسبوع في ساعات العمل. وتقدر تحجز Workshop في السنتر أو Zoom workshop لو أونلاين من البروفايل ← Workshop Reservation.',
  },
  {
    q: 'لو عندي مشكلة فنية في التطبيق؟',
    a: 'فريق الدعم الفني متاح طول أيام الأسبوع؛ ابعت سكرين شوت بالمشكلة على واتساب وهنحلها لك في أسرع وقت. الدعم العلمي غير الدعم الفني: الأول للمسائل والشرح، والتاني للتطبيق والاشتراك.',
  },
  {
    q: 'أحجز ميعاد امتحان الشهر في السنتر إزاي؟',
    a: 'من البروفايل اختار Exam Reservation وحدد الميعاد. طلاب الأونلاين كمان يقدروا يحضروا امتحان الشهر في السنتر بعد الحجز مباشرة.',
  },
  {
    q: 'هحتاج كتب خارجية؟',
    a: 'لا. الملازم فيها أسئلة من كل المصادر: بنك المعرفة، حصص مصر، الكتب الخارجية، وأسئلة الجمهورية. لو خلّصت أسئلة الملازم كلها تقدر تستخدم أي مصدر إضافي قبل امتحانات الشهور.',
  },
  {
    q: 'ولي الأمر يتابع إزاي؟',
    a: 'اكتب الـ ID بتاع الطالب في الصفحة الرئيسية أو صفحة متابعة ولي الأمر وهتظهر لك الحضور ودرجات الكويزات والامتحانات فوراً، وتقدر تشغّل الإشعارات على أكتر من جهاز (موبايل الأب، موبايل الأم، أو الكمبيوتر).',
  },
];

export const DOWNLOAD_PLATFORMS = [
  { name: 'أندرويد', sub: 'Google Play', badge: 'ANDROID', icon: '🤖', store: 'GET IT ON Google Play', tone: 'mint' as const, url: 'https://play.google.com/store/apps/details?id=com.omarraeia.students' },
  { name: 'آيفون', sub: 'App Store', badge: 'iOS', icon: '🍎', store: 'Download on the App Store', tone: 'navy' as const, url: 'https://apps.apple.com/app/id6447592692' },
  { name: 'هواوي', sub: 'AppGallery', badge: 'HARMONY', icon: '🔴', store: 'EXPLORE IT ON AppGallery', tone: 'rose' as const, url: 'https://appgallery.cloud.huawei.com/ag/n/app/C108300593?locale=en_US' },
  { name: 'ويندوز', sub: 'Windows App', badge: 'WINDOWS', icon: '🪟', store: 'Microsoft Store', tone: 'blue' as const, url: '' },
  { name: 'ماك', sub: 'macOS App', badge: 'macOS', icon: '💻', store: 'Mac App Store', tone: 'violet' as const, url: '' },
];
