const GOAL_END_DATE = "2027-12-31T23:59:59";

const SYMPTOMS = [
  { id: "cough_post_viral", label: "שיעול מתמשך / התאוששות מווירוסים חוזרים" },
  { id: "ibs_flare", label: "רגישות במעי / יציאות מרובות (IBS)" },
  { id: "shoulder_joint", label: "כאבי כתף / עומס גידים אחרי אימון" },
  { id: "strength_recovery", label: "יום אימון כוח / התאוששות שרירית" },
  { id: "immune", label: "חולשה חיסונית / תחילת התקררות" },
  { id: "fatigue", label: "עייפות / חוסר אנרגיה" },
  { id: "stress", label: "סטרס / מתח / חרדה" },
  { id: "sleep", label: "קושי להירדם / שינה לא רגועה" },
  { id: "focus", label: "קושי בריכוז / ערפל מוחי" },
  { id: "allergy", label: "אלרגיות / גודש / תגובתיות יתר בדרכי הנשימה" },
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
    symptoms: ["cough_post_viral", "allergy", "immune", "shoulder_joint"],
    howToTake: "כמוסה אחת עם ארוחה המכילה מעט שומן (ניתן לשלב עם ויטמין C לשיפור הזמינות הביולוגית).",
    notes: "אושר מהמשלוח (14.12.2026).",
    ibsStatus: "neutral",
    ibsNote: "נסבל היטב לרוב עם אוכל. במקרה של רגישות מוגברת במעי, להקפיד לקחת באמצע ארוחה מוצקה.",
    scienceMechanism: "פלבנואיד המייצב תאי פיטום (Mast cells) ומפחית שחרור היסטמין וציטוקינים דלקתיים בדרכי הנשימה; משמש גם כיונופור (Ionophore) המסייע לכניסת אבץ לתאים.",
    naturopathicView: "נחשב ל'אנטי-היסטמין טבעי' להרגעת רגישות יתר של ריריות דרכי הנשימה לאחר זיהום ויראלי ובמצבי אלרגיה.",
    synergies: ["ויטמין C לא חומצי (ממחזר קוורצטין מחומצן ומעלה ספיגה)", "אבץ פיקולינט (פעילות סינרגטית בהגנה אנטי-ויראלית)"],
    conflicts: ["השפעה קלה על פירוק תרופות מסוימות בכבד ודילול דם קל בשילוב עם כורכומין ואומגה 3"]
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
    symptoms: ["immune", "cough_post_viral", "allergy"],
    howToTake: "כמוסה אחת על קיבה ריקה עם כוס מים, כ-30 דקות לפני האוכל (בעיקר בתקופות התאוששות מזיהומים).",
    notes: "אושר מהמשלוח (14.12.2026).",
    ibsStatus: "neutral",
    ibsNote: "סיב שמרי עדין שאינו תוסס באגרסיביות כמו FODMAPs, ולכן לרוב אינו מחמיר שלשולים.",
    scienceMechanism: "פוליסכריד הנקשר לקולטני Dectin-1 על מקרופאגים ונויטרופילים ברירית המעי (Peyer's patches), ומכייל תגובה חיסונית מולדת להפחתת זיהומים חוזרים בדרכי הנשימה העליונות.",
    naturopathicView: "מאמן את המערכת החיסונית ('אימונומודולטור') מבלי ליצור גירוי-יתר, מתאים במיוחד אחרי רצף מחלות ויראליות.",
    synergies: ["ויטמין C (תמיכה משלימה בפעילות תאי דם לבנים)", "ויטמין D3 (וויסות תגובת דלקת)"],
    conflicts: ["אין התנגשות ישירה ידועה עם יתר התוספים במלאי; עדיף להרחיק מארוחה כבדה לספיגה מיטבית"]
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
    symptoms: ["stress", "focus", "sleep", "ibs_flare"],
    howToTake: "כמוסה אחת (100 מ\"ג) בשעות הבוקר לריכוז רגוע, או בערב לקראת שינה.",
    notes: "אושר מהמשלוח (14.12.2026).",
    ibsStatus: "helpful",
    ibsNote: "אינו מגרה את המעי; עשוי לתמוך בעקיפין ב-IBS על ידי הפחתת מתח בציר מוח-מעי.",
    scienceMechanism: "חומצת אמינו החוצה את מחסום דם-מוח, מעלה גלי אלפא ומאזנת בין גלוטמט ל-GABA מבלי לדכא ערנות או לגרום לטשטוש בבוקר.",
    naturopathicView: "מרגיע את מערכת העצבים הסימפתטית וממתן תגובות סטרס שמאיצות תנועתיות מעי.",
    synergies: ["מגנזיום ביסגליצינאט בערב (הרפיה משותפת לקראת שינה)"],
    conflicts: ["אין התנגשויות עם התוספים במלאי"]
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
    symptoms: ["immune", "cough_post_viral", "ibs_flare"],
    howToTake: "כמוסה אחת מיד אחרי ארוחה מלאה ומוצקה. על קיבה ריקה גורם לבחילה.",
    notes: "אושר מהמשלוח (14.12.2026) — מיישב את המינון (22 מ\"ג). לא לקחת באותו יום עם מגנזיום+אבץ של Life.",
    ibsStatus: "caution",
    ibsNote: "במינון תקין אחרי אוכל מסייע לשלמות רירית המעי, אך על קיבה ריקה או בכפילות עם תוסף אחר עלול לגרות את הקיבה.",
    scienceMechanism: "מינרל חיוני להתמיינות תאי T, תפקוד תאי NK, סינתזת חלבונים ושיקום אפיתל המעי והריריות; מחסור באבץ קשור לזיהומים נשימתיים חוזרים.",
    naturopathicView: "תומך מרכזי בשיקום רקמות וריריות אחרי רצף וירוסים. שימוש ממושך מעל 30–40 מ\"ג ביום עלול לדלדל נחושת.",
    synergies: ["קוורצטין (משפר חדירת אבץ לתא)", "ויטמין C (תמיכה חיסונית)"],
    conflicts: ["כפילות עם מגנזיום+אבץ של Life — לא לקחת באותו יום!", "להרחיק כ-2 שעות ממגנזיום/סידן גבוה למניעת תחרות בספיגה"]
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
    symptoms: ["strength_recovery", "fatigue", "focus"],
    howToTake: "סקופ אחד (5 גרם) מומס היטב במים פושרים או בשייק, רצוי אחרי ארוחה ועם שתייה מספקת.",
    notes: "אושר מהמשלוח (14.12.2026). יעיל בעקביות יומית (לא רק בימי אימון).",
    ibsStatus: "caution",
    ibsNote: "אבקת קריאטין שלא נמסה היטב עלולה למשוך מים למעי (אפקט אוסמוטי) ולהגביר יציאות. ב-IBS מומלץ לערבב היטב עם ארוחה או לפצל ל-2.5 גרם פעמיים ביום.",
    scienceMechanism: "מגדיל מאגרי פוספוקריאטין (PCr) בשריר ובמוח, מאיץ חידוש ATP באימוני כוח ומסייע להתאוששות שרירית וקוגניטיבית.",
    naturopathicView: "תוסף בטוח ומבוסס מחקר לגיל 30 המתאמן 2–3 פעמים בשבוע, בתנאי שמקפידים על הידרציה ומסיסות מלאה.",
    synergies: ["L-גלוטמין וקולגן (התאוששות רקמתית ושרירית סביב אימונים)"],
    conflicts: ["אין התנגשות פרמקולוגית, אך שילוב באותו רגע עם מנת ויטמין C גדולה או מגנזיום עלול להכביד אוסמוטית על מעי רגיש"]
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
    symptoms: ["ibs_flare", "strength_recovery", "immune"],
    howToTake: "סקופ אחד (5 גרם) במים קרים או בטמפרטורת החדר על קיבה ריקה (לא במשקה חם).",
    notes: "אושר מהמשלוח (14.12.2026).",
    ibsStatus: "helpful",
    ibsNote: "אחד התוספים המתועדים ביותר לתמיכה ב-IBS עם יציאות מרובות — מזין ישירות את תאי רירית המעי ותומך בחיזוק ה-Tight Junctions.",
    scienceMechanism: "חומצת האמינו העיקרית המשמשת כדלק מטבולי לאנטרוציטים (תאי המעי) וללימפוציטים; במחקרים קליניים על IBS-D הדגימה שיפור בשלמות המחסום המעי ובתדירות היציאות.",
    naturopathicView: "אבן יסוד לשיקום רירית מעי רגישה ולתמיכה במערכת החיסון הרירית (GALT).",
    synergies: ["פרוביוטיקה (שיקום סביבת המעי)", "אבץ (תמיכה משותפת ברירית המעי — בשעות נפרדות)"],
    conflicts: ["לא לערבב במשקה חם (פוגע ביציבות האמינית)"]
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
    symptoms: ["immune", "cough_post_viral", "mood", "fatigue", "strength_recovery"],
    howToTake: "2–3 טבליות (800–1,200 יחב\"ל לפי תיעוד הפרופיל) עם ארוחה המכילה שומן, בבוקר או בצהריים.",
    notes: "עדיף בבוקר/צהריים ולא לפני שינה (עלול להפריע להפרשת מלטונין).",
    ibsStatus: "neutral",
    ibsNote: "מינון של 800–1,200 יחב\"ל עדין למעי ואינו גורם לשלשולים.",
    scienceMechanism: "הורמון סטרואידי המפעיל קולטני VDR בתאי חיסון ומעודד ייצור פפטידים אנטי-מיקרוביאליים (Cathelicidin) המגינים על דרכי הנשימה; רמות נמוכות קשורות לתדירות גבוהה יותר של זיהומים ויראליים.",
    naturopathicView: "בסיס חיסוני חיוני במיוחד בחודשי החורף ואחרי 4 מחלות ויראליות רצופות. כדאי לבדוק רמת 25(OH)D בבדיקת דם.",
    synergies: ["אומגה 3 וכורכומין (מסיסות שומן משותפת בארוחה)", "בטא-גלוקן (תמיכה חיסונית משלימה)"],
    conflicts: ["לא מומלץ בערב/לפני שינה מחשש לפגיעה באיכות השינה"]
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
    symptoms: ["sleep", "stress", "strength_recovery", "fatigue"],
    howToTake: "בערב או לפני שינה. יש לבדוק על התווית מה כמות האבץ לכמוסה.",
    notes: "לפני קבלת Swanson אבץ 22 מ\"ג, זה היה מקור האבץ היחיד במלאי. לא לשלב באותו יום עם אבץ Swanson.",
    ibsStatus: "caution",
    ibsNote: "ביסגליצינאט היא הצורה העדינה ביותר למעי (לא אוסמוטית כמו ציטראט או אוקסיד), אך במינון גבוה עדיין עלולה לרכך יציאות. להסתפק במנה אחת בערב.",
    scienceMechanism: "מגנזיום קשור לגליצין מווסת קולטני GABA ומרפה מתח שרירי ועצבי; ויטמין B6 משפר כניסת מגנזיום לתא.",
    naturopathicView: "מתאים להרגעה כללית, איכות שינה והתאוששות שרירים בערב — תוך שמירה על מינון מתון ב-IBS.",
    synergies: ["L-תיאנין לפני שינה"],
    conflicts: ["מכיל אבץ! לא לשלב באותו יום עם אבץ פיקולינט של Swanson (22 מ\"ג) כדי למנוע עודף אבץ וגירוי מעי"]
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
    symptoms: ["ibs_flare", "immune", "cough_post_viral", "allergy"],
    howToTake: "כמוסה אחת עם מים קרים או פושרים (לעולם לא עם שתייה חמה).",
    notes: "כדאי לבדוק על האריזה אם מדובר ב-LactoBif בריכוז 5, 30 או 100 מיליארד CFU.",
    ibsStatus: "helpful",
    ibsNote: "תומכת באיזון המיקרוביום ובוויסות יציאות ב-IBS. אם מדובר ב-100B CFU והמעי מגיב בנפיחות בהתחלה, לוקחים יום-כן יום-לא.",
    scienceMechanism: "זני Lactobacillus ו-Bifidobacterium מתחרים בפתוגנים, מייצרים חומצות שומן קצרות שרשרת (SCFA) ומחזקים את ציר המעי-ריאה (Gut-Lung Axis) להגנה חיסונית.",
    naturopathicView: "בסיס מרכזי גם לרגישות מעי וגם לשיקום החסינות אחרי רצף מחלות.",
    synergies: ["L-גלוטמין (שיקום רירית המעי)"],
    conflicts: ["שתייה חמה הורסת את החיידקים החיים; להרחיק מצריכת תה/קפה חמים בכ-20 דקות"]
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
    symptoms: ["shoulder_joint", "strength_recovery", "ibs_flare"],
    howToTake: "סקופ אחד (3 גרם) במים או שייק. לכאבי כתף/גידים: 30–60 דקות לפני אימון כוח.",
    notes: "נמדד באבקה (לא בכמוסה); מותג לא תועד. מכיל כבר ויטמין C.",
    ibsStatus: "helpful",
    ibsNote: "פפטידי קולגן (גליצין ופרולין) עדינים מאוד לעיכול ותורמים לשלמות רירית המעי.",
    scienceMechanism: "מספק חומצות אמינו ייעודיות (גליצין, פרולין, הידרוקסיפרולין) לסינתזת קולגן בגידים ובמפרק הכתף; ויטמין C משמש קו-פקטור חיוני להידרוקסילציה של הקולגן.",
    naturopathicView: "תמיכה מבנית לרקמות חיבור, גידים ורירית המעי ללא עומס על העיכול.",
    synergies: ["ויטמין C (נמצא כבר בפורמולה; בעומס גידים ניתן ליטול לפני אימון)"],
    conflicts: ["מכיל כבר ויטמין C — לקחת בחשבון כשמשלבים עם כדור ויטמין C של 1,000 מ\"ג"]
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
    stomach: "full",
    bestTimes: ["after_breakfast", "after_lunch"],
    avoidTimes: ["before_sleep"],
    symptoms: ["immune", "cough_post_viral", "shoulder_joint", "allergy", "fatigue"],
    howToTake: "עם ארוחה מלאה (עדין יותר לקיבה כי אינו חומצי). מומלץ לא לעבור 1,000 מ\"ג בבת אחת ב-IBS.",
    notes: "לא אומת במפורש אם 1,000 מ\"ג הם בכמוסה בודדת או בסך המנה — יש לוודא על האריזה.",
    ibsStatus: "caution",
    ibsNote: "למרות שאינו חומצי, מנה של 1,000 מ\"ג בבת אחת עלולה למשוך מים למעי ולגרום ליציאות רכות. בימי IBS פעילים עדיף לחלק ל-500 מ\"ג עם ארוחה או לדלג אם לוקחים קולגן שמכיל ויטמין C.",
    scienceMechanism: "נוגד חמצון מרכזי המצטבר בנויטרופילים, משפר כימוטקסיס ופינוי תאים פגועים, ומאיץ יצירת קולגן בגידים פגועים (כתף).",
    naturopathicView: "יעיל לקיצור תסמיני נשימה והחלמה מרקמות חיבור, תוך התאמת מינון לרגישות מעי.",
    synergies: ["קוורצטין (מחזק ספיגה ומיחזור)", "קולגן פפטידים (ייצור קולגן בגיד הכתף)"],
    conflicts: ["עומס אוסמוטי אפשרי ב-IBS בשילוב מנה גבוהה עם מגנזיום או קריאטין באותו זמן"]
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
    symptoms: ["shoulder_joint", "strength_recovery", "cough_post_viral", "mood", "focus"],
    howToTake: "במהלך או מיד אחרי הארוחה העיקרית המכילה שומן למניעת גרעפסים וספיגה מיטבית.",
    notes: "בחיפוש הופיע omega 3 solgar 950, אך לא אושר בשיחות שזהו המוצר שבביתך.",
    ibsStatus: "caution",
    ibsNote: "שמן דגים על קיבה ריקה עלול להאיץ יציאות אצל רגישים לשומן; לקחת רק עם ארוחה מוצקה ומאוזנת.",
    scienceMechanism: "חומצות השומן EPA ו-DHA משתלבות בממברנות התא ומייצרות מתווכים מפיגי-דלקת (Resolvins ו-Protectins) המסייעים להרגעת דלקת גידית בכתף ודלקתיות כרונית בדרכי הנשימה.",
    naturopathicView: "ממתן דלקתיות כרונית מבלי לדכא החלמת רקמות, ומסייע לאיזון מצב הרוח והריכוז.",
    synergies: ["ויטמין D3 וכורכומין (שיפור ספיגה עם שומן בארוחה)"],
    conflicts: ["אפקט מדלל דם קל המצטבר יחד עם כורכומין וקוורצטין — חשוב לשים לב אם מופיעים שטפי דם או לקראת פרוצדורה רפואית"]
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
    symptoms: ["shoulder_joint", "strength_recovery", "cough_post_viral", "mood"],
    howToTake: "באמצע ארוחה המכילה שומן. להימנע מנטילה על קיבה ריקה או בזמן התלקחות שלשולים.",
    notes: "אושר כקיים במלאי הביתי ללא מותג או מינון לכמוסה.",
    ibsStatus: "caution",
    ibsNote: "ביופרין (תמצית פלפל שחור) עלול לגרות רירית מעי רגישה או להאיץ תנועתיות. בימי IBS פעילים עם יציאות מרובות עדיף לדלג עליו.",
    scienceMechanism: "מעכב מסלול NF-κB, מוריד ציטוקינים פרו-דלקתיים (TNF-α, IL-6) ומפחית כאבי מפרקים וגידים; ביופרין מעכב גלוקורונידציה בכבד ומעלה משמעותית את זמינות הכורכומין.",
    naturopathicView: "נוגד דלקת חזק לכאבי כתף ועומס אימונים, אך דורש זהירות במעי רגיש ועם תרופות.",
    synergies: ["אומגה 3 (פעילות אנטי-דלקתית משלימה לכאבי כתף)"],
    conflicts: ["ביופרין מעכב אנזימי CYP450 ו-P-gp — עשוי לשנות רמות של תרופות מרשם", "אפקט מדלל דם קל בשילוב עם אומגה 3 וקוורצטין", "גירוי אפשרי במעי רגיז"]
  }
];

