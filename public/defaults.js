// الإعدادات الافتراضية — يستخدمها السيرفر والواجهة (وضع التجربة)
(function (root) {
  const DEFAULT_CONFIG = {
    language: 'ar',            // لغة اللعبة واللوحة: ar | tr | en | fr
    title: '',                 // فاضي = العنوان حسب اللغة
    subtitle: '',              // فاضي = النص حسب اللغة
    username: '',
    signApiKey: '',
    autoReconnect: true,
    game: {
      mode: 'target',          // target = يفوز أول من يصل للهدف | relative = بلا نهاية، المتصدر بآخر المضمار
      target: 5000,            // نقاط الفوز
      pointsPerDiamond: 10,    // نقاط لكل ماسة من أي هدية (لدولة اللاعب)
      otherGifts: 'team',      // team = أي هدية ثانية تُحسب لفريق المشاهد | ignore
      pointsPerLike: 1,        // نقاط لكل لايك (لفريق المشاهد)
      pointsPerComment: 5,     // نقاط عند كتابة اسم الدولة
      autoResetSec: 15,        // بدء جولة جديدة بعد الفوز (0 = يدوي)
      showLegend: false,
      badgeScale: 1,           // حجم بطاقات الدول (الرقم والعلم والاسم والنقاط)
      bgFlagScale: 1           // حجم الأعلام على الأعمدة خلف النمر (0 = إخفاء)
    },
    music: {
      mode: 'leader',          // leader = أغنية المتصدر شغالة طول الوقت | boost = أغنية الدولة اللي تقدمت | off
      output: 'overlay',       // overlay = الصوت من واجهة اللعبة (OBS) | panel = من لوحة التحكم
      holdSec: 0,              // 0 = الأغنية بتضل شغالة لحد ما دولة تانية تتقدّم | رقم = بتوقف بعد هالثواني من آخر تقدّم
      volume: 0.8,
      muted: false,           // كتم الصوت
      winnerSong: true
    },
    animal: {
      type: 'sprite',          // tiger = نمر مرسوم | sprite = صورة/GIF/شريط إطارات | video = فيديو (شفاف أو شاشة خضراء)
      file: '/tiger-photo.png',        // صورة النمر الحقيقي (مرفقة مع اللعبة)
      frames: 1,
      fps: 14,
      flagAlpha: 0.95,         // وضوح العلم فوق جسم النمر
      stripes: true,
      key: 'none',             // إزالة خلفية الفيديو: none | green | blue
      mirror: true,            // اقلب الاتجاه (صورة النمر الأصلية متجهة لليسار)
      size: 0.72,              // حجم النمر من الملف بالنسبة لارتفاع المضمار
      legTop: 0.58,            // من وين تبدأ الأرجل بالصورة (نسبة من الارتفاع)
      legSplit: 0.55,          // الحد بين الأرجل الخلفية والأمامية (نسبة من العرض)
      legSwing: 0.07,          // قوة حركة الأرجل (للصور المرفوعة)
      motion: 1.3              // سرعة ركض النمر
    },
    countries: [
      { id: 'ku', name: 'كردستان', keywords: ['كردستان', 'كوردستان', 'كرد', 'kurdistan', 'kurd', 'kürdistan'], flag: { type: 'builtin', value: 'kurdistan' }, gift: { id: null, name: 'Rose', image: '' }, song: '' },
      { id: 'tr', name: 'تركيا', keywords: ['تركيا', 'turkey', 'türkiye', 'turkiye'], flag: { type: 'builtin', value: 'turkey' }, gift: { id: null, name: 'TikTok', image: '' }, song: '' },
      { id: 'sy', name: 'سوريا', keywords: ['سوريا', 'سورية', 'syria', 'suriye'], flag: { type: 'builtin', value: 'syria' }, gift: { id: null, name: 'Ice Cream Cone', image: '' }, song: '' },
      { id: 'iq', name: 'العراق', keywords: ['العراق', 'عراق', 'iraq', 'irak'], flag: { type: 'builtin', value: 'iraq' }, gift: { id: null, name: 'Finger Heart', image: '' }, song: '' },
      { id: 'ps', name: 'فلسطين', keywords: ['فلسطين', 'palestine', 'filistin'], flag: { type: 'builtin', value: 'palestine' }, gift: { id: null, name: 'GG', image: '' }, song: '' },
      { id: 'az', name: 'أذربيجان', keywords: ['أذربيجان', 'اذربيجان', 'azerbaijan', 'azerbaycan'], flag: { type: 'builtin', value: 'azerbaijan' }, gift: { id: null, name: 'Heart Me', image: '' }, song: '' }
    ]
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = DEFAULT_CONFIG;
  else root.DEFAULT_CONFIG = DEFAULT_CONFIG;
})(this);
