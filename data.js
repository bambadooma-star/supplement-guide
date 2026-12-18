const GOAL_END_DATE = "2027-12-31T23:59:59";

const SYMPTOMS = [
  { id: "fatigue", label: "עייפות / חוסר אנרגיה" },
  { id: "stress", label: "סטרס / מתח / חרדה" },
  { id: "sleep", label: "קושי להירדם / שינה לא רגועה" },
  { id: "focus", label: "קושי בריכוז / ערפל מוחי" },
  { id: "immune", label: "חולשה חיסונית / תחילת התקררות" },
  { id: "allergy", label: "אלרגיות / גודש באף" },
  { id: "inflammation", label: "דלקתיות / כאבי פרקים" },
  { id: "muscle", label: "התכווצויות / תפיסות שרירים / התאוששות מאימון" },
  { id: "gut", label: "אי נוחות בבטן / עיכול רגיש / נפיחות" },
  { id: "skin", label: "יובש בעור / החלמת פצעים" },
  { id: "mood", label: "ירידה במצב רוח / מיעוט שמש" }
];

const TIME_OPTIONS = [
  { id: "after_wake", label: "אחרי שינה (בוקר מוקדם)" },
  { id: "before_breakfast", label: "לפני ארוחת בוקר" },
  { id: "after_breakfast", label: "אחרי ארוחת בוקר" },
  { id: "before_lunch", label: "לפני ארוחת צהריים" },
  { id: "after_lunch", label: "אחרי ארוחת צהריים" },
  { id: "before_dinner", label: "לפני ארוחת ערב" },
  { id: "after_dinner", label: "אחרי ארוחת ערב" },
  { id: "before_sleep", label: "לפני שינה" }
];

const STOMACH_OPTIONS = [
  { id: "any", label: "לא משנה" },
  { id: "empty", label: "קיבה ריקה" },
  { id: "full", label: "קיבה מלאה (עם / אחרי אוכל)" }
];