const DAILY_SCHEDULE = [
  {
    slot: "אחרי שינה / לפני ארוחת בוקר (קיבה ריקה)",
    hint: "מים קרים או בטמפרטורת החדר — לפחות 25 דקות לפני אוכל או שתייה חמה",
    items: [
      { id: "l_glutamine", note: "סקופ 5 גרם — תמיכה ישירה ברירית המעי (IBS)" },
      { id: "beta_glucan", note: "200 מ\"ג — אימון חיסוני (בעיקר בתקופות התקררות/התאוששות)" },
      { id: "probiotics", note: "עם מים קרים/פושרים (לא עם קפה/תה חם)" }
    ]
  },
  {
    slot: "אחרי ארוחת בוקר (קיבה מלאה + שומן קל)",
    hint: "ארוחה מוצקה מונעת גירוי מעי וממקסמת ספיגת ויטמינים מסיסי שומן",
    items: [
      { id: "vitamin_d3", note: "2–3 טבליות (800–1,200 יחב\"ל) — עדיף בבוקר ולא בערב" },
      { id: "quercetin", note: "500 מ\"ג — ייצוב דרכי נשימה והגנה תאית" },
      { id: "vitamin_c", note: "עדיף 500 מ\"ג או עם ארוחה; ב-IBS פעיל לשים לב לסבילות אוסמוטית" }
    ]
  },
  {
    slot: "טרום אימון (30–60 דקות לפני אימון כוח — בימי אימון)",
    hint: "מיקוד לבריאות גיד הכתף ורקמות החיבור",
    items: [
      { id: "collagen", note: "סקופ 3 גרם (כולל ויטמין C מובנה) לתמיכה בגידי הכתף לפני עומס" }
    ]
  },
  {
    slot: "אחרי ארוחת צהריים (הארוחה העיקרית)",
    hint: "ארוחה מלאה למניעת שלשולים משומנים ומינרלים",
    items: [
      { id: "omega_3", note: "עם הארוחה העיקרית למניעת צרבת או יציאות רכות" },
      { id: "curcumin", note: "רק אם המעי רגוע באותו יום — לדלג בימי התלקחות IBS" },
      { id: "zinc_picolinate", note: "22 מ\"ג אחרי אוכל — רק בימים שלא לוקחים מגנזיום+אבץ של Life" },
      { id: "creatine", note: "סקופ 5 גרם מומס היטב (או 2.5 גרם x2 ביום אם יש רגישות במעי)" }
    ]
  },
  {
    slot: "ערב / לפני שינה",
    hint: "הרפיה עצבית, שינה והתאוששות שרירים",
    items: [
      { id: "magnesium_life", note: "מנה אחת בערב (לא לקחת באותו יום של אבץ Swanson)" },
      { id: "l_theanine", note: "100 מ\"ג להרגעת מתח מחשבתי ושיפור איכות השינה" }
    ]
  }
];

