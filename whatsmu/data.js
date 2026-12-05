export default {
  "name": {
    "en-US": "Whats{highlight} — WhatsApp in your browser",
    "zh-CN": "Whats{highlight} — 浏览器里的 WhatsApp",
    "ar-SA": "Whats{highlight} — واتساب في متصفحك"
  },
  "brandColor": "#1cc93d",
  "api": {
    "name": "whatsmu",
    "pollMs": 3000,
    "waitMs": 20000,
    "timeoutMs": 40000,
    "requestMs": 25000,
    "reconnectMs": 2000
  },
  "limits": {
    "sendChars": 8000,
    "listChats": 300
  },
  "kinds": [
    "image",
    "video",
    "audio",
    "voice",
    "document",
    "sticker",
    "contact",
    "location",
    "poll",
    "other"
  ],
  "kindIcons": {
    "image": "image",
    "video": "video",
    "audio": "audio",
    "voice": "audio",
    "document": "file",
    "sticker": "image",
    "contact": "user",
    "location": "pin",
    "poll": "list",
    "other": "message"
  },
  "settings": {
    "defaults": {
      "sendOnEnter": true,
      "markRead": true
    },
    "fields": [
      {
        "id": "sendOnEnter",
        "type": "checkbox",
        "label": "set.sendOnEnter",
        "hint": "set.sendOnEnter.hint"
      },
      {
        "id": "markRead",
        "type": "checkbox",
        "label": "set.markRead",
        "hint": "set.markRead.hint"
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
      "en-US": "Whats<span class=\"highlight\">{highlight}</span>",
      "zh-CN": "Whats<span class=\"highlight\">{highlight}</span>",
      "ar-SA": "Whats<span class=\"highlight\">{highlight}</span>"
    },
    "menu.label": {
      "en-US": "Chats",
      "zh-CN": "聊天",
      "ar-SA": "المحادثات"
    },
    "search": {
      "en-US": "Search chats",
      "zh-CN": "搜索聊天",
      "ar-SA": "ابحث في المحادثات"
    },
    "search.label": {
      "en-US": "Search chats",
      "zh-CN": "搜索聊天",
      "ar-SA": "ابحث في المحادثات"
    },
    "chats.empty": {
      "en-US": "No chats yet",
      "zh-CN": "还没有聊天",
      "ar-SA": "لا توجد محادثات بعد"
    },
    "chats.emptyText": {
      "en-US": "Chats show here after the first sync.",
      "zh-CN": "首次同步后，聊天会显示在这里。",
      "ar-SA": "تظهر المحادثات هنا بعد أول مزامنة."
    },
    "chats.none": {
      "en-US": "No chat found",
      "zh-CN": "没有找到聊天",
      "ar-SA": "لا توجد محادثة"
    },
    "chat.pick": {
      "en-US": "Pick a chat",
      "zh-CN": "选择一个聊天",
      "ar-SA": "اختر محادثة"
    },
    "chat.pickText": {
      "en-US": "Your messages show here.",
      "zh-CN": "你的消息会显示在这里。",
      "ar-SA": "تظهر رسائلك هنا."
    },
    "chat.empty": {
      "en-US": "No messages yet",
      "zh-CN": "还没有消息",
      "ar-SA": "لا توجد رسائل بعد"
    },
    "composer.placeholder": {
      "en-US": "Type a message",
      "zh-CN": "输入消息",
      "ar-SA": "اكتب رسالة"
    },
    "composer.label": {
      "en-US": "Message",
      "zh-CN": "消息",
      "ar-SA": "الرسالة"
    },
    "send": {
      "en-US": "Send",
      "zh-CN": "发送",
      "ar-SA": "إرسال"
    },
    "send.failed": {
      "en-US": "Could not send: {message}",
      "zh-CN": "无法发送：{message}",
      "ar-SA": "تعذّر الإرسال: {message}"
    },
    "load.failed": {
      "en-US": "Could not load: {message}",
      "zh-CN": "无法加载：{message}",
      "ar-SA": "تعذّر التحميل: {message}"
    },
    "you": {
      "en-US": "You",
      "zh-CN": "你",
      "ar-SA": "أنت"
    },
    "status.starting": {
      "en-US": "Starting…",
      "zh-CN": "正在启动…",
      "ar-SA": "جارٍ البدء…"
    },
    "status.connecting": {
      "en-US": "Connecting…",
      "zh-CN": "正在连接…",
      "ar-SA": "جارٍ الاتصال…"
    },
    "status.pairing": {
      "en-US": "Waiting for the link",
      "zh-CN": "等待关联",
      "ar-SA": "بانتظار الربط"
    },
    "status.syncing": {
      "en-US": "Syncing…",
      "zh-CN": "正在同步…",
      "ar-SA": "جارٍ المزامنة…"
    },
    "status.connected": {
      "en-US": "Connected to WhatsApp",
      "zh-CN": "已连接 WhatsApp",
      "ar-SA": "متصل بواتساب"
    },
    "status.failed": {
      "en-US": "Not connected: {message}",
      "zh-CN": "未连接：{message}",
      "ar-SA": "غير متصل: {message}"
    },
    "status.loggedout": {
      "en-US": "Logged out",
      "zh-CN": "已退出登录",
      "ar-SA": "تم تسجيل الخروج"
    },
    "link.title": {
      "en-US": "Link your phone",
      "zh-CN": "关联你的手机",
      "ar-SA": "اربط هاتفك"
    },
    "link.step1": {
      "en-US": "Open WhatsApp on your phone",
      "zh-CN": "在手机上打开 WhatsApp",
      "ar-SA": "افتح واتساب على هاتفك"
    },
    "link.step2": {
      "en-US": "Tap Settings, then Linked devices",
      "zh-CN": "点按“设置”，再点“已关联设备”",
      "ar-SA": "اضغط الإعدادات ثم الأجهزة المرتبطة"
    },
    "link.step3": {
      "en-US": "Tap Link a device and scan the code",
      "zh-CN": "点按“关联设备”并扫描二维码",
      "ar-SA": "اضغط ربط جهاز وامسح الرمز"
    },
    "link.warning": {
      "en-US": "Unofficial app: WhatsApp can block your account.",
      "zh-CN": "非官方应用：WhatsApp 可能会封禁你的账户。",
      "ar-SA": "تطبيق غير رسمي: قد يحظر واتساب حسابك."
    },
    "link.waiting": {
      "en-US": "Making the code…",
      "zh-CN": "正在生成二维码…",
      "ar-SA": "جارٍ إنشاء الرمز…"
    },
    "link.qr.label": {
      "en-US": "Code to scan with your phone",
      "zh-CN": "用手机扫描的二维码",
      "ar-SA": "رمز لمسحه بهاتفك"
    },
    "link.number": {
      "en-US": "Link with a phone number",
      "zh-CN": "用手机号关联",
      "ar-SA": "اربط برقم الهاتف"
    },
    "link.phone": {
      "en-US": "Phone number with country code",
      "zh-CN": "含国家区号的手机号",
      "ar-SA": "رقم الهاتف مع رمز الدولة"
    },
    "link.getCode": {
      "en-US": "Get a code",
      "zh-CN": "获取代码",
      "ar-SA": "احصل على رمز"
    },
    "link.codeText": {
      "en-US": "On your phone, tap Link with phone number and type:",
      "zh-CN": "在手机上点按“用手机号关联”并输入：",
      "ar-SA": "على هاتفك اضغط الربط برقم الهاتف واكتب:"
    },
    "link.useQr": {
      "en-US": "Use the QR code",
      "zh-CN": "使用二维码",
      "ar-SA": "استخدم رمز QR"
    },
    "link.failed": {
      "en-US": "Could not get a code: {message}",
      "zh-CN": "无法获取代码：{message}",
      "ar-SA": "تعذّر الحصول على رمز: {message}"
    },
    "logout": {
      "en-US": "Log out",
      "zh-CN": "退出登录",
      "ar-SA": "تسجيل الخروج"
    },
    "logout.title": {
      "en-US": "Log out of WhatsApp?",
      "zh-CN": "退出 WhatsApp？",
      "ar-SA": "تسجيل الخروج من واتساب؟"
    },
    "logout.text": {
      "en-US": "The chats saved on this PC are deleted.",
      "zh-CN": "保存在这台电脑上的聊天会被删除。",
      "ar-SA": "تُحذف المحادثات المحفوظة على هذا الجهاز."
    },
    "logout.failed": {
      "en-US": "Could not log out: {message}",
      "zh-CN": "无法退出登录：{message}",
      "ar-SA": "تعذّر تسجيل الخروج: {message}"
    },
    "kind.image": {
      "en-US": "Photo",
      "zh-CN": "照片",
      "ar-SA": "صورة"
    },
    "kind.video": {
      "en-US": "Video",
      "zh-CN": "视频",
      "ar-SA": "فيديو"
    },
    "kind.audio": {
      "en-US": "Audio",
      "zh-CN": "音频",
      "ar-SA": "صوت"
    },
    "kind.voice": {
      "en-US": "Voice message",
      "zh-CN": "语音消息",
      "ar-SA": "رسالة صوتية"
    },
    "kind.document": {
      "en-US": "Document",
      "zh-CN": "文档",
      "ar-SA": "مستند"
    },
    "kind.sticker": {
      "en-US": "Sticker",
      "zh-CN": "贴纸",
      "ar-SA": "ملصق"
    },
    "kind.contact": {
      "en-US": "Contact",
      "zh-CN": "联系人",
      "ar-SA": "جهة اتصال"
    },
    "kind.location": {
      "en-US": "Location",
      "zh-CN": "位置",
      "ar-SA": "موقع"
    },
    "kind.poll": {
      "en-US": "Poll",
      "zh-CN": "投票",
      "ar-SA": "استطلاع"
    },
    "kind.other": {
      "en-US": "Message",
      "zh-CN": "消息",
      "ar-SA": "رسالة"
    },
    "offline.title": {
      "en-US": "Whatsmu needs Toolsmu",
      "zh-CN": "Whatsmu 需要 Toolsmu",
      "ar-SA": "يحتاج Whatsmu إلى Toolsmu"
    },
    "offline.text": {
      "en-US": "Paste the command in a terminal to install Toolsmu. It runs by itself.",
      "zh-CN": "把命令粘贴到终端以安装 Toolsmu。它会自动运行。",
      "ar-SA": "الصق الأمر في الطرفية لتثبيت Toolsmu. يعمل تلقائيًا."
    },
    "offline.command": {
      "en-US": "Show the command",
      "zh-CN": "显示命令",
      "ar-SA": "اعرض الأمر"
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
    "offline.waiting": {
      "en-US": "Waiting for Toolsmu…",
      "zh-CN": "正在等待 Toolsmu…",
      "ar-SA": "بانتظار Toolsmu…"
    },
    "offline.connected": {
      "en-US": "Connected to Toolsmu",
      "zh-CN": "已连接 Toolsmu",
      "ar-SA": "تم الاتصال بـ Toolsmu"
    },
    "offline.hint": {
      "en-US": "Install Toolsmu to use WhatsApp",
      "zh-CN": "安装 Toolsmu 以使用 WhatsApp",
      "ar-SA": "ثبّت Toolsmu لاستخدام واتساب"
    },
    "set.sendOnEnter": {
      "en-US": "Enter sends the message",
      "zh-CN": "按 Enter 发送消息",
      "ar-SA": "مفتاح Enter يرسل الرسالة"
    },
    "set.sendOnEnter.hint": {
      "en-US": "Shift+Enter makes a new line.",
      "zh-CN": "Shift+Enter 换行。",
      "ar-SA": "Shift+Enter يضيف سطرًا جديدًا."
    },
    "set.markRead": {
      "en-US": "Mark chats as read when opened",
      "zh-CN": "打开聊天时标为已读",
      "ar-SA": "علّم المحادثات كمقروءة عند فتحها"
    },
    "set.markRead.hint": {
      "en-US": "The sender sees the blue ticks.",
      "zh-CN": "发送者会看到蓝色对勾。",
      "ar-SA": "يرى المرسل علامتي الصح الزرقاوين."
    }
  }
};
