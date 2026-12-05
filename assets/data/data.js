export const appearance = {
  "version": 1,
  "settings": {
    "defaults": {
      "splash": true,
      "noise": true,
      "noiseAmount": 75,
      "noiseMotion": false,
      "pattern": "",
      "patternAmount": 12,
      "patternSize": 8,
      "monochrome": false,
      "monochromeAmount": 100,
      "crosshair": false,
      "fontSans": null,
      "fontMono": null
    },
    "fields": [
      {
        "id": "splash",
        "type": "checkbox",
        "label": "splash.label",
        "hint": "splash.hint"
      },
      {
        "id": "noise",
        "type": "checkbox",
        "label": "noise.label",
        "hint": "noise.hint"
      },
      {
        "id": "noiseAmount",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "label": "noiseAmount.label"
      },
      {
        "id": "noiseMotion",
        "type": "checkbox",
        "label": "noiseMotion.label",
        "hint": "noiseMotion.hint"
      },
      {
        "id": "pattern",
        "type": "select",
        "optionsFrom": {
          "list": "patterns",
          "value": "id",
          "labelPrefix": "pattern."
        },
        "empty": "pattern.none",
        "label": "pattern.label",
        "hint": "pattern.hint"
      },
      {
        "id": "patternAmount",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 2,
        "label": "patternAmount.label"
      },
      {
        "id": "patternSize",
        "type": "range",
        "min": 4,
        "max": 24,
        "step": 1,
        "label": "patternSize.label"
      },
      {
        "id": "monochrome",
        "type": "checkbox",
        "label": "monochrome.label",
        "hint": "monochrome.hint"
      },
      {
        "id": "monochromeAmount",
        "type": "range",
        "min": 0,
        "max": 100,
        "step": 5,
        "label": "monochromeAmount.label"
      },
      {
        "id": "crosshair",
        "type": "checkbox",
        "label": "crosshair.label",
        "hint": "crosshair.hint"
      }
    ],
    "panels": [
      "fontChoice"
    ]
  },
  "patterns": [
    {
      "id": "grid",
      "shapes": "<path d=\"M0 0H16M0 0V16\" stroke=\"#000\" stroke-width=\"1\"/>"
    },
    {
      "id": "dots",
      "shapes": "<circle cx=\"8\" cy=\"8\" r=\"1.2\"/>"
    },
    {
      "id": "squares",
      "shapes": "<rect width=\"8\" height=\"8\"/><rect x=\"8\" y=\"8\" width=\"8\" height=\"8\"/>"
    },
    {
      "id": "lines",
      "shapes": "<path d=\"M0 0H16\" stroke=\"#000\" stroke-width=\"1\"/>"
    },
    {
      "id": "diagonal",
      "shapes": "<path d=\"M-1 1L1 -1M0 16L16 0M15 17L17 15\" stroke=\"#000\" stroke-width=\"1\"/>"
    },
    {
      "id": "crosses",
      "shapes": "<path d=\"M8 6V10M6 8H10\" stroke=\"#000\" stroke-width=\"1\"/>"
    }
  ],
  "fonts": {
    "sans": {
      "name": "Inter"
    },
    "mono": {
      "name": "JetBrains Mono"
    }
  },
  "ui": {
    "pattern.label": {
      "en-US": "Background pattern",
      "zh-CN": "背景图案",
      "ar-SA": "نمط الخلفية"
    },
    "pattern.hint": {
      "en-US": "A faint pattern over every page. It does not take clicks.",
      "zh-CN": "每个页面上覆盖淡淡的图案。它不会拦截点击。",
      "ar-SA": "نمط خافت فوق كل صفحة. لا يمنع النقرات."
    },
    "pattern.none": {
      "en-US": "None",
      "zh-CN": "无",
      "ar-SA": "بلا"
    },
    "pattern.grid": {
      "en-US": "Grid",
      "zh-CN": "网格",
      "ar-SA": "شبكة"
    },
    "pattern.dots": {
      "en-US": "Dots",
      "zh-CN": "圆点",
      "ar-SA": "نقاط"
    },
    "pattern.squares": {
      "en-US": "Squares",
      "zh-CN": "方块",
      "ar-SA": "مربعات"
    },
    "pattern.lines": {
      "en-US": "Lines",
      "zh-CN": "横线",
      "ar-SA": "خطوط"
    },
    "pattern.diagonal": {
      "en-US": "Diagonal lines",
      "zh-CN": "斜线",
      "ar-SA": "خطوط مائلة"
    },
    "pattern.crosses": {
      "en-US": "Crosses",
      "zh-CN": "十字",
      "ar-SA": "علامات زائد"
    },
    "patternAmount.label": {
      "en-US": "Pattern amount",
      "zh-CN": "图案强度",
      "ar-SA": "كثافة النمط"
    },
    "patternSize.label": {
      "en-US": "Pattern size",
      "zh-CN": "图案大小",
      "ar-SA": "حجم النمط"
    },
    "fonts.title": {
      "en-US": "Fonts",
      "zh-CN": "字体",
      "ar-SA": "الخطوط"
    },
    "fonts.hint": {
      "en-US": "The font of every app. Choose one in Fontmu, then use it for the text or for the code.",
      "zh-CN": "所有应用的字体。在 Fontmu 中选择，然后用于文字或代码。",
      "ar-SA": "خط كل التطبيقات. اختر خطًا في Fontmu ثم استخدمه للنص أو للشيفرة."
    },
    "fonts.sans": {
      "en-US": "Text",
      "zh-CN": "文字",
      "ar-SA": "النص"
    },
    "fonts.mono": {
      "en-US": "Code",
      "zh-CN": "代码",
      "ar-SA": "الشيفرة"
    },
    "fonts.default": {
      "en-US": "Default",
      "zh-CN": "默认",
      "ar-SA": "الافتراضي"
    },
    "fonts.choose": {
      "en-US": "Choose in Fontmu",
      "zh-CN": "在 Fontmu 中选择",
      "ar-SA": "اختر في Fontmu"
    },
    "fonts.reset": {
      "en-US": "Use the default",
      "zh-CN": "使用默认",
      "ar-SA": "استخدام الافتراضي"
    },
    "name": {
      "en-US": "Appearance",
      "zh-CN": "外观",
      "ar-SA": "المظهر"
    },
    "noise.label": {
      "en-US": "Noise",
      "zh-CN": "噪点",
      "ar-SA": "التشويش"
    },
    "noise.hint": {
      "en-US": "A fine grain over every page, like film. It does not take clicks.",
      "zh-CN": "在每个页面上覆盖细腻的颗粒，像胶片一样。它不会拦截点击。",
      "ar-SA": "حبيبات دقيقة فوق كل صفحة، كالفيلم. لا تمنع النقرات."
    },
    "noiseAmount.label": {
      "en-US": "Noise amount",
      "zh-CN": "噪点强度",
      "ar-SA": "كمية التشويش"
    },
    "noiseMotion.label": {
      "en-US": "Moving noise",
      "zh-CN": "动态噪点",
      "ar-SA": "تشويش متحرك"
    },
    "noiseMotion.hint": {
      "en-US": "The grain moves, like old film. It stays still when your device asks for less motion.",
      "zh-CN": "颗粒会移动，像老胶片。设备要求减少动态效果时则保持静止。",
      "ar-SA": "تتحرك الحبيبات كالفيلم القديم. وتبقى ساكنة عندما يطلب جهازك حركة أقل."
    },
    "monochrome.label": {
      "en-US": "Monochrome",
      "zh-CN": "单色",
      "ar-SA": "أحادي اللون"
    },
    "monochrome.hint": {
      "en-US": "Takes the colour out of every page, as a layer over it. The pages themselves do not change.",
      "zh-CN": "以覆盖在页面上的一层去掉所有页面的颜色。页面本身不会改变。",
      "ar-SA": "يزيل اللون من كل صفحة كطبقة فوقها. أما الصفحات نفسها فلا تتغير."
    },
    "monochromeAmount.label": {
      "en-US": "Monochrome amount",
      "zh-CN": "单色强度",
      "ar-SA": "كمية اللون الأحادي"
    },
    "crosshair.label": {
      "en-US": "Crosshair",
      "zh-CN": "十字准线",
      "ar-SA": "خطا التقاطع"
    },
    "crosshair.hint": {
      "en-US": "A horizontal and a vertical line that follow the mouse, just for style. They do not take clicks.",
      "zh-CN": "一条水平线和一条垂直线跟随鼠标移动，仅作装饰。它们不会拦截点击。",
      "ar-SA": "خط أفقي وخط عمودي يتبعان الفأرة، للزينة فقط. لا يمنعان النقرات."
    },
    "splash.label": {
      "en-US": "Splash screen",
      "zh-CN": "启动画面",
      "ar-SA": "شاشة البداية"
    },
    "splash.hint": {
      "en-US": "Shows the splash of Kancamu for a moment when the main website opens.",
      "zh-CN": "打开主网站时短暂显示 Kancamu 的启动画面。",
      "ar-SA": "تُظهر شاشة بداية Kancamu للحظة عند فتح الموقع الرئيسي."
    }
  }
};

