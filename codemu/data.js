export default {
  "name": {
    "en-US": "Code{highlight} — a code editor in your browser",
    "zh-CN": "Code{highlight} — 浏览器里的代码编辑器",
    "ar-SA": "Code{highlight} — محرر أكواد في متصفحك"
  },
  "brandColor": "#1782db",
  "monaco": {
    "version": "0.58.0",
    "base": "https://cdn.jsdelivr.net/npm/monaco-editor@0.58.0/min",
    "loaderTimeoutMs": 30000
  },
  "limits": {
    "fileBytes": 5242880,
    "saveMs": 600,
    "autoSaveMs": 1000,
    "searchFiles": 3000,
    "searchResults": 1000,
    "searchFileBytes": 1048576,
    "binaryProbeBytes": 4096,
    "treeEntries": 2000
  },
  "size": {
    "min": 8,
    "max": 40,
    "step": 1
  },
  "ignored": [
    "node_modules",
    ".git",
    ".svn",
    ".hg",
    "dist",
    "build",
    "target",
    "__pycache__",
    ".next",
    ".cache"
  ],
  "fonts": [
    {
      "id": "mono",
      "stack": "var(--font-mono), monospace"
    },
    {
      "id": "sans",
      "stack": "var(--font-sans), sans-serif"
    },
    {
      "id": "consolas",
      "stack": "Consolas, 'Cascadia Mono', monospace"
    },
    {
      "id": "courier",
      "stack": "'Courier New', Courier, monospace"
    }
  ],
  "tabSizes": [
    2,
    4,
    8
  ],
  "lineNumbersOptions": [
    "on",
    "relative",
    "off"
  ],
  "whitespaceOptions": [
    "none",
    "boundary",
    "all"
  ],
  "autoSaveOptions": [
    "off",
    "afterDelay",
    "onFocusChange"
  ],
  "lineEndings": [
    {
      "id": "lf",
      "value": "\n",
      "type": "LF"
    },
    {
      "id": "crlf",
      "value": "\r\n",
      "type": "CRLF"
    }
  ],
  "encodings": [
    {
      "id": "utf-8",
      "bom": false
    },
    {
      "id": "utf-8-bom",
      "bom": true
    }
  ],
  "actions": {
    "undo": "undo",
    "redo": "redo",
    "cut": "editor.action.clipboardCutAction",
    "copy": "editor.action.clipboardCopyAction",
    "find": "actions.find",
    "replace": "editor.action.startFindReplace",
    "goToLine": "editor.action.gotoLine",
    "toggleComment": "editor.action.commentLine",
    "selectAll": "editor.action.selectAll",
    "formatDocument": "editor.action.formatDocument",
    "commandPalette": "editor.action.quickCommand"
  },
  "keys": {
    "ctrl+alt+n": "newFile",
    "ctrl+o": "openFiles",
    "ctrl+shift+o": "openFolder",
    "ctrl+s": "save",
    "ctrl+shift+s": "saveAs",
    "ctrl+alt+s": "saveAll",
    "ctrl+w": "closeTab",
    "ctrl+b": "toggleSidebar",
    "ctrl+shift+f": "findInFiles",
    "ctrl+shift+p": "commandPalette",
    "f1": "commandPalette",
    "ctrl+=": "zoomIn",
    "ctrl++": "zoomIn",
    "ctrl+-": "zoomOut",
    "ctrl+0": "zoomReset",
    "ctrl+pagedown": "nextTab",
    "ctrl+pageup": "previousTab"
  },
  "fileTypes": {
    "description": "Text",
    "accept": {
      "text/plain": [
        ".txt",
        ".md",
        ".json",
        ".js",
        ".mjs",
        ".ts",
        ".tsx",
        ".jsx",
        ".css",
        ".scss",
        ".html",
        ".xml",
        ".yml",
        ".yaml",
        ".toml",
        ".py",
        ".rs",
        ".go",
        ".java",
        ".c",
        ".h",
        ".cpp",
        ".cs",
        ".php",
        ".rb",
        ".sh",
        ".ps1",
        ".sql",
        ".ini",
        ".cfg",
        ".log",
        ".csv",
        ".svg"
      ]
    }
  },
  "menus": [
    {
      "id": "file",
      "items": [
        {
          "command": "newFile",
          "hint": "Ctrl+Alt+N"
        },
        {
          "command": "openFiles",
          "hint": "Ctrl+O"
        },
        {
          "command": "openFolder",
          "hint": "Ctrl+Shift+O"
        },
        {
          "command": "closeFolder"
        },
        {
          "separator": true
        },
        {
          "command": "save",
          "hint": "Ctrl+S"
        },
        {
          "command": "saveAs",
          "hint": "Ctrl+Shift+S"
        },
        {
          "command": "saveAll",
          "hint": "Ctrl+Alt+S"
        },
        {
          "separator": true
        },
        {
          "command": "closeTab",
          "hint": "Ctrl+W"
        },
        {
          "command": "closeAll"
        }
      ]
    },
    {
      "id": "edit",
      "items": [
        {
          "command": "undo",
          "hint": "Ctrl+Z"
        },
        {
          "command": "redo",
          "hint": "Ctrl+Y"
        },
        {
          "separator": true
        },
        {
          "command": "cut",
          "hint": "Ctrl+X"
        },
        {
          "command": "copy",
          "hint": "Ctrl+C"
        },
        {
          "command": "paste",
          "hint": "Ctrl+V"
        },
        {
          "separator": true
        },
        {
          "command": "find",
          "hint": "Ctrl+F"
        },
        {
          "command": "replace",
          "hint": "Ctrl+H"
        },
        {
          "command": "findInFiles",
          "hint": "Ctrl+Shift+F"
        },
        {
          "command": "goToLine",
          "hint": "Ctrl+G"
        },
        {
          "separator": true
        },
        {
          "command": "toggleComment",
          "hint": "Ctrl+/"
        },
        {
          "command": "selectAll",
          "hint": "Ctrl+A"
        },
        {
          "command": "formatDocument",
          "hint": "Shift+Alt+F"
        },
        {
          "command": "commandPalette",
          "hint": "F1"
        }
      ]
    },
    {
      "id": "view",
      "items": [
        {
          "command": "toggleSidebar",
          "hint": "Ctrl+B"
        },
        {
          "command": "wordWrap",
          "checked": true
        },
        {
          "command": "minimap",
          "checked": true
        },
        {
          "separator": true
        },
        {
          "command": "zoomIn",
          "hint": "Ctrl++"
        },
        {
          "command": "zoomOut",
          "hint": "Ctrl+-"
        },
        {
          "command": "zoomReset",
          "hint": "Ctrl+0"
        },
        {
          "separator": true
        },
        {
          "command": "nextTab",
          "hint": "Ctrl+PageDown"
        },
        {
          "command": "previousTab",
          "hint": "Ctrl+PageUp"
        }
      ]
    },
    {
      "id": "format",
      "items": [
        {
          "command": "setLanguage"
        },
        {
          "separator": true
        },
        {
          "command": "insertSpaces",
          "checked": true
        },
        {
          "command": "setTabSize",
          "argument": 2,
          "checked": true
        },
        {
          "command": "setTabSize",
          "argument": 4,
          "checked": true
        },
        {
          "command": "setTabSize",
          "argument": 8,
          "checked": true
        },
        {
          "separator": true
        },
        {
          "command": "setLineEnding",
          "argument": "lf",
          "checked": true
        },
        {
          "command": "setLineEnding",
          "argument": "crlf",
          "checked": true
        },
        {
          "separator": true
        },
        {
          "command": "setEncoding",
          "argument": "utf-8",
          "checked": true
        },
        {
          "command": "setEncoding",
          "argument": "utf-8-bom",
          "checked": true
        }
      ]
    }
  ],
  "settings": {
    "defaults": {
      "sidebar": true,
      "lineEnding": "lf",
      "font": "mono",
      "size": 14,
      "tabSize": 4,
      "insertSpaces": true,
      "wordWrap": false,
      "minimap": true,
      "lineNumbers": "on",
      "renderWhitespace": "none",
      "fontLigatures": false,
      "formatOnSave": false,
      "autoSave": "off"
    },
    "fields": [
      {
        "id": "sidebar",
        "type": "checkbox",
        "label": "set.sidebar"
      },
      {
        "id": "font",
        "type": "select",
        "optionsFrom": {
          "list": "fonts",
          "value": "id",
          "labelPrefix": "font."
        },
        "label": "set.font"
      },
      {
        "id": "size",
        "type": "range",
        "label": "set.size",
        "min": 8,
        "max": 40,
        "step": 1
      },
      {
        "id": "lineEnding",
        "type": "select",
        "optionsFrom": {
          "list": "lineEndings",
          "value": "id",
          "labelPrefix": "cmd.setLineEnding."
        },
        "label": "set.lineEnding"
      },
      {
        "id": "tabSize",
        "type": "select",
        "optionsFrom": {
          "list": "tabSizes"
        },
        "label": "set.tabSize"
      },
      {
        "id": "insertSpaces",
        "type": "checkbox",
        "label": "set.insertSpaces"
      },
      {
        "id": "wordWrap",
        "type": "checkbox",
        "label": "set.wordWrap"
      },
      {
        "id": "minimap",
        "type": "checkbox",
        "label": "set.minimap"
      },
      {
        "id": "lineNumbers",
        "type": "select",
        "optionsFrom": {
          "list": "lineNumbersOptions",
          "labelPrefix": "lineNumbers."
        },
        "label": "set.lineNumbers"
      },
      {
        "id": "renderWhitespace",
        "type": "select",
        "optionsFrom": {
          "list": "whitespaceOptions",
          "labelPrefix": "whitespace."
        },
        "label": "set.renderWhitespace"
      },
      {
        "id": "fontLigatures",
        "type": "checkbox",
        "label": "set.fontLigatures"
      },
      {
        "id": "formatOnSave",
        "type": "checkbox",
        "label": "set.formatOnSave"
      },
      {
        "id": "autoSave",
        "type": "select",
        "optionsFrom": {
          "list": "autoSaveOptions",
          "labelPrefix": "autosave."
        },
        "label": "set.autoSave"
      }
    ],
    "panels": [
      "tabData"
    ]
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
      "en-US": "Code<span class=\"highlight\">{highlight}</span>",
      "zh-CN": "Code<span class=\"highlight\">{highlight}</span>",
      "ar-SA": "Code<span class=\"highlight\">{highlight}</span>"
    },
    "copied": {
      "en-US": "Copied",
      "zh-CN": "已复制",
      "ar-SA": "تم النسخ"
    },
    "untitled": {
      "en-US": "Untitled",
      "zh-CN": "无标题",
      "ar-SA": "بدون عنوان"
    },
    "menu.file": {
      "en-US": "File",
      "zh-CN": "文件",
      "ar-SA": "ملف"
    },
    "menu.edit": {
      "en-US": "Edit",
      "zh-CN": "编辑",
      "ar-SA": "تحرير"
    },
    "menu.view": {
      "en-US": "View",
      "zh-CN": "查看",
      "ar-SA": "عرض"
    },
    "menu.format": {
      "en-US": "Format",
      "zh-CN": "格式",
      "ar-SA": "تنسيق"
    },
    "cmd.newFile": {
      "en-US": "New file",
      "zh-CN": "新建文件",
      "ar-SA": "ملف جديد"
    },
    "cmd.openFiles": {
      "en-US": "Open files…",
      "zh-CN": "打开文件…",
      "ar-SA": "فتح ملفات…"
    },
    "cmd.openFolder": {
      "en-US": "Open folder…",
      "zh-CN": "打开文件夹…",
      "ar-SA": "فتح مجلد…"
    },
    "cmd.closeFolder": {
      "en-US": "Close folder",
      "zh-CN": "关闭文件夹",
      "ar-SA": "إغلاق المجلد"
    },
    "cmd.save": {
      "en-US": "Save",
      "zh-CN": "保存",
      "ar-SA": "حفظ"
    },
    "cmd.saveAs": {
      "en-US": "Save as…",
      "zh-CN": "另存为…",
      "ar-SA": "حفظ باسم…"
    },
    "cmd.saveAll": {
      "en-US": "Save all",
      "zh-CN": "全部保存",
      "ar-SA": "حفظ الكل"
    },
    "cmd.closeTab": {
      "en-US": "Close tab",
      "zh-CN": "关闭标签页",
      "ar-SA": "إغلاق علامة التبويب"
    },
    "cmd.closeAll": {
      "en-US": "Close all tabs",
      "zh-CN": "关闭所有标签页",
      "ar-SA": "إغلاق كل علامات التبويب"
    },
    "cmd.undo": {
      "en-US": "Undo",
      "zh-CN": "撤销",
      "ar-SA": "تراجع"
    },
    "cmd.redo": {
      "en-US": "Redo",
      "zh-CN": "重做",
      "ar-SA": "إعادة"
    },
    "cmd.cut": {
      "en-US": "Cut",
      "zh-CN": "剪切",
      "ar-SA": "قص"
    },
    "cmd.copy": {
      "en-US": "Copy",
      "zh-CN": "复制",
      "ar-SA": "نسخ"
    },
    "cmd.paste": {
      "en-US": "Paste",
      "zh-CN": "粘贴",
      "ar-SA": "لصق"
    },
    "cmd.find": {
      "en-US": "Find…",
      "zh-CN": "查找…",
      "ar-SA": "بحث…"
    },
    "cmd.replace": {
      "en-US": "Replace…",
      "zh-CN": "替换…",
      "ar-SA": "استبدال…"
    },
    "cmd.findInFiles": {
      "en-US": "Find in files…",
      "zh-CN": "在文件中查找…",
      "ar-SA": "بحث في الملفات…"
    },
    "cmd.goToLine": {
      "en-US": "Go to line…",
      "zh-CN": "转到行…",
      "ar-SA": "انتقال إلى سطر…"
    },
    "cmd.toggleComment": {
      "en-US": "Toggle line comment",
      "zh-CN": "切换行注释",
      "ar-SA": "تبديل تعليق السطر"
    },
    "cmd.selectAll": {
      "en-US": "Select all",
      "zh-CN": "全选",
      "ar-SA": "تحديد الكل"
    },
    "cmd.formatDocument": {
      "en-US": "Format document",
      "zh-CN": "格式化文档",
      "ar-SA": "تنسيق المستند"
    },
    "cmd.commandPalette": {
      "en-US": "Command palette",
      "zh-CN": "命令面板",
      "ar-SA": "لوحة الأوامر"
    },
    "cmd.toggleSidebar": {
      "en-US": "Sidebar",
      "zh-CN": "侧边栏",
      "ar-SA": "الشريط الجانبي"
    },
    "cmd.wordWrap": {
      "en-US": "Word wrap",
      "zh-CN": "自动换行",
      "ar-SA": "التفاف النص"
    },
    "cmd.minimap": {
      "en-US": "Minimap",
      "zh-CN": "缩略图",
      "ar-SA": "الخريطة المصغرة"
    },
    "cmd.zoomIn": {
      "en-US": "Zoom in",
      "zh-CN": "放大",
      "ar-SA": "تكبير"
    },
    "cmd.zoomOut": {
      "en-US": "Zoom out",
      "zh-CN": "缩小",
      "ar-SA": "تصغير"
    },
    "cmd.zoomReset": {
      "en-US": "Restore default zoom",
      "zh-CN": "恢复默认缩放",
      "ar-SA": "استعادة التكبير الافتراضي"
    },
    "cmd.setLanguage": {
      "en-US": "Language mode…",
      "zh-CN": "语言模式…",
      "ar-SA": "لغة الملف…"
    },
    "cmd.insertSpaces": {
      "en-US": "Indent with spaces",
      "zh-CN": "使用空格缩进",
      "ar-SA": "المسافة البادئة بمسافات"
    },
    "cmd.setTabSize.2": {
      "en-US": "Indent size: 2",
      "zh-CN": "缩进大小：2",
      "ar-SA": "حجم المسافة: 2"
    },
    "cmd.setTabSize.4": {
      "en-US": "Indent size: 4",
      "zh-CN": "缩进大小：4",
      "ar-SA": "حجم المسافة: 4"
    },
    "cmd.setTabSize.8": {
      "en-US": "Indent size: 8",
      "zh-CN": "缩进大小：8",
      "ar-SA": "حجم المسافة: 8"
    },
    "cmd.setLineEnding.lf": {
      "en-US": "Unix (LF)",
      "zh-CN": "Unix (LF)",
      "ar-SA": "Unix (LF)"
    },
    "cmd.setLineEnding.crlf": {
      "en-US": "Windows (CRLF)",
      "zh-CN": "Windows (CRLF)",
      "ar-SA": "Windows (CRLF)"
    },
    "cmd.setEncoding.utf-8": {
      "en-US": "UTF-8",
      "zh-CN": "UTF-8",
      "ar-SA": "UTF-8"
    },
    "cmd.setEncoding.utf-8-bom": {
      "en-US": "UTF-8 with BOM",
      "zh-CN": "带 BOM 的 UTF-8",
      "ar-SA": "UTF-8 مع BOM"
    },
    "cmd.nextTab": {
      "en-US": "Next tab",
      "zh-CN": "下一个标签页",
      "ar-SA": "علامة التبويب التالية"
    },
    "cmd.previousTab": {
      "en-US": "Previous tab",
      "zh-CN": "上一个标签页",
      "ar-SA": "علامة التبويب السابقة"
    },
    "side.label": {
      "en-US": "Side panel",
      "zh-CN": "侧面板",
      "ar-SA": "اللوحة الجانبية"
    },
    "side.explorer": {
      "en-US": "Explorer",
      "zh-CN": "资源管理器",
      "ar-SA": "المستكشف"
    },
    "side.search": {
      "en-US": "Search",
      "zh-CN": "搜索",
      "ar-SA": "بحث"
    },
    "side.open": {
      "en-US": "Show the side panel",
      "zh-CN": "显示侧面板",
      "ar-SA": "إظهار اللوحة الجانبية"
    },
    "explorer.empty": {
      "en-US": "No folder is open.",
      "zh-CN": "尚未打开文件夹。",
      "ar-SA": "لا يوجد مجلد مفتوح."
    },
    "explorer.open": {
      "en-US": "Open folder",
      "zh-CN": "打开文件夹",
      "ar-SA": "فتح مجلد"
    },
    "explorer.reopen": {
      "en-US": "Allow access to {name}",
      "zh-CN": "允许访问 {name}",
      "ar-SA": "السماح بالوصول إلى {name}"
    },
    "explorer.newFile": {
      "en-US": "New file",
      "zh-CN": "新建文件",
      "ar-SA": "ملف جديد"
    },
    "explorer.newFolder": {
      "en-US": "New folder",
      "zh-CN": "新建文件夹",
      "ar-SA": "مجلد جديد"
    },
    "explorer.refresh": {
      "en-US": "Refresh",
      "zh-CN": "刷新",
      "ar-SA": "تحديث"
    },
    "explorer.delete": {
      "en-US": "Delete",
      "zh-CN": "删除",
      "ar-SA": "حذف"
    },
    "explorer.openFile": {
      "en-US": "Open",
      "zh-CN": "打开",
      "ar-SA": "فتح"
    },
    "explorer.name": {
      "en-US": "Name",
      "zh-CN": "名称",
      "ar-SA": "الاسم"
    },
    "explorer.nameText": {
      "en-US": "Name of the new item in {folder}:",
      "zh-CN": "{folder} 中新项目的名称：",
      "ar-SA": "اسم العنصر الجديد في {folder}:"
    },
    "explorer.invalid": {
      "en-US": "This name cannot be used",
      "zh-CN": "不能使用此名称",
      "ar-SA": "لا يمكن استخدام هذا الاسم"
    },
    "explorer.exists": {
      "en-US": "{name} already exists",
      "zh-CN": "{name} 已存在",
      "ar-SA": "{name} موجود بالفعل"
    },
    "explorer.deleteTitle": {
      "en-US": "Delete {name}?",
      "zh-CN": "删除 {name}？",
      "ar-SA": "حذف {name}؟"
    },
    "explorer.deleteText": {
      "en-US": "It is deleted from your computer and cannot be brought back.",
      "zh-CN": "它会从你的电脑中删除，无法恢复。",
      "ar-SA": "سيُحذف من حاسوبك ولا يمكن استرجاعه."
    },
    "explorer.unsupported": {
      "en-US": "This browser cannot open folders. Use Chrome or Edge.",
      "zh-CN": "此浏览器无法打开文件夹。请使用 Chrome 或 Edge。",
      "ar-SA": "لا يستطيع هذا المتصفح فتح المجلدات. استخدم Chrome أو Edge."
    },
    "explorer.failed": {
      "en-US": "{name}: {message}",
      "zh-CN": "{name}：{message}",
      "ar-SA": "{name}: {message}"
    },
    "explorer.label": {
      "en-US": "Files of {name}",
      "zh-CN": "{name} 的文件",
      "ar-SA": "ملفات {name}"
    },
    "search.label": {
      "en-US": "Search in files",
      "zh-CN": "在文件中搜索",
      "ar-SA": "البحث في الملفات"
    },
    "search.placeholder": {
      "en-US": "Search",
      "zh-CN": "搜索",
      "ar-SA": "بحث"
    },
    "search.matchCase": {
      "en-US": "Match case",
      "zh-CN": "区分大小写",
      "ar-SA": "مطابقة الحالة"
    },
    "search.wholeWord": {
      "en-US": "Whole word",
      "zh-CN": "全字匹配",
      "ar-SA": "الكلمة كاملة"
    },
    "search.regex": {
      "en-US": "Regular expression",
      "zh-CN": "正则表达式",
      "ar-SA": "تعبير نمطي"
    },
    "search.go": {
      "en-US": "Search",
      "zh-CN": "搜索",
      "ar-SA": "بحث"
    },
    "search.cancel": {
      "en-US": "Stop",
      "zh-CN": "停止",
      "ar-SA": "إيقاف"
    },
    "search.running": {
      "en-US": "Searching…",
      "zh-CN": "正在搜索…",
      "ar-SA": "جارٍ البحث…"
    },
    "search.results": {
      "en-US": "{count} results in {files} files",
      "zh-CN": "{files} 个文件中有 {count} 个结果",
      "ar-SA": "{count} نتيجة في {files} ملف"
    },
    "search.none": {
      "en-US": "Nothing found",
      "zh-CN": "未找到",
      "ar-SA": "لم يُعثر على شيء"
    },
    "search.limit": {
      "en-US": "Only the first {count} results are shown",
      "zh-CN": "仅显示前 {count} 个结果",
      "ar-SA": "تُعرض أول {count} نتيجة فقط"
    },
    "search.invalid": {
      "en-US": "The pattern is not valid",
      "zh-CN": "模式无效",
      "ar-SA": "النمط غير صالح"
    },
    "search.scope": {
      "en-US": "Searches the open folder and the open tabs",
      "zh-CN": "搜索已打开的文件夹和标签页",
      "ar-SA": "يبحث في المجلد المفتوح وعلامات التبويب المفتوحة"
    },
    "tab.close": {
      "en-US": "Close {name}",
      "zh-CN": "关闭 {name}",
      "ar-SA": "إغلاق {name}"
    },
    "tab.modified": {
      "en-US": "Not saved",
      "zh-CN": "未保存",
      "ar-SA": "غير محفوظ"
    },
    "tab.new": {
      "en-US": "New file",
      "zh-CN": "新建文件",
      "ar-SA": "ملف جديد"
    },
    "tab.list": {
      "en-US": "Open files",
      "zh-CN": "已打开的文件",
      "ar-SA": "الملفات المفتوحة"
    },
    "close.title": {
      "en-US": "{name} is not saved",
      "zh-CN": "{name} 未保存",
      "ar-SA": "{name} غير محفوظ"
    },
    "close.text": {
      "en-US": "Close it and lose its changes?",
      "zh-CN": "关闭并丢弃其更改？",
      "ar-SA": "إغلاقه وفقدان تغييراته؟"
    },
    "close.discard": {
      "en-US": "Close without saving",
      "zh-CN": "不保存并关闭",
      "ar-SA": "إغلاق دون حفظ"
    },
    "file.saved": {
      "en-US": "Saved {name}",
      "zh-CN": "已保存 {name}",
      "ar-SA": "تم حفظ {name}"
    },
    "file.downloaded": {
      "en-US": "Downloaded {name}",
      "zh-CN": "已下载 {name}",
      "ar-SA": "تم تنزيل {name}"
    },
    "file.tooBig": {
      "en-US": "{name} is too big (the limit is {limit})",
      "zh-CN": "{name} 太大（上限为 {limit}）",
      "ar-SA": "{name} كبير جدا (الحد {limit})"
    },
    "file.binary": {
      "en-US": "{name} is not a text file",
      "zh-CN": "{name} 不是文本文件",
      "ar-SA": "{name} ليس ملفا نصيا"
    },
    "file.failed": {
      "en-US": "{name}: {message}",
      "zh-CN": "{name}：{message}",
      "ar-SA": "{name}: {message}"
    },
    "file.formatNone": {
      "en-US": "Nothing can format this language",
      "zh-CN": "没有可格式化此语言的工具",
      "ar-SA": "لا شيء يستطيع تنسيق هذه اللغة"
    },
    "status.position": {
      "en-US": "Ln {line}, Col {column}",
      "zh-CN": "第 {line} 行，第 {column} 列",
      "ar-SA": "سطر {line}، عمود {column}"
    },
    "status.indentSpaces": {
      "en-US": "Spaces: {size}",
      "zh-CN": "空格：{size}",
      "ar-SA": "مسافات: {size}"
    },
    "status.indentTabs": {
      "en-US": "Tab size: {size}",
      "zh-CN": "制表符大小：{size}",
      "ar-SA": "حجم علامة الجدولة: {size}"
    },
    "status.problems": {
      "en-US": "{errors} errors, {warnings} warnings",
      "zh-CN": "{errors} 个错误，{warnings} 个警告",
      "ar-SA": "{errors} أخطاء، {warnings} تحذيرات"
    },
    "status.selected": {
      "en-US": "{count} selected",
      "zh-CN": "已选 {count}",
      "ar-SA": "{count} محدد"
    },
    "status.zoom": {
      "en-US": "Font {size}",
      "zh-CN": "字号 {size}",
      "ar-SA": "الخط {size}"
    },
    "loading.editor": {
      "en-US": "Loading the editor…",
      "zh-CN": "正在加载编辑器…",
      "ar-SA": "جارٍ تحميل المحرر…"
    },
    "loading.failed": {
      "en-US": "The editor could not be loaded: {message}",
      "zh-CN": "无法加载编辑器：{message}",
      "ar-SA": "تعذر تحميل المحرر: {message}"
    },
    "loading.retry": {
      "en-US": "Try again",
      "zh-CN": "重试",
      "ar-SA": "حاول مرة أخرى"
    },
    "welcome.title": {
      "en-US": "Open a file or a folder to start.",
      "zh-CN": "打开文件或文件夹即可开始。",
      "ar-SA": "افتح ملفا أو مجلدا للبدء."
    },
    "set.sidebar": {
      "en-US": "Side panel",
      "zh-CN": "侧面板",
      "ar-SA": "اللوحة الجانبية"
    },
    "set.font": {
      "en-US": "Font",
      "zh-CN": "字体",
      "ar-SA": "الخط"
    },
    "set.size": {
      "en-US": "Size of the text",
      "zh-CN": "文字大小",
      "ar-SA": "حجم النص"
    },
    "set.lineEnding": {
      "en-US": "Line ending of new files",
      "zh-CN": "新文件的换行符",
      "ar-SA": "نهاية السطر للملفات الجديدة"
    },
    "set.tabSize": {
      "en-US": "Width of a tab",
      "zh-CN": "制表符宽度",
      "ar-SA": "عرض علامة الجدولة"
    },
    "set.insertSpaces": {
      "en-US": "Indent with spaces",
      "zh-CN": "使用空格缩进",
      "ar-SA": "المسافة البادئة بمسافات"
    },
    "set.wordWrap": {
      "en-US": "Word wrap",
      "zh-CN": "自动换行",
      "ar-SA": "التفاف النص"
    },
    "set.minimap": {
      "en-US": "Minimap",
      "zh-CN": "缩略图",
      "ar-SA": "الخريطة المصغرة"
    },
    "set.lineNumbers": {
      "en-US": "Line numbers",
      "zh-CN": "行号",
      "ar-SA": "أرقام الأسطر"
    },
    "set.renderWhitespace": {
      "en-US": "Show spaces",
      "zh-CN": "显示空格",
      "ar-SA": "إظهار المسافات"
    },
    "set.fontLigatures": {
      "en-US": "Font ligatures",
      "zh-CN": "字体连字",
      "ar-SA": "ربط الحروف"
    },
    "set.formatOnSave": {
      "en-US": "Format when saving",
      "zh-CN": "保存时格式化",
      "ar-SA": "التنسيق عند الحفظ"
    },
    "set.autoSave": {
      "en-US": "Save by itself",
      "zh-CN": "自动保存",
      "ar-SA": "الحفظ التلقائي"
    },
    "font.mono": {
      "en-US": "Monospace",
      "zh-CN": "等宽",
      "ar-SA": "أحادي المسافة"
    },
    "font.sans": {
      "en-US": "Sans serif",
      "zh-CN": "无衬线",
      "ar-SA": "بلا زوائد"
    },
    "font.consolas": {
      "en-US": "Consolas",
      "zh-CN": "Consolas",
      "ar-SA": "Consolas"
    },
    "font.courier": {
      "en-US": "Courier New",
      "zh-CN": "Courier New",
      "ar-SA": "Courier New"
    },
    "lineNumbers.on": {
      "en-US": "On",
      "zh-CN": "开",
      "ar-SA": "تشغيل"
    },
    "lineNumbers.relative": {
      "en-US": "Relative",
      "zh-CN": "相对",
      "ar-SA": "نسبي"
    },
    "lineNumbers.off": {
      "en-US": "Off",
      "zh-CN": "关",
      "ar-SA": "إيقاف"
    },
    "whitespace.none": {
      "en-US": "Never",
      "zh-CN": "从不",
      "ar-SA": "أبدا"
    },
    "whitespace.boundary": {
      "en-US": "Between words",
      "zh-CN": "词之间",
      "ar-SA": "بين الكلمات"
    },
    "whitespace.all": {
      "en-US": "Always",
      "zh-CN": "始终",
      "ar-SA": "دائما"
    },
    "autosave.off": {
      "en-US": "Off",
      "zh-CN": "关",
      "ar-SA": "إيقاف"
    },
    "autosave.afterDelay": {
      "en-US": "After a pause",
      "zh-CN": "停顿后",
      "ar-SA": "بعد توقف"
    },
    "autosave.onFocusChange": {
      "en-US": "When the window loses focus",
      "zh-CN": "窗口失去焦点时",
      "ar-SA": "عند فقدان النافذة للتركيز"
    },
    "tabs.title": {
      "en-US": "Open files & folder",
      "zh-CN": "已打开的文件&文件夹",
      "ar-SA": "الملفات & المجلد المفتوحة"
    },
    "tabs.hint": {
      "en-US": "The open files and the folder are kept in this browser, so they come back when you open Codemu again.",
      "zh-CN": "已打开的文件和文件夹保存在此浏览器中，再次打开 Codemu 时会恢复。",
      "ar-SA": "تُحفظ الملفات والمجلد المفتوحة في هذا المتصفح لتعود عند فتح Codemu مرة أخرى."
    },
    "tabs.delete": {
      "en-US": "Delete the open files",
      "zh-CN": "删除已打开的文件",
      "ar-SA": "حذف الملفات المفتوحة"
    },
    "tabs.confirm": {
      "en-US": "Delete {n} saved items and their text? This cannot be undone.",
      "zh-CN": "删除 {n} 个已保存的项目及其文本？此操作无法撤销。",
      "ar-SA": "حذف {n} عنصرا محفوظا ونصوصها؟ لا يمكن التراجع."
    },
    "tabs.none": {
      "en-US": "There is nothing saved.",
      "zh-CN": "没有已保存的内容。",
      "ar-SA": "لا يوجد شيء محفوظ."
    },
    "tabs.deleted": {
      "en-US": "Deleted",
      "zh-CN": "已删除",
      "ar-SA": "تم الحذف"
    }
  }
};
