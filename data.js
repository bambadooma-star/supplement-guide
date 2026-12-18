const SYMPTOMS = [
  { id: "cough_post_viral", label: "שיעול / פוסט-ויראלי" },
  { id: "ibs_flare", label: "מעי רגיש / יציאות (IBS)" },
  { id: "shoulder_joint", label: "כאב כתף / גידים" },
  { id: "strength_recovery", label: "אימון כוח / התאוששות" },
  { id: "immune", label: "חולשה חיסונית / התקררות" },
  { id: "fatigue", label: "עייפות / אנרגיה" },
  { id: "stress", label: "מתח / סטרס" },
  { id: "sleep", label: "שינה / הרגעה" },
  { id: "focus", label: "ריכוז / ערפל מוחי" },
  { id: "allergy", label: "אלרגיה / גודש" },
  { id: "mood", label: "מצב רוח / מיעוט שמש" }
];

const TIME_OPTIONS = [
  { id: "after_wake", label: "קימה (לפני אוכל)" },
  { id: "before_breakfast", label: "לפני בוקר" },
  { id: "after_breakfast", label: "אחרי בוקר" },
  { id: "before_lunch", label: "לפני צהריים" },
  { id: "after_lunch", label: "אחרי צהריים" },
  { id: "before_dinner", label: "לפני ערב" },
  { id: "after_dinner", label: "אחרי ערב" },
  { id: "before_sleep", label: "לפני שינה" }
];

const STOMACH_OPTIONS = [
  { id: "any", label: "הכל" },
  { id: "empty", label: "קיבה ריקה" },
  { id: "full", label: "קיבה מלאה" }
];

const QUICK_PRESETS = [
  {
    id: "morning_empty",
    label: "בוקר על קיבה ריקה",
    symptoms: [],
    time: "after_wake",
    stomach: "empty"
  },
  {
    id: "with_meal",
    label: "אחרי ארוחה",
    symptoms: [],
    time: "after_lunch",
    stomach: "full"
  },
  {
    id: "cough",
    label: "שיעול והתאוששות מווירוסים",
    symptoms: ["cough_post_viral"],
    time: null,
    stomach: "any"
  },
  {
    id: "workout_shoulder",
    label: "אימון כוח וכאב כתף",
    symptoms: ["shoulder_joint", "strength_recovery"],
    time: null,
    stomach: "any"
  },
  {
    id: "ibs_day",
    label: "יום רגיש במעי (IBS)",
    symptoms: ["ibs_flare"],
    time: null,
    stomach: "any"
  },
  {
    id: "bedtime",
    label: "ערב / לפני שינה",
    symptoms: [],
    time: "before_sleep",
    stomach: "any"
  }
];