const INTERACTIONS_GUIDE = [
  {
    type: "conflict",
    title: "כפילות אבץ (Swanson 22 מ\"ג מול Life מגנזיום+אבץ+B6)",
    detail: "אין ליטול את שניהם באותו יום. צריכה מצטברת גבוהה של אבץ עלולה לגרום לגירוי בקיבה/מעי ולירידה בספיגת נחושת לאורך זמן."
  },
  {
    type: "caution",
    title: "הפרדת זמנים: אבץ מול מגנזיום",
    detail: "מינרלים דו-ערכיים מתחרים על מסלולי ספיגה במעי. יש להפריד אבץ (צהריים) ממגנזיום (ערב)."
  },
  {
    type: "caution",
    title: "עומס אוסמוטי ב-IBS (ויטמין C + קריאטין + מגנזיום)",
    detail: "ויטמין C של 1,000 מ\"ג בבת אחת, קריאטין לא מומס היטב או עודף מגנזיום מושכים מים לחלל המעי. ב-IBS מומלץ לפצל, להמיס היטב ולקחת עם ארוחה מוצקה."
  },
  {
    type: "caution",
    title: "ביופרין (בכורכומין) + דילול דם קל",
    detail: "ביופרין משפיע על אנזימי כבד (CYP450) המפרקים תרופות מרשם. בנוסף, שילוב של כורכומין + אומגה 3 + קוורצטין יוצר אפקט מדלל דם קל."
  },
  {
    type: "caution",
    title: "פרוביוטיקה ו-L-גלוטמין מול משקאות חמים",
    detail: "חום גבוה הורס חיידקים פרוביוטיים ופוגע ביציבות L-גלוטמין — ליטול רק עם מים קרים או בטמפרטורת החדר."
  },
  {
    type: "caution",
    title: "ויטמין D3 בשעות הערב",
    detail: "נטילה בערב/לפני שינה עלולה לדכא הפרשת מלטונין אצל חלק מהאנשים; להעדיף בוקר או צהריים."
  },
  {
    type: "synergy",
    title: "סינרגיית הגנה ויראלית: קוורצטין + אבץ + ויטמין C",
    detail: "ויטמין C משפר זמינות של קוורצטין, וקוורצטין מסייע לחדירת אבץ לתאים (Zinc Ionophore)."
  },
  {
    type: "synergy",
    title: "סינרגיית גיד הכתף: קולגן + ויטמין C לפני אימון",
    detail: "נטילת קולגן המכיל ויטמין C כ-30–60 דקות לפני אימון כוח תומכת בסינתזת קולגן בגידי הכתף."
  },
  {
    type: "synergy",
    title: "שלישיית מסיסי שומן: ויטמין D3 + אומגה 3 + כורכומין",
    detail: "שלושתם נספגים משמעותית טוב יותר כשהם נלקחים עם ארוחה המכילה שומן בריא."
  }
];
