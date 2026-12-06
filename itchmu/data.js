export default {
  "name": {
    "en-US": "Itch{highlight} — play and download the games of itch.io",
    "zh-CN": "Itch{highlight} — 玩和下载 itch.io 的游戏",
    "ar-SA": "Itch{highlight} — العب ونزّل ألعاب itch.io"
  },
  "brandColor": "#ef2142",
  "api": {
    "name": "itchmu",
    "pollMs": 3000,
    "searchMs": 350,
    "timeoutMs": 30000,
    "siteSuffix": ".itch.io",
    "embed": "https://itch.io/embed-upload/"
  },
  "limits": {
    "skeletonCards": 12,
    "detailTags": 20
  },
  "player": {
    "ratio": "16 / 9",
    "query": {
      "color": "0d0d0e"
    },
    "sandbox": "allow-scripts allow-same-origin allow-popups allow-forms allow-pointer-lock allow-downloads",
    "allow": "autoplay; fullscreen; gamepad; clipboard-write; xr-spatial-tracking"
  },
  "sorts": [
    {
      "id": "popular",
      "segment": ""
    },
    {
      "id": "newpopular",
      "segment": "new-and-popular"
    },
    {
      "id": "topsellers",
      "segment": "top-sellers"
    },
    {
      "id": "toprated",
      "segment": "top-rated"
    },
    {
      "id": "newest",
      "segment": "newest"
    }
  ],
  "groups": [
    {
      "id": "price",
      "type": "one",
      "options": [
        {
          "id": "free",
          "segment": "free"
        },
        {
          "id": "sale",
          "segment": "on-sale"
        },
        {
          "id": "paid",
          "segment": "store"
        }
      ]
    },
    {
      "id": "platform",
      "type": "one",
      "options": [
        {
          "id": "web",
          "segment": "html5"
        },
        {
          "id": "windows",
          "segment": "platform-windows"
        },
        {
          "id": "macos",
          "segment": "platform-osx"
        },
        {
          "id": "linux",
          "segment": "platform-linux"
        },
        {
          "id": "android",
          "segment": "platform-android"
        },
        {
          "id": "ios",
          "segment": "platform-ios"
        }
      ]
    },
    {
      "id": "genre",
      "type": "one",
      "options": [
        {
          "id": "action",
          "segment": "genre-action",
          "label": "Action"
        },
        {
          "id": "adventure",
          "segment": "genre-adventure",
          "label": "Adventure"
        },
        {
          "id": "platformer",
          "segment": "genre-platformer",
          "label": "Platformer"
        },
        {
          "id": "puzzle",
          "segment": "genre-puzzle",
          "label": "Puzzle"
        },
        {
          "id": "rpg",
          "segment": "genre-rpg",
          "label": "Role Playing"
        },
        {
          "id": "shooter",
          "segment": "genre-shooter",
          "label": "Shooter"
        },
        {
          "id": "simulation",
          "segment": "genre-simulation",
          "label": "Simulation"
        },
        {
          "id": "sports",
          "segment": "genre-sports",
          "label": "Sports"
        },
        {
          "id": "strategy",
          "segment": "genre-strategy",
          "label": "Strategy"
        },
        {
          "id": "visual-novel",
          "segment": "genre-visual-novel",
          "label": "Visual Novel"
        },
        {
          "id": "other",
          "segment": "genre-other",
          "label": "Other"
        }
      ]
    },
    {
      "id": "tag",
      "type": "many",
      "options": [
        {
          "id": "2d",
          "segment": "tag-2d",
          "label": "2D"
        },
        {
          "id": "3d",
          "segment": "tag-3d",
          "label": "3D"
        },
        {
          "id": "pixel-art",
          "segment": "tag-pixel-art",
          "label": "Pixel Art"
        },
        {
          "id": "horror",
          "segment": "tag-horror",
          "label": "Horror"
        },
        {
          "id": "psychological-horror",
          "segment": "tag-psychological-horror",
          "label": "Psychological Horror"
        },
        {
          "id": "romance",
          "segment": "tag-romance",
          "label": "Romance"
        },
        {
          "id": "short",
          "segment": "tag-short",
          "label": "Short"
        },
        {
          "id": "singleplayer",
          "segment": "tag-singleplayer",
          "label": "Singleplayer"
        },
        {
          "id": "multiplayer",
          "segment": "tag-multiplayer",
          "label": "Multiplayer"
        },
        {
          "id": "cute",
          "segment": "tag-cute",
          "label": "Cute"
        },
        {
          "id": "atmospheric",
          "segment": "tag-atmospheric",
          "label": "Atmospheric"
        },
        {
          "id": "story-rich",
          "segment": "tag-story-rich",
          "label": "Story Rich"
        },
        {
          "id": "female-protagonist",
          "segment": "tag-female-protagonist",
          "label": "Female Protagonist"
        },
        {
          "id": "funny",
          "segment": "tag-funny",
          "label": "Funny"
        },
        {
          "id": "retro",
          "segment": "tag-retro",
          "label": "Retro"
        },
        {
          "id": "fantasy",
          "segment": "tag-fantasy",
          "label": "Fantasy"
        },
        {
          "id": "sci-fi",
          "segment": "tag-sci-fi",
          "label": "Sci-fi"
        },
        {
          "id": "cozy",
          "segment": "tag-cozy",
          "label": "Cozy"
        },
        {
          "id": "difficult",
          "segment": "tag-difficult",
          "label": "Difficult"
        },
        {
          "id": "roguelike",
          "segment": "tag-roguelike",
          "label": "Roguelike"
        },
        {
          "id": "idle",
          "segment": "tag-idle",
          "label": "Idle"
        },
        {
          "id": "clicker",
          "segment": "tag-clicker",
          "label": "Clicker"
        },
        {
          "id": "exploration",
          "segment": "tag-exploration",
          "label": "Exploration"
        },
        {
          "id": "first-person",
          "segment": "tag-first-person",
          "label": "First-Person"
        },
        {
          "id": "gamejam",
          "segment": "tag-gamejam",
          "label": "Gamejam"
        },
        {
          "id": "godot",
          "segment": "tag-godot",
          "label": "Godot"
        },
        {
          "id": "unity",
          "segment": "tag-unity",
          "label": "Unity"
        },
        {
          "id": "pico-8",
          "segment": "tag-pico-8",
          "label": "PICO-8"
        },
        {
          "id": "lgbt",
          "segment": "tag-lgbt",
          "label": "LGBT"
        },
        {
          "id": "cats",
          "segment": "tag-cats",
          "label": "Cats"
        },
        {
          "id": "card-game",
          "segment": "tag-card-game",
          "label": "Card Game"
        },
        {
          "id": "educational",
          "segment": "tag-educational",
          "label": "Educational"
        },
        {
          "id": "fighting",
          "segment": "tag-fighting",
          "label": "Fighting"
        },
        {
          "id": "interactive-fiction",
          "segment": "tag-interactive-fiction",
          "label": "Interactive Fiction"
        },
        {
          "id": "racing",
          "segment": "tag-racing",
          "label": "Racing"
        },
        {
          "id": "rhythm",
          "segment": "tag-rhythm",
          "label": "Rhythm"
        },
        {
          "id": "survival",
          "segment": "tag-survival",
          "label": "Survival"
        }
      ]
    }
  ],
  "facets": {
    "visible": 8,
    "searchFrom": 20,
    "maxSelected": 8,
    "expanded": [
      "price",
      "platform"
    ]
  },
  "platforms": {
    "icon-windows8": {
      "icon": "windows",
      "key": "windows"
    },
    "icon-apple": {
      "icon": "apple",
      "key": "macos"
    },
    "icon-tux": {
      "icon": "linux",
      "key": "linux"
    },
    "icon-android": {
      "key": "android"
    },
    "icon-ios": {
      "key": "ios"
    },
    "icon-web": {
      "key": "web"
    }
  },
  "settings": {
    "defaults": {
      "confirmPlay": true
    },
    "fields": [
      {
        "id": "confirmPlay",
        "type": "checkbox",
        "label": "set.confirmPlay",
        "hint": "set.confirmPlay.hint"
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
      "en-US": "Itch<span class=\"highlight\">{highlight}</span>",
      "zh-CN": "Itch<span class=\"highlight\">{highlight}</span>",
      "ar-SA": "Itch<span class=\"highlight\">{highlight}</span>"
    },
    "menu.label": {
      "en-US": "Filters",
      "zh-CN": "筛选",
      "ar-SA": "المرشحات"
    },
    "search": {
      "en-US": "Search games",
      "zh-CN": "搜索游戏",
      "ar-SA": "ابحث عن ألعاب"
    },
    "search.label": {
      "en-US": "Search the games of itch.io",
      "zh-CN": "搜索 itch.io 的游戏",
      "ar-SA": "ابحث في ألعاب itch.io"
    },
    "sort.label": {
      "en-US": "Sort the games",
      "zh-CN": "游戏排序",
      "ar-SA": "ترتيب الألعاب"
    },
    "sort.popular": {
      "en-US": "Popular",
      "zh-CN": "热门",
      "ar-SA": "الأكثر شيوعًا"
    },
    "sort.newpopular": {
      "en-US": "New & popular",
      "zh-CN": "新品热门",
      "ar-SA": "جديد وشائع"
    },
    "sort.topsellers": {
      "en-US": "Top sellers",
      "zh-CN": "畅销",
      "ar-SA": "الأكثر مبيعًا"
    },
    "sort.toprated": {
      "en-US": "Top rated",
      "zh-CN": "好评",
      "ar-SA": "الأعلى تقييمًا"
    },
    "sort.newest": {
      "en-US": "Most recent",
      "zh-CN": "最新",
      "ar-SA": "الأحدث"
    },
    "filters.title": {
      "en-US": "Narrow your search",
      "zh-CN": "缩小搜索范围",
      "ar-SA": "حدّد بحثك"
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
    "filters.ignored": {
      "en-US": "A search by words does not use the filters.",
      "zh-CN": "按关键词搜索时不使用筛选项。",
      "ar-SA": "البحث بالكلمات لا يستخدم المرشحات."
    },
    "group.price": {
      "en-US": "Price",
      "zh-CN": "价格",
      "ar-SA": "السعر"
    },
    "group.platform": {
      "en-US": "Platform",
      "zh-CN": "平台",
      "ar-SA": "المنصة"
    },
    "group.genre": {
      "en-US": "Genre",
      "zh-CN": "类型",
      "ar-SA": "النوع"
    },
    "group.tag": {
      "en-US": "Tags",
      "zh-CN": "标签",
      "ar-SA": "الوسوم"
    },
    "price.free": {
      "en-US": "Free",
      "zh-CN": "免费",
      "ar-SA": "مجاني"
    },
    "price.sale": {
      "en-US": "On sale",
      "zh-CN": "促销中",
      "ar-SA": "في التخفيضات"
    },
    "price.paid": {
      "en-US": "Paid",
      "zh-CN": "付费",
      "ar-SA": "مدفوع"
    },
    "platform.web": {
      "en-US": "Play in browser",
      "zh-CN": "在浏览器中玩",
      "ar-SA": "العب في المتصفح"
    },
    "platform.windows": {
      "en-US": "Windows",
      "zh-CN": "Windows",
      "ar-SA": "Windows"
    },
    "platform.macos": {
      "en-US": "macOS",
      "zh-CN": "macOS",
      "ar-SA": "macOS"
    },
    "platform.linux": {
      "en-US": "Linux",
      "zh-CN": "Linux",
      "ar-SA": "Linux"
    },
    "platform.android": {
      "en-US": "Android",
      "zh-CN": "Android",
      "ar-SA": "Android"
    },
    "platform.ios": {
      "en-US": "iOS",
      "zh-CN": "iOS",
      "ar-SA": "iOS"
    },
    "results.more": {
      "en-US": "Show more games",
      "zh-CN": "显示更多游戏",
      "ar-SA": "عرض المزيد من الألعاب"
    },
    "results.none": {
      "en-US": "No game found",
      "zh-CN": "没有找到游戏",
      "ar-SA": "لم يتم العثور على لعبة"
    },
    "results.noneText": {
      "en-US": "Try other words, or take away some filters.",
      "zh-CN": "试试其他关键词，或去掉一些筛选项。",
      "ar-SA": "جرّب كلمات أخرى أو أزل بعض المرشحات."
    },
    "results.loading": {
      "en-US": "Loading games…",
      "zh-CN": "正在加载游戏…",
      "ar-SA": "جارٍ تحميل الألعاب…"
    },
    "results.count": {
      "en-US": "{count} games shown",
      "zh-CN": "已显示 {count} 个游戏",
      "ar-SA": "تم عرض {count} لعبة"
    },
    "results.failed": {
      "en-US": "The games could not be loaded",
      "zh-CN": "无法加载游戏",
      "ar-SA": "تعذّر تحميل الألعاب"
    },
    "results.retry": {
      "en-US": "Try again",
      "zh-CN": "重试",
      "ar-SA": "حاول مرة أخرى"
    },
    "load.failed": {
      "en-US": "Could not load: {message}",
      "zh-CN": "无法加载：{message}",
      "ar-SA": "تعذّر التحميل: {message}"
    },
    "row.open": {
      "en-US": "Open {name}",
      "zh-CN": "打开 {name}",
      "ar-SA": "افتح {name}"
    },
    "by": {
      "en-US": "by {name}",
      "zh-CN": "作者 {name}",
      "ar-SA": "من {name}"
    },
    "offline.title": {
      "en-US": "Itchmu needs Toolsmu",
      "zh-CN": "Itchmu 需要 Toolsmu",
      "ar-SA": "يحتاج Itchmu إلى Toolsmu"
    },
    "offline.text": {
      "en-US": "Paste the command in a terminal to install Toolsmu. It runs by itself.",
      "zh-CN": "把命令粘贴到终端以安装 Toolsmu。它会自动运行。",
      "ar-SA": "الصق الأمر في الطرفية لتثبيت Toolsmu. يعمل تلقائيًا."
    },
    "offline.paste": {
      "en-US": "Copy and paste this command into a terminal:",
      "zh-CN": "复制并粘贴此命令到终端：",
      "ar-SA": "انسخ هذا الأمر والصقه في الطرفية:"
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
    "offline.connected": {
      "en-US": "Connected to Toolsmu",
      "zh-CN": "已连接 Toolsmu",
      "ar-SA": "تم الاتصال بـ Toolsmu"
    },
    "offline.waiting": {
      "en-US": "Waiting for Toolsmu…",
      "zh-CN": "正在等待 Toolsmu…",
      "ar-SA": "بانتظار Toolsmu…"
    },
    "offline.hint": {
      "en-US": "Install Toolsmu to browse itch.io",
      "zh-CN": "安装 Toolsmu 以浏览 itch.io",
      "ar-SA": "ثبّت Toolsmu لتصفح itch.io"
    },
    "offline.command": {
      "en-US": "Show the command",
      "zh-CN": "显示命令",
      "ar-SA": "اعرض الأمر"
    },
    "detail.loading": {
      "en-US": "Loading the game…",
      "zh-CN": "正在加载游戏…",
      "ar-SA": "جارٍ تحميل اللعبة…"
    },
    "detail.failed": {
      "en-US": "The game could not be loaded: {message}",
      "zh-CN": "无法加载此游戏：{message}",
      "ar-SA": "تعذّر تحميل اللعبة: {message}"
    },
    "detail.open": {
      "en-US": "Open on itch.io",
      "zh-CN": "在 itch.io 中打开",
      "ar-SA": "افتح في itch.io"
    },
    "detail.previous": {
      "en-US": "Previous",
      "zh-CN": "上一个",
      "ar-SA": "السابق"
    },
    "detail.next": {
      "en-US": "Next",
      "zh-CN": "下一个",
      "ar-SA": "التالي"
    },
    "detail.tags": {
      "en-US": "Tags",
      "zh-CN": "标签",
      "ar-SA": "الوسوم"
    },
    "detail.about": {
      "en-US": "About this game",
      "zh-CN": "关于此游戏",
      "ar-SA": "عن هذه اللعبة"
    },
    "detail.info": {
      "en-US": "Details",
      "zh-CN": "详情",
      "ar-SA": "التفاصيل"
    },
    "detail.rating": {
      "en-US": "{value} out of 5 ({count} ratings)",
      "zh-CN": "{value} 分（满分 5，{count} 个评分）",
      "ar-SA": "{value} من 5 ({count} تقييم)"
    },
    "detail.free": {
      "en-US": "Free",
      "zh-CN": "免费",
      "ar-SA": "مجاني"
    },
    "play.start": {
      "en-US": "Play",
      "zh-CN": "开始游戏",
      "ar-SA": "العب"
    },
    "play.stop": {
      "en-US": "Stop",
      "zh-CN": "停止",
      "ar-SA": "إيقاف"
    },
    "play.reload": {
      "en-US": "Restart",
      "zh-CN": "重新开始",
      "ar-SA": "إعادة التشغيل"
    },
    "play.fullscreen": {
      "en-US": "Full screen",
      "zh-CN": "全屏",
      "ar-SA": "ملء الشاشة"
    },
    "play.title": {
      "en-US": "Play this game?",
      "zh-CN": "要玩这个游戏吗？",
      "ar-SA": "هل تريد لعب هذه اللعبة؟"
    },
    "play.text": {
      "en-US": "The game was made by someone else and runs in your browser, inside a closed box.",
      "zh-CN": "此游戏由他人制作，在浏览器的隔离环境中运行。",
      "ar-SA": "صنع هذه اللعبة شخص آخر وتعمل في متصفحك داخل صندوق مغلق."
    },
    "play.ok": {
      "en-US": "Play",
      "zh-CN": "开始游戏",
      "ar-SA": "العب"
    },
    "play.label": {
      "en-US": "The game",
      "zh-CN": "游戏",
      "ar-SA": "اللعبة"
    },
    "files.button": {
      "en-US": "Download",
      "zh-CN": "下载",
      "ar-SA": "تنزيل"
    },
    "files.title": {
      "en-US": "Files",
      "zh-CN": "文件",
      "ar-SA": "الملفات"
    },
    "files.loading": {
      "en-US": "Looking for the files…",
      "zh-CN": "正在查找文件…",
      "ar-SA": "جارٍ البحث عن الملفات…"
    },
    "files.none": {
      "en-US": "This game has no file to download.",
      "zh-CN": "此游戏没有可下载的文件。",
      "ar-SA": "لا توجد ملفات لتنزيلها في هذه اللعبة."
    },
    "files.failed": {
      "en-US": "The files could not be loaded: {message}",
      "zh-CN": "无法加载文件：{message}",
      "ar-SA": "تعذّر تحميل الملفات: {message}"
    },
    "files.download": {
      "en-US": "Download {name}",
      "zh-CN": "下载 {name}",
      "ar-SA": "نزّل {name}"
    },
    "files.started": {
      "en-US": "Download started: {name}",
      "zh-CN": "已开始下载：{name}",
      "ar-SA": "بدأ التنزيل: {name}"
    },
    "set.confirmPlay": {
      "en-US": "Ask before a game runs",
      "zh-CN": "运行游戏前先询问",
      "ar-SA": "اسأل قبل تشغيل اللعبة"
    },
    "set.confirmPlay.hint": {
      "en-US": "A game is the code of another person.",
      "zh-CN": "游戏是他人编写的代码。",
      "ar-SA": "اللعبة هي شيفرة شخص آخر."
    }
  }
};
