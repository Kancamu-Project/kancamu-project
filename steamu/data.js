export default {
  "name": {
    "en-US": "Stea{highlight} — search the games of the Steam store",
    "zh-CN": "Stea{highlight} — 搜索 Steam 商店的游戏",
    "ar-SA": "Stea{highlight} — ابحث في ألعاب متجر Steam"
  },
  "brandColor": "#1782db",
  "api": {
    "url": "http://127.0.0.1:47616",
    "command": "irm https://kancamu.site/assets/tools/steamu-api/install.ps1 | iex",
    "pollMs": 3000,
    "suggestMs": 200,
    "searchMs": 350,
    "timeoutMs": 25000,
    "name": "steamu-api"
  },
  "steamLanguages": {
    "en-US": "english",
    "zh-CN": "schinese",
    "ar-SA": "arabic"
  },
  "params": [
    "tags",
    "untags",
    "category1",
    "category2",
    "category3",
    "controllersupport",
    "accessibility",
    "deck_compatibility",
    "vrsupport",
    "os",
    "supportedlang",
    "specials",
    "hidef2p"
  ],
  "excludes": {
    "tags": "untags"
  },
  "facets": {
    "visible": 8,
    "searchFrom": 20,
    "expanded": [
      "price",
      "tags",
      "toggles",
      "category1",
      "category3"
    ]
  },
  "lists": [
    {
      "id": "all",
      "value": ""
    },
    {
      "id": "topsellers",
      "value": "topsellers"
    },
    {
      "id": "popularnew",
      "value": "popularnew"
    },
    {
      "id": "popularcomingsoon",
      "value": "popularcomingsoon"
    },
    {
      "id": "comingsoon",
      "value": "comingsoon"
    }
  ],
  "sorts": [
    {
      "id": "relevance",
      "value": ""
    },
    {
      "id": "released",
      "value": "Released_DESC"
    },
    {
      "id": "name",
      "value": "Name_ASC"
    },
    {
      "id": "priceLow",
      "value": "Price_ASC"
    },
    {
      "id": "priceHigh",
      "value": "Price_DESC"
    },
    {
      "id": "reviews",
      "value": "Reviews_DESC"
    }
  ],
  "pageSizes": [
    25,
    50,
    100
  ],
  "countries": [
    {
      "code": "us"
    },
    {
      "code": "gb"
    },
    {
      "code": "id"
    },
    {
      "code": "my"
    },
    {
      "code": "sg"
    },
    {
      "code": "ph"
    },
    {
      "code": "th"
    },
    {
      "code": "vn"
    },
    {
      "code": "jp"
    },
    {
      "code": "kr"
    },
    {
      "code": "cn"
    },
    {
      "code": "tw"
    },
    {
      "code": "hk"
    },
    {
      "code": "in"
    },
    {
      "code": "au"
    },
    {
      "code": "nz"
    },
    {
      "code": "ca"
    },
    {
      "code": "mx"
    },
    {
      "code": "br"
    },
    {
      "code": "ar"
    },
    {
      "code": "cl"
    },
    {
      "code": "de"
    },
    {
      "code": "fr"
    },
    {
      "code": "it"
    },
    {
      "code": "es"
    },
    {
      "code": "nl"
    },
    {
      "code": "se"
    },
    {
      "code": "pl"
    },
    {
      "code": "tr"
    },
    {
      "code": "ru"
    },
    {
      "code": "ua"
    },
    {
      "code": "sa"
    },
    {
      "code": "ae"
    },
    {
      "code": "eg"
    },
    {
      "code": "za"
    }
  ],
  "platformIcons": {
    "win": "windows",
    "mac": "apple",
    "linux": "linux"
  },
  "reviewKinds": {
    "positive": "success",
    "mixed": "warning",
    "negative": "error"
  },
  "reviewFilters": [
    {
      "id": "all",
      "value": "all"
    },
    {
      "id": "positive",
      "value": "positive"
    },
    {
      "id": "negative",
      "value": "negative"
    }
  ],
  "reviewPage": 10,
  "detailTags": 12,
  "settings": {
    "defaults": {
      "country": "us",
      "pageSize": 25
    },
    "fields": [
      {
        "id": "country",
        "type": "select",
        "optionsFrom": {
          "list": "countries",
          "value": "code",
          "labelPrefix": "country."
        },
        "label": "set.country",
        "hint": "set.country.hint"
      },
      {
        "id": "pageSize",
        "type": "select",
        "optionsFrom": {
          "list": "pageSizes"
        },
        "label": "set.pageSize"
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
      "en-US": "Stea<span class=\"highlight\">{highlight}</span>",
      "zh-CN": "Stea<span class=\"highlight\">{highlight}</span>",
      "ar-SA": "Stea<span class=\"highlight\">{highlight}</span>"
    },
    "menu.label": {
      "en-US": "Filters",
      "zh-CN": "筛选",
      "ar-SA": "المرشحات"
    },
    "search": {
      "en-US": "Search the store",
      "zh-CN": "搜索商店",
      "ar-SA": "ابحث في المتجر"
    },
    "search.label": {
      "en-US": "Search the Steam store",
      "zh-CN": "搜索 Steam 商店",
      "ar-SA": "ابحث في متجر Steam"
    },
    "list.label": {
      "en-US": "Store list",
      "zh-CN": "商店列表",
      "ar-SA": "قائمة المتجر"
    },
    "list.all": {
      "en-US": "All products",
      "zh-CN": "所有商品",
      "ar-SA": "كل المنتجات"
    },
    "list.topsellers": {
      "en-US": "Top sellers",
      "zh-CN": "热销商品",
      "ar-SA": "الأكثر مبيعًا"
    },
    "list.popularnew": {
      "en-US": "New and trending",
      "zh-CN": "新品与热门",
      "ar-SA": "جديد ورائج"
    },
    "list.popularcomingsoon": {
      "en-US": "Popular upcoming",
      "zh-CN": "热门即将推出",
      "ar-SA": "قادم قريبًا وشائع"
    },
    "list.comingsoon": {
      "en-US": "Coming soon",
      "zh-CN": "即将推出",
      "ar-SA": "قريبًا"
    },
    "sort.label": {
      "en-US": "Sort by",
      "zh-CN": "排序方式",
      "ar-SA": "الترتيب حسب"
    },
    "sort.relevance": {
      "en-US": "Relevance",
      "zh-CN": "相关性",
      "ar-SA": "الصلة"
    },
    "sort.released": {
      "en-US": "Release date",
      "zh-CN": "发行日期",
      "ar-SA": "تاريخ الإصدار"
    },
    "sort.name": {
      "en-US": "Name",
      "zh-CN": "名称",
      "ar-SA": "الاسم"
    },
    "sort.priceLow": {
      "en-US": "Lowest price",
      "zh-CN": "价格从低到高",
      "ar-SA": "الأقل سعرًا"
    },
    "sort.priceHigh": {
      "en-US": "Highest price",
      "zh-CN": "价格从高到低",
      "ar-SA": "الأعلى سعرًا"
    },
    "sort.reviews": {
      "en-US": "User reviews",
      "zh-CN": "用户评测",
      "ar-SA": "مراجعات المستخدمين"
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
    "filters.exclude": {
      "en-US": "Exclude {name}",
      "zh-CN": "排除 {name}",
      "ar-SA": "استبعاد {name}"
    },
    "filters.remove": {
      "en-US": "Remove {name}",
      "zh-CN": "移除 {name}",
      "ar-SA": "إزالة {name}"
    },
    "filters.not": {
      "en-US": "Not {name}",
      "zh-CN": "不含 {name}",
      "ar-SA": "ليس {name}"
    },
    "filters.clear": {
      "en-US": "Clear all",
      "zh-CN": "全部清除",
      "ar-SA": "مسح الكل"
    },
    "filters.price": {
      "en-US": "Price",
      "zh-CN": "价格",
      "ar-SA": "السعر"
    },
    "filters.maxPrice": {
      "en-US": "Price: {label}",
      "zh-CN": "价格：{label}",
      "ar-SA": "السعر: {label}"
    },
    "filters.loading": {
      "en-US": "Loading the filters…",
      "zh-CN": "正在加载筛选项…",
      "ar-SA": "جارٍ تحميل المرشحات…"
    },
    "results.count": {
      "en-US": "{count} results match your search.",
      "zh-CN": "共有 {count} 个结果符合搜索条件。",
      "ar-SA": "{count} نتيجة تطابق بحثك."
    },
    "results.loading": {
      "en-US": "Searching the store…",
      "zh-CN": "正在搜索商店…",
      "ar-SA": "جارٍ البحث في المتجر…"
    },
    "results.none": {
      "en-US": "Nothing matches your search",
      "zh-CN": "没有符合搜索条件的结果",
      "ar-SA": "لا شيء يطابق بحثك"
    },
    "results.noneText": {
      "en-US": "Try other words, or take away some filters.",
      "zh-CN": "试试其他关键词，或去掉一些筛选项。",
      "ar-SA": "جرّب كلمات أخرى أو أزل بعض المرشحات."
    },
    "results.more": {
      "en-US": "Show more results",
      "zh-CN": "显示更多结果",
      "ar-SA": "عرض المزيد من النتائج"
    },
    "results.failed": {
      "en-US": "The store did not answer",
      "zh-CN": "商店没有响应",
      "ar-SA": "لم يستجب المتجر"
    },
    "results.retry": {
      "en-US": "Try again",
      "zh-CN": "重试",
      "ar-SA": "حاول مرة أخرى"
    },
    "offline.title": {
      "en-US": "Steamu needs its program",
      "zh-CN": "Steamu 需要它的程序",
      "ar-SA": "يحتاج Steamu إلى برنامجه"
    },
    "offline.text": {
      "en-US": "A web page cannot read the Steam store by itself, so Steamu asks a small program on your PC. Paste the command in a terminal: it downloads the program and runs it, and Steamu connects by itself.",
      "zh-CN": "网页自己无法读取 Steam 商店，所以 Steamu 会向你电脑上的一个小程序请求数据。把命令粘贴到终端：它会下载并运行该程序，Steamu 会自动连接。",
      "ar-SA": "لا تستطيع صفحة ويب قراءة متجر Steam بنفسها، لذا يطلب Steamu البيانات من برنامج صغير على حاسوبك. الصق الأمر في الطرفية: ينزّل البرنامج ويشغّله، ويتصل Steamu تلقائيًا."
    },
    "offline.command": {
      "en-US": "Windows (PowerShell)",
      "zh-CN": "Windows（PowerShell）",
      "ar-SA": "Windows (PowerShell)"
    },
    "offline.copy": {
      "en-US": "Copy the command",
      "zh-CN": "复制命令",
      "ar-SA": "انسخ الأمر"
    },
    "offline.copied": {
      "en-US": "Command copied",
      "zh-CN": "命令已复制",
      "ar-SA": "تم نسخ الأمر"
    },
    "offline.waiting": {
      "en-US": "Waiting for steamu-api…",
      "zh-CN": "正在等待 steamu-api…",
      "ar-SA": "بانتظار steamu-api…"
    },
    "offline.connected": {
      "en-US": "Connected to steamu-api {version}",
      "zh-CN": "已连接 steamu-api {version}",
      "ar-SA": "تم الاتصال بـ steamu-api {version}"
    },
    "offline.hint": {
      "en-US": "Run steamu-api to search the store",
      "zh-CN": "运行 steamu-api 以搜索商店",
      "ar-SA": "شغّل steamu-api للبحث في المتجر"
    },
    "status.ready": {
      "en-US": "Connected to the Steam store",
      "zh-CN": "已连接 Steam 商店",
      "ar-SA": "متصل بمتجر Steam"
    },
    "load.failed": {
      "en-US": "Steam did not answer: {message}",
      "zh-CN": "Steam 没有响应：{message}",
      "ar-SA": "لم يستجب Steam: {message}"
    },
    "row.open": {
      "en-US": "Open {name}",
      "zh-CN": "打开 {name}",
      "ar-SA": "افتح {name}"
    },
    "platform.windows": {
      "en-US": "Windows",
      "zh-CN": "Windows",
      "ar-SA": "Windows"
    },
    "platform.apple": {
      "en-US": "macOS",
      "zh-CN": "macOS",
      "ar-SA": "macOS"
    },
    "platform.linux": {
      "en-US": "Linux and SteamOS",
      "zh-CN": "Linux 与 SteamOS",
      "ar-SA": "Linux و SteamOS"
    },
    "detail.open": {
      "en-US": "Open on Steam",
      "zh-CN": "在 Steam 中打开",
      "ar-SA": "افتح في Steam"
    },
    "detail.about": {
      "en-US": "About this game",
      "zh-CN": "关于此游戏",
      "ar-SA": "حول هذه اللعبة"
    },
    "detail.tags": {
      "en-US": "Popular tags",
      "zh-CN": "热门标签",
      "ar-SA": "الوسوم الشائعة"
    },
    "detail.genres": {
      "en-US": "Genres",
      "zh-CN": "类型",
      "ar-SA": "الأنواع"
    },
    "detail.categories": {
      "en-US": "Features",
      "zh-CN": "功能",
      "ar-SA": "الميزات"
    },
    "detail.developers": {
      "en-US": "Developers",
      "zh-CN": "开发商",
      "ar-SA": "المطورون"
    },
    "detail.publishers": {
      "en-US": "Publishers",
      "zh-CN": "发行商",
      "ar-SA": "الناشرون"
    },
    "detail.released": {
      "en-US": "Release date",
      "zh-CN": "发行日期",
      "ar-SA": "تاريخ الإصدار"
    },
    "detail.platforms": {
      "en-US": "Platforms",
      "zh-CN": "平台",
      "ar-SA": "المنصات"
    },
    "detail.languages": {
      "en-US": "Languages",
      "zh-CN": "语言",
      "ar-SA": "اللغات"
    },
    "detail.metacritic": {
      "en-US": "Metacritic score",
      "zh-CN": "Metacritic 评分",
      "ar-SA": "تقييم Metacritic"
    },
    "detail.recommendations": {
      "en-US": "Recommendations",
      "zh-CN": "推荐数",
      "ar-SA": "التوصيات"
    },
    "detail.achievements": {
      "en-US": "Achievements",
      "zh-CN": "成就",
      "ar-SA": "الإنجازات"
    },
    "detail.age": {
      "en-US": "Age rating",
      "zh-CN": "年龄分级",
      "ar-SA": "التصنيف العمري"
    },
    "detail.ageValue": {
      "en-US": "{age}+",
      "zh-CN": "{age}+",
      "ar-SA": "{age}+"
    },
    "detail.website": {
      "en-US": "Website",
      "zh-CN": "网站",
      "ar-SA": "الموقع"
    },
    "detail.notes": {
      "en-US": "Content notes",
      "zh-CN": "内容说明",
      "ar-SA": "ملاحظات المحتوى"
    },
    "detail.requirements": {
      "en-US": "System requirements",
      "zh-CN": "系统需求",
      "ar-SA": "متطلبات النظام"
    },
    "detail.minimum": {
      "en-US": "Minimum",
      "zh-CN": "最低配置",
      "ar-SA": "الحد الأدنى"
    },
    "detail.recommended": {
      "en-US": "Recommended",
      "zh-CN": "推荐配置",
      "ar-SA": "الموصى به"
    },
    "detail.system.pc": {
      "en-US": "Windows",
      "zh-CN": "Windows",
      "ar-SA": "Windows"
    },
    "detail.system.mac": {
      "en-US": "macOS",
      "zh-CN": "macOS",
      "ar-SA": "macOS"
    },
    "detail.system.linux": {
      "en-US": "Linux",
      "zh-CN": "Linux",
      "ar-SA": "Linux"
    },
    "detail.trailers": {
      "en-US": "Trailers",
      "zh-CN": "预告片",
      "ar-SA": "المقاطع الدعائية"
    },
    "detail.screenshots": {
      "en-US": "Screenshots",
      "zh-CN": "截图",
      "ar-SA": "لقطات الشاشة"
    },
    "detail.reviews": {
      "en-US": "User reviews",
      "zh-CN": "用户评测",
      "ar-SA": "مراجعات المستخدمين"
    },
    "detail.reviewsSummary": {
      "en-US": "{label}: {positive} positive and {negative} negative",
      "zh-CN": "{label}：{positive} 好评，{negative} 差评",
      "ar-SA": "{label}: ‏{positive} إيجابية و{negative} سلبية"
    },
    "detail.reviewsAll": {
      "en-US": "All reviews",
      "zh-CN": "所有评测",
      "ar-SA": "كل المراجعات"
    },
    "detail.reviewsPositive": {
      "en-US": "Positive",
      "zh-CN": "好评",
      "ar-SA": "الإيجابية"
    },
    "detail.reviewsNegative": {
      "en-US": "Negative",
      "zh-CN": "差评",
      "ar-SA": "السلبية"
    },
    "detail.reviewsMore": {
      "en-US": "Show more reviews",
      "zh-CN": "显示更多评测",
      "ar-SA": "عرض المزيد من المراجعات"
    },
    "detail.reviewsNone": {
      "en-US": "No reviews match this filter.",
      "zh-CN": "没有符合此筛选条件的评测。",
      "ar-SA": "لا توجد مراجعات تطابق هذا المرشح."
    },
    "detail.reviewsFilter": {
      "en-US": "Show reviews",
      "zh-CN": "显示评测",
      "ar-SA": "عرض المراجعات"
    },
    "detail.up": {
      "en-US": "Recommended",
      "zh-CN": "推荐",
      "ar-SA": "موصى به"
    },
    "detail.down": {
      "en-US": "Not recommended",
      "zh-CN": "不推荐",
      "ar-SA": "غير موصى به"
    },
    "detail.hours": {
      "en-US": "{hours} hours on record",
      "zh-CN": "游戏时间 {hours} 小时",
      "ar-SA": "{hours} ساعة مسجلة"
    },
    "detail.helpful": {
      "en-US": "{count} found this helpful",
      "zh-CN": "{count} 人觉得有价值",
      "ar-SA": "{count} وجدوها مفيدة"
    },
    "detail.early": {
      "en-US": "Written during early access",
      "zh-CN": "抢先体验期间撰写",
      "ar-SA": "كُتبت أثناء الوصول المبكر"
    },
    "detail.free": {
      "en-US": "Received the game for free",
      "zh-CN": "免费获得游戏",
      "ar-SA": "حصل على اللعبة مجانًا"
    },
    "detail.dlc": {
      "en-US": "{count} add-ons",
      "zh-CN": "{count} 个附加内容",
      "ar-SA": "{count} إضافات"
    },
    "detail.failed": {
      "en-US": "The game could not be loaded: {message}",
      "zh-CN": "无法加载此游戏：{message}",
      "ar-SA": "تعذّر تحميل اللعبة: {message}"
    },
    "detail.loading": {
      "en-US": "Loading the game…",
      "zh-CN": "正在加载游戏…",
      "ar-SA": "جارٍ تحميل اللعبة…"
    },
    "detail.free.price": {
      "en-US": "Free",
      "zh-CN": "免费",
      "ar-SA": "مجاني"
    },
    "set.country": {
      "en-US": "Country of the prices",
      "zh-CN": "价格所在国家或地区",
      "ar-SA": "بلد الأسعار"
    },
    "set.country.hint": {
      "en-US": "Steam shows its prices and its currency for this country.",
      "zh-CN": "Steam 会按此国家或地区显示价格和货币。",
      "ar-SA": "يعرض Steam أسعاره وعملته لهذا البلد."
    },
    "set.pageSize": {
      "en-US": "Results at a time",
      "zh-CN": "每次显示的结果数",
      "ar-SA": "عدد النتائج في كل مرة"
    },
    "country.us": {
      "en-US": "United States",
      "zh-CN": "美国",
      "ar-SA": "الولايات المتحدة"
    },
    "country.gb": {
      "en-US": "United Kingdom",
      "zh-CN": "英国",
      "ar-SA": "المملكة المتحدة"
    },
    "country.id": {
      "en-US": "Indonesia",
      "zh-CN": "印度尼西亚",
      "ar-SA": "إندونيسيا"
    },
    "country.my": {
      "en-US": "Malaysia",
      "zh-CN": "马来西亚",
      "ar-SA": "ماليزيا"
    },
    "country.sg": {
      "en-US": "Singapore",
      "zh-CN": "新加坡",
      "ar-SA": "سنغافورة"
    },
    "country.ph": {
      "en-US": "Philippines",
      "zh-CN": "菲律宾",
      "ar-SA": "الفلبين"
    },
    "country.th": {
      "en-US": "Thailand",
      "zh-CN": "泰国",
      "ar-SA": "تايلاند"
    },
    "country.vn": {
      "en-US": "Vietnam",
      "zh-CN": "越南",
      "ar-SA": "فيتنام"
    },
    "country.jp": {
      "en-US": "Japan",
      "zh-CN": "日本",
      "ar-SA": "اليابان"
    },
    "country.kr": {
      "en-US": "South Korea",
      "zh-CN": "韩国",
      "ar-SA": "كوريا الجنوبية"
    },
    "country.cn": {
      "en-US": "China",
      "zh-CN": "中国",
      "ar-SA": "الصين"
    },
    "country.tw": {
      "en-US": "Taiwan",
      "zh-CN": "台湾",
      "ar-SA": "تايوان"
    },
    "country.hk": {
      "en-US": "Hong Kong SAR China",
      "zh-CN": "中国香港特别行政区",
      "ar-SA": "هونغ كونغ الصينية (منطقة إدارية خاصة)"
    },
    "country.in": {
      "en-US": "India",
      "zh-CN": "印度",
      "ar-SA": "الهند"
    },
    "country.au": {
      "en-US": "Australia",
      "zh-CN": "澳大利亚",
      "ar-SA": "أستراليا"
    },
    "country.nz": {
      "en-US": "New Zealand",
      "zh-CN": "新西兰",
      "ar-SA": "نيوزيلندا"
    },
    "country.ca": {
      "en-US": "Canada",
      "zh-CN": "加拿大",
      "ar-SA": "كندا"
    },
    "country.mx": {
      "en-US": "Mexico",
      "zh-CN": "墨西哥",
      "ar-SA": "المكسيك"
    },
    "country.br": {
      "en-US": "Brazil",
      "zh-CN": "巴西",
      "ar-SA": "البرازيل"
    },
    "country.ar": {
      "en-US": "Argentina",
      "zh-CN": "阿根廷",
      "ar-SA": "الأرجنتين"
    },
    "country.cl": {
      "en-US": "Chile",
      "zh-CN": "智利",
      "ar-SA": "تشيلي"
    },
    "country.de": {
      "en-US": "Germany",
      "zh-CN": "德国",
      "ar-SA": "ألمانيا"
    },
    "country.fr": {
      "en-US": "France",
      "zh-CN": "法国",
      "ar-SA": "فرنسا"
    },
    "country.it": {
      "en-US": "Italy",
      "zh-CN": "意大利",
      "ar-SA": "إيطاليا"
    },
    "country.es": {
      "en-US": "Spain",
      "zh-CN": "西班牙",
      "ar-SA": "إسبانيا"
    },
    "country.nl": {
      "en-US": "Netherlands",
      "zh-CN": "荷兰",
      "ar-SA": "هولندا"
    },
    "country.se": {
      "en-US": "Sweden",
      "zh-CN": "瑞典",
      "ar-SA": "السويد"
    },
    "country.pl": {
      "en-US": "Poland",
      "zh-CN": "波兰",
      "ar-SA": "بولندا"
    },
    "country.tr": {
      "en-US": "Türkiye",
      "zh-CN": "土耳其",
      "ar-SA": "تركيا"
    },
    "country.ru": {
      "en-US": "Russia",
      "zh-CN": "俄罗斯",
      "ar-SA": "روسيا"
    },
    "country.ua": {
      "en-US": "Ukraine",
      "zh-CN": "乌克兰",
      "ar-SA": "أوكرانيا"
    },
    "country.sa": {
      "en-US": "Saudi Arabia",
      "zh-CN": "沙特阿拉伯",
      "ar-SA": "المملكة العربية السعودية"
    },
    "country.ae": {
      "en-US": "United Arab Emirates",
      "zh-CN": "阿拉伯联合酋长国",
      "ar-SA": "الإمارات العربية المتحدة"
    },
    "country.eg": {
      "en-US": "Egypt",
      "zh-CN": "埃及",
      "ar-SA": "مصر"
    },
    "country.za": {
      "en-US": "South Africa",
      "zh-CN": "南非",
      "ar-SA": "جنوب أفريقيا"
    }
  }
};
