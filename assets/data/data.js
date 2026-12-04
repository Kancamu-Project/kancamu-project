export const appearance = {
  "settings": {
    "defaults": {
      "splash": true,
      "noise": false,
      "noiseAmount": 30,
      "noiseMotion": false,
      "monochrome": false,
      "monochromeAmount": 100,
      "crosshair": false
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
    ]
  },
  "ui": {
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
    "windows": "irm https://kancamu.site/toolsmu/run.ps1 | iex",
    "unix": "curl -fsSL https://kancamu.site/toolsmu/run.sh | sh"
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