const SUPPLEMENTS = [
  {
    id: "quercetin",
    name: "קוורצטין (Quercetin)",
    brand: "Nutricost",
    dosePerUnit: "500 מ\"ג לכמוסה",
    packageInfo: "120 כמוסות",
    group: "delivery",
    initialUnits: 120,
    unitLabel: "כמוסות",
    isEstimatedCount: false,
    stomach: "full",
    bestTimes: ["after_breakfast", "after_lunch"],
    avoidTimes: ["before_sleep"],
    symptoms: ["allergy", "immune", "inflammation"],
    howToTake: "כמוסה אחת עם ארוחה (רצוי עם שומן קל או ויטמין C לספיגה משופרת).",
    notes: "אושר מהמשלוח (14.12.2026). נוגד חמצון התומך בתגובה אלרגית ובמערכת החיסון."
  },
  {
    id: "beta_glucan",
    name: "בטא-גלוקן 1-3, 1-6",
    brand: "California Gold Nutrition",
    dosePerUnit: "200 מ\"ג לכמוסה",
    packageInfo: "60 כמוסות צמחיות",
    group: "delivery",
    initialUnits: 60,
    unitLabel: "כמוסות",
    isEstimatedCount: false,
    stomach: "empty",
    bestTimes: ["after_wake", "before_breakfast", "before_lunch", "before_dinner"],
    avoidTimes: [],
    symptoms: ["immune", "allergy"],
    howToTake: "כמוסה אחת על קיבה ריקה עם כוס מים, כ-30 דקות לפני האוכל.",
    notes: "אושר מהמשלוח (14.12.2026). מומלץ בעיקר בתקופות עומס או תחילת התקררות."
  },
  {
    id: "l_theanine",
    name: "L-תיאנין (Suntheanine®)",
    brand: "Vitacost (סדרת Advanced)",
    dosePerUnit: "100 מ\"ג לכמוסה",
    packageInfo: "60 כמוסות",
    group: "delivery",
    initialUnits: 60,
    unitLabel: "כמוסות",
    isEstimatedCount: false,
    stomach: "either",
    bestTimes: ["after_wake", "before_breakfast", "after_breakfast", "before_lunch", "before_sleep"],
    avoidTimes: [],
    symptoms: ["stress", "focus", "sleep"],
    howToTake: "כמוסה אחת ביום לריכוז רגוע (בוקר/צהריים) או בערב לקראת שינה.",
    notes: "אושר מהמשלוח (14.12.2026). אינו מרדים בכוח אך מפחית מתח מחשבתי."
  },
  {
    id: "zinc_picolinate",
    name: "אבץ פיקולינט (Zinc Picolinate)",
    brand: "Swanson Vitamins",
    dosePerUnit: "22 מ\"ג לכמוסה",
    packageInfo: "60 כמוסות",
    group: "delivery",
    initialUnits: 60,
    unitLabel: "כמוסות",
    isEstimatedCount: false,
    stomach: "full",
    bestTimes: ["after_breakfast", "after_lunch", "after_dinner"],
    avoidTimes: [],
    symptoms: ["immune", "skin", "gut"],
    howToTake: "כמוסה אחת מיד אחרי ארוחה מלאה (אבץ על קיבה ריקה עלול לגרום לבחילה).",
    notes: "אושר מהמשלוח (14.12.2026) — מיישב את המינון (22 מ\"ג). לא לקחת באותו יום עם מגנזיום+אבץ של Life כדי למנוע עודף אבץ."
  },
  {
    id: "creatine",
    name: "קריאטין מונוהידרט טהור (ללא טעם)",
    brand: "California Gold Nutrition (Sport)",
    dosePerUnit: "אבקה — 5 גרם לסקופ",
    packageInfo: "454 גרם (~90 מנות)",
    group: "delivery",
    initialUnits: 90,
    unitLabel: "מנות (5 גרם)",
    isEstimatedCount: false,
    stomach: "either",
    bestTimes: ["after_breakfast", "after_lunch", "after_dinner"],
    avoidTimes: [],
    symptoms: ["fatigue", "muscle", "focus"],
    howToTake: "סקופ אחד (5 גרם) מעורבב במים או בשייק, רצוי בעקביות יומית ובליווי שתייה מספקת.",
    notes: "אושר מהמשלוח (14.12.2026). כ-90 מנות באריזה; דורש התמדה קבועה להשפעה מצטברת."
  },
  {
    id: "l_glutamine",
    name: "אבקת L-גלוטמין (AjiPure®, ללא גלוטן)",
    brand: "California Gold Nutrition (Sport)",
    dosePerUnit: "אבקה — 5 גרם לסקופ",
    packageInfo: "454 גרם / ליברה 1 (~90 מנות)",
    group: "delivery",
    initialUnits: 90,
    unitLabel: "מנות (5 גרם)",
    isEstimatedCount: false,
    stomach: "empty",
    bestTimes: ["after_wake", "before_breakfast", "before_lunch", "before_sleep"],
    avoidTimes: [],
    symptoms: ["gut", "muscle", "immune"],
    howToTake: "סקופ אחד (5 גרם) במים בטמפרטורת החדר או קרים, על קיבה ריקה (לא במשקה חם).",
    notes: "אושר מהמשלוח (14.12.2026). תומך ברירית המעי ובהתאוששות שרירים."
  },
  {
    id: "vitamin_d3",
    name: "ויטמין D3",
    brand: "Boots",
    dosePerUnit: "400 יחב\"ל לטבלייה",
    packageInfo: "מלאי ביתי (כמות טבליות ניתנת לעדכון)",
    group: "home",
    initialUnits: 60,
    unitLabel: "טבליות",
    isEstimatedCount: true,
    stomach: "full",
    bestTimes: ["after_breakfast", "after_lunch"],
    avoidTimes: ["before_sleep", "after_dinner"],
    symptoms: ["fatigue", "immune", "mood", "muscle"],
    howToTake: "2–3 טבליות (800–1,200 יחב\"ל לפי תיעוד הפרופיל) עם ארוחה המכילה שומן, בשעות היום.",
    notes: "עדיף בבוקר/צהריים ולא לפני שינה (עלול להפריע לייצור מלטונין אצל חלק מהאנשים)."
  },
  {
    id: "magnesium_life",
    name: "מגנזיום ביסגליצינאט + אבץ + ויטמין B6",
    brand: "Life (לייף)",
    dosePerUnit: "לא צוינה כמות אלמנטלית לכמוסה",
    packageInfo: "מלאי ביתי (כמות כמוסות ניתנת לעדכון)",
    group: "home",
    initialUnits: 60,
    unitLabel: "כמוסות",
    isEstimatedCount: true,
    stomach: "either",
    bestTimes: ["after_dinner", "before_sleep"],
    avoidTimes: [],
    symptoms: ["sleep", "stress", "muscle", "fatigue"],
    howToTake: "בערב או לפני שינה להרפיית שרירים והרגעה. יש לבדוק תווית לגבי כמות האבץ.",
    notes: "לפני קבלת Swanson אבץ 22 מ\"ג זה היה מקור האבץ היחיד במלאי. לא לשלב באותו יום עם אבץ פיקולינט."
  },
  {
    id: "probiotics",
    name: "פרוביוטיקה",
    brand: "California Gold Nutrition",
    dosePerUnit: "לא צוינה כמות CFU / גרסה מדויקת",
    packageInfo: "מלאי ביתי (כמות כמוסות ניתנת לעדכון)",
    group: "home",
    initialUnits: 60,
    unitLabel: "כמוסות",
    isEstimatedCount: true,
    stomach: "either",
    bestTimes: ["before_breakfast", "after_breakfast", "before_sleep"],
    avoidTimes: [],
    symptoms: ["gut", "immune", "allergy"],
    howToTake: "כמוסה אחת עם מים קרים/פושרים (לא עם שתייה חמה). ניתן לפני ארוחה או איתה.",
    notes: "כדאי לבדוק על האריזה אם מדובר ב-LactoBif בריכוז 5, 30 או 100 מיליארד CFU."
  },
  {
    id: "collagen",
    name: "קולגן פפטידים + חומצה היאלורונית + ויטמין C",
    brand: "לא צוין",
    dosePerUnit: "סקופ של 3 גרם (אבקה)",
    packageInfo: "מלאי ביתי (כמות מנות ניתנת לעדכון)",
    group: "home",
    initialUnits: 60,
    unitLabel: "מנות (3 גרם)",
    isEstimatedCount: true,
    stomach: "either",
    bestTimes: ["after_wake", "before_breakfast", "after_breakfast", "before_sleep"],
    avoidTimes: [],
    symptoms: ["skin", "inflammation", "gut"],
    howToTake: "סקופ אחד (3 גרם) במים, מיץ או קפה/תה, בכל שעה נוחה ביום.",
    notes: "נמדד באבקה (לא בכמוסה); מותג לא תועד. מכיל כבר ויטמין C במינון מסוים."
  },
  {
    id: "vitamin_c",
    name: "ויטמין C לא חומצי",
    brand: "לא צוין",
    dosePerUnit: "1,000 מ\"ג (לפי דיווח נטילה)",
    packageInfo: "מלאי ביתי (כמות יחידות ניתנת לעדכון)",
    group: "home",
    initialUnits: 60,
    unitLabel: "טבליות/כמוסות",
    isEstimatedCount: true,
    stomach: "either",
    bestTimes: ["after_breakfast", "after_lunch"],
    avoidTimes: ["before_sleep"],
    symptoms: ["immune", "allergy", "skin", "fatigue"],
    howToTake: "עם ארוחה או לאחריה (עדין לקיבה כי אינו חומצי). משתלב מצוין עם קוורצטין.",
    notes: "לא אומת במפורש אם 1,000 מ\"ג הם בכמוסה בודדת או בסך המנה — יש לוודא על האריזה."
  },
  {
    id: "omega_3",
    name: "אומגה 3",
    brand: "לא צוין (לבדוק אם Solgar 950)",
    dosePerUnit: "לא צוין (EPA/DHA)",
    packageInfo: "מלאי ביתי (כמות כמוסות ניתנת לעדכון)",
    group: "home",
    initialUnits: 60,
    unitLabel: "כמוסות",
    isEstimatedCount: true,
    stomach: "full",
    bestTimes: ["after_breakfast", "after_lunch", "after_dinner"],
    avoidTimes: [],
    symptoms: ["inflammation", "focus", "mood", "skin"],
    howToTake: "במהלך או מיד אחרי הארוחה המרכזית/השומנית ביותר ביום למניעת טעם לוואי ולספיגה טובה.",
    notes: "בחיפוש הופיע omega 3 solgar 950, אך לא אושר בשיחות שזהו המוצר שבביתך."
  },
  {
    id: "curcumin",
    name: "כורכומין עם ביופרין (BioPerine)",
    brand: "לא צוין",
    dosePerUnit: "לא צוין",
    packageInfo: "מלאי ביתי (כמות כמוסות ניתנת לעדכון)",
    group: "home",
    initialUnits: 60,
    unitLabel: "כמוסות",
    isEstimatedCount: true,
    stomach: "full",
    bestTimes: ["after_lunch", "after_dinner"],
    avoidTimes: [],
    symptoms: ["inflammation", "gut", "mood"],
    howToTake: "עם ארוחה המכילה שומן (השומן והביופרין מעלים משמעותית את הספיגה).",
    notes: "אושר כקיים במלאי הביתי ללא מותג או מינון לכמוסה. ביופרין עלול להשפיע על פירוק תרופות מרשם מסוימות."
  }
];

