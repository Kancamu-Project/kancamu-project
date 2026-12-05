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
    "listChats": 300,
    "fileBytes": 8388608,
    "avatarJobs": 2,
    "typingMs": 4000,
    "typingShowMs": 10000,
    "mediaMs": 90000,
    "uploadMs": 120000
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
    "call",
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
    "call": "bell",
    "other": "message"
  },
  "reactions": [
    "👍",
    "❤️",
    "😂",
    "😮",
    "😢",
    "🙏"
  ],
  "filters": [
    {
      "id": "all",
      "where": {
        "archived": false
      }
    },
    {
      "id": "unread",
      "where": {
        "archived": false
      },
      "min": {
        "unread": 1
      }
    },
    {
      "id": "groups",
      "where": {
        "archived": false,
        "group": true
      }
    },
    {
      "id": "archived",
      "where": {
        "archived": true
      }
    }
  ],
  "settings": {
    "defaults": {
      "sendOnEnter": true,
      "markRead": true,
      "avatars": true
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
      },
      {
        "id": "avatars",
        "type": "checkbox",
        "label": "set.avatars",
        "hint": "set.avatars.hint"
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
    "kind.call": {
      "en-US": "Call",
      "zh-CN": "通话",
      "ar-SA": "مكالمة"
    },
    "filter.all": {
      "en-US": "All",
      "zh-CN": "全部",
      "ar-SA": "الكل"
    },
    "filter.unread": {
      "en-US": "Unread",
      "zh-CN": "未读",
      "ar-SA": "غير المقروءة"
    },
    "filter.groups": {
      "en-US": "Groups",
      "zh-CN": "群组",
      "ar-SA": "المجموعات"
    },
    "filter.archived": {
      "en-US": "Archived",
      "zh-CN": "已归档",
      "ar-SA": "المؤرشفة"
    },
    "filter.label": {
      "en-US": "Show chats",
      "zh-CN": "显示聊天",
      "ar-SA": "عرض المحادثات"
    },
    "msg.reply": {
      "en-US": "Reply",
      "zh-CN": "回复",
      "ar-SA": "رد"
    },
    "msg.react": {
      "en-US": "React",
      "zh-CN": "表情回应",
      "ar-SA": "تفاعل"
    },
    "msg.copy": {
      "en-US": "Copy",
      "zh-CN": "复制",
      "ar-SA": "نسخ"
    },
    "msg.copied": {
      "en-US": "Copied",
      "zh-CN": "已复制",
      "ar-SA": "تم النسخ"
    },
    "msg.forward": {
      "en-US": "Forward",
      "zh-CN": "转发",
      "ar-SA": "إعادة توجيه"
    },
    "msg.edit": {
      "en-US": "Edit",
      "zh-CN": "编辑",
      "ar-SA": "تعديل"
    },
    "msg.delete": {
      "en-US": "Delete for everyone",
      "zh-CN": "为所有人删除",
      "ar-SA": "حذف للجميع"
    },
    "msg.deleted": {
      "en-US": "This message was deleted",
      "zh-CN": "此消息已删除",
      "ar-SA": "تم حذف هذه الرسالة"
    },
    "msg.edited": {
      "en-US": "edited",
      "zh-CN": "已编辑",
      "ar-SA": "معدّلة"
    },
    "msg.more": {
      "en-US": "Message actions",
      "zh-CN": "消息操作",
      "ar-SA": "إجراءات الرسالة"
    },
    "msg.failed": {
      "en-US": "Could not do it: {message}",
      "zh-CN": "无法完成：{message}",
      "ar-SA": "تعذّر التنفيذ: {message}"
    },
    "delete.title": {
      "en-US": "Delete this message?",
      "zh-CN": "删除此消息？",
      "ar-SA": "حذف هذه الرسالة؟"
    },
    "delete.text": {
      "en-US": "It is deleted for everyone in the chat.",
      "zh-CN": "将为聊天中的所有人删除。",
      "ar-SA": "يُحذف للجميع في المحادثة."
    },
    "tick.sent": {
      "en-US": "Sent",
      "zh-CN": "已发送",
      "ar-SA": "أُرسلت"
    },
    "tick.delivered": {
      "en-US": "Delivered",
      "zh-CN": "已送达",
      "ar-SA": "وصلت"
    },
    "tick.read": {
      "en-US": "Read",
      "zh-CN": "已读",
      "ar-SA": "قُرئت"
    },
    "media.open": {
      "en-US": "Open",
      "zh-CN": "打开",
      "ar-SA": "فتح"
    },
    "media.play": {
      "en-US": "Play",
      "zh-CN": "播放",
      "ar-SA": "تشغيل"
    },
    "media.download": {
      "en-US": "Download",
      "zh-CN": "下载",
      "ar-SA": "تنزيل"
    },
    "media.failed": {
      "en-US": "Could not load the file: {message}",
      "zh-CN": "无法加载文件：{message}",
      "ar-SA": "تعذّر تحميل الملف: {message}"
    },
    "file.attach": {
      "en-US": "Attach a file",
      "zh-CN": "添加文件",
      "ar-SA": "أرفق ملفًا"
    },
    "file.sending": {
      "en-US": "Sending the file…",
      "zh-CN": "正在发送文件…",
      "ar-SA": "جارٍ إرسال الملف…"
    },
    "file.tooBig": {
      "en-US": "The file is bigger than {size}",
      "zh-CN": "文件超过 {size}",
      "ar-SA": "الملف أكبر من {size}"
    },
    "file.failed": {
      "en-US": "Could not send the file: {message}",
      "zh-CN": "无法发送文件：{message}",
      "ar-SA": "تعذّر إرسال الملف: {message}"
    },
    "reply.to": {
      "en-US": "Reply to {name}",
      "zh-CN": "回复 {name}",
      "ar-SA": "رد على {name}"
    },
    "reply.cancel": {
      "en-US": "Cancel the reply",
      "zh-CN": "取消回复",
      "ar-SA": "إلغاء الرد"
    },
    "edit.bar": {
      "en-US": "Edit the message",
      "zh-CN": "编辑消息",
      "ar-SA": "تعديل الرسالة"
    },
    "edit.cancel": {
      "en-US": "Cancel the edit",
      "zh-CN": "取消编辑",
      "ar-SA": "إلغاء التعديل"
    },
    "typing.one": {
      "en-US": "typing…",
      "zh-CN": "正在输入…",
      "ar-SA": "يكتب…"
    },
    "typing.many": {
      "en-US": "{name} is typing…",
      "zh-CN": "{name} 正在输入…",
      "ar-SA": "{name} يكتب…"
    },
    "recording.one": {
      "en-US": "recording audio…",
      "zh-CN": "正在录音…",
      "ar-SA": "يسجّل صوتًا…"
    },
    "recording.many": {
      "en-US": "{name} is recording audio…",
      "zh-CN": "{name} 正在录音…",
      "ar-SA": "{name} يسجّل صوتًا…"
    },
    "chat.info": {
      "en-US": "Info",
      "zh-CN": "信息",
      "ar-SA": "المعلومات"
    },
    "chat.menu": {
      "en-US": "Chat actions",
      "zh-CN": "聊天操作",
      "ar-SA": "إجراءات المحادثة"
    },
    "chat.pin": {
      "en-US": "Pin",
      "zh-CN": "置顶",
      "ar-SA": "تثبيت"
    },
    "chat.unpin": {
      "en-US": "Unpin",
      "zh-CN": "取消置顶",
      "ar-SA": "إلغاء التثبيت"
    },
    "chat.mute": {
      "en-US": "Mute",
      "zh-CN": "静音",
      "ar-SA": "كتم"
    },
    "chat.unmute": {
      "en-US": "Unmute",
      "zh-CN": "取消静音",
      "ar-SA": "إلغاء الكتم"
    },
    "chat.archive": {
      "en-US": "Archive",
      "zh-CN": "归档",
      "ar-SA": "أرشفة"
    },
    "chat.unarchive": {
      "en-US": "Unarchive",
      "zh-CN": "取消归档",
      "ar-SA": "إلغاء الأرشفة"
    },
    "chat.unread": {
      "en-US": "Mark as unread",
      "zh-CN": "标为未读",
      "ar-SA": "تعليم كغير مقروءة"
    },
    "chat.delete": {
      "en-US": "Delete the chat",
      "zh-CN": "删除聊天",
      "ar-SA": "حذف المحادثة"
    },
    "chat.block": {
      "en-US": "Block",
      "zh-CN": "屏蔽",
      "ar-SA": "حظر"
    },
    "chat.unblock": {
      "en-US": "Unblock",
      "zh-CN": "取消屏蔽",
      "ar-SA": "إلغاء الحظر"
    },
    "chat.deleteTitle": {
      "en-US": "Delete this chat?",
      "zh-CN": "删除此聊天？",
      "ar-SA": "حذف هذه المحادثة؟"
    },
    "chat.deleteText": {
      "en-US": "The messages are deleted on all your devices.",
      "zh-CN": "消息会在你所有的设备上删除。",
      "ar-SA": "تُحذف الرسائل على جميع أجهزتك."
    },
    "chat.blockTitle": {
      "en-US": "Block this contact?",
      "zh-CN": "屏蔽此联系人？",
      "ar-SA": "حظر جهة الاتصال هذه؟"
    },
    "chat.blockText": {
      "en-US": "It cannot message or call you.",
      "zh-CN": "对方将无法给你发消息或打电话。",
      "ar-SA": "لن تصلك رسائله أو مكالماته."
    },
    "chat.blocked": {
      "en-US": "Blocked",
      "zh-CN": "已屏蔽",
      "ar-SA": "تم الحظر"
    },
    "chat.unblocked": {
      "en-US": "Unblocked",
      "zh-CN": "已取消屏蔽",
      "ar-SA": "تم إلغاء الحظر"
    },
    "new.chat": {
      "en-US": "New chat",
      "zh-CN": "新聊天",
      "ar-SA": "محادثة جديدة"
    },
    "new.chatAsk": {
      "en-US": "Phone number with country code",
      "zh-CN": "含国家区号的手机号",
      "ar-SA": "رقم الهاتف مع رمز الدولة"
    },
    "new.invalid": {
      "en-US": "This phone number is not valid",
      "zh-CN": "此手机号无效",
      "ar-SA": "رقم الهاتف غير صالح"
    },
    "new.group": {
      "en-US": "New group",
      "zh-CN": "新群组",
      "ar-SA": "مجموعة جديدة"
    },
    "new.groupName": {
      "en-US": "Name of the group",
      "zh-CN": "群组名称",
      "ar-SA": "اسم المجموعة"
    },
    "new.groupPeople": {
      "en-US": "Phone numbers, separated by commas",
      "zh-CN": "手机号，用逗号分隔",
      "ar-SA": "أرقام الهواتف، مفصولة بفواصل"
    },
    "new.groupFailed": {
      "en-US": "Could not make the group: {message}",
      "zh-CN": "无法创建群组：{message}",
      "ar-SA": "تعذّر إنشاء المجموعة: {message}"
    },
    "group.title": {
      "en-US": "Group info",
      "zh-CN": "群组信息",
      "ar-SA": "معلومات المجموعة"
    },
    "group.members": {
      "en-US": "Members",
      "zh-CN": "成员",
      "ar-SA": "الأعضاء"
    },
    "group.rename": {
      "en-US": "Rename",
      "zh-CN": "重命名",
      "ar-SA": "إعادة التسمية"
    },
    "group.add": {
      "en-US": "Add people",
      "zh-CN": "添加成员",
      "ar-SA": "إضافة أشخاص"
    },
    "group.addAsk": {
      "en-US": "Phone numbers, separated by commas",
      "zh-CN": "手机号，用逗号分隔",
      "ar-SA": "أرقام الهواتف، مفصولة بفواصل"
    },
    "group.invite": {
      "en-US": "Copy the invite link",
      "zh-CN": "复制邀请链接",
      "ar-SA": "نسخ رابط الدعوة"
    },
    "group.inviteCopied": {
      "en-US": "Invite link copied",
      "zh-CN": "邀请链接已复制",
      "ar-SA": "تم نسخ رابط الدعوة"
    },
    "group.leave": {
      "en-US": "Leave the group",
      "zh-CN": "退出群组",
      "ar-SA": "مغادرة المجموعة"
    },
    "group.leaveTitle": {
      "en-US": "Leave this group?",
      "zh-CN": "退出此群组？",
      "ar-SA": "مغادرة هذه المجموعة؟"
    },
    "group.leaveText": {
      "en-US": "You stop getting its messages.",
      "zh-CN": "你将不再收到它的消息。",
      "ar-SA": "لن تصلك رسائلها بعد الآن."
    },
    "group.failed": {
      "en-US": "Could not do it: {message}",
      "zh-CN": "无法完成：{message}",
      "ar-SA": "تعذّر التنفيذ: {message}"
    },
    "group.created": {
      "en-US": "Created {date}",
      "zh-CN": "创建于 {date}",
      "ar-SA": "أُنشئت في {date}"
    },
    "member.promote": {
      "en-US": "Make admin",
      "zh-CN": "设为管理员",
      "ar-SA": "ترقية إلى مشرف"
    },
    "member.demote": {
      "en-US": "Remove as admin",
      "zh-CN": "取消管理员",
      "ar-SA": "إزالة من الإشراف"
    },
    "member.remove": {
      "en-US": "Remove",
      "zh-CN": "移除",
      "ar-SA": "إزالة"
    },
    "member.admin": {
      "en-US": "Admin",
      "zh-CN": "管理员",
      "ar-SA": "مشرف"
    },
    "member.owner": {
      "en-US": "Owner",
      "zh-CN": "群主",
      "ar-SA": "المالك"
    },
    "person.number": {
      "en-US": "Number",
      "zh-CN": "号码",
      "ar-SA": "الرقم"
    },
    "set.avatars": {
      "en-US": "Show profile pictures",
      "zh-CN": "显示头像",
      "ar-SA": "عرض صور الملفات الشخصية"
    },
    "set.avatars.hint": {
      "en-US": "They are asked from WhatsApp when a chat shows.",
      "zh-CN": "显示聊天时会向 WhatsApp 请求头像。",
      "ar-SA": "تُطلب من واتساب عند ظهور المحادثة."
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