const SUPPLEMENTS = [
  {
    id: "quercetin",
    name: "קוורצטין (Quercetin)",
    brand: "Nutricost",
    dosePerUnit: "500 מ\"ג",
    servingRule: "כמוסה 1",
    shortFreq: "3–5× בשבוע",
    shortSummary: "מרגיע ריריות נשימה ותגובתיות יתר (אלרגיה / שיעול פוסט-ויראלי).",
    stomach: "full",
    bestTimes: ["after_breakfast", "after_lunch"],
    avoidTimes: ["before_sleep"],
    symptoms: ["cough_post_viral", "allergy", "immune", "shoulder_joint"],
    howToTake: "כמוסה אחת בלבד עם ארוחה המכילה מעט שומן (ניתן לשלב עם ויטמין C לספיגה משופרת).",
    notes: "נוגד חמצון התומך בייצוב דרכי הנשימה ובהתאוששות מתגובתיות אלרגית/פוסט-ויראלית.",
    ibsStatus: "neutral",
    ibsTag: "עדין עם אוכל",
    ibsNote: "נסבל היטב לרוב עם אוכל. במקרה של רגישות במעי, להקפיד לקחת באמצע ארוחה מוצקה.",
    scienceMechanism: "פלבנואיד המייצב תאי פיטום (Mast cells), מפחית שחרור היסטמין וציטוקינים דלקתיים בדרכי הנשימה, ומשמש כיונופור (Ionophore) המסייע לכניסת אבץ לתאים.",
    naturopathicView: "'אנטי-היסטמין טבעי' להרגעת רגישות יתר של ריריות דרכי הנשימה לאחר זיהום ויראלי ובמצבי אלרגיה.",
    synergies: ["ויטמין C לא חומצי (ממחזר קוורצטין ומעלה ספיגה)", "אבץ פיקולינט (סינרגיה אנטי-ויראלית)"],
    conflicts: ["השפעה קלה על פירוק תרופות מסוימות בכבד ודילול דם קל בשילוב עם כורכומין ואומגה 3"]
  },
  {
    id: "beta_glucan",
    name: "בטא-גלוקן 1-3, 1-6",
    brand: "California Gold Nutrition",
    dosePerUnit: "200 מ\"ג",
    servingRule: "כמוסה 1",
    shortFreq: "4–5× בשבוע",
    shortSummary: "מאמן את ההגנה החיסונית המולדת בתקופות עומס והתקררויות.",
    stomach: "empty",
    bestTimes: ["after_wake", "before_breakfast", "before_lunch", "before_dinner"],
    avoidTimes: [],
    symptoms: ["immune", "cough_post_viral", "allergy"],
    howToTake: "כמוסה אחת בלבד על קיבה ריקה עם מים, כ-30 דקות לפני האוכל.",
    notes: "אימונומודולטור טבעי לחיזוק ההגנה החיסונית בעונות מעבר ואחרי רצף וירוסים.",
    ibsStatus: "neutral",
    ibsTag: "עדין ל-IBS",
    ibsNote: "סיב שמרי עדין שאינו תוסס באגרסיביות כמו FODMAPs, ולכן לרוב אינו מחמיר שלשולים.",
    scienceMechanism: "פוליסכריד הנקשר לקולטני Dectin-1 על מקרופאגים ונויטרופילים ברירית המעי (Peyer's patches), ומכייל תגובה חיסונית מולדת להפחתת זיהומים חוזרים בדרכי הנשימה העליונות.",
    naturopathicView: "מאמן את מערכת החיסון מבלי ליצור גירוי-יתר; מתאים במיוחד אחרי רצף מחלות ויראליות.",
    synergies: ["ויטמין C (פעילות תאי דם לבנים)", "ויטמין D3 (וויסות תגובת דלקת)"],
    conflicts: ["אין התנגשות ישירה עם יתר התוספים; עדיף להרחיק מארוחה כבדה לספיגה מיטבית"]
  },
  {
    id: "l_theanine",
    name: "L-תיאנין (Suntheanine®)",
    brand: "Vitacost Advanced",
    dosePerUnit: "100 מ\"ג",
    servingRule: "כמוסה 1",
    shortFreq: "2–5× בשבוע",
    shortSummary: "מפחית מתח ומחשבות טורדניות (בוקר לריכוז רגוע / ערב לשינה).",
    stomach: "either",
    bestTimes: ["after_wake", "before_breakfast", "after_breakfast", "before_lunch", "before_sleep"],
    avoidTimes: [],
    symptoms: ["stress", "focus", "sleep", "ibs_flare"],
    howToTake: "כמוסה אחת בלבד (100 מ\"ג) בבוקר לריכוז רגוע, או בערב לקראת שינה.",
    notes: "אינו מרדים בכוח; מפחית מתח מחשבתי ותומך ברוגע.",
    ibsStatus: "helpful",
    ibsTag: "מרגיע ציר מוח-מעי",
    ibsNote: "אינו מגרה את המעי; עשוי לתמוך בעקיפין ב-IBS על ידי הפחתת מתח בציר מוח-מעי.",
    scienceMechanism: "חומצת אמינו החוצה את מחסום דם-מוח, מעלה גלי אלפא ומאזנת בין גלוטמט ל-GABA מבלי לדכא ערנות או לגרום לטשטוש.",
    naturopathicView: "מרגיע את מערכת העצבים הסימפתטית וממתן תגובות סטרס שמאיצות תנועתיות מעי.",
    synergies: ["מגנזיום ביסגליצינאט בערב (הרפיה משותפת לקראת שינה)"],
    conflicts: ["אין התנגשויות עם יתר התוספים"]
  },
  {
    id: "zinc_picolinate",
    name: "אבץ פיקולינט",
    brand: "Swanson",
    dosePerUnit: "22 מ\"ג",
    servingRule: "כמוסה 1",
    shortFreq: "3–4× בשבוע (לא עם Life)",
    shortSummary: "חיזוק חיסוני ושיקום ריריות — לקחת רק אחרי ארוחה מלאה.",
    stomach: "full",
    bestTimes: ["after_breakfast", "after_lunch", "after_dinner"],
    avoidTimes: [],
    symptoms: ["immune", "cough_post_viral", "ibs_flare"],
    howToTake: "כמוסה אחת בלבד (22 מ\"ג) מיד אחרי ארוחה מלאה ומוצקה. על קיבה ריקה גורם לבחילה.",
    notes: "לא לקחת באותו יום עם מגנזיום+אבץ של Life.",
    ibsStatus: "caution",
    ibsTag: "אחרי אוכל בלבד",
    ibsNote: "במינון של כמוסה אחת אחרי אוכל מסייע לשלמות רירית המעי, אך על קיבה ריקה או בכפילות עלול לגרות את הקיבה.",
    scienceMechanism: "מינרל חיוני להתמיינות תאי T, תפקוד תאי NK, סינתזת חלבונים ושיקום אפיתל המעי והריריות; מחסור באבץ קשור לזיהומים נשימתיים חוזרים.",
    naturopathicView: "תומך מרכזי בשיקום רקמות וריריות אחרי רצף וירוסים. שימוש ממושך מעל 30–40 מ\"ג ביום עלול לדלדל נחושת.",
    synergies: ["קוורצטין (משפר חדירת אבץ לתא)", "ויטמין C (תמיכה חיסונית)"],
    conflicts: ["כפילות עם מגנזיום+אבץ של Life — לא לקחת באותו יום!", "להרחיק כ-2 שעות ממגנזיום/סידן גבוה למניעת תחרות בספיגה"]
  },
  {
    id: "creatine",
    name: "קריאטין מונוהידרט",
    brand: "California Gold (Sport)",
    dosePerUnit: "5 גרם",
    servingRule: "סקופ 1",
    shortFreq: "5–7× בשבוע",
    shortSummary: "כוח, התאוששות מאימונים ואנרגיה מוחית (להמיס היטב במים).",
    stomach: "either",
    bestTimes: ["after_breakfast", "after_lunch", "after_dinner"],
    avoidTimes: [],
    symptoms: ["strength_recovery", "fatigue", "focus"],
    howToTake: "סקופ אחד (5 גרם) מומס היטב במים פושרים או בשייק, רצוי אחרי ארוחה ועם שתייה מספקת.",
    notes: "יעיל בעקביות יומית לשיפור כוח והתאוששות (לא רק בימי אימון).",
    ibsStatus: "caution",
    ibsTag: "להמיס היטב ב-IBS",
    ibsNote: "אבקה שלא נמסה היטב עלולה למשוך מים למעי (אפקט אוסמוטי). ב-IBS לערבב היטב עם ארוחה או לפצל ל-2.5 גרם פעמיים ביום.",
    scienceMechanism: "מגדיל מאגרי פוספוקריאטין (PCr) בשריר ובמוח, מאיץ חידוש ATP באימוני כוח ומסייע להתאוששות שרירית וקוגניטיבית.",
    naturopathicView: "תוסף בטוח ומבוסס מחקר לאימוני כוח 2–3 פעמים בשבוע, בתנאי שמקפידים על הידרציה ומסיסות מלאה.",
    synergies: ["L-גלוטמין וקולגן (התאוששות רקמתית ושרירית סביב אימונים)"],
    conflicts: ["אין התנגשות פרמקולוגית; שילוב באותו רגע עם מנת ויטמין C גדולה או מגנזיום עלול להכביד אוסמוטית על מעי רגיש"]
  },
  {
    id: "l_glutamine",
    name: "אבקת L-גלוטמין (AjiPure®)",
    brand: "California Gold (Sport)",
    dosePerUnit: "5 גרם",
    servingRule: "סקופ 1",
    shortFreq: "5–7× בשבוע",
    shortSummary: "שיקום רירית המעי (IBS), מערכת חיסון והתאוששות שריר.",
    stomach: "empty",
    bestTimes: ["after_wake", "before_breakfast", "before_lunch", "before_sleep"],
    avoidTimes: [],
    symptoms: ["ibs_flare", "strength_recovery", "immune"],
    howToTake: "סקופ אחד (5 גרם) במים קרים או בטמפרטורת החדר על קיבה ריקה (לא במשקה חם).",
    notes: "בסיס מרכזי לשיקום רירית המעי, להרגעת יציאות מרובות ולהתאוששות מאימונים.",
    ibsStatus: "helpful",
    ibsTag: "מומלץ ל-IBS",
    ibsNote: "אחד התוספים המתועדים ביותר לתמיכה ב-IBS עם יציאות מרובות — מזין ישירות את תאי רירית המעי ומחזק את ה-Tight Junctions.",
    scienceMechanism: "חומצת האמינו העיקרית המשמשת כדלק מטבולי לאנטרוציטים (תאי המעי) וללימפוציטים; במחקרים קליניים על IBS-D הדגימה שיפור בשלמות המחסום המעי ובתדירות היציאות.",
    naturopathicView: "אבן יסוד לשיקום רירית מעי רגישה ולתמיכה במערכת החיסון הרירית (GALT).",
    synergies: ["פרוביוטיקה (שיקום סביבת המעי)", "אבץ (בשעות נפרדות)"],
    conflicts: ["לא לערבב במשקה חם (פוגע ביציבות האמינית)"]
  },
  {
    id: "vitamin_d3",
    name: "ויטמין D3",
    brand: "Boots",
    dosePerUnit: "400 יחב\"ל לטבלייה",
    servingRule: "2–3 טבליות קטנות",
    shortFreq: "5–7× בשבוע",
    shortSummary: "בסיס חיסוני ומצב רוח — לקחת בבוקר/צהריים עם אוכל.",
    stomach: "full",
    bestTimes: ["after_breakfast", "after_lunch"],
    avoidTimes: ["before_sleep", "after_dinner"],
    symptoms: ["immune", "cough_post_viral", "mood", "fatigue", "strength_recovery"],
    howToTake: "2–3 טבליות קטנות (800–1,200 יחב\"ל) עם ארוחה המכילה שומן, בבוקר או בצהריים.",
    notes: "החריג היחיד לכלל הכמוסה האחת — הטבליות קטנות. עדיף בבוקר ולא בערב.",
    ibsStatus: "neutral",
    ibsTag: "עדין ל-IBS",
    ibsNote: "מינון של 800–1,200 יחב\"ל עדין למעי ואינו גורם לשלשולים.",
    scienceMechanism: "הורמון סטרואידי המפעיל קולטני VDR בתאי חיסון ומעודד ייצור פפטידים אנטי-מיקרוביאליים (Cathelicidin) המגינים על דרכי הנשימה.",
    naturopathicView: "בסיס חיסוני חיוני במיוחד בחורף ואחרי 4 מחלות ויראליות רצופות. כדאי לבדוק רמת 25(OH)D בדם.",
    synergies: ["אומגה 3 וכורכומין (מסיסות שומן בארוחה)", "בטא-גלוקן"],
    conflicts: ["לא מומלץ בערב/לפני שינה מחשש לפגיעה בהפרשת מלטונין"]
  },
  {
    id: "magnesium_life",
    name: "מגנזיום ביסגליצינאט + אבץ + B6",
    brand: "Life",
    dosePerUnit: "לבדוק מינון על התווית",
    servingRule: "כמוסה 1",
    shortFreq: "3–4× בערב (לא עם Swanson)",
    shortSummary: "הרפיית שרירים, שינה ורוגע — בערב בימים ללא אבץ Swanson.",
    stomach: "either",
    bestTimes: ["after_dinner", "before_sleep"],
    avoidTimes: [],
    symptoms: ["sleep", "stress", "strength_recovery", "fatigue"],
    howToTake: "כמוסה אחת בלבד בערב או לפני שינה (במיוחד בערבי אימון). כדאי לבדוק על התווית את כמות האבץ.",
    notes: "לא לשלב באותו יום עם אבץ פיקולינט של Swanson כדי למנוע כפילות אבץ.",
    ibsStatus: "caution",
    ibsTag: "עדין במינון כמוסה 1",
    ibsNote: "ביסגליצינאט היא הצורה העדינה ביותר למעי; כמוסה אחת בלבד בערב נשמרת מתונה ובטוחה יחסית ל-IBS.",
    scienceMechanism: "מגנזיום קשור לגליצין מווסת קולטני GABA ומרפה מתח שרירי ועצבי; ויטמין B6 משפר כניסת מגנזיום לתא.",
    naturopathicView: "מתאים להרגעה, איכות שינה והתאוששות שרירים בערב — תוך שמירה על כמוסה אחת ב-IBS.",
    synergies: ["L-תיאנין לפני שינה"],
    conflicts: ["מכיל אבץ! לא לשלב באותו יום עם אבץ Swanson (22 מ\"ג)"]
  },
  {
    id: "probiotics",
    name: "פרוביוטיקה",
    brand: "California Gold Nutrition",
    dosePerUnit: "LactoBif (לבדוק 5/30/100B)",
    servingRule: "כמוסה 1",
    shortFreq: "5–7× (או לסירוגין ב-100B)",
    shortSummary: "איזון המיקרוביום, יציאות תקינות והגנה חיסונית (במים קרים).",
    stomach: "either",
    bestTimes: ["before_breakfast", "after_breakfast", "before_sleep"],
    avoidTimes: [],
    symptoms: ["ibs_flare", "immune", "cough_post_viral", "allergy"],
    howToTake: "כמוסה אחת בלבד עם מים קרים או פושרים (לעולם לא עם שתייה חמה).",
    notes: "כדאי לבדוק על האריזה אם מדובר ב-LactoBif 5, 30 או 100 מיליארד CFU.",
    ibsStatus: "helpful",
    ibsTag: "מומלץ ל-IBS",
    ibsNote: "תומכת באיזון המיקרוביום ובוויסות יציאות. אם מדובר ב-100B CFU והמעי מגיב בנפיחות בהתחלה, לוקחים יום-כן יום-לא.",
    scienceMechanism: "זני Lactobacillus ו-Bifidobacterium מתחרים בפתוגנים, מייצרים חומצות שומן קצרות שרשרת (SCFA) ומחזקים את ציר המעי-ריאה (Gut-Lung Axis).",
    naturopathicView: "בסיס מרכזי גם לרגישות מעי וגם לשיקום החסינות אחרי רצף מחלות.",
    synergies: ["L-גלוטמין (שיקום רירית המעי)"],
    conflicts: ["שתייה חמה הורסת את החיידקים; להרחיק מקפה/תה חמים כ-20 דקות"]
  },
  {
    id: "collagen",
    name: "קולגן + חומצה היאלורונית + ויטמין C",
    brand: "ללא מותג מתועד",
    dosePerUnit: "3 גרם (אבקה)",
    servingRule: "סקופ 1",
    shortFreq: "2–3× לפני אימון (או יומי)",
    shortSummary: "תמיכה בגידי הכתף ורקמות חיבור — 30–60 דקות לפני אימון.",
    stomach: "either",
    bestTimes: ["after_wake", "before_breakfast", "after_breakfast", "before_sleep"],
    avoidTimes: [],
    symptoms: ["shoulder_joint", "strength_recovery", "ibs_flare"],
    howToTake: "סקופ אחד (3 גרם) במים או שייק. לכאבי כתף/גידים: 30–60 דקות לפני אימון כוח.",
    notes: "מכיל כבר ויטמין C במינון מסוים.",
    ibsStatus: "helpful",
    ibsTag: "עדין מאוד למעי",
    ibsNote: "פפטידי קולגן (גליצין ופרולין) עדינים מאוד לעיכול ותורמים לשלמות רירית המעי.",
    scienceMechanism: "מספק חומצות אמינו ייעודיות (גליצין, פרולין, הידרוקסיפרולין) לסינתזת קולגן בגידים ובמפרק הכתף; ויטמין C משמש קו-פקטור חיוני להידרוקסילציה.",
    naturopathicView: "תמיכה מבנית לרקמות חיבור, גידים ורירית המעי ללא עומס על העיכול.",
    synergies: ["ויטמין C מובנה בפורמולה לבניית קולגן בגיד הכתף"],
    conflicts: ["מכיל כבר ויטמין C — לקחת בחשבון כשמשלבים עם כדור ויטמין C"]
  },
  {
    id: "vitamin_c",
    name: "ויטמין C לא חומצי",
    brand: "ללא מותג מתועד",
    dosePerUnit: "1,000 מ\"ג (לוודא תווית)",
    servingRule: "יחידה 1",
    shortFreq: "3–4× בשבוע (לדלג ב-IBS פעיל)",
    shortSummary: "תמיכה חיסונית והחלמת רקמות — עם אוכל; ב-IBS פעיל עדיף לדלג.",
    stomach: "full",
    bestTimes: ["after_breakfast", "after_lunch"],
    avoidTimes: ["before_sleep"],
    symptoms: ["immune", "cough_post_viral", "shoulder_joint", "allergy", "fatigue"],
    howToTake: "כמוסה/טבלייה אחת בלבד עם ארוחה מלאה.",
    notes: "לוודא על האריזה אם 1,000 מ\"ג הם ביחידה בודדת.",
    ibsStatus: "caution",
    ibsTag: "זהירות אוסמוטית ב-IBS",
    ibsNote: "מנה של 1,000 מ\"ג בבת אחת עלולה למשוך מים למעי ולרכך יציאות. בימי IBS פעילים עדיף לדלג (במיוחד אם לוקחים קולגן שמכיל ויטמין C).",
    scienceMechanism: "נוגד חמצון המצטבר בנויטרופילים, משפר כימוטקסיס ופינוי תאים פגועים, ומאיץ יצירת קולגן בגידים פגועים (כתף).",
    naturopathicView: "יעיל לקיצור תסמיני נשימה והחלמה מרקמות חיבור, תוך התאמה לרגישות מעי.",
    synergies: ["קוורצטין (מחזק ספיגה)", "קולגן פפטידים (ייצור קולגן בגיד הכתף)"],
    conflicts: ["עומס אוסמוטי אפשרי ב-IBS בשילוב מנה גבוהה עם מגנזיום או קריאטין"]
  },
  {
    id: "omega_3",
    name: "אומגה 3",
    brand: "לבדוק אם Solgar 950",
    dosePerUnit: "EPA/DHA (לבדוק תווית)",
    servingRule: "כמוסה 1",
    shortFreq: "5–7× בשבוע",
    shortSummary: "נוגד דלקת לגיד הכתף, לנשימה ולריכוז — עם ארוחה עיקרית.",
    stomach: "full",
    bestTimes: ["after_breakfast", "after_lunch", "after_dinner"],
    avoidTimes: [],
    symptoms: ["shoulder_joint", "strength_recovery", "cough_post_viral", "mood", "focus"],
    howToTake: "כמוסה אחת בלבד במהלך או מיד אחרי הארוחה העיקרית המכילה שומן.",
    notes: "לרוב כמוסה אחת מרוכזת מספיקה לבסיס יומי נגד דלקתיות.",
    ibsStatus: "caution",
    ibsTag: "עם ארוחה מוצקה",
    ibsNote: "שמן דגים על קיבה ריקה עלול להאיץ יציאות אצל רגישים לשומן; לקחת כמוסה אחת רק עם ארוחה מוצקה.",
    scienceMechanism: "חומצות EPA ו-DHA מייצרות מתווכים מפיגי-דלקת (Resolvins ו-Protectins) המסייעים להרגעת דלקת גידית בכתף ודלקתיות בדרכי הנשימה.",
    naturopathicView: "ממתן דלקתיות כרונית מבלי לדכא החלמת רקמות, ומסייע למצב הרוח והריכוז.",
    synergies: ["ויטמין D3 וכורכומין (ספיגה עם שומן בארוחה)"],
    conflicts: ["אפקט מדלל דם קל המצטבר עם כורכומין וקוורצטין"]
  },
  {
    id: "curcumin",
    name: "כורכומין עם ביופרין",
    brand: "ללא מותג מתועד",
    dosePerUnit: "לבדוק תווית",
    servingRule: "כמוסה 1",
    shortFreq: "2–3× בשבוע (כשהמעי רגוע)",
    shortSummary: "לכאבי כתף ועומס אימונים — עם אוכל; לדלג בימי שלשולים.",
    stomach: "full",
    bestTimes: ["after_lunch", "after_dinner"],
    avoidTimes: [],
    symptoms: ["shoulder_joint", "strength_recovery", "cough_post_viral", "mood"],
    howToTake: "כמוסה אחת בלבד באמצע ארוחה המכילה שומן. להימנע בזמן שלשולים.",
    notes: "נוגד דלקת חזק לכתף ולאימונים; דורש זהירות במעי רגיש ועם תרופות.",
    ibsStatus: "caution",
    ibsTag: "לדלג בהתלקחות IBS",
    ibsNote: "ביופרין (פלפל שחור) עלול לגרות רירית מעי רגישה או להאיץ יציאות. בימי IBS פעילים עדיף לדלג עליו.",
    scienceMechanism: "מעכב מסלול NF-κB ומוריד ציטוקינים דלקתיים (TNF-α, IL-6); ביופרין מעכב גלוקורונידציה בכבד ומעלה משמעותית את זמינות הכורכומין.",
    naturopathicView: "נוגד דלקת יעיל לכאבי כתף ועומס אימונים, תוך שמירה על כמוסה אחת בלבד.",
    synergies: ["אומגה 3 (פעילות אנטי-דלקתית משלימה לכאבי כתף)"],
    conflicts: ["ביופרין משפיע על אנזימי CYP450 ו-P-gp (תרופות מרשם)", "אפקט מדלל דם קל עם אומגה 3 וקוורצטין"]
  }
];

