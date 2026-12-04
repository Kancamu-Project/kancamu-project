export default {
  "name": {
    "en-US": "Ext{highlight} — see the network of any page",
    "zh-CN": "Ext{highlight} — 查看任何页面的网络活动",
    "ar-SA": "Ext{highlight} — شاهد شبكة أي صفحة"
  },
  "brandColor": "#1cc93d",
  "links": {
    "source": "https://github.com/Kancamu-Project/kancamu-project/tree/main/extmu/tools"
  },
  "mock": {
    "tabs": [
      "mock.network",
      "mock.media",
      "mock.summary",
      "mock.translate"
    ],
    "rows": [
      {
        "method": "GET",
        "status": 200,
        "name": "index.html",
        "size": "12 KB",
        "offset": 0,
        "share": 18
      },
      {
        "method": "GET",
        "status": 200,
        "name": "app.css",
        "size": "8 KB",
        "offset": 14,
        "share": 12
      },
      {
        "method": "GET",
        "status": 200,
        "name": "app.js",
        "size": "96 KB",
        "offset": 16,
        "share": 34
      },
      {
        "method": "GET",
        "status": 304,
        "name": "logo.png",
        "size": "cache",
        "offset": 30,
        "share": 8
      },
      {
        "method": "POST",
        "status": 200,
        "name": "api/items",
        "size": "2 KB",
        "offset": 48,
        "share": 22
      },
      {
        "method": "GET",
        "status": 404,
        "name": "missing.svg",
        "size": "0 B",
        "offset": 62,
        "share": 10
      },
      {
        "method": "GET",
        "status": 200,
        "name": "video.m3u8",
        "size": "1 MB",
        "offset": 72,
        "share": 26
      }
    ]
  },
  "features": [
    {
      "icon": "list",
      "title": "feature.network.title",
      "text": "feature.network.text"
    },
    {
      "icon": "video",
      "title": "feature.media.title",
      "text": "feature.media.text"
    },
    {
      "icon": "file-text",
      "title": "feature.summary.title",
      "text": "feature.summary.text"
    },
    {
      "icon": "swap",
      "title": "feature.translate.title",
      "text": "feature.translate.text"
    }
  ],
  "privacy": [
    {
      "icon": "cpu",
      "title": "privacy.server.title",
      "text": "privacy.server.text"
    },
    {
      "icon": "lock",
      "title": "privacy.ask.title",
      "text": "privacy.ask.text"
    },
    {
      "icon": "hard-drive",
      "title": "privacy.device.title",
      "text": "privacy.device.text"
    },
    {
      "icon": "github",
      "title": "privacy.open.title",
      "text": "privacy.open.text"
    }
  ],
  "steps": [
    {
      "title": "step.get.title",
      "text": "step.get.text"
    },
    {
      "title": "step.developer.title",
      "text": "step.developer.text"
    },
    {
      "title": "step.load.title",
      "text": "step.load.text"
    }
  ],
  "faq": [
    {
      "question": "faq.debug.q",
      "answer": "faq.debug.a"
    },
    {
      "question": "faq.send.q",
      "answer": "faq.send.a"
    },
    {
      "question": "faq.drm.q",
      "answer": "faq.drm.a"
    },
    {
      "question": "faq.firefox.q",
      "answer": "faq.firefox.a"
    }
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
      "en-US": "Ext<span class=\"highlight\">{highlight}</span>",
      "zh-CN": "Ext<span class=\"highlight\">{highlight}</span>",
      "ar-SA": "Ext<span class=\"highlight\">{highlight}</span>"
    },
    "hero.eyebrow": {
      "en-US": "Free and open source",
      "zh-CN": "免费且开源",
      "ar-SA": "مجاني ومفتوح المصدر"
    },
    "hero.title": {
      "en-US": "See every request. Save every file.",
      "zh-CN": "看清每个请求，保存每个文件。",
      "ar-SA": "شاهد كل طلب. احفظ كل ملف."
    },
    "hero.lead": {
      "en-US": "Extmu records the network of a tab, finds the video, audio, and images that a page loads, and summarizes and translates it. All in your browser.",
      "zh-CN": "Extmu 记录标签页的网络活动，找出页面加载的视频、音频和图片，并能摘要和翻译页面。一切都在你的浏览器中完成。",
      "ar-SA": "يسجّل Extmu شبكة علامة التبويب ويجد الفيديو والصوت والصور التي تحمّلها الصفحة ويلخّصها ويترجمها. كل ذلك داخل متصفحك."
    },
    "hero.get": {
      "en-US": "Get Extmu",
      "zh-CN": "获取 Extmu",
      "ar-SA": "احصل على Extmu"
    },
    "hero.how": {
      "en-US": "How to install",
      "zh-CN": "如何安装",
      "ar-SA": "كيف تثبّته"
    },
    "hero.system": {
      "en-US": "Chrome, Edge, Brave, and other Chromium browsers, version 114 or newer",
      "zh-CN": "Chrome、Edge、Brave 及其他 Chromium 浏览器，114 或更新版本",
      "ar-SA": "Chrome وEdge وBrave ومتصفحات Chromium الأخرى، الإصدار 114 أو أحدث"
    },
    "mock.network": {
      "en-US": "Network",
      "zh-CN": "网络",
      "ar-SA": "الشبكة"
    },
    "mock.media": {
      "en-US": "Media",
      "zh-CN": "媒体",
      "ar-SA": "الوسائط"
    },
    "mock.summary": {
      "en-US": "Summary",
      "zh-CN": "摘要",
      "ar-SA": "الملخص"
    },
    "mock.translate": {
      "en-US": "Translate",
      "zh-CN": "翻译",
      "ar-SA": "الترجمة"
    },
    "features.eyebrow": {
      "en-US": "Four tools, one panel",
      "zh-CN": "四个工具，一个面板",
      "ar-SA": "أربع أدوات في لوحة واحدة"
    },
    "features.title": {
      "en-US": "Everything a page does, in one place.",
      "zh-CN": "页面所做的一切，尽在一处。",
      "ar-SA": "كل ما تفعله الصفحة في مكان واحد."
    },
    "feature.network.title": {
      "en-US": "Network",
      "zh-CN": "网络",
      "ar-SA": "الشبكة"
    },
    "feature.network.text": {
      "en-US": "Record a tab, look at every request, and save it as HAR, JSON, or CSV.",
      "zh-CN": "记录标签页，查看每个请求，并保存为 HAR、JSON 或 CSV。",
      "ar-SA": "سجّل علامة تبويب وافحص كل طلب واحفظه بصيغة HAR أو JSON أو CSV."
    },
    "feature.media.title": {
      "en-US": "Media",
      "zh-CN": "媒体",
      "ar-SA": "الوسائط"
    },
    "feature.media.text": {
      "en-US": "Find the video, audio, and images of a page, and download them.",
      "zh-CN": "找出页面的视频、音频和图片并下载。",
      "ar-SA": "اعثر على فيديو وصوت وصور الصفحة ونزّلها."
    },
    "feature.summary.title": {
      "en-US": "Summary",
      "zh-CN": "摘要",
      "ar-SA": "الملخص"
    },
    "feature.summary.text": {
      "en-US": "Summarize a page with the model that your browser already has.",
      "zh-CN": "用浏览器自带的模型为页面生成摘要。",
      "ar-SA": "لخّص صفحة بالنموذج الموجود في متصفحك."
    },
    "feature.translate.title": {
      "en-US": "Translate",
      "zh-CN": "翻译",
      "ar-SA": "الترجمة"
    },
    "feature.translate.text": {
      "en-US": "Translate a page on your computer, without sending it anywhere.",
      "zh-CN": "在你的电脑上翻译页面，无需发送到任何地方。",
      "ar-SA": "ترجم صفحة على حاسوبك دون إرسالها إلى أي مكان."
    },
    "privacy.eyebrow": {
      "en-US": "Privacy",
      "zh-CN": "隐私",
      "ar-SA": "الخصوصية"
    },
    "privacy.title": {
      "en-US": "Nothing leaves your browser.",
      "zh-CN": "什么都不会离开你的浏览器。",
      "ar-SA": "لا شيء يغادر متصفحك."
    },
    "privacy.server.title": {
      "en-US": "No server",
      "zh-CN": "没有服务器",
      "ar-SA": "لا خادم"
    },
    "privacy.server.text": {
      "en-US": "No account, no analytics, and nothing to sign in to.",
      "zh-CN": "没有账户，没有统计，也无需登录。",
      "ar-SA": "لا حساب ولا تحليلات ولا تسجيل دخول."
    },
    "privacy.ask.title": {
      "en-US": "Only when you ask",
      "zh-CN": "只在你需要时",
      "ar-SA": "فقط عندما تطلب"
    },
    "privacy.ask.text": {
      "en-US": "It records one tab, only while you record, and reads a page only when you press a button.",
      "zh-CN": "它只在你录制时记录一个标签页，只在你点击按钮时读取页面。",
      "ar-SA": "يسجّل علامة تبويب واحدة أثناء التسجيل فقط ويقرأ الصفحة عند الضغط على زر فقط."
    },
    "privacy.device.title": {
      "en-US": "On your device",
      "zh-CN": "在你的设备上",
      "ar-SA": "على جهازك"
    },
    "privacy.device.text": {
      "en-US": "Summary and Translate use the models of your browser.",
      "zh-CN": "摘要和翻译使用你浏览器自带的模型。",
      "ar-SA": "يستخدم الملخص والترجمة نماذج متصفحك."
    },
    "privacy.open.title": {
      "en-US": "Open source",
      "zh-CN": "开源",
      "ar-SA": "مفتوح المصدر"
    },
    "privacy.open.text": {
      "en-US": "Read every line, change it, and share it.",
      "zh-CN": "阅读每一行代码，修改并分享。",
      "ar-SA": "اقرأ كل سطر وعدّله وشاركه."
    },
    "steps.eyebrow": {
      "en-US": "Install",
      "zh-CN": "安装",
      "ar-SA": "التثبيت"
    },
    "steps.title": {
      "en-US": "Ready in three steps.",
      "zh-CN": "三步即可就绪。",
      "ar-SA": "جاهز في ثلاث خطوات."
    },
    "step.get.title": {
      "en-US": "Get the folder",
      "zh-CN": "获取文件夹",
      "ar-SA": "احصل على المجلد"
    },
    "step.get.text": {
      "en-US": "Download the repository and find extmu/tools.",
      "zh-CN": "下载仓库并找到 extmu/tools。",
      "ar-SA": "نزّل المستودع وابحث عن extmu/tools."
    },
    "step.developer.title": {
      "en-US": "Open the extensions",
      "zh-CN": "打开扩展页面",
      "ar-SA": "افتح الإضافات"
    },
    "step.developer.text": {
      "en-US": "Go to chrome://extensions and turn on Developer mode.",
      "zh-CN": "访问 chrome://extensions 并开启开发者模式。",
      "ar-SA": "انتقل إلى chrome://extensions وفعّل وضع المطوّر."
    },
    "step.load.title": {
      "en-US": "Load unpacked",
      "zh-CN": "加载已解压的扩展",
      "ar-SA": "حمّل إضافة غير مضغوطة"
    },
    "step.load.text": {
      "en-US": "Choose the folder and press the icon of Extmu.",
      "zh-CN": "选择该文件夹，然后点击 Extmu 图标。",
      "ar-SA": "اختر المجلد ثم اضغط أيقونة Extmu."
    },
    "faq.eyebrow": {
      "en-US": "Questions",
      "zh-CN": "常见问题",
      "ar-SA": "أسئلة"
    },
    "faq.title": {
      "en-US": "Before you install",
      "zh-CN": "安装之前",
      "ar-SA": "قبل التثبيت"
    },
    "faq.debug.q": {
      "en-US": "Why does the browser say the tab is being debugged?",
      "zh-CN": "为什么浏览器提示标签页正在被调试？",
      "ar-SA": "لماذا يقول المتصفح إن علامة التبويب قيد التصحيح؟"
    },
    "faq.debug.a": {
      "en-US": "Network uses the debugger permission, only while you record. The browser shows its bar, and Extmu never hides it.",
      "zh-CN": "网络功能只在你录制时使用调试权限。浏览器会显示提示栏，Extmu 绝不隐藏它。",
      "ar-SA": "تستخدم الشبكة إذن المصحّح أثناء التسجيل فقط. يعرض المتصفح شريطه ولا يخفيه Extmu أبدا."
    },
    "faq.send.q": {
      "en-US": "Does it send my data anywhere?",
      "zh-CN": "它会把我的数据发送到别处吗？",
      "ar-SA": "هل يرسل بياناتي إلى أي مكان؟"
    },
    "faq.send.a": {
      "en-US": "No. There is no server. What you record stays in your browser until you delete it.",
      "zh-CN": "不会。没有服务器。你的录制内容会一直留在浏览器中，直到你删除。",
      "ar-SA": "لا. لا يوجد خادم. ما تسجّله يبقى في متصفحك حتى تحذفه."
    },
    "faq.drm.q": {
      "en-US": "Can it save a video with DRM?",
      "zh-CN": "它能保存带 DRM 的视频吗？",
      "ar-SA": "هل يستطيع حفظ فيديو محمي بـ DRM؟"
    },
    "faq.drm.a": {
      "en-US": "No. A stream with DRM and a live stream are shown and refused. Download only what you have the right to keep.",
      "zh-CN": "不能。带 DRM 的流和直播流会被显示但会被拒绝。请只下载你有权保存的内容。",
      "ar-SA": "لا. يُعرض البث المحمي بـ DRM والبث المباشر ثم يُرفضان. نزّل فقط ما لك الحق في الاحتفاظ به."
    },
    "faq.firefox.q": {
      "en-US": "Does it work in Firefox or Safari?",
      "zh-CN": "它支持 Firefox 或 Safari 吗？",
      "ar-SA": "هل يعمل على Firefox أو Safari؟"
    },
    "faq.firefox.a": {
      "en-US": "Not yet. It needs a Chromium browser, version 114 or newer.",
      "zh-CN": "暂不支持。它需要 Chromium 内核浏览器，114 或更新版本。",
      "ar-SA": "ليس بعد. يحتاج متصفح Chromium بالإصدار 114 أو أحدث."
    },
    "cta.title": {
      "en-US": "Open the panel in one click.",
      "zh-CN": "一键打开面板。",
      "ar-SA": "افتح اللوحة بنقرة واحدة."
    },
    "cta.text": {
      "en-US": "Free, open source, and made for the browser that you already use.",
      "zh-CN": "免费、开源，为你正在使用的浏览器而生。",
      "ar-SA": "مجاني ومفتوح المصدر ومصنوع للمتصفح الذي تستخدمه."
    }
  }
};
