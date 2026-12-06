export default {
  "name": {
    "en-US": "Get{highlight} — a download manager",
    "zh-CN": "Get{highlight} — 下载管理器",
    "ar-SA": "Get{highlight} — مدير تنزيلات"
  },
  "brandColor": "#1cc93d",
  "api": {
    "name": "getmu",
    "pollMs": 3000,
    "waitMs": 20000,
    "timeoutMs": 40000,
    "requestMs": 20000,
    "addMs": 35000,
    "retryMs": 2000
  },
  "limits": {
    "unknownEta": "--:--",
    "torrentBytes": 4194304
  },
  "torrent": {
    "extension": ".torrent",
    "types": ".torrent,application/x-bittorrent"
  },
  "linkPattern": "^(https?://|magnet:\\?)",
  "filters": [
    {
      "id": "all",
      "icon": "download",
      "states": []
    },
    {
      "id": "active",
      "icon": "arrow-down",
      "states": [
        "running"
      ]
    },
    {
      "id": "queued",
      "icon": "timer",
      "states": [
        "queued"
      ]
    },
    {
      "id": "paused",
      "icon": "pause",
      "states": [
        "paused"
      ]
    },
    {
      "id": "done",
      "icon": "check",
      "states": [
        "done"
      ]
    },
    {
      "id": "failed",
      "icon": "alert",
      "states": [
        "failed"
      ]
    }
  ],
  "stateIcons": {
    "queued": "timer",
    "running": "arrow-down",
    "paused": "pause",
    "done": "check",
    "failed": "alert"
  },
  "stateTones": {
    "queued": "",
    "running": "info",
    "paused": "warning",
    "done": "success",
    "failed": "danger"
  },
  "pausable": [
    "queued",
    "running"
  ],
  "resumable": [
    "paused",
    "failed"
  ],
  "cancellable": [
    "queued",
    "running",
    "paused",
    "failed"
  ],
  "removable": [
    "done",
    "failed"
  ],
  "settings": {
    "defaults": {
      "maxActive": 3,
      "connections": 4,
      "limit": 0,
      "seed": false,
      "torrentAsk": true
    },
    "fields": [
      {
        "id": "maxActive",
        "type": "select",
        "optionsFrom": {
          "list": "activeChoices"
        },
        "label": "set.maxActive"
      },
      {
        "id": "connections",
        "type": "select",
        "optionsFrom": {
          "list": "connectionChoices"
        },
        "label": "set.connections",
        "hint": "set.connections.hint"
      },
      {
        "id": "limit",
        "type": "select",
        "optionsFrom": {
          "list": "limitChoices",
          "labelPrefix": "limit."
        },
        "label": "set.limit"
      },
      {
        "id": "seed",
        "type": "checkbox",
        "label": "set.seed",
        "hint": "set.seed.hint"
      },
      {
        "id": "torrentAsk",
        "type": "checkbox",
        "label": "set.torrentAsk",
        "hint": "set.torrentAsk.hint"
      }
    ],
    "panels": []
  },
  "activeChoices": [
    1,
    2,
    3,
    4,
    5,
    6,
    8
  ],
  "connectionChoices": [
    1,
    2,
    4,
    8,
    16
  ],
  "limitChoices": [
    0,
    512,
    1024,
    2048,
    5120,
    10240
  ],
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
      "en-US": "Get<span class=\"highlight\">{highlight}</span>",
      "zh-CN": "Get<span class=\"highlight\">{highlight}</span>",
      "ar-SA": "Get<span class=\"highlight\">{highlight}</span>"
    },
    "menu.label": {
      "en-US": "Downloads",
      "zh-CN": "下载",
      "ar-SA": "التنزيلات"
    },
    "filters.title": {
      "en-US": "Downloads",
      "zh-CN": "下载",
      "ar-SA": "التنزيلات"
    },
    "filter.all": {
      "en-US": "All",
      "zh-CN": "全部",
      "ar-SA": "الكل"
    },
    "filter.active": {
      "en-US": "Downloading",
      "zh-CN": "下载中",
      "ar-SA": "جارٍ التنزيل"
    },
    "filter.queued": {
      "en-US": "Waiting",
      "zh-CN": "等待中",
      "ar-SA": "في الانتظار"
    },
    "filter.paused": {
      "en-US": "Paused",
      "zh-CN": "已暂停",
      "ar-SA": "متوقف مؤقتًا"
    },
    "filter.done": {
      "en-US": "Finished",
      "zh-CN": "已完成",
      "ar-SA": "مكتمل"
    },
    "filter.failed": {
      "en-US": "Failed",
      "zh-CN": "失败",
      "ar-SA": "فشل"
    },
    "add.placeholder": {
      "en-US": "Paste a link or a magnet link",
      "zh-CN": "粘贴链接或磁力链接",
      "ar-SA": "الصق رابطًا أو رابط مغناطيسيًا"
    },
    "add.label": {
      "en-US": "Link to download",
      "zh-CN": "要下载的链接",
      "ar-SA": "رابط التنزيل"
    },
    "add.button": {
      "en-US": "Add",
      "zh-CN": "添加",
      "ar-SA": "إضافة"
    },
    "add.none": {
      "en-US": "Paste a link (http, https, or magnet) or drop a torrent file",
      "zh-CN": "请粘贴链接（http、https 或磁力）或拖入种子文件",
      "ar-SA": "الصق رابطًا (http أو https أو مغناطيسي) أو أفلت ملف تورنت"
    },
    "add.failed": {
      "en-US": "Could not add the download: {message}",
      "zh-CN": "无法添加下载：{message}",
      "ar-SA": "تعذّرت إضافة التنزيل: {message}"
    },
    "add.added": {
      "en-US": "Added: {count}",
      "zh-CN": "已添加：{count}",
      "ar-SA": "تمت الإضافة: {count}"
    },
    "bulk.pause": {
      "en-US": "Pause all",
      "zh-CN": "全部暂停",
      "ar-SA": "إيقاف الكل مؤقتًا"
    },
    "bulk.resume": {
      "en-US": "Resume all",
      "zh-CN": "全部继续",
      "ar-SA": "استئناف الكل"
    },
    "bulk.clear": {
      "en-US": "Clear finished",
      "zh-CN": "清除已完成",
      "ar-SA": "مسح المكتمل"
    },
    "state.queued": {
      "en-US": "Waiting",
      "zh-CN": "等待中",
      "ar-SA": "في الانتظار"
    },
    "state.running": {
      "en-US": "Downloading",
      "zh-CN": "下载中",
      "ar-SA": "جارٍ التنزيل"
    },
    "state.paused": {
      "en-US": "Paused",
      "zh-CN": "已暂停",
      "ar-SA": "متوقف مؤقتًا"
    },
    "state.done": {
      "en-US": "Finished",
      "zh-CN": "已完成",
      "ar-SA": "مكتمل"
    },
    "state.failed": {
      "en-US": "Failed",
      "zh-CN": "失败",
      "ar-SA": "فشل"
    },
    "row.of": {
      "en-US": "{done} of {total}",
      "zh-CN": "{done} / {total}",
      "ar-SA": "{done} من {total}"
    },
    "row.size": {
      "en-US": "{size}",
      "zh-CN": "{size}",
      "ar-SA": "{size}"
    },
    "row.unknown": {
      "en-US": "Size unknown",
      "zh-CN": "大小未知",
      "ar-SA": "الحجم غير معروف"
    },
    "row.speed": {
      "en-US": "{speed}/s",
      "zh-CN": "{speed}/秒",
      "ar-SA": "{speed}/ث"
    },
    "row.eta": {
      "en-US": "{time} left",
      "zh-CN": "剩余 {time}",
      "ar-SA": "المتبقي {time}"
    },
    "row.parts": {
      "en-US": "{count} connections",
      "zh-CN": "{count} 个连接",
      "ar-SA": "{count} اتصالات"
    },
    "action.pause": {
      "en-US": "Pause",
      "zh-CN": "暂停",
      "ar-SA": "إيقاف مؤقت"
    },
    "action.resume": {
      "en-US": "Resume",
      "zh-CN": "继续",
      "ar-SA": "استئناف"
    },
    "action.retry": {
      "en-US": "Try again",
      "zh-CN": "重试",
      "ar-SA": "حاول مرة أخرى"
    },
    "action.cancel": {
      "en-US": "Cancel",
      "zh-CN": "取消",
      "ar-SA": "إلغاء"
    },
    "action.remove": {
      "en-US": "Take off the list",
      "zh-CN": "从列表移除",
      "ar-SA": "إزالة من القائمة"
    },
    "action.open": {
      "en-US": "Show in folder",
      "zh-CN": "在文件夹中显示",
      "ar-SA": "إظهار في المجلد"
    },
    "action.failed": {
      "en-US": "{message}",
      "zh-CN": "{message}",
      "ar-SA": "{message}"
    },
    "cancel.title": {
      "en-US": "Cancel this download?",
      "zh-CN": "要取消此下载吗？",
      "ar-SA": "هل تريد إلغاء هذا التنزيل؟"
    },
    "cancel.text": {
      "en-US": "The part that was downloaded is deleted.",
      "zh-CN": "已下载的部分将被删除。",
      "ar-SA": "سيتم حذف الجزء الذي تم تنزيله."
    },
    "cancel.ok": {
      "en-US": "Cancel the download",
      "zh-CN": "取消下载",
      "ar-SA": "ألغِ التنزيل"
    },
    "empty.none": {
      "en-US": "No downloads yet",
      "zh-CN": "还没有下载",
      "ar-SA": "لا توجد تنزيلات بعد"
    },
    "empty.noneText": {
      "en-US": "Paste a link above to start.",
      "zh-CN": "在上方粘贴链接即可开始。",
      "ar-SA": "الصق رابطًا في الأعلى للبدء."
    },
    "empty.filter": {
      "en-US": "Nothing here",
      "zh-CN": "这里没有内容",
      "ar-SA": "لا شيء هنا"
    },
    "empty.filterText": {
      "en-US": "No download has this state.",
      "zh-CN": "没有处于此状态的下载。",
      "ar-SA": "لا يوجد تنزيل بهذه الحالة."
    },
    "offline.title": {
      "en-US": "Getmu needs Toolsmu",
      "zh-CN": "Getmu 需要 Toolsmu",
      "ar-SA": "يحتاج Getmu إلى Toolsmu"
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
      "en-US": "Install Toolsmu to download files",
      "zh-CN": "安装 Toolsmu 以下载文件",
      "ar-SA": "ثبّت Toolsmu لتنزيل الملفات"
    },
    "offline.command": {
      "en-US": "Show the command",
      "zh-CN": "显示命令",
      "ar-SA": "اعرض الأمر"
    },
    "folder.choose": {
      "en-US": "Choose a folder",
      "zh-CN": "选择文件夹",
      "ar-SA": "اختر مجلدًا"
    },
    "folder.change": {
      "en-US": "Folder",
      "zh-CN": "文件夹",
      "ar-SA": "المجلد"
    },
    "folder.current": {
      "en-US": "Downloads go to {folder}",
      "zh-CN": "下载保存到 {folder}",
      "ar-SA": "تُحفظ التنزيلات في {folder}"
    },
    "folder.none": {
      "en-US": "Choose the folder of the downloads first",
      "zh-CN": "请先选择下载文件夹",
      "ar-SA": "اختر مجلد التنزيلات أولًا"
    },
    "explorer.title": {
      "en-US": "Folder of the downloads",
      "zh-CN": "下载文件夹",
      "ar-SA": "مجلد التنزيلات"
    },
    "explorer.up": {
      "en-US": "Up one folder",
      "zh-CN": "上一级",
      "ar-SA": "مجلد أعلى"
    },
    "explorer.use": {
      "en-US": "Use this folder",
      "zh-CN": "使用此文件夹",
      "ar-SA": "استخدم هذا المجلد"
    },
    "explorer.chosen": {
      "en-US": "Downloads go to {folder}",
      "zh-CN": "下载将保存到 {folder}",
      "ar-SA": "ستُحفظ التنزيلات في {folder}"
    },
    "explorer.failed": {
      "en-US": "The folder could not be used: {message}",
      "zh-CN": "无法使用此文件夹：{message}",
      "ar-SA": "تعذّر استخدام المجلد: {message}"
    },
    "explorer.places": {
      "en-US": "Places",
      "zh-CN": "位置",
      "ar-SA": "الأماكن"
    },
    "explorer.empty": {
      "en-US": "No folder inside",
      "zh-CN": "里面没有文件夹",
      "ar-SA": "لا توجد مجلدات بالداخل"
    },
    "status.summary": {
      "en-US": "{count} downloads · {speed}/s",
      "zh-CN": "{count} 个下载 · {speed}/秒",
      "ar-SA": "{count} تنزيلات · {speed}/ث"
    },
    "status.idle": {
      "en-US": "{count} downloads",
      "zh-CN": "{count} 个下载",
      "ar-SA": "{count} تنزيلات"
    },
    "load.failed": {
      "en-US": "Could not load: {message}",
      "zh-CN": "无法加载：{message}",
      "ar-SA": "تعذّر التحميل: {message}"
    },
    "torrent.button": {
      "en-US": "Add a torrent file",
      "zh-CN": "添加种子文件",
      "ar-SA": "أضف ملف تورنت"
    },
    "torrent.label": {
      "en-US": "Torrent file",
      "zh-CN": "种子文件",
      "ar-SA": "ملف التورنت"
    },
    "drop.text": {
      "en-US": "Drop torrent files or links here",
      "zh-CN": "把种子文件或链接拖到这里",
      "ar-SA": "أفلت ملفات التورنت أو الروابط هنا"
    },
    "torrent.title": {
      "en-US": "Start this torrent?",
      "zh-CN": "要开始这个种子吗？",
      "ar-SA": "هل تريد بدء هذا التورنت؟"
    },
    "torrent.text": {
      "en-US": "The people who share the same torrent can see your internet address. Use a VPN if that matters to you.",
      "zh-CN": "共享同一种子的人可以看到你的网络地址。如果你介意，请使用 VPN。",
      "ar-SA": "يمكن لمن يشارك التورنت نفسه رؤية عنوان الإنترنت الخاص بك. استخدم VPN إن كان ذلك يهمك."
    },
    "torrent.ok": {
      "en-US": "Start",
      "zh-CN": "开始",
      "ar-SA": "ابدأ"
    },
    "torrent.bad": {
      "en-US": "{name} is not a torrent file",
      "zh-CN": "{name} 不是种子文件",
      "ar-SA": "{name} ليس ملف تورنت"
    },
    "torrent.big": {
      "en-US": "{name} is too big for a torrent file",
      "zh-CN": "{name} 对种子文件来说太大了",
      "ar-SA": "{name} كبير جدًا لملف تورنت"
    },
    "torrent.failed": {
      "en-US": "Could not add the torrent: {message}",
      "zh-CN": "无法添加种子：{message}",
      "ar-SA": "تعذّرت إضافة التورنت: {message}"
    },
    "offline.drop": {
      "en-US": "Getmu is not connected yet",
      "zh-CN": "Getmu 尚未连接",
      "ar-SA": "لم يتصل Getmu بعد"
    },
    "row.uploaded": {
      "en-US": "Shared {size}",
      "zh-CN": "已分享 {size}",
      "ar-SA": "تمت المشاركة {size}"
    },
    "row.upload": {
      "en-US": "Upload {speed}/s",
      "zh-CN": "上传 {speed}/秒",
      "ar-SA": "رفع {speed}/ث"
    },
    "set.seed": {
      "en-US": "Keep sharing a torrent after it is downloaded",
      "zh-CN": "种子下载完成后继续分享",
      "ar-SA": "واصل مشاركة التورنت بعد تنزيله"
    },
    "set.seed.hint": {
      "en-US": "Others can download from your computer while it is shared.",
      "zh-CN": "分享期间，其他人可以从你的电脑下载。",
      "ar-SA": "يمكن للآخرين التنزيل من حاسوبك أثناء المشاركة."
    },
    "set.torrentAsk": {
      "en-US": "Ask before a torrent starts",
      "zh-CN": "开始种子前先询问",
      "ar-SA": "اسأل قبل بدء التورنت"
    },
    "set.torrentAsk.hint": {
      "en-US": "It reminds you that your internet address is seen.",
      "zh-CN": "提醒你网络地址会被他人看到。",
      "ar-SA": "يذكّرك بأن عنوان الإنترنت الخاص بك مرئي."
    },
    "set.maxActive": {
      "en-US": "Downloads at the same time",
      "zh-CN": "同时下载数",
      "ar-SA": "التنزيلات في الوقت نفسه"
    },
    "set.connections": {
      "en-US": "Connections for each file",
      "zh-CN": "每个文件的连接数",
      "ar-SA": "الاتصالات لكل ملف"
    },
    "set.connections.hint": {
      "en-US": "More connections can be faster, and some sites refuse them.",
      "zh-CN": "连接越多可能越快，但有些网站会拒绝。",
      "ar-SA": "قد تكون الاتصالات الأكثر أسرع، وبعض المواقع ترفضها."
    },
    "set.limit": {
      "en-US": "Speed limit",
      "zh-CN": "速度限制",
      "ar-SA": "حد السرعة"
    },
    "limit.0": {
      "en-US": "No limit",
      "zh-CN": "不限速",
      "ar-SA": "بلا حد"
    },
    "limit.512": {
      "en-US": "512 KB/s",
      "zh-CN": "512 KB/秒",
      "ar-SA": "512 ك.ب/ث"
    },
    "limit.1024": {
      "en-US": "1 MB/s",
      "zh-CN": "1 MB/秒",
      "ar-SA": "1 م.ب/ث"
    },
    "limit.2048": {
      "en-US": "2 MB/s",
      "zh-CN": "2 MB/秒",
      "ar-SA": "2 م.ب/ث"
    },
    "limit.5120": {
      "en-US": "5 MB/s",
      "zh-CN": "5 MB/秒",
      "ar-SA": "5 م.ب/ث"
    },
    "limit.10240": {
      "en-US": "10 MB/s",
      "zh-CN": "10 MB/秒",
      "ar-SA": "10 م.ب/ث"
    }
  }
};