const DAILY_SCHEDULE = [
  {
    slot: "קימה / לפני בוקר (קיבה ריקה)",
    hint: "מים קרים או בטמפרטורת החדר — 25 דקות לפני אוכל/קפה",
    items: [
      { id: "l_glutamine", note: "סקופ 1 (5g) — תומך עיקרי למעי (IBS)" },
      { id: "beta_glucan", note: "כמוסה 1 — 4–5 בקרים בשבוע" },
      { id: "probiotics", note: "כמוסה 1 במים קרים (לא שתייה חמה)" }
    ]
  },
  {
    slot: "אחרי ארוחת בוקר (קיבה מלאה)",
    hint: "ארוחה מוצקה עם מעט שומן",
    items: [
      { id: "vitamin_d3", note: "2–3 טבליות קטנות — עדיף בבוקר ולא בערב" },
      { id: "quercetin", note: "כמוסה 1 — 3–5× בשבוע לדרכי נשימה ואלרגיה" },
      { id: "vitamin_c", note: "יחידה 1 — 3–4× בשבוע (לדלג ב-IBS פעיל)" }
    ]
  },
  {
    slot: "טרום אימון (30–60 דקות לפני אימון כוח)",
    hint: "2–3 פעמים בשבוע לבריאות גיד הכתף",
    items: [
      { id: "collagen", note: "סקופ 1 (3g, כולל ויטמין C) לתמיכה בגיד הכתף" }
    ]
  },
  {
    slot: "אחרי ארוחת צהריים (ארוחה עיקרית)",
    hint: "ארוחה מלאה למניעת גירוי מעי",
    items: [
      { id: "omega_3", note: "כמוסה 1 עם הארוחה" },
      { id: "curcumin", note: "כמוסה 1 — 2–3× בשבוע רק כשהמעי רגוע" },
      { id: "zinc_picolinate", note: "כמוסה 1 — 3–4× בשבוע (לא ביום מגנזיום Life)" },
      { id: "creatine", note: "סקופ 1 מומס היטב (או 2.5g ×2 ברגישות מעי)" }
    ]
  },
  {
    slot: "ערב / לפני שינה",
    hint: "הרגעה עצבית והתאוששות שרירים",
    items: [
      { id: "magnesium_life", note: "כמוסה 1 — 3–4 ערבים בשבוע (לא עם אבץ Swanson)" },
      { id: "l_theanine", note: "כמוסה 1 לפי צורך לרוגע ושינה" }
    ]
  }
];

