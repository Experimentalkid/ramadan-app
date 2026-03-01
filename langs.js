/**
 * RAMADAN - Multi-language Support
 * English, Urdu, and Hindi
 */
const LANGS = {
  en: {
    ramadan_mubarak: "Ramadan Mubarak,",
    arabic_greeting: "رمضان مبارك",
    day_of: "Day {day} of 30",
    days_remaining: "{days} days remaining • Eid on 21 March 🌙",
    time_until_iftar: "🌙 Time Until Iftar",
    time_until_suhur: "☀️ Time Until Suhur Ends",
    iftar_at: "Iftar at {time}",
    suhur_ends_at: "Suhur ends at {time}",
    hours: "Hours",
    minutes: "Minutes",
    seconds: "Seconds",
    suhur_ends: "Suhur Ends",
    iftar_time: "Iftar Time",
    schedule_title: "Ramadan 2026 Schedule 📅",
    col_day: "Day",
    col_date: "Date",
    col_suhur: "Suhur",
    col_iftar: "Iftar",
    today_badge: "TODAY",
    eid_row: "🌙 Eid ul-Fitr — 21 March 2026",
    nav_home: "Home",
    nav_prayer: "Prayer",
    nav_info: "Info",
    nav_profile: "Profile",
    info_title: "About Ramadan",
    what_ramadan_title: "🌙 What is Ramadan?",
    what_ramadan_body: "Ramadan is the ninth month of the Islamic calendar, observed by Muslims worldwide as a month of fasting, prayer, reflection, and community.",
    what_suhur_title: "☀️ What is Suhur?",
    what_suhur_body: "Suhur is the pre-dawn meal consumed before Fajr prayer.",
    what_iftar_title: "🌇 What is Iftar?",
    what_iftar_body: "Iftar is the evening meal with which Muslims break their daily Ramadan fast at sunset.",
    dua_iftar_title: "🌙 Dua at Iftar (Breaking Fast)",
    dua_suhur_title: "☀️ Dua at Suhur (Starting Fast)",
    dua_arabic_label: "Arabic",
    dua_transliteration_label: "Transliteration",
    dua_translation_label: "Meaning",
    dua_iftar_arabic: "اللّٰهُمَّ اِنِّی لَكَ صُمْتُ، وَبِكَ آمَنْتُ، وَعَلَيْكَ تَوَكَّلْتُ، وَعَلٰی رِزْقِكَ اَفْطَرْتُ",
    dua_iftar_transliteration: "Allahumma inni laka sumtu, wa bika aamantu, wa alayka tawakkaltu, wa ala rizqika aftartu",
    dua_iftar_translation: "O Allah! I fasted for You, I believe in You, I put my trust in You, and I break my fast with Your sustenance.",
    dua_suhur_arabic: "نَوَيْتُ صَوْمَ غَدٍ عَنْ أَدَاءِ فَرْضِ رَمَضَانَ هٰذِهِ السَّنَةِ لِلّٰهِ تَعَالٰى",
    dua_suhur_transliteration: "Nawaytu sauma ghadiin an ada'i farzi Ramadan hazihihi sana-ti lillahi taala",
    dua_suhur_translation: "I intend to keep the fast tomorrow in Ramadan this year for the sake of Allah the Almighty.",
    profile_title: "Profile",
    your_name: "Your Name",
    edit_name: "Edit",
    app_info_title: "App Info",
    app_version: "RAMADAN v1.0 — Prototype",
    app_city: "Timings for Lilwa, India (IST)",
    app_year: "Ramadan 2026: 19 Feb – 20 Mar",
    eid_date_label: "Eid ul-Fitr: 21 March 2026",
    made_with: "Made with ❤️ for the community of Lilwa",
    choose_language: "Choose Language",
    lang_button_label: "Language",
    lang_en: "English",
    lang_ur: "اردو",
    lang_hi: "हिंदी",
    suhur_before_midnight: "☀️ Suhur countdown starts after midnight",
    suhur_ended: "Suhur time ended • Fast is ongoing",
    iftar_done: "Iftar Done",
    location_label: "Lilwa",
    // Prayer times
    hijri_date_label: "Islamic Date",
    prayer_times_title: "🕌 Today's Prayer Times",
    next_prayer_label: "Next Prayer",
    prayer_fajr: "Fajr",
    prayer_sunrise: "Sunrise",
    prayer_dhuhr: "Dhuhr",
    prayer_asr: "Asr",
    prayer_maghrib: "Maghrib — Iftar",
    prayer_isha: "Isha",
    prayer_note: "Times calculated for Lilwa, India. Maghrib = Iftar time.",
    // Tasbeeh
    nav_tasbeeh: "Tasbeeh",
    tasbeeh_launch_title: "Daily Tasbeeh",
    tasbeeh_launch_subtitle: "SubhanAllah • Alhamdulillah • Allahu Akbar",
    tasbeeh_title: "Daily Tasbeeh",
    tasbeeh_hadith: '"SubhanAllah, Alhamdulillah, Allahu Akbar — 33 times each"',
    tasbeeh_hadith_ref: "Sahih Muslim 597",
    tasbeeh_today: "Today",
    tasbeeh_alltime: "All Time",
    tasbeehs: "Tasbeehs",
    tasbeeh_start: "Begin Tasbeeh",
    bismillah_meaning: "In the name of Allah, the Most Gracious, the Most Merciful",
    tasbeeh_bismillah_guide: "Say Bismillah to begin your Tasbeeh",
    tasbeeh_begin: "Begin 📿",
    dhikr_subhanallah_meaning: "Glory be to Allah",
    dhikr_alhamdulillah_meaning: "All praise is due to Allah",
    dhikr_allahuakbar_meaning: "Allah is the Greatest",
    dhikr_lailaha_meaning: "None has the right to be worshipped but Allah alone, He has no partner...",
    tap_to_count: "Tap to",
    count_word: "Count",
    halfway_msg: "Halfway there! 🌙",
    tasbeeh_complete_title: "MashaAllah! 🌙",
    tasbeeh_complete_msg: "You have completed one full Tasbeeh.",
    tasbeeh_complete_quote: '"His sins will be forgiven even if they are like the foam of the sea."',
    tasbeeh_new: "📿 Start New Tasbeeh",
    tasbeeh_go_home: "View Progress",
    // Fasting card
    fasting_ongoing_title: "Fast is Ongoing 🌟",
    fasting_ongoing_msg: "Stay strong — every moment of patience is rewarded.",
    // Quran
    nav_quran: "Qur'an",
    quran_launch_title: "Al-Qur'an",
    shortcut_quran_sub: "114 Surahs • Arabic + Translation + Audio",
    shortcut_tasbeeh_sub: "SubhanAllah • Alhamdulillah • Allahu Akbar",
    quran_ayahs: "ayahs",
    quran_ayah: "Ayah",
    quran_back: "Surahs",
    quran_search_placeholder: "Search verses in English...",
    quran_search_title: "Search",
    quran_bookmarks: "Bookmarks",
    quran_no_results: "No results. Try another keyword.",
    quran_no_bookmarks: "No bookmarks yet. Tap ☆ on any verse.",
    quran_search_hint: "Type a word to search..."
  },
  ur: {
    ramadan_mubarak: "رمضان مبارک،",
    arabic_greeting: "رمضان مبارک",
    day_of: "دن {day} از 30",
    days_remaining: "{days} دن باقی • عید 21 مارچ کو 🌙",
    time_until_iftar: "🌙 افطار میں وقت باقی",
    time_until_suhur: "☀️ سحری میں وقت باقی",
    iftar_at: "افطار {time} بجے",
    suhur_ends_at: "سحری {time} تک",
    hours: "گھنٹے",
    minutes: "منٹ",
    seconds: "سیکنڈ",
    suhur_ends: "سحری کا وقت",
    iftar_time: "افطار کا وقت",
    schedule_title: "رمضان 2026 شیڈول 📅",
    col_day: "دن",
    col_date: "تاریخ",
    col_suhur: "سحری",
    col_iftar: "افطار",
    today_badge: "آج",
    eid_row: "🌙 عید الفطر — 21 مارچ 2026",
    nav_home: "ہوم",
    nav_prayer: "نماز",
    nav_info: "معلومات",
    nav_profile: "پروفائل",
    info_title: "رمضان کے بارے میں",
    what_ramadan_title: "🌙 رمضان کیا ہے؟",
    what_ramadan_body: "رمضان اسلامی کیلنڈر کا نواں مہینہ ہے، جسے دنیا بھر کے مسلمان روزے، نماز، غور و فکر اور برادری کے مہینے کے طور پر مناتے ہیں۔",
    what_suhur_title: "☀️ سحور کیا ہے؟",
    what_suhur_body: "سحور فجر سے پہلے کا ناشتہ ہے۔",
    what_iftar_title: "🌇 افطار کیا ہے؟",
    what_iftar_body: "افطار سورج ڈھلنے کے بعد روزہ توڑنے کا عمل ہے۔",
    dua_iftar_title: "🌙 افطار کی دعا",
    dua_suhur_title: "☀️ سحور کی دعا",
    dua_arabic_label: "عربی",
    dua_transliteration_label: "تلفظ",
    dua_translation_label: "ترجمہ",
    dua_iftar_arabic: "اللّٰهُمَّ اِنِّی لَكَ صُمْتُ، وَبِكَ آمَنْتُ، وَعَلَيْكَ تَوَكَّلْتُ، وَعَلٰی رِزْقِكَ اَفْطَرْتُ",
    dua_iftar_transliteration: "اللہم انی لک صمت، وبک آمنت، وعلیک توکلت، وعلی رزقک افطرت",
    dua_iftar_translation: "اے اللہ! میں نے تیرے لیے روزہ رکھا، تجھ پر ایمان لایا، توکل کیا، اور تیری روزی سے افطار کیا۔",
    dua_suhur_arabic: "نَوَيْتُ صَوْمَ غَدٍ عَنْ أَدَاءِ فَرْضِ رَمَضَانَ هٰذِهِ السَّنَةِ لِلّٰهِ تَعَالٰى",
    dua_suhur_transliteration: "نویت صوم غد عن ادائے فرض رمضان ھذہ السنۃ للہ تعالی",
    dua_suhur_translation: "میں نے اللہ تعالی کی رضا کے لیے اس سال رمضان کا فرض روزہ کل رکھنے کی نیت کی۔",
    profile_title: "پروفائل",
    your_name: "آپ کا نام",
    edit_name: "تبدیل",
    app_info_title: "ایپ معلومات",
    app_version: "RAMADAN v1.0 — پروٹوٹائپ",
    app_city: "لِلوا، بھارت کے وقت (IST)",
    app_year: "رمضان 2026: 19 فروری – 20 مارچ",
    eid_date_label: "عید الفطر: 21 مارچ 2026",
    made_with: "کمیونٹی لِلوا کے لیے ❤️ سے بنایا گیا",
    choose_language: "زبان انتخاب کریں",
    lang_button_label: "زبان",
    lang_en: "English",
    lang_ur: "اردو",
    lang_hi: "हिंदी",
    suhur_before_midnight: "☀️ سحور کا کاؤنٹ ڈاؤن آدھی رات کے بعد شروع ہوگا",
    suhur_ended: "سحور کا وقت گزر گیا • روزہ جاری ہے",
    iftar_done: "افطار ہو گئی",
    location_label: "لِلوا",
    // Prayer times
    hijri_date_label: "اسلامی تاریخ",
    prayer_times_title: "🕌 آج کی نماز کے اوقات",
    next_prayer_label: "اگلی نماز",
    prayer_fajr: "فجر",
    prayer_sunrise: "طلوع آفتاب",
    prayer_dhuhr: "ظہر",
    prayer_asr: "عصر",
    prayer_maghrib: "مغرب — افطار",
    prayer_isha: "عشاء",
    prayer_note: "اوقات لِلوا، انڈیا کے لیے ہیں۔ مغرب = افطار کا وقت۔",
    // Tasbeeh
    nav_tasbeeh: "تسبیح",
    tasbeeh_launch_title: "روزانہ تسبیح",
    tasbeeh_launch_subtitle: "سبحان اللہ • الحمد للہ • اللہ اکبر",
    tasbeeh_title: "روزانہ تسبیح",
    tasbeeh_hadith: '"سبحان اللہ، الحمد للہ، اللہ اکبر — 33 مرتبہ"',
    tasbeeh_hadith_ref: "صحیح مسلم 597",
    tasbeeh_today: "آج",
    tasbeeh_alltime: "کل",
    tasbeehs: "تسبیحات",
    tasbeeh_start: "تسبیح شروع کریں",
    bismillah_meaning: "اللہ کے نام سے جو بڑا مہربان نہایت رحم والا ہے",
    tasbeeh_bismillah_guide: "تسبیح شروع کرنے کے لیے بسم اللہ کہیں",
    tasbeeh_begin: "شروع کریں 📿",
    dhikr_subhanallah_meaning: "اللہ پاک ہے",
    dhikr_alhamdulillah_meaning: "تمام تعریفیں اللہ کے لیے ہیں",
    dhikr_allahuakbar_meaning: "اللہ سب سے بڑا ہے",
    dhikr_lailaha_meaning: "اللہ کے سوا کوئی معبود نہیں، وہ اکیلا ہے...",
    tap_to_count: "گنتی کے لیے",
    count_word: "دبائیں",
    halfway_msg: "آدھا راستہ! 🌙",
    tasbeeh_complete_title: "ما شاء اللہ! 🌙",
    tasbeeh_complete_msg: "آپ نے ایک مکمل تسبیح پڑھ لی۔",
    tasbeeh_complete_quote: '"اس کے گناہ معاف کر دیے جائیں گے چاہے سمندر کی جھاگ جتنے ہوں۔"',
    tasbeeh_new: "📿 نئی تسبیح شروع کریں",
    tasbeeh_go_home: "پیشرفت دیکھیں",
    // Fasting card
    fasting_ongoing_title: "روزہ جاری ہے 🌟",
    fasting_ongoing_msg: "ثابت قدم رہیں — ہر صبر کا لمحہ اجر ہے۔",
    // Quran
    nav_quran: "قرآن",
    quran_launch_title: "القرآن الکریم",
    shortcut_quran_sub: "۱۱۴ سورتیں",
    shortcut_tasbeeh_sub: "سبحان اللہ • الحمد للہ • اللہ اکبر",
    quran_ayahs: "آیات",
    quran_ayah: "آیت",
    quran_back: "سورتیں",
    quran_search_placeholder: "آیات تلاش کریں...",
    quran_search_title: "تلاش",
    quran_bookmarks: "بُک مارکس",
    quran_no_results: "کوئی نتیجہ نہیں۔ دوسرا لفظ آزمائیں۔",
    quran_no_bookmarks: "ابھی تک کوئی بُک مارک نہیں۔ ☆ دبائیں۔",
    quran_search_hint: "تلاش کے لیے لکھیں..."
  },
  hi: {
    ramadan_mubarak: "रमज़ान मुबारक,",
    arabic_greeting: "رمضان مبارك",
    day_of: "दिन {day} / 30",
    days_remaining: "{days} दिन शेष • ईद 21 मार्च को 🌙",
    time_until_iftar: "🌙 इफ़्तार में शेष समय",
    time_until_suhur: "☀️ सुहूर में शेष समय",
    iftar_at: "इफ़्तार {time} बजे",
    suhur_ends_at: "सुहूर {time} तक",
    hours: "घंटे",
    minutes: "मिनट",
    seconds: "सेकंड",
    suhur_ends: "सुहूर समाप्ति",
    iftar_time: "इफ़्तार समय",
    schedule_title: "रमज़ान 2026 शेड्यूल 📅",
    col_day: "दिन",
    col_date: "तारीख",
    col_suhur: "सुहूर",
    col_iftar: "इफ़्तार",
    today_badge: "आज",
    eid_row: "🌙 ईद उल-फ़ित्र — 21 मार्च 2026",
    nav_home: "होम",
    nav_prayer: "नमाज़",
    nav_info: "जानकारी",
    nav_profile: "प्रोफ़ाइल",
    info_title: "रमज़ान के बारे में",
    what_ramadan_title: "🌙 रमज़ान क्या है?",
    what_ramadan_body: "रमज़ान इस्लामी कैलेंडर का नौवाँ महीना है, जिसे दुनिया भर के मुसलमान रोज़े, नमाज़, चिंतन और सामुदायिकता के महीने के रूप में मनाते हैं।",
    what_suhur_title: "☀️ सुहूर क्या है?",
    what_suhur_body: "सुहूर फ़ज्र की नमाज़ से पहले का भोजन है।",
    what_iftar_title: "🌇 इफ़्तार क्या है?",
    what_iftar_body: "इफ़्तार सूर्यास्त पर रोज़ा तोड़ने का समय है।",
    dua_iftar_title: "🌙 इफ़्तार की दुआ",
    dua_suhur_title: "☀️ सुहूर की दुआ",
    dua_arabic_label: "अरबी",
    dua_transliteration_label: "उच्चारण",
    dua_translation_label: "अर्थ",
    dua_iftar_arabic: "اللّٰهُمَّ اِنِّی لَكَ صُمْتُ، وَبِكَ آمَنْتُ، وَعَلَيْكَ تَوَكَّلْتُ، وَعَلٰی رِزْقِكَ اَفْطَرْتُ",
    dua_iftar_transliteration: "अल्लाहुम्मा इन्नी लका सुम्तु, व-बिका आमन्तु, व-अलैका तवक्कल्तु, व-अला रिज़्क़िका अफ़्तरतु",
    dua_iftar_translation: "ऐ अल्लाह! मैंने तेरे लिए रोज़ा रखा, तुझ पर ईमान लाया, तुझ पर भरोसा किया, और तेरे रिज़्क़ से इफ़्तार किया।",
    dua_suhur_arabic: "نَوَيْتُ صَوْمَ غَدٍ عَنْ أَدَاءِ فَرْضِ رَمَضَانَ هٰذِهِ السَّنَةِ لِلّٰهِ تَعَالٰى",
    dua_suhur_transliteration: "नवैतु सौम ग़दिन अन अदाई फ़र्ज़े रमज़ान हाज़िही सन्नति लिल्लाहि तआला",
    dua_suhur_translation: "मैंने अल्लाह तआला की रज़ा के लिए इस साल रमज़ान का फ़र्ज़ रोज़ा कल रखने की नियत की।",
    profile_title: "प्रोफ़ाइल",
    your_name: "आपका नाम",
    edit_name: "बदलें",
    app_info_title: "ऐप जानकारी",
    app_version: "RAMADAN v1.0 — प्रोटोटाइप",
    app_city: "लिलवा, भारत के समय (IST)",
    app_year: "रमज़ान 2026: 19 फरवरी – 20 मार्च",
    eid_date_label: "ईद उल-फ़ित्र: 21 मार्च 2026",
    made_with: "लिलवा समुदाय के लिए ❤️ के साथ बनाया गया",
    choose_language: "भाषा चुनें",
    lang_button_label: "भाषा",
    lang_en: "English",
    lang_ur: "اردو",
    lang_hi: "हिंदी",
    suhur_before_midnight: "☀️ सुहूर काउंटर आधी रात के बाद शुरू होगा",
    suhur_ended: "सुहूर का समय बीत गया • रोज़ा जारी है",
    iftar_done: "इफ़्तार हो गया",
    location_label: "लिलवा",
    // Prayer times
    hijri_date_label: "इस्लामी तारीख",
    prayer_times_title: "🕌 आज की नमाज़ के वक्त",
    next_prayer_label: "अगली नमाज़",
    prayer_fajr: "फ़ज्र",
    prayer_sunrise: "सूर्योदय",
    prayer_dhuhr: "ज़ुहर",
    prayer_asr: "अस्र",
    prayer_maghrib: "मग़रिब — इफ़्तार",
    prayer_isha: "इशा",
    prayer_note: "वक्त लिलवा, भारत के लिए हैं। मग़रिब = इफ़्तार का वक्त।",
    // Tasbeeh
    nav_tasbeeh: "तस्बीह",
    tasbeeh_launch_title: "दैनिक तस्बीह",
    tasbeeh_launch_subtitle: "सुबहान अल्लाह • अलहमदुलिल्लाह • अल्लाहु अकबर",
    tasbeeh_title: "दैनिक तस्बीह",
    tasbeeh_hadith: '"सुबहान अल्लाह, अलहमदुलिल्लाह, अल्लाहु अकबर — 33 बार"',
    tasbeeh_hadith_ref: "सहीह मुस्लिम 597",
    tasbeeh_today: "आज",
    tasbeeh_alltime: "कुल",
    tasbeehs: "तस्बीहें",
    tasbeeh_start: "तस्बीह शुरू करें",
    bismillah_meaning: "अल्लाह के नाम से जो बड़ा मेहरबान निहायत रहम वाला है",
    tasbeeh_bismillah_guide: "तस्बीह शुरू करने के लिए बिस्मिल्लाह कहें",
    tasbeeh_begin: "शुरू करें 📿",
    dhikr_subhanallah_meaning: "अल्लाह की पवित्रता है",
    dhikr_alhamdulillah_meaning: "सभी प्रशंसा अल्लाह के लिए है",
    dhikr_allahuakbar_meaning: "अल्लाह सबसे महान है",
    dhikr_lailaha_meaning: "अल्लाह के अलावा कोई पूजा का अधिकारी नहीं...",
    tap_to_count: "गिनने के लिए",
    count_word: "दबाएं",
    halfway_msg: "आधा हो गया! 🌙",
    tasbeeh_complete_title: "माशाअल्लाह! 🌙",
    tasbeeh_complete_msg: "आपने एक पूरी तस्बीह पूरी की।",
    tasbeeh_complete_quote: '"उसके गुनाह माफ़ कर दिए जाएंगे चाहे समुद्र की झाग जितने हों।"',
    tasbeeh_new: "📿 नई तस्बीह शुरू करें",
    tasbeeh_go_home: "प्रगति देखें",
    // Fasting card
    fasting_ongoing_title: "रोज़ा जारी है 🌟",
    fasting_ongoing_msg: "मज़बूत रहें — सब्र का हर लम्हा अज्र से भरा है।",
    // Quran
    nav_quran: "क़ुरआन",
    quran_launch_title: "अल-क़ुरआन",
    shortcut_quran_sub: "११४ सूरतें • अरबी + अनुवाद + ऑडियो",
    shortcut_tasbeeh_sub: "सुबहान अल्लाह • अलहमदुलिल्लाह • अल्लाहु अकबर",
    quran_ayahs: "आयतें",
    quran_ayah: "आयत",
    quran_back: "सूरतें",
    quran_search_placeholder: "आयतें खोजें...",
    quran_search_title: "खोज",
    quran_bookmarks: "बुकमार्क",
    quran_no_results: "कोई परिणाम नहीं। दूसरा शब्द आज़माएं।",
    quran_no_bookmarks: "अभी कोई बुकमार्क नहीं। ☆ दबाएं।",
    quran_search_hint: "खोजने के लिए टाइप करें..."
  }
};