export const auth = {
  "app": "youmu",
  "clientId": "Ov23liihNCXM7U0kktDM",
  "scope": "repo",
  "worker": {
    "production": "https://kancamu-auth.yusuf-expert-official.workers.dev",
    "local": "https://kancamu-auth.yusuf-expert-official.workers.dev"
  }
};

export const brand = {
  "id": "kancamu",
  "name": "Kancamu",
  "highlight": "mu"
};

export const kit = {
  "account": {
    "en-US": "Account",
    "zh-CN": "账户",
    "ar-SA": "الحساب"
  },
  "theme": {
    "en-US": "Theme",
    "zh-CN": "主题",
    "ar-SA": "المظهر"
  },
  "menu": {
    "en-US": "Menu",
    "zh-CN": "菜单",
    "ar-SA": "القائمة"
  },
  "copyright": {
    "en-US": "© {brand}",
    "zh-CN": "© {brand}",
    "ar-SA": "© {brand}"
  },
  "previous": {
    "en-US": "Previous",
    "zh-CN": "上一页",
    "ar-SA": "السابق"
  },
  "next": {
    "en-US": "Next",
    "zh-CN": "下一页",
    "ar-SA": "التالي"
  }
};

export const popup = {
  "ok": {
    "en-US": "OK",
    "zh-CN": "确定",
    "ar-SA": "حسنًا"
  },
  "cancel": {
    "en-US": "Cancel",
    "zh-CN": "取消",
    "ar-SA": "إلغاء"
  },
  "close": {
    "en-US": "Close",
    "zh-CN": "关闭",
    "ar-SA": "إغلاق"
  },
  "search": {
    "en-US": "Search...",
    "zh-CN": "搜索……",
    "ar-SA": "بحث..."
  },
  "empty": {
    "en-US": "No results.",
    "zh-CN": "没有结果。",
    "ar-SA": "لا توجد نتائج."
  }
};

export const toolsmu = {
  "name": "toolsmu",
  "url": "http://127.0.0.1:8192",
  "commands": {
    "windows": "irm {site}/toolsmu/run.ps1 | iex",
    "unix": "curl -fsSL {site}/toolsmu/run.sh | sh"
  }
};

export const drive = {
  "app": "drivemu"
};

export const cleanup = {
  "keys": [
    "drivemu.accounts.v2",
    "drivemu.session.v1",
    "muai.model",
    "muai.sideWidth",
    "murmbg.settings",
    "muai.autoload",
    "picmu.settings"
  ],
  "databases": [],
  "caches": []
};

export const offline = {
  "cache": "kancamu-offline-1",
  "worker": "sw.js",
  "hosts": [
    "https://cdn.jsdelivr.net"
  ],
  "skip": [],
  "shell": [
    "./",
    "app.js",
    "layout.css",
    "data.js",
    "assets/js/shared.js",
    "assets/data/data.js",
    "assets/icons/icons.js",
    "assets/css/shared.css"
  ]
};