const WEEKLY_ROTATION = [
  {
    title: "1. בסיס קבוע (5–7 ימים בשבוע)",
    subtitle: "שגרה יציבה למעי, אימונים, חיסון ושומנים",
    items: [
      { id: "l_glutamine", plan: "סקופ 1 בבוקר על קיבה ריקה (5–7× בשבוע)" },
      { id: "probiotics", plan: "כמוסה 1 (5–7× בשבוע, או לסירוגין ב-100B CFU)" },
      { id: "vitamin_d3", plan: "2–3 טבליות קטנות בבוקר עם אוכל (5–7×)" },
      { id: "omega_3", plan: "כמוסה 1 עם ארוחה עיקרית (5–7×)" },
      { id: "creatine", plan: "סקופ 1 מומס היטב עם ארוחה (5–7×)" }
    ]
  },
  {
    title: "2. ימי אימון כוח וכתף (2–3 ימים בשבוע)",
    subtitle: "תמיכה ממוקדת לגיד הכתף והתאוששות",
    items: [
      { id: "collagen", plan: "סקופ 1 — 30–60 דקות לפני אימון" },
      { id: "curcumin", plan: "כמוסה 1 אחרי אימון עם אוכל (רק כשהמעי רגוע)" }
    ]
  },
  {
    title: "3. רוטציית אבץ ומגנזיום (לסירוגין — לא באותו יום)",
    subtitle: "מניעת כפילות אבץ לאורך השבוע-שבועיים",
    items: [
      { id: "zinc_picolinate", plan: "כמוסה 1 בצהריים (3–4× בשבוע: א', ג', ה')" },
      { id: "magnesium_life", plan: "כמוסה 1 בערב בימים המשלימים (ב', ד', ו', ש')" }
    ]
  },
  {
    title: "4. נשימה, חיסון והרגעה (3–5× בשבוע / שבוע–שבועיים)",
    subtitle: "התאוששות מווירוסים ואיזון מתח",
    items: [
      { id: "beta_glucan", plan: "כמוסה 1 בבוקר על קיבה ריקה (4–5×)" },
      { id: "quercetin", plan: "כמוסה 1 עם ארוחה (3–5×)" },
      { id: "vitamin_c", plan: "יחידה 1 עם קוורצטין (3–4×; לדלג ב-IBS פעיל)" },
      { id: "l_theanine", plan: "כמוסה 1 לריכוז רגוע או שינה (2–5×)" }
    ]
  }
];

