export default {
  "name": {
    "en-US": "Note{highlight} — a notepad in your browser",
    "zh-CN": "Note{highlight} — 浏览器里的记事本",
    "ar-SA": "Note{highlight} — مفكرة في متصفحك"
  },
  "brandColor": "#1782db",
  "zoom": {
    "min": 10,
    "max": 500,
    "step": 10,
    "default": 100
  },
  "limits": {
    "fileBytes": 20971520,
    "saveMs": 600
  },
  "maxTabs": 40,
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
  "lineEndings": [
    {
      "id": "crlf",
      "value": "\r\n"
    },
    {
      "id": "lf",
      "value": "\n"
    },
    {
      "id": "cr",
      "value": "\r"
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
  "tabSizes": [
    2,
    4,
    8
  ],
  "fileTypes": {
    "description": "Text",
    "accept": {
      "text/plain": [
        ".txt",
        ".md",
        ".log",
        ".json",
        ".csv",
        ".js",
        ".css",
        ".html",
        ".xml",
        ".yml",
        ".yaml",
        ".ini",
        ".cfg"
      ]
    }
  },
  "keys": {
    "ctrl+n": "newTab",
    "ctrl+t": "newTab",
    "ctrl+o": "openFiles",
    "ctrl+s": "save",
    "ctrl+shift+s": "saveAs",
    "ctrl+alt+s": "saveAll",
    "ctrl+w": "closeTab",
    "ctrl+f": "find",
    "f3": "findNext",
    "shift+f3": "findPrevious",
    "ctrl+h": "replace",
    "ctrl+g": "goTo",
    "f5": "dateTime",
    "ctrl+=": "zoomIn",
    "ctrl++": "zoomIn",
    "ctrl+-": "zoomOut",
    "ctrl+0": "zoomReset",
    "ctrl+pagedown": "nextTab",
    "ctrl+pageup": "previousTab"
  },
  "menus": [
    {
      "id": "file",
      "items": [
        {
          "command": "newTab",
          "hint": "Ctrl+N"
        },
        {
          "command": "openFiles",
          "hint": "Ctrl+O"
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
          "command": "delete",
          "hint": "Del"
        },
        {
          "separator": true
        },
        {
          "command": "find",
          "hint": "Ctrl+F"
        },
        {
          "command": "findNext",
          "hint": "F3"
        },
        {
          "command": "findPrevious",
          "hint": "Shift+F3"
        },
        {
          "command": "replace",
          "hint": "Ctrl+H"
        },
        {
          "command": "goTo",
          "hint": "Ctrl+G"
        },
        {
          "separator": true
        },
        {
          "command": "selectAll",
          "hint": "Ctrl+A"
        },
        {
          "command": "dateTime",
          "hint": "F5"
        }
      ]
    },
    {
      "id": "format",
      "items": [
        {
          "command": "wordWrap",
          "checked": true
        },
        {
          "separator": true
        },
        {
          "command": "setLineEnding",
          "argument": "crlf",
          "checked": true
        },
        {
          "command": "setLineEnding",
          "argument": "lf",
          "checked": true
        },
        {
          "command": "setLineEnding",
          "argument": "cr",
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
    },
    {
      "id": "view",
      "items": [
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
        }
      ]
    }
  ],
  "settings": {
    "defaults": {
      "font": "mono",
      "size": 5,
      "wordWrap": true,
      "lineEnding": "crlf",
      "tabSize": 4
    },
    "fields": [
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
        "min": 3,
        "max": 20,
        "step": 1
      },
      {
        "id": "wordWrap",
        "type": "checkbox",
        "label": "set.wordWrap"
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
      "en-US": "Note<span class=\"highlight\">{highlight}</span>",
      "zh-CN": "Note<span class=\"highlight\">{highlight}</span>",
      "ar-SA": "Note<span class=\"highlight\">{highlight}</span>"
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
    "menu.format": {
      "en-US": "Format",
      "zh-CN": "格式",
      "ar-SA": "تنسيق"
    },
    "menu.view": {
      "en-US": "View",
      "zh-CN": "查看",
      "ar-SA": "عرض"
    },
    "cmd.newTab": {
      "en-US": "New tab",
      "zh-CN": "新建标签页",
      "ar-SA": "علامة تبويب جديدة"
    },
    "cmd.openFiles": {
      "en-US": "Open…",
      "zh-CN": "打开…",
      "ar-SA": "فتح…"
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
    "cmd.delete": {
      "en-US": "Delete",
      "zh-CN": "删除",
      "ar-SA": "حذف"
    },
    "cmd.find": {
      "en-US": "Find…",
      "zh-CN": "查找…",
      "ar-SA": "بحث…"
    },
    "cmd.findNext": {
      "en-US": "Find next",
      "zh-CN": "查找下一个",
      "ar-SA": "بحث عن التالي"
    },
    "cmd.findPrevious": {
      "en-US": "Find previous",
      "zh-CN": "查找上一个",
      "ar-SA": "بحث عن السابق"
    },
    "cmd.replace": {
      "en-US": "Replace…",
      "zh-CN": "替换…",
      "ar-SA": "استبدال…"
    },
    "cmd.goTo": {
      "en-US": "Go to…",
      "zh-CN": "转到…",
      "ar-SA": "انتقال إلى…"
    },
    "cmd.selectAll": {
      "en-US": "Select all",
      "zh-CN": "全选",
      "ar-SA": "تحديد الكل"
    },
    "cmd.dateTime": {
      "en-US": "Time and date",
      "zh-CN": "时间和日期",
      "ar-SA": "الوقت والتاريخ"
    },
    "cmd.wordWrap": {
      "en-US": "Word wrap",
      "zh-CN": "自动换行",
      "ar-SA": "التفاف النص"
    },
    "cmd.setLineEnding.crlf": {
      "en-US": "Windows (CRLF)",
      "zh-CN": "Windows (CRLF)",
      "ar-SA": "Windows (CRLF)"
    },
    "cmd.setLineEnding.lf": {
      "en-US": "Unix (LF)",
      "zh-CN": "Unix (LF)",
      "ar-SA": "Unix (LF)"
    },
    "cmd.setLineEnding.cr": {
      "en-US": "Classic Mac (CR)",
      "zh-CN": "Classic Mac (CR)",
      "ar-SA": "Classic Mac (CR)"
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
    "tab.new": {
      "en-US": "New tab",
      "zh-CN": "新建标签页",
      "ar-SA": "علامة تبويب جديدة"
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
    "editor.label": {
      "en-US": "Text of {name}",
      "zh-CN": "{name} 的文本",
      "ar-SA": "نص {name}"
    },
    "find.label": {
      "en-US": "Find what",
      "zh-CN": "查找内容",
      "ar-SA": "ابحث عن"
    },
    "find.placeholder": {
      "en-US": "Find",
      "zh-CN": "查找",
      "ar-SA": "بحث"
    },
    "find.previous": {
      "en-US": "Previous",
      "zh-CN": "上一个",
      "ar-SA": "السابق"
    },
    "find.next": {
      "en-US": "Next",
      "zh-CN": "下一个",
      "ar-SA": "التالي"
    },
    "find.close": {
      "en-US": "Close the search",
      "zh-CN": "关闭查找",
      "ar-SA": "إغلاق البحث"
    },
    "find.matchCase": {
      "en-US": "Match case",
      "zh-CN": "区分大小写",
      "ar-SA": "مطابقة الحالة"
    },
    "find.wholeWord": {
      "en-US": "Whole word",
      "zh-CN": "全字匹配",
      "ar-SA": "الكلمة كاملة"
    },
    "find.wrap": {
      "en-US": "Wrap around",
      "zh-CN": "循环查找",
      "ar-SA": "الالتفاف"
    },
    "find.none": {
      "en-US": "Nothing found",
      "zh-CN": "未找到",
      "ar-SA": "لم يُعثر على شيء"
    },
    "replace.label": {
      "en-US": "Replace with",
      "zh-CN": "替换为",
      "ar-SA": "استبدل بـ"
    },
    "replace.placeholder": {
      "en-US": "Replace",
      "zh-CN": "替换",
      "ar-SA": "استبدال"
    },
    "replace.one": {
      "en-US": "Replace",
      "zh-CN": "替换",
      "ar-SA": "استبدال"
    },
    "replace.all": {
      "en-US": "Replace all",
      "zh-CN": "全部替换",
      "ar-SA": "استبدال الكل"
    },
    "replace.done": {
      "en-US": "{count} replaced",
      "zh-CN": "已替换 {count} 处",
      "ar-SA": "تم استبدال {count}"
    },
    "goto.title": {
      "en-US": "Go to line",
      "zh-CN": "转到行",
      "ar-SA": "الانتقال إلى سطر"
    },
    "goto.text": {
      "en-US": "Line number (1 to {count}):",
      "zh-CN": "行号（1 到 {count}）：",
      "ar-SA": "رقم السطر (من 1 إلى {count}):"
    },
    "close.title": {
      "en-US": "{name} is not saved",
      "zh-CN": "{name} 尚未保存",
      "ar-SA": "{name} غير محفوظ"
    },
    "close.text": {
      "en-US": "Close it and lose its changes?",
      "zh-CN": "关闭并丢弃其更改吗？",
      "ar-SA": "هل تريد إغلاقه وفقدان تغييراته؟"
    },
    "close.discard": {
      "en-US": "Close without saving",
      "zh-CN": "不保存并关闭",
      "ar-SA": "إغلاق دون حفظ"
    },
    "file.opened": {
      "en-US": "{count} files opened",
      "zh-CN": "已打开 {count} 个文件",
      "ar-SA": "تم فتح {count} ملفات"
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
      "zh-CN": "{name} 太大（上限 {limit}）",
      "ar-SA": "{name} كبير جدًا (الحد {limit})"
    },
    "file.failed": {
      "en-US": "{name}: {message}",
      "zh-CN": "{name}：{message}",
      "ar-SA": "{name}: {message}"
    },
    "status.position": {
      "en-US": "Ln {line}, Col {column}",
      "zh-CN": "第 {line} 行，第 {column} 列",
      "ar-SA": "سطر {line}، عمود {column}"
    },
    "status.characters": {
      "en-US": "{count} characters",
      "zh-CN": "{count} 个字符",
      "ar-SA": "{count} حرفًا"
    },
    "status.zoom": {
      "en-US": "{percent}%",
      "zh-CN": "{percent}%",
      "ar-SA": "{percent}%"
    },
    "drop.hint": {
      "en-US": "Drop a text file to open it",
      "zh-CN": "拖入文本文件即可打开",
      "ar-SA": "أفلت ملفًا نصيًا لفتحه"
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
    "set.wordWrap": {
      "en-US": "Word wrap",
      "zh-CN": "自动换行",
      "ar-SA": "التفاف النص"
    },
    "set.lineEnding": {
      "en-US": "Line ending of new tabs",
      "zh-CN": "新标签页的换行符",
      "ar-SA": "نهاية السطر في العلامات الجديدة"
    },
    "set.tabSize": {
      "en-US": "Width of a tab",
      "zh-CN": "制表符宽度",
      "ar-SA": "عرض علامة الجدولة"
    },
    "font.mono": {
      "en-US": "Monospace",
      "zh-CN": "等宽",
      "ar-SA": "أحادي المسافة"
    },
    "font.sans": {
      "en-US": "Sans serif",
      "zh-CN": "无衬线",
      "ar-SA": "بدون زخارف"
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
    "tabs.title": {
      "en-US": "Tabs that are open",
      "zh-CN": "已打开的标签页",
      "ar-SA": "علامات التبويب المفتوحة"
    },
    "tabs.hint": {
      "en-US": "The tabs are kept in this browser, so they come back when you open Notemu again.",
      "zh-CN": "标签页保存在此浏览器中，再次打开 Notemu 时会恢复。",
      "ar-SA": "تُحفظ علامات التبويب في هذا المتصفح، فتعود عند فتح Notemu مرة أخرى."
    },
    "tabs.delete": {
      "en-US": "Delete the open tabs",
      "zh-CN": "删除已打开的标签页",
      "ar-SA": "احذف علامات التبويب المفتوحة"
    },
    "tabs.confirm": {
      "en-US": "Delete {n} tabs and their text? This cannot be undone.",
      "zh-CN": "删除 {n} 个标签页及其文字？此操作无法撤销。",
      "ar-SA": "هل تحذف {n} علامات تبويب ونصها؟ لا يمكن التراجع."
    },
    "tabs.none": {
      "en-US": "There are no saved tabs.",
      "zh-CN": "没有已保存的标签页。",
      "ar-SA": "لا توجد علامات تبويب محفوظة."
    },
    "tabs.deleted": {
      "en-US": "Tabs deleted",
      "zh-CN": "标签页已删除",
      "ar-SA": "تم حذف علامات التبويب"
    }
  }
};
