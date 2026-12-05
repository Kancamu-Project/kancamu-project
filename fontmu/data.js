export default {
  "name": {
    "en-US": "Font{highlight} — search free fonts",
    "zh-CN": "Font{highlight} — 搜索免费字体",
    "ar-SA": "Font{highlight} — ابحث عن خطوط مجانية"
  },
  "brandColor": "#f89520",
  "api": {
    "list": "https://api.fontsource.org/v1/fonts",
    "file": "https://cdn.jsdelivr.net/fontsource/fonts/{id}@latest/{subset}-{weight}-{style}.woff2",
    "page": "https://fontsource.org/fonts/{id}",
    "timeoutMs": 30000
  },
  "batch": 48,
  "skeletonCards": 12,
  "loadParallel": 4,
  "preferredWeight": 400,
  "preferredBold": 700,
  "uses": [
    {
      "id": "sans",
      "key": "fontSans"
    },
    {
      "id": "mono",
      "key": "fontMono"
    }
  ],
  "suggestions": 6,
  "facets": {
    "visible": 8,
    "searchFrom": 20,
    "expanded": [
      "category",
      "subset"
    ]
  },
  "sorts": [
    {
      "id": "name"
    },
    {
      "id": "newest"
    },
    {
      "id": "weights"
    },
    {
      "id": "languages"
    }
  ],
  "filters": [
    {
      "id": "category",
      "field": "category",
      "match": "any",
      "order": "count"
    },
    {
      "id": "subset",
      "field": "subsets",
      "match": "all",
      "order": "count"
    },
    {
      "id": "weight",
      "field": "weights",
      "match": "all",
      "order": "number"
    },
    {
      "id": "style",
      "field": "styles",
      "match": "any",
      "order": "count"
    },
    {
      "id": "variable",
      "field": "variable",
      "match": "any",
      "only": [
        "true"
      ]
    },
    {
      "id": "license",
      "field": "license",
      "match": "any",
      "order": "count",
      "plain": true
    },
    {
      "id": "source",
      "field": "type",
      "match": "any",
      "order": "count"
    }
  ],
  "subsetNames": {
    "latin": {
      "script": "Latn"
    },
    "latin-ext": {
      "script": "Latn",
      "extended": true
    },
    "vietnamese": {
      "language": "vi"
    },
    "cyrillic": {
      "script": "Cyrl"
    },
    "cyrillic-ext": {
      "script": "Cyrl",
      "extended": true
    },
    "greek": {
      "script": "Grek"
    },
    "greek-ext": {
      "script": "Grek",
      "extended": true
    },
    "japanese": {
      "language": "ja"
    },
    "korean": {
      "language": "ko"
    },
    "chinese-simplified": {
      "language": "zh-Hans"
    },
    "chinese-traditional": {
      "language": "zh-Hant"
    },
    "chinese-hongkong": {
      "language": "zh-HK"
    },
    "devanagari": {
      "script": "Deva"
    },
    "hebrew": {
      "script": "Hebr"
    },
    "arabic": {
      "script": "Arab"
    },
    "thai": {
      "script": "Thai"
    },
    "khmer": {
      "script": "Khmr"
    },
    "telugu": {
      "script": "Telu"
    },
    "tamil": {
      "script": "Taml"
    },
    "bengali": {
      "script": "Beng"
    },
    "gujarati": {
      "script": "Gujr"
    },
    "kannada": {
      "script": "Knda"
    },
    "malayalam": {
      "script": "Mlym"
    },
    "gurmukhi": {
      "script": "Guru"
    },
    "sinhala": {
      "script": "Sinh"
    },
    "lao": {
      "script": "Laoo"
    },
    "myanmar": {
      "script": "Mymr"
    },
    "georgian": {
      "script": "Geor"
    },
    "armenian": {
      "script": "Armn"
    },
    "ethiopic": {
      "script": "Ethi"
    },
    "tibetan": {
      "script": "Tibt"
    },
    "oriya": {
      "script": "Orya"
    }
  },
  "samples": {
    "latin": "The quick brown fox jumps over the lazy dog",
    "latin-ext": "Zażółć gęślą jaźń, Příliš žluťoučký kůň",
    "vietnamese": "Tôi có thể ăn thủy tinh mà không hại gì",
    "cyrillic": "Съешь же ещё этих мягких французских булок",
    "cyrillic-ext": "Єдиний шрифт для всіх, Љубазни фењер",
    "greek": "Ξεσκεπάζω την ψυχοφθόρα βδελυγμία",
    "greek-ext": "Ὦ ξεῖν’, ἀγγέλλειν Λακεδαιμονίοις",
    "japanese": "いろはにほへと ちりぬるを わかよたれそ",
    "korean": "키스의 고유조건은 입술끼리 만나야 한다",
    "chinese-simplified": "天地玄黄，宇宙洪荒。日月盈昃，辰宿列张",
    "chinese-traditional": "天地玄黃，宇宙洪荒。日月盈昃，辰宿列張",
    "chinese-hongkong": "天地玄黃，宇宙洪荒。日月盈昃，辰宿列張",
    "devanagari": "सभी मनुष्यों को गौरव और अधिकारों के मामले में जन्मजात स्वतन्त्रता",
    "hebrew": "דג סקרן שט בים מאוכזב ולפתע מצא חברה",
    "arabic": "نص حكيم له سر قاطع وذو شأن عظيم مكتوب على ثوب أخضر ومغلف بجلد أزرق",
    "thai": "เป็นมนุษย์สุดประเสริฐเลิศคุณค่า กว่าบรรดาฝูงสัตว์เดรัจฉาน",
    "khmer": "កុំដេកថ្ងៃរសៀល ព្រោះវាអាចបំផ្លាញអនាគតរបស់អ្នក",
    "telugu": "అందరూ గౌరవంగా జీవించే హక్కు కలిగి ఉన్నారు",
    "tamil": "யாதும் ஊரே யாவரும் கேளிர்",
    "bengali": "সকল মানুষ স্বাধীনভাবে সমান মর্যাদা এবং অধিকার নিয়ে জন্মগ্রহণ করে",
    "gujarati": "બધા મનુષ્યો જન્મથી સ્વતંત્ર અને સમાન છે",
    "kannada": "ಎಲ್ಲಾ ಮಾನವರೂ ಸ್ವತಂತ್ರರಾಗಿಯೇ ಹುಟ್ಟಿದ್ದಾರೆ",
    "malayalam": "എല്ലാ മനുഷ്യരും സ്വതന്ത്രരായാണ് ജനിക്കുന്നത്",
    "lao": "ມະນຸດທຸກຄົນເກີດມາມີອິດສະຫຼະ",
    "myanmar": "လူ့အခွင့်အရေးကြေညာစာတမ်း"
  },
  "snippets": [
    {
      "label": "snippet.npm",
      "template": "npm install @fontsource/{id}"
    },
    {
      "label": "snippet.css",
      "template": "@font-face {\n  font-family: \"{family}\";\n  font-style: normal;\n  font-weight: {weight};\n  src: url(\"{file}\") format(\"woff2\");\n}"
    },
    {
      "label": "snippet.file",
      "template": "{file}"
    }
  ],
  "settings": {
    "defaults": {
      "size": 10,
      "sample": ""
    },
    "fields": [
      {
        "id": "size",
        "type": "range",
        "label": "set.size",
        "min": 4,
        "max": 30,
        "step": 1
      },
      {
        "id": "sample",
        "type": "textarea",
        "label": "set.sample",
        "hint": "set.sample.hint"
      }
    ],
    "panels": []
  },
  "languages": [
    {
      "code": "en-US",
      "name": "English",
      "dir": "ltr"
    },
    {
      "code": "zh-CN",
      "name": "简体中文",
      "dir": "ltr"
    },
    {
      "code": "ar-SA",
      "name": "العربية",
      "dir": "rtl"
    }
  ],
  "ui": {
    "copyright": {
      "en-US": "© {brand}",
      "zh-CN": "© {brand}",
      "ar-SA": "© {brand}"
    },
    "settings": {
      "en-US": "Settings",
      "zh-CN": "设置",
      "ar-SA": "الإعدادات"
    },
    "close": {
      "en-US": "Close",
      "zh-CN": "关闭",
      "ar-SA": "إغلاق"
    },
    "account": {
      "en-US": "Account",
      "zh-CN": "账户",
      "ar-SA": "الحساب"
    },
    "logo": {
      "en-US": "Font<span class=\"highlight\">{highlight}</span>",
      "zh-CN": "Font<span class=\"highlight\">{highlight}</span>",
      "ar-SA": "Font<span class=\"highlight\">{highlight}</span>"
    },
    "menu.label": {
      "en-US": "Filters",
      "zh-CN": "筛选",
      "ar-SA": "المرشحات"
    },
    "search": {
      "en-US": "Search fonts",
      "zh-CN": "搜索字体",
      "ar-SA": "ابحث عن خطوط"
    },
    "search.label": {
      "en-US": "Search fonts by name",
      "zh-CN": "按名称搜索字体",
      "ar-SA": "ابحث عن خطوط بالاسم"
    },
    "copied": {
      "en-US": "Copied",
      "zh-CN": "已复制",
      "ar-SA": "تم النسخ"
    },
    "sort.label": {
      "en-US": "Sort by",
      "zh-CN": "排序方式",
      "ar-SA": "الترتيب حسب"
    },
    "sort.name": {
      "en-US": "Name",
      "zh-CN": "名称",
      "ar-SA": "الاسم"
    },
    "sort.newest": {
      "en-US": "Newest",
      "zh-CN": "最新",
      "ar-SA": "الأحدث"
    },
    "sort.weights": {
      "en-US": "Most weights",
      "zh-CN": "字重最多",
      "ar-SA": "الأكثر أوزانًا"
    },
    "sort.languages": {
      "en-US": "Most languages",
      "zh-CN": "语言最多",
      "ar-SA": "الأكثر لغات"
    },
    "sample.label": {
      "en-US": "Sample text",
      "zh-CN": "示例文字",
      "ar-SA": "نص تجريبي"
    },
    "sample.placeholder": {
      "en-US": "Type a text to see it in every font",
      "zh-CN": "输入文字，用每种字体预览",
      "ar-SA": "اكتب نصًا لتراه بكل خط"
    },
    "size.label": {
      "en-US": "Size of the sample",
      "zh-CN": "示例文字大小",
      "ar-SA": "حجم النص التجريبي"
    },
    "filters.title": {
      "en-US": "Narrow your search",
      "zh-CN": "缩小搜索范围",
      "ar-SA": "حدّد بحثك"
    },
    "filters.more": {
      "en-US": "Show more",
      "zh-CN": "显示更多",
      "ar-SA": "عرض المزيد"
    },
    "filters.less": {
      "en-US": "Show less",
      "zh-CN": "收起",
      "ar-SA": "عرض أقل"
    },
    "filters.find": {
      "en-US": "Find a filter",
      "zh-CN": "查找筛选项",
      "ar-SA": "ابحث عن مرشح"
    },
    "filters.remove": {
      "en-US": "Remove {name}",
      "zh-CN": "移除 {name}",
      "ar-SA": "إزالة {name}"
    },
    "filters.clear": {
      "en-US": "Clear all",
      "zh-CN": "全部清除",
      "ar-SA": "مسح الكل"
    },
    "filter.category": {
      "en-US": "Category",
      "zh-CN": "类别",
      "ar-SA": "الفئة"
    },
    "filter.subset": {
      "en-US": "Language",
      "zh-CN": "语言",
      "ar-SA": "اللغة"
    },
    "filter.weight": {
      "en-US": "Weight",
      "zh-CN": "字重",
      "ar-SA": "الوزن"
    },
    "filter.style": {
      "en-US": "Style",
      "zh-CN": "样式",
      "ar-SA": "النمط"
    },
    "filter.variable": {
      "en-US": "Variable",
      "zh-CN": "可变字体",
      "ar-SA": "متغير"
    },
    "filter.license": {
      "en-US": "License",
      "zh-CN": "许可证",
      "ar-SA": "الترخيص"
    },
    "filter.source": {
      "en-US": "Source",
      "zh-CN": "来源",
      "ar-SA": "المصدر"
    },
    "category.sans-serif": {
      "en-US": "Sans serif",
      "zh-CN": "无衬线",
      "ar-SA": "بدون زخارف"
    },
    "category.serif": {
      "en-US": "Serif",
      "zh-CN": "衬线",
      "ar-SA": "بزخارف"
    },
    "category.display": {
      "en-US": "Display",
      "zh-CN": "展示",
      "ar-SA": "عرض"
    },
    "category.monospace": {
      "en-US": "Monospace",
      "zh-CN": "等宽",
      "ar-SA": "أحادي المسافة"
    },
    "category.handwriting": {
      "en-US": "Handwriting",
      "zh-CN": "手写",
      "ar-SA": "خط يدوي"
    },
    "category.other": {
      "en-US": "Other",
      "zh-CN": "其他",
      "ar-SA": "أخرى"
    },
    "category.icons": {
      "en-US": "Icons",
      "zh-CN": "图标",
      "ar-SA": "أيقونات"
    },
    "style.normal": {
      "en-US": "Regular",
      "zh-CN": "常规",
      "ar-SA": "عادي"
    },
    "style.italic": {
      "en-US": "Italic",
      "zh-CN": "斜体",
      "ar-SA": "مائل"
    },
    "variable.true": {
      "en-US": "Variable fonts",
      "zh-CN": "可变字体",
      "ar-SA": "الخطوط المتغيرة"
    },
    "source.google": {
      "en-US": "Google Fonts",
      "zh-CN": "Google Fonts",
      "ar-SA": "Google Fonts"
    },
    "source.other": {
      "en-US": "Other makers",
      "zh-CN": "其他来源",
      "ar-SA": "صانعون آخرون"
    },
    "weight.100": {
      "en-US": "Thin 100",
      "zh-CN": "极细 100",
      "ar-SA": "رفيع جدًا 100"
    },
    "weight.200": {
      "en-US": "Extra light 200",
      "zh-CN": "特细 200",
      "ar-SA": "خفيف جدًا 200"
    },
    "weight.300": {
      "en-US": "Light 300",
      "zh-CN": "细 300",
      "ar-SA": "خفيف 300"
    },
    "weight.400": {
      "en-US": "Regular 400",
      "zh-CN": "常规 400",
      "ar-SA": "عادي 400"
    },
    "weight.500": {
      "en-US": "Medium 500",
      "zh-CN": "中等 500",
      "ar-SA": "متوسط 500"
    },
    "weight.600": {
      "en-US": "Semi bold 600",
      "zh-CN": "半粗 600",
      "ar-SA": "شبه عريض 600"
    },
    "weight.700": {
      "en-US": "Bold 700",
      "zh-CN": "粗 700",
      "ar-SA": "عريض 700"
    },
    "weight.800": {
      "en-US": "Extra bold 800",
      "zh-CN": "特粗 800",
      "ar-SA": "عريض جدًا 800"
    },
    "weight.900": {
      "en-US": "Black 900",
      "zh-CN": "黑 900",
      "ar-SA": "أسود 900"
    },
    "subset.extended": {
      "en-US": "extended",
      "zh-CN": "扩展",
      "ar-SA": "موسّع"
    },
    "card.weights": {
      "en-US": "Weights: {count}",
      "zh-CN": "字重：{count}",
      "ar-SA": "الأوزان: {count}"
    },
    "card.languages": {
      "en-US": "Languages: {count}",
      "zh-CN": "语言：{count}",
      "ar-SA": "اللغات: {count}"
    },
    "card.open": {
      "en-US": "Open {name}",
      "zh-CN": "打开 {name}",
      "ar-SA": "افتح {name}"
    },
    "results.count": {
      "en-US": "{count} fonts",
      "zh-CN": "{count} 种字体",
      "ar-SA": "{count} خطًا"
    },
    "results.loading": {
      "en-US": "Loading the fonts…",
      "zh-CN": "正在加载字体…",
      "ar-SA": "جارٍ تحميل الخطوط…"
    },
    "results.none": {
      "en-US": "No font matches your search",
      "zh-CN": "没有符合搜索条件的字体",
      "ar-SA": "لا يوجد خط يطابق بحثك"
    },
    "results.noneText": {
      "en-US": "Try other words, or take away some filters.",
      "zh-CN": "试试其他关键词，或去掉一些筛选项。",
      "ar-SA": "جرّب كلمات أخرى أو أزل بعض المرشحات."
    },
    "results.failed": {
      "en-US": "The list of fonts did not load",
      "zh-CN": "字体列表未能加载",
      "ar-SA": "لم تُحمَّل قائمة الخطوط"
    },
    "results.retry": {
      "en-US": "Try again",
      "zh-CN": "重试",
      "ar-SA": "حاول مرة أخرى"
    },
    "load.failed": {
      "en-US": "The fonts could not be loaded: {message}",
      "zh-CN": "无法加载字体：{message}",
      "ar-SA": "تعذّر تحميل الخطوط: {message}"
    },
    "detail.open": {
      "en-US": "Open on Fontsource",
      "zh-CN": "在 Fontsource 打开",
      "ar-SA": "افتح في Fontsource"
    },
    "detail.weights": {
      "en-US": "Weights & styles",
      "zh-CN": "字重&样式",
      "ar-SA": "الأوزان & الأنماط"
    },
    "use.title": {
      "en-US": "Use this font",
      "zh-CN": "使用此字体",
      "ar-SA": "استخدم هذا الخط"
    },
    "use.sans": {
      "en-US": "For the text of the apps",
      "zh-CN": "用于应用的文字",
      "ar-SA": "لنص التطبيقات"
    },
    "use.mono": {
      "en-US": "For the code of the apps",
      "zh-CN": "用于应用的代码",
      "ar-SA": "لشيفرة التطبيقات"
    },
    "use.set": {
      "en-US": "{name} is now the font of the {kind}.",
      "zh-CN": "{name} 现在是{kind}的字体。",
      "ar-SA": "أصبح {name} خط {kind}."
    },
    "use.kind.sans": {
      "en-US": "text",
      "zh-CN": "文字",
      "ar-SA": "النص"
    },
    "use.kind.mono": {
      "en-US": "code",
      "zh-CN": "代码",
      "ar-SA": "الشيفرة"
    },
    "use.reset": {
      "en-US": "The {kind} is back to the default font.",
      "zh-CN": "{kind}已恢复默认字体。",
      "ar-SA": "عاد خط {kind} إلى الافتراضي."
    },
    "detail.languages": {
      "en-US": "Languages",
      "zh-CN": "语言",
      "ar-SA": "اللغات"
    },
    "detail.use": {
      "en-US": "Use it",
      "zh-CN": "使用方法",
      "ar-SA": "طريقة الاستخدام"
    },
    "detail.updated": {
      "en-US": "Updated {date}",
      "zh-CN": "更新于 {date}",
      "ar-SA": "حُدّث في {date}"
    },
    "detail.italic": {
      "en-US": "italic",
      "zh-CN": "斜体",
      "ar-SA": "مائل"
    },
    "snippet.npm": {
      "en-US": "Install with npm",
      "zh-CN": "用 npm 安装",
      "ar-SA": "التثبيت عبر npm"
    },
    "snippet.css": {
      "en-US": "CSS",
      "zh-CN": "CSS",
      "ar-SA": "CSS"
    },
    "snippet.file": {
      "en-US": "File (woff2)",
      "zh-CN": "文件（woff2）",
      "ar-SA": "الملف (woff2)"
    },
    "snippet.copy": {
      "en-US": "Copy",
      "zh-CN": "复制",
      "ar-SA": "نسخ"
    },
    "set.size": {
      "en-US": "Size of the sample",
      "zh-CN": "示例文字大小",
      "ar-SA": "حجم النص التجريبي"
    },
    "set.sample": {
      "en-US": "Text of the sample",
      "zh-CN": "示例文字内容",
      "ar-SA": "نص العيّنة"
    },
    "set.sample.hint": {
      "en-US": "Empty: a sentence in the language of each font.",
      "zh-CN": "留空：使用每种字体所属语言的一句话。",
      "ar-SA": "فارغ: جملة بلغة كل خط."
    }
  }
};