const INTERACTIONS_GUIDE = [
  {
    type: "conflict",
    title: "כפילות אבץ (Swanson 22 מ\"ג מול Life מגנזיום+אבץ+B6)",
    detail: "אין ליטול באותו יום — מונע גירוי מעי, עודף אבץ וירידה בספיגת נחושת."
  },
  {
    type: "caution",
    title: "הפרדת זמנים: אבץ מול מגנזיום",
    detail: "מינרלים מתחרים בספיגה: אבץ בצהריים ומגנזיום בערב בימים נפרדים."
  },
  {
    type: "caution",
    title: "עומס אוסמוטי ב-IBS (ויטמין C + קריאטין + מגנזיום)",
    detail: "להמיס קריאטין היטב, לקחת כמוסה 1 בלבד, ולדלג על ויטמין C בודד בימי התלקחות."
  },
  {
    type: "caution",
    title: "ביופרין (כורכומין) + דילול דם קל",
    detail: "ביופרין משפיע על אנזימי CYP450 (תרופות מרשם); כורכומין + אומגה 3 + קוורצטין מדללים דם קלות."
  },
  {
    type: "caution",
    title: "פרוביוטיקה ו-L-גלוטמין מול חום",
    detail: "ליטול רק במים קרים/פושרים — חום הורס חיידקים פרוביוטיים ופוגע בגלוטמין."
  },
  {
    type: "caution",
    title: "ויטמין D3 בערב",
    detail: "עלול להפריע למלטונין ושינה אצל חלק מהאנשים — להעדיף בוקר או צהריים."
  },
  {
    type: "synergy",
    title: "סינרגיית הגנה: קוורצטין + אבץ + ויטמין C",
    detail: "ויטמין C משפר זמינות של קוורצטין, וקוורצטין מסייע לחדירת אבץ לתאים."
  },
  {
    type: "synergy",
    title: "סינרגיית כתף: קולגן + ויטמין C לפני אימון",
    detail: "נטילה 30–60 דקות לפני אימון כוח תומכת בסינתזת קולגן בגידי הכתף."
  },
  {
    type: "synergy",
    title: "מסיסי שומן: D3 + אומגה 3 + כורכומין",
    detail: "שלושתם נספגים טוב יותר עם ארוחה המכילה שומן בריא."
  }
];