const DAILY_SCHEDULE = [
  {
    slot: "אחרי שינה / לפני ארוחת בוקר (קיבה ריקה)",
    hint: "לפחות 20–30 דקות לפני האוכל עם מים בטמפרטורת החדר",
    items: [
      { id: "beta_glucan", note: "ספיגה מיטבית על קיבה ריקה (בעיקר בימי צורך חיסוני)" },
      { id: "l_glutamine", note: "סקופ 5 גרם במים קרים/פושרים לתמיכה במעי" },
      { id: "probiotics", note: "אופציונלי לפני אוכל עם מים קרים (לא שתייה חמה)" }
    ]
  },
  {
    slot: "אחרי ארוחת בוקר (קיבה מלאה + מעט שומן)",
    hint: "מונע אי נוחות בבטן וממקסם ספיגה של ויטמינים מסיסי שומן ונוגדי חמצון",
    items: [
      { id: "vitamin_d3", note: "2–3 טבליות (800–1,200 יחב\"ל) — עדיף בבוקר ולא בערב" },
      { id: "quercetin", note: "כמוסה אחת עם ארוחה" },
      { id: "vitamin_c", note: "משתלב היטב לצד הקוורצטין" },
      { id: "collagen", note: "סקופ 3 גרם (אפשר גם בקפה או בשייק)" }
    ]
  },
  {
    slot: "אחרי ארוחת צהריים (ארוחה עיקרית)",
    hint: "ארוחה עשירה יותר מתאימה לשמנים, מינרלים ותבלינים",
    items: [
      { id: "omega_3", note: "עם הארוחה העיקרית למניעת צרבת/טעם לוואי" },
      { id: "curcumin", note: "עם שומן מהארוחה לספיגה טובה" },
      { id: "zinc_picolinate", note: "22 מ\"ג אחרי אוכל — רק בימים שלא לוקחים את המגנזיום+אבץ של Life" },
      { id: "creatine", note: "סקופ 5 גרם ביום (שעה קבועה נוחה + שתייה מרובה)" }
    ]
  },
  {
    slot: "ערב / לפני שינה",
    hint: "הרגעה, שרירים ושינה — ללא מעוררים",
    items: [
      { id: "magnesium_life", note: "בערב/לפני שינה להרגעה ושרירים (להימנע משילוב עם אבץ Swanson באותו יום)" },
      { id: "l_theanine", note: "100 מ\"ג לרגיעה מנטלית לפני שינה (או בבוקר לריכוז)" }
    ]
  }
];