let currentLang = localStorage.getItem("app_language") || "en";

/**
 * Get translated string by key
 * @param {string} key - Translation key
 * @returns {string} Translated string
 */
function t(key) {
  return (LANGS[currentLang] && LANGS[currentLang][key]) || key;
}

function applyLanguage(lang) {
  currentLang = lang;
  localStorage.setItem("app_language", lang);

  if (lang === "ur") {
    document.documentElement.setAttribute("dir", "rtl");
    document.documentElement.setAttribute("lang", "ur");
  } else {
    document.documentElement.setAttribute("dir", "ltr");
    document.documentElement.setAttribute("lang", lang);
  }

  document.querySelectorAll("[data-lang-key]").forEach(el => {
    const key = el.getAttribute("data-lang-key");
    if (LANGS[lang][key]) {
      el.textContent = LANGS[lang][key];
    }
  });

  // Update language bar buttons
  document.querySelectorAll(".lang-btn-sm").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.lang === lang);
  });
  // Also handle old .lang-btn if present
  document.querySelectorAll(".lang-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.lang === lang);
  });

  // Update nav labels
  document.querySelectorAll(".nav-label[data-lang-key]").forEach(el => {
    const key = el.getAttribute("data-lang-key");
    if (LANGS[lang][key]) {
      el.textContent = LANGS[lang][key];
    }
  });

  // Re-render prayer tab if it's currently visible
  const prayerPanel = document.getElementById("tab-prayer");
  if (prayerPanel && prayerPanel.style.display !== "none") {
    if (typeof initPrayerTimes === 'function') {
      initPrayerTimes();
    }
  }

  // Re-render hijri date in header with new language
  const hijriCached = localStorage.getItem("hijri_date_cache");
  if (hijriCached && typeof renderHijriDate === 'function') {
    renderHijriDate(JSON.parse(hijriCached), lang);
  }

  // Re-render progress card with new language
  if (typeof renderProgressCard === 'function') {
    renderProgressCard();
  }

  // Update schedule table if exists
  if (typeof buildScheduleTable === 'function') {
    buildScheduleTable();
  }

  // Update countdown time placeholders
  if (typeof updateCountdownTimePlaceholders === 'function') {
    updateCountdownTimePlaceholders();
  }

  // Update made-with text (has emoji, handled separately)
  const madeWithEl = document.getElementById('madeWithText');
  if (madeWithEl) {
    madeWithEl.textContent = LANGS[lang].made_with;
  }

  // Refresh tasbeeh if visible
  if (typeof tasbeeh !== 'undefined') {
    tasbeeh.refresh();
  }

  // Refresh quran if visible
  if (typeof quran !== 'undefined') {
    quran.refresh();
  }
}

applyLanguage(currentLang);

// Expose functions globally for app.js
window.t = t;
window.applyLanguage = applyLanguage;
Object.defineProperty(window, 'currentLang', {
  get: function () { return currentLang; },
  set: function (val) {
    currentLang = val;
    applyLanguage(val);
  },
  configurable: true
});
window.LANGS = LANGS;
