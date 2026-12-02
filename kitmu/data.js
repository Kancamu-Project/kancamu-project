export default {
  "name": {
    "en-US": "Kit{highlight} — the UI kit of the apps",
    "zh-CN": "Kit{highlight} — 各应用的界面组件库",
    "ar-SA": "Kit{highlight} — عدة واجهات التطبيقات"
  },
  "brandColor": "#1782db",
  "sectionOrder": [
    "guide",
    "layout",
    "display",
    "actions",
    "navigation",
    "forms",
    "overlays",
    "chat",
    "helpers",
    "popups"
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
    "logo": {
      "en-US": "Kit<span class=\"highlight\">{highlight}</span>",
      "zh-CN": "Kit<span class=\"highlight\">{highlight}</span>",
      "ar-SA": "Kit<span class=\"highlight\">{highlight}</span>"
    },
    "copyright": {
      "en-US": "© {brand}",
      "zh-CN": "© {brand}",
      "ar-SA": "© {brand}"
    },
    "account": {
      "en-US": "Account",
      "zh-CN": "账户",
      "ar-SA": "الحساب"
    },
    "close": {
      "en-US": "Close",
      "zh-CN": "关闭",
      "ar-SA": "إغلاق"
    },
    "theme": {
      "en-US": "Theme",
      "zh-CN": "主题",
      "ar-SA": "المظهر"
    },
    "menu": {
      "en-US": "Sections",
      "zh-CN": "栏目",
      "ar-SA": "الأقسام"
    },
    "section.popups": {
      "en-US": "Popups",
      "zh-CN": "弹出内容",
      "ar-SA": "النوافذ المنبثقة"
    },
    "popups.hint": {
      "en-US": "Everything that pops up is in assets/js/shared.js, and its look is in shared.css: an app never makes a popup of its own, and never uses alert, confirm, or prompt. The kind is a colour with a meaning: green is good (success), blue is neutral (info), yellow is careful (warning), and red is bad or sensitive (error, or a deletion). A dialog takes text, title, ok, cancel, value, and kind; a toast takes kind, duration (0 stays until it is closed), and progress. Press Try to see each one.",
      "zh-CN": "所有弹出内容都在 assets/js/shared.js 中，样式在 shared.css 中：应用不得自行制作弹出内容，也不得使用 alert、confirm 或 prompt。类型（kind）是带含义的颜色：绿色表示好事（success），蓝色表示中性（info），黄色表示小心（warning），红色表示负面或敏感（error，或删除）。对话框可用 text、title、ok、cancel、value 和 kind；轻提示可用 kind、duration（0 表示保持到关闭）和 progress。点击“试一试”查看效果。",
      "ar-SA": "كل ما يظهر فوق الصفحة موجود في assets/js/shared.js وشكله في shared.css: لا ينشئ أي تطبيق نافذة منبثقة خاصة به ولا يستخدم alert أو confirm أو prompt. النوع (kind) لون له معنى: الأخضر للشيء الجيد (success) والأزرق للمحايد (info) والأصفر للحذر (warning) والأحمر للسلبي أو الحساس (error أو الحذف). يقبل مربع الحوار text وtitle وok وcancel وvalue وkind؛ ويقبل الإشعار القصير kind وduration (القيمة 0 تبقيه حتى يُغلق) وprogress. اضغط «جرّب» لترى كل واحد."
    },
    "popups.try": {
      "en-US": "Try",
      "zh-CN": "试一试",
      "ar-SA": "جرّب"
    },
    "popups.toast.title": {
      "en-US": "Toast (success)",
      "zh-CN": "轻提示（成功）",
      "ar-SA": "إشعار قصير (نجاح)"
    },
    "popups.toast.text": {
      "en-US": "A short note at the bottom of the page, with a green border: something good happened. It goes away by itself after a few seconds. This is the default kind.",
      "zh-CN": "页面底部的简短提示，绿色边框：发生了好事。几秒后自动消失。这是默认类型。",
      "ar-SA": "ملاحظة قصيرة أسفل الصفحة بحدّ أخضر: حدث أمر جيد. تختفي من تلقاء نفسها بعد ثوانٍ. هذا هو النوع الافتراضي."
    },
    "popups.toastError.title": {
      "en-US": "Toast (error)",
      "zh-CN": "轻提示（错误）",
      "ar-SA": "إشعار قصير (خطأ)"
    },
    "popups.toastError.text": {
      "en-US": "A red border: something bad or sensitive happened, like a failure. It stays longer.",
      "zh-CN": "红色边框：发生了负面或敏感的事，例如失败。停留时间更长。",
      "ar-SA": "حدّ أحمر: حدث أمر سيئ أو حساس مثل الفشل. يبقى مدة أطول."
    },
    "popups.toastHold.title": {
      "en-US": "Toast that stays",
      "zh-CN": "持续显示的轻提示",
      "ar-SA": "إشعار يبقى"
    },
    "popups.toastHold.text": {
      "en-US": "With duration: 0 it stays until close() is called, and set() changes its text. Use it while something is being done.",
      "zh-CN": "使用 duration: 0 时它会一直显示，直到调用 close()；set() 可修改文字。用于正在进行的操作。",
      "ar-SA": "مع duration: 0 يبقى حتى يُستدعى close()، ويغيّر set() نصه. استخدمه أثناء تنفيذ أمر ما."
    },
    "popups.toastProgress.title": {
      "en-US": "Toast with progress",
      "zh-CN": "带进度的轻提示",
      "ar-SA": "إشعار مع تقدّم"
    },
    "popups.toastProgress.text": {
      "en-US": "With progress (from 0 to 1) it has a bar, and set(text, progress) moves it. It is blue (info) unless you give another kind. Use it for an upload.",
      "zh-CN": "设置 progress（0 到 1）后会显示进度条，用 set(文字, 进度) 更新。除非指定其他类型，否则为蓝色（信息）。用于上传。",
      "ar-SA": "مع progress (من 0 إلى 1) يظهر شريط، ويحرّكه set(النص، التقدّم). يكون أزرق (معلومة) ما لم تحدد نوعا آخر. استخدمه للرفع."
    },
    "popups.tell.title": {
      "en-US": "Dialog (message)",
      "zh-CN": "对话框（消息）",
      "ar-SA": "حوار (رسالة)"
    },
    "popups.tell.text": {
      "en-US": "A dialog with one button. The code goes on after the user has read it.",
      "zh-CN": "只有一个按钮的对话框。用户读完后代码继续执行。",
      "ar-SA": "مربع حوار بزر واحد. يتابع الكود بعد أن يقرأ المستخدم الرسالة."
    },
    "popups.ask.title": {
      "en-US": "Alert Dialog (question)",
      "zh-CN": "警告对话框（提问）",
      "ar-SA": "حوار تنبيه (سؤال)"
    },
    "popups.ask.text": {
      "en-US": "A dialog with two buttons. It gives true when the user confirms and false when not. ok and cancel change the texts of the buttons, kind colours the border (red for a deletion), and code shows a command or a piece of code in a block that the user can select.",
      "zh-CN": "带两个按钮的对话框。用户确认返回 true，否则返回 false。ok 和 cancel 可修改按钮文字，kind 决定边框颜色（删除用红色），code 会在对话框中显示可选中的命令或代码。",
      "ar-SA": "مربع حوار بزرين. يعطي true عندما يؤكد المستخدم وfalse عندما لا يؤكد. يغيّر ok وcancel نصَّي الزرين، ويلوّن kind الحدّ (الأحمر للحذف)، ويعرض code أمرًا أو مقطع كود في كتلة يمكن للمستخدم تحديدها."
    },
    "popups.askText.title": {
      "en-US": "Question with a text",
      "zh-CN": "需要输入文字的提问",
      "ar-SA": "سؤال بنص"
    },
    "popups.askText.text": {
      "en-US": "With value it asks for a text, starting from value. It gives the text, or null when the user cancels.",
      "zh-CN": "使用 value 时会要求输入文字，初始内容为 value。返回输入的文字，用户取消时返回 null。",
      "ar-SA": "مع value يطلب نصا يبدأ من value. يعطي النص، أو null عندما يلغي المستخدم."
    },
    "demo.copied": {
      "en-US": "Copied.",
      "zh-CN": "已复制。",
      "ar-SA": "تم النسخ."
    },
    "demo.failed": {
      "en-US": "Something failed.",
      "zh-CN": "出错了。",
      "ar-SA": "حدث خطأ ما."
    },
    "demo.working": {
      "en-US": "Working...",
      "zh-CN": "处理中……",
      "ar-SA": "جارٍ العمل..."
    },
    "demo.stillWorking": {
      "en-US": "Still working...",
      "zh-CN": "仍在处理……",
      "ar-SA": "ما زال العمل جاريا..."
    },
    "demo.uploading": {
      "en-US": "Uploading {done} of {total}",
      "zh-CN": "正在上传 {done} / {total}",
      "ar-SA": "رفع {done} من {total}"
    },
    "demo.saved": {
      "en-US": "Saved.",
      "zh-CN": "已保存。",
      "ar-SA": "تم الحفظ."
    },
    "demo.question": {
      "en-US": "Delete this chat?",
      "zh-CN": "删除此对话？",
      "ar-SA": "حذف هذه المحادثة؟"
    },
    "demo.delete": {
      "en-US": "Delete",
      "zh-CN": "删除",
      "ar-SA": "حذف"
    },
    "demo.name": {
      "en-US": "Chat name:",
      "zh-CN": "对话名称：",
      "ar-SA": "اسم المحادثة:"
    },
    "demo.oldName": {
      "en-US": "Old name",
      "zh-CN": "旧名称",
      "ar-SA": "الاسم القديم"
    },
    "demo.answer": {
      "en-US": "Answer: {answer}",
      "zh-CN": "回答：{answer}",
      "ar-SA": "الإجابة: {answer}"
    },
    "popups.toastInfo.title": {
      "en-US": "Toast (info)",
      "zh-CN": "轻提示（信息）",
      "ar-SA": "إشعار قصير (معلومة)"
    },
    "popups.toastInfo.text": {
      "en-US": "A blue border: neutral news, neither good nor bad.",
      "zh-CN": "蓝色边框：中性的消息，无所谓好坏。",
      "ar-SA": "حدّ أزرق: خبر محايد، ليس جيدا ولا سيئا."
    },
    "popups.toastWarning.title": {
      "en-US": "Toast (warning)",
      "zh-CN": "轻提示（警告）",
      "ar-SA": "إشعار قصير (تحذير)"
    },
    "popups.toastWarning.text": {
      "en-US": "A yellow border: be careful, something is not as it should be. It stays longer.",
      "zh-CN": "黄色边框：请注意，情况不太对。停留时间更长。",
      "ar-SA": "حدّ أصفر: احذر، هناك أمر ليس كما ينبغي. يبقى مدة أطول."
    },
    "demo.syncing": {
      "en-US": "Syncing in the background.",
      "zh-CN": "正在后台同步。",
      "ar-SA": "تتم المزامنة في الخلفية."
    },
    "demo.skipped": {
      "en-US": "Some files were skipped.",
      "zh-CN": "部分文件已被跳过。",
      "ar-SA": "تم تخطي بعض الملفات."
    },
    "section.helpers": {
      "en-US": "Helpers",
      "zh-CN": "辅助脚本",
      "ar-SA": "الدوال المساعدة"
    },
    "helpers.hint": {
      "en-US": "The small functions that every app wrote again, made once in assets/js/shared.js: components.element, icon, formatSize, extensionOf, status, drawer, and download.",
      "zh-CN": "各应用原本重复编写的小函数，现在在 assets/js/shared.js 中只写一次：components.element、icon、formatSize、extensionOf、status、drawer 和 download。",
      "ar-SA": "الدوال الصغيرة التي كانت كل التطبيقات تكتبها من جديد صُنعت مرة واحدة في assets/js/shared.js: components.element وicon وformatSize وextensionOf وstatus وdrawer وdownload."
    },
    "helpers.element.title": {
      "en-US": "Elements and icons",
      "zh-CN": "元素与图标",
      "ar-SA": "العناصر والأيقونات"
    },
    "helpers.element.text": {
      "en-US": "An element with a class and a text in one line, and an icon element.",
      "zh-CN": "一行代码创建带类和文字的元素，以及图标元素。",
      "ar-SA": "عنصر بصنف ونص في سطر واحد، وعنصر أيقونة."
    },
    "helpers.format.title": {
      "en-US": "Sizes and extensions",
      "zh-CN": "大小与扩展名",
      "ar-SA": "الأحجام والامتدادات"
    },
    "helpers.format.text": {
      "en-US": "A size in bytes as text in the numbers of the language of the page, and the extension of a file name.",
      "zh-CN": "以页面语言的数字格式把字节数转为文字，以及文件名的扩展名。",
      "ar-SA": "حجم بالبايت كنص بأرقام لغة الصفحة، وامتداد اسم الملف."
    },
    "helpers.status.title": {
      "en-US": "Status line",
      "zh-CN": "状态行",
      "ar-SA": "سطر الحالة"
    },
    "helpers.status.text": {
      "en-US": "The function that writes in the hint line of the footer (what the page tells about itself). A notice is not written there: it is a popup.",
      "zh-CN": "写入页脚提示行的函数（页面对自身的说明）。通知不写在这里，而是弹出内容。",
      "ar-SA": "الدالة التي تكتب في سطر التلميح في التذييل (ما تقوله الصفحة عن نفسها). الإشعار لا يُكتب هناك، بل هو نافذة منبثقة."
    },
    "helpers.drawer.title": {
      "en-US": "Sidebar drawer",
      "zh-CN": "侧栏抽屉",
      "ar-SA": "درج الشريط الجانبي"
    },
    "helpers.drawer.text": {
      "en-US": "The sidebar that opens over the main on a narrow screen with the menu button. Escape closes it and gives the focus back.",
      "zh-CN": "窄屏时通过菜单按钮在主区域上方打开的侧栏。按 Escape 关闭并归还焦点。",
      "ar-SA": "الشريط الجانبي الذي يفتحه زر القائمة فوق المحتوى في الشاشة الضيقة. يغلقه Escape ويعيد التركيز."
    },
    "helpers.download.title": {
      "en-US": "Download",
      "zh-CN": "下载",
      "ar-SA": "التنزيل"
    },
    "helpers.download.text": {
      "en-US": "Saves a text or a Blob as a file.",
      "zh-CN": "把文本或 Blob 保存为文件。",
      "ar-SA": "يحفظ نصا أو Blob كملف."
    },
    "helpers.result": {
      "en-US": "Result",
      "zh-CN": "结果",
      "ar-SA": "النتيجة"
    },
    "helpers.expand.title": {
      "en-US": "Expandable part",
      "zh-CN": "可展开部分",
      "ar-SA": "جزء قابل للتوسيع"
    },
    "helpers.expand.text": {
      "en-US": "Wires the button to its body: a click opens or closes it, and aria-expanded follows. With open: false it starts closed.",
      "zh-CN": "把按钮与其内容关联：点击即展开或收起，aria-expanded 随之更新。设置 open: false 时初始为收起。",
      "ar-SA": "يربط الزر بمحتواه: النقر يفتحه أو يغلقه ويتبعه aria-expanded. مع open: false يبدأ مغلقا."
    },
    "components.page.text": {
      "en-US": "The header, the sidebar, the main, and the footer directly in the body, with #popups. The header, the sidebar, and the footer are the tags kit-header, kit-sidebar, and kit-footer: they build the logo, the buttons of the header, the list of the sidebar, and the copyright, so they are the same in every app. On a narrow screen the sidebar is hidden and the menu button opens it. The main has the border.",
      "zh-CN": "页眉、侧栏、主区域和页脚直接放在 body 中，另有 #popups。页眉、侧栏和页脚是标签 kit-header、kit-sidebar 和 kit-footer：它们生成标志、页眉按钮、侧栏列表和版权信息，因此各应用完全一致。窄屏时侧栏隐藏，由菜单按钮打开。主区域有边框。",
      "ar-SA": "الترويسة والشريط الجانبي والمحتوى والتذييل مباشرة في body مع #popups. والترويسة والشريط الجانبي والتذييل هي الوسوم kit-header وkit-sidebar وkit-footer: تبني الشعار وأزرار الترويسة وقائمة الشريط الجانبي وحقوق النشر، فتكون واحدة في كل تطبيق. في الشاشة الضيقة يُخفى الشريط الجانبي ويفتحه زر القائمة. المحتوى له حدّ."
    },
    "components.pageSimple.text": {
      "en-US": "The header, the main, and the footer. The main has no border of its own: the parts inside it have theirs.",
      "zh-CN": "页眉、主区域和页脚。主区域自身没有边框，其中的各部分有各自的边框。",
      "ar-SA": "الترويسة والمحتوى والتذييل. ليس للمحتوى حدّ خاص به، فالأجزاء داخله لها حدودها."
    },
    "components.button.text": {
      "en-US": "Plain, primary, ghost, danger (red, for what deletes), with an icon, an icon only (square), and disabled. Primary has the colour --highlight: the colour of the app, or white when the app sets it so. The label stays on one line.",
      "zh-CN": "普通、主要、幽灵、危险（红色，用于删除操作）、带图标、仅图标（方形）和禁用。主要按钮使用 --highlight 颜色：默认是应用颜色，应用也可设为白色。文字保持单行。",
      "ar-SA": "عادي ورئيسي وشبحي وخطر (أحمر لما يحذف) ومع أيقونة وبأيقونة فقط (مربع) ومعطّل. الرئيسي بلون --highlight: لون التطبيق أو الأبيض إذا حدّده التطبيق. يبقى النص في سطر واحد."
    },
    "components.inputGroup.text": {
      "en-US": "An input with the search icon at its start, as the tag kit-search: input-id is the id of the input, and the placeholder and the label can be translated (data-i18n-placeholder, data-i18n-label). It fills the free width of its row.",
      "zh-CN": "起始处带搜索图标的输入框，用标签 kit-search：input-id 是输入框的 id，占位文字和标签可翻译（data-i18n-placeholder、data-i18n-label）。占满所在行的剩余宽度。",
      "ar-SA": "حقل إدخال بأيقونة البحث في بدايته، بالوسم kit-search: input-id هو معرّف الحقل، ويمكن ترجمة النص البديل والتسمية (data-i18n-placeholder وdata-i18n-label). يملأ العرض الحر لصفّه."
    },
    "components.progress.text": {
      "en-US": "The width of .progress-fill is the progress. Its colour is the colour of the app.",
      "zh-CN": ".progress-fill 的宽度就是进度，颜色为应用颜色。",
      "ar-SA": "عرض .progress-fill هو التقدم، ولونه لون التطبيق."
    },
    "components.toggleGroup.text": {
      "en-US": "Buttons side by side where one is on (class on, the same name as the open item of the sidebar), like the list and grid views.",
      "zh-CN": "并排的按钮，其中一个处于开启状态（类 on），例如列表和网格视图。",
      "ar-SA": "أزرار متجاورة يكون أحدها مفعّلا (الصنف on) مثل عرض القائمة والشبكة."
    },
    "components.collapsible.text": {
      "en-US": "A button with a title and an arrow, and a body that opens and closes, as the tag kit-collapsible: heading is the title, and open starts it open. The settings use it.",
      "zh-CN": "带标题和箭头的按钮，以及可展开收起的内容，用标签 kit-collapsible：heading 是标题，open 表示初始展开。设置页面使用它。",
      "ar-SA": "زر بعنوان وسهم، ومحتوى يُفتح ويُغلق، بالوسم kit-collapsible: heading هو العنوان وopen يبدؤه مفتوحا. تستخدمه صفحة الإعدادات."
    },
    "components.empty.text": {
      "en-US": "What a list shows when it has nothing: an icon, a title, a line to say what to do, and a button.",
      "zh-CN": "列表为空时显示的内容：图标、标题、说明该怎么做的一行文字，以及一个按钮。",
      "ar-SA": "ما تعرضه القائمة عندما تكون فارغة: أيقونة وعنوان وسطر يبيّن ما يجب فعله وزر."
    },
    "section.layout": {
      "en-US": "Layout",
      "zh-CN": "布局",
      "ar-SA": "التخطيط"
    },
    "section.display": {
      "en-US": "Display",
      "zh-CN": "显示",
      "ar-SA": "العرض"
    },
    "section.actions": {
      "en-US": "Actions",
      "zh-CN": "操作",
      "ar-SA": "الإجراءات"
    },
    "section.forms": {
      "en-US": "Forms",
      "zh-CN": "表单",
      "ar-SA": "النماذج"
    },
    "layout.hint": {
      "en-US": "How the page is laid out and divided: the page with its sidebar, the page without one, the separator, and the empty state.",
      "zh-CN": "页面的布局与分隔：带侧栏的页面、无侧栏的页面、分隔线和空状态。",
      "ar-SA": "كيف تُرتَّب الصفحة وتُقسَّم: الصفحة بشريط جانبي وبدونه والفاصل والحالة الفارغة."
    },
    "display.hint": {
      "en-US": "What shows something to the user: alerts, badges, keys, the spinner, the skeleton, and the progress bar.",
      "zh-CN": "向用户展示信息的内容：警告、徽章、按键、加载图标、骨架屏和进度条。",
      "ar-SA": "ما يعرض شيئا للمستخدم: التنبيهات والشارات والمفاتيح والمؤشر الدوّار والهيكل الوهمي وشريط التقدم."
    },
    "actions.hint": {
      "en-US": "What the user presses: the buttons, the groups of buttons, the toggles, and the parts that open and close.",
      "zh-CN": "用户可以点按的内容：按钮、按钮组、切换按钮，以及可展开收起的部分。",
      "ar-SA": "ما يضغط عليه المستخدم: الأزرار ومجموعات الأزرار والمفاتيح التبديلية والأجزاء التي تُفتح وتُغلق."
    },
    "forms.hint": {
      "en-US": "What the user fills: labels, fields, inputs, the search box, the text area, the select, and the switch.",
      "zh-CN": "用户填写的内容：标签、字段、输入框、搜索框、多行文本框、选择框和开关。",
      "ar-SA": "ما يملؤه المستخدم: التسميات والحقول والإدخال ومربع البحث ومنطقة النص والقائمة والمفتاح."
    },
    "components.separator.text": {
      "en-US": "A line that divides, horizontal or vertical (class vertical).",
      "zh-CN": "用于分隔的线，水平或垂直（类 vertical）。",
      "ar-SA": "خط يفصل، أفقي أو عمودي (الصنف vertical)."
    },
    "components.alert.text": {
      "en-US": "A message that stays in the page: an icon, a title, and a text. Its colour is its kind (success, info, warning, error), as in the popups.",
      "zh-CN": "留在页面中的消息：图标、标题和文字。颜色表示类型（success、info、warning、error），与弹出内容一致。",
      "ar-SA": "رسالة تبقى في الصفحة: أيقونة وعنوان ونص. لونها هو نوعها (success وinfo وwarning وerror) كما في النوافذ المنبثقة."
    },
    "components.badge.text": {
      "en-US": "A short label with a colour (the same kinds as the alert).",
      "zh-CN": "带颜色的简短标签（类型与警告相同）。",
      "ar-SA": "تسمية قصيرة بلون (الأنواع نفسها كما في التنبيه)."
    },
    "components.kbd.text": {
      "en-US": "A key of the keyboard, for a shortcut.",
      "zh-CN": "键盘按键，用于表示快捷键。",
      "ar-SA": "مفتاح من لوحة المفاتيح، للاختصارات."
    },
    "components.spinner.text": {
      "en-US": "Something is being done, and nobody knows for how long.",
      "zh-CN": "正在处理中，但不知道要多久。",
      "ar-SA": "هناك أمر قيد التنفيذ ولا أحد يعرف كم سيستغرق."
    },
    "components.skeleton.text": {
      "en-US": "A block that stands where the content will be, while it loads. Its size is given by the app.",
      "zh-CN": "内容加载时占位的色块，大小由各应用决定。",
      "ar-SA": "كتلة تقف مكان المحتوى أثناء تحميله. يحدد التطبيق حجمها."
    },
    "components.buttonGroup.text": {
      "en-US": "Buttons side by side, joined into one.",
      "zh-CN": "并排连接成一体的按钮。",
      "ar-SA": "أزرار متجاورة متصلة معا."
    },
    "components.toggle.text": {
      "en-US": "A button that stays pressed: the class on and aria-pressed show it.",
      "zh-CN": "保持按下状态的按钮：用类 on 和 aria-pressed 表示。",
      "ar-SA": "زر يبقى مضغوطا: يبيّن ذلك الصنف on وaria-pressed."
    },
    "components.accordion.text": {
      "en-US": "Several expandable parts, one under the other.",
      "zh-CN": "多个上下排列的可展开部分。",
      "ar-SA": "عدة أجزاء قابلة للتوسيع، واحد تحت الآخر."
    },
    "components.label.text": {
      "en-US": "The name of a control, in bold.",
      "zh-CN": "控件的名称，以粗体显示。",
      "ar-SA": "اسم عنصر التحكم، بخط غامق."
    },
    "components.field.text": {
      "en-US": "A label, a control, and a hint under it, as the tag kit-field. The label is tied to the control by itself.",
      "zh-CN": "标签、控件，以及其下的提示，用标签 kit-field。标签会自动与控件关联。",
      "ar-SA": "تسمية وعنصر تحكم وتلميح تحته، بالوسم kit-field. وتُربط التسمية بعنصر التحكم تلقائيا."
    },
    "components.input.text": {
      "en-US": "A text input: the height, the line, and the padding come from assets/css/shared.css.",
      "zh-CN": "文本输入框：高度、线条和内边距来自 assets/css/shared.css。",
      "ar-SA": "حقل نص: الارتفاع والخط والحشو من assets/css/shared.css."
    },
    "components.textarea.text": {
      "en-US": "A text input of several lines.",
      "zh-CN": "多行文本输入框。",
      "ar-SA": "حقل نص من عدة أسطر."
    },
    "components.nativeSelect.text": {
      "en-US": "The tag select: it looks like a button and opens the menu of the kit, not the list of the browser. An app writes the select as always (its options, its value, the event change) and changes nothing else: every select of a page gets the menu, also the ones that are made later. data-native on a select keeps the list of the browser.",
      "zh-CN": "标签 select：外观像按钮，打开的是组件库的菜单，而不是浏览器的列表。应用照常编写 select（选项、值、change 事件），无需其他改动：页面上的每个 select 都会使用该菜单，包括之后创建的。在 select 上加 data-native 则保留浏览器的列表。",
      "ar-SA": "الوسم select: يبدو كزر ويفتح قائمة العدة لا قائمة المتصفح. يكتب التطبيق الـ select كالمعتاد (خياراته وقيمته وحدث change) دون أي تغيير آخر: كل select في الصفحة يأخذ القائمة، وكذلك ما يُنشأ لاحقا. والسمة data-native على select تُبقي قائمة المتصفح."
    },
    "components.switch.text": {
      "en-US": "A checkbox that looks like a switch (class switch). It takes the colour of the app when it is on.",
      "zh-CN": "外观为开关的复选框（类 switch）。开启时使用应用颜色。",
      "ar-SA": "مربع اختيار يشبه المفتاح (الصنف switch). يأخذ لون التطبيق عند التشغيل."
    },
    "components.preview": {
      "en-US": "Preview",
      "zh-CN": "预览",
      "ar-SA": "معاينة"
    },
    "components.code": {
      "en-US": "Code",
      "zh-CN": "代码",
      "ar-SA": "الكود"
    },
    "section.navigation": {
      "en-US": "Navigation",
      "zh-CN": "导航",
      "ar-SA": "التنقل"
    },
    "navigation.hint": {
      "en-US": "Where the user is and where to go: the path, the tabs, and the pages.",
      "zh-CN": "用户所在位置及可去之处：路径、标签页和页码。",
      "ar-SA": "أين المستخدم وإلى أين يذهب: المسار والتبويبات والصفحات."
    },
    "components.card.text": {
      "en-US": "A box with a header (a title and a description), a content, and a footer.",
      "zh-CN": "带页眉（标题和说明）、内容和页脚的盒子。",
      "ar-SA": "صندوق بترويسة (عنوان ووصف) ومحتوى وتذييل."
    },
    "components.avatar.text": {
      "en-US": "The image of a person, or the letters of the name. Large is the class large.",
      "zh-CN": "人物的图片，或名字的字母。大号使用类 large。",
      "ar-SA": "صورة شخص أو حروف الاسم. الحجم الكبير هو الصنف large."
    },
    "components.codeBlock.text": {
      "en-US": "Code in a box that scrolls sideways. Put dir=\"ltr\" on it: code is always read left to right.",
      "zh-CN": "可横向滚动的代码框。请加上 dir=\"ltr\"：代码始终从左向右阅读。",
      "ar-SA": "شيفرة في صندوق يتمرر أفقيا. ضع عليه dir=\"ltr\": تُقرأ الشيفرة دائما من اليسار إلى اليمين."
    },
    "components.table.text": {
      "en-US": "Rows and columns of data. The titles of the columns are small capitals.",
      "zh-CN": "数据的行与列。列标题为小号大写字母。",
      "ar-SA": "صفوف وأعمدة من البيانات. عناوين الأعمدة بحروف كبيرة صغيرة."
    },
    "components.item.text": {
      "en-US": "A row with an image, a title with a description, and an action.",
      "zh-CN": "包含图片、标题与说明以及操作的一行。",
      "ar-SA": "صف بصورة وعنوان ووصف وإجراء."
    },
    "components.checkbox.text": {
      "en-US": "A square that is filled with the colour of the app when it is on (an input with the class checkbox).",
      "zh-CN": "开启时填充应用颜色的方框（类为 checkbox 的 input）。",
      "ar-SA": "مربع يمتلئ بلون التطبيق عند التشغيل (حقل إدخال بالصنف checkbox)."
    },
    "components.radioGroup.text": {
      "en-US": "Several circles of which one is on (inputs with the class radio and the same name).",
      "zh-CN": "多个圆圈，其中一个处于开启状态（类为 radio 且 name 相同的 input）。",
      "ar-SA": "عدة دوائر يكون أحدها مفعّلا (حقول إدخال بالصنف radio والاسم نفسه)."
    },
    "components.breadcrumb.text": {
      "en-US": "Where the user is, as a path. Write the parts one after the other in the tag kit-breadcrumbs: it puts the separators, and the last part is the page that is open, in bold. It follows when a script adds or takes away a part.",
      "zh-CN": "以路径显示用户所在位置。在标签 kit-breadcrumbs 中依次写出各部分：它会加上分隔符，最后一部分是当前页，加粗显示。脚本增删某一部分时它会跟随更新。",
      "ar-SA": "أين المستخدم، كمسار. اكتب الأجزاء واحدا بعد الآخر داخل الوسم kit-breadcrumbs: يضع الفواصل، والجزء الأخير هو الصفحة المفتوحة بخط غامق. ويتبع عندما يضيف سكربت جزءا أو يحذفه."
    },
    "components.tabs.text": {
      "en-US": "Buttons side by side, with a line under the one that is on. The tag kit-tabs keeps which one is on (value) and says when it changes: the event change, with the value in detail.",
      "zh-CN": "并排的按钮，处于开启状态的按钮下方有一条线。标签 kit-tabs 记住哪个按钮开启（value），变化时触发 change 事件，值在 detail 中。",
      "ar-SA": "أزرار متجاورة، وتحت المفعّل منها خط. الوسم kit-tabs يحتفظ بالمفعّل (value) ويعلن عند تغيّره: الحدث change والقيمة في detail."
    },
    "components.pagination.text": {
      "en-US": "The pages as buttons: the current one is on, with Previous and Next at the ends. The tag kit-pagination takes pages and page, shortens a long list with …, and says when the page changes: the event change.",
      "zh-CN": "以按钮显示页码：当前页处于开启状态，两端为“上一页”和“下一页”。标签 kit-pagination 接受 pages 和 page，页数多时用 … 缩短，页码变化时触发 change 事件。",
      "ar-SA": "الصفحات كأزرار: الحالية مفعّلة، والسابق والتالي في الطرفين. الوسم kit-pagination يأخذ pages وpage ويختصر القائمة الطويلة بـ … ويعلن عند تغيّر الصفحة: الحدث change."
    },
    "section.overlays": {
      "en-US": "Overlays",
      "zh-CN": "浮层",
      "ar-SA": "الطبقات العائمة"
    },
    "overlays.hint": {
      "en-US": "What opens over the page: menus, popovers, tooltips, and cards. The sheet, the drawer, the command, and the dialogs are in Popups.",
      "zh-CN": "在页面上方展开的内容：菜单、气泡框、提示和卡片。侧边面板、抽屉、命令面板和对话框在“弹出内容”中。",
      "ar-SA": "ما يُفتح فوق الصفحة: القوائم والنوافذ الصغيرة والتلميحات والبطاقات. اللوحة الجانبية والدرج والأوامر والحوارات في «النوافذ المنبثقة»."
    },
    "components.dropdownMenu.text": {
      "en-US": "A menu under a button: components.menu with anchor and items (label, icon, danger, hint, checked, onSelect, or a separator). Arrows move, Escape closes, a second click on the button closes too.",
      "zh-CN": "按钮下方的菜单：components.menu，参数为 anchor 和 items（label、icon、danger、hint、checked、onSelect 或分隔线）。方向键移动，Esc 关闭，再次点击按钮也会关闭。",
      "ar-SA": "قائمة تحت زر: components.menu مع anchor وitems (label وicon وdanger وhint وchecked وonSelect أو فاصل). الأسهم تتحرك وEscape يغلق والنقر الثاني على الزر يغلق أيضا."
    },
    "components.contextMenu.text": {
      "en-US": "The same menu at the point of a click (point instead of anchor), for the right button.",
      "zh-CN": "同样的菜单，出现在点击位置（用 point 代替 anchor），用于右键。",
      "ar-SA": "القائمة نفسها عند نقطة النقر (point بدل anchor)، للزر الأيمن."
    },
    "components.popover.text": {
      "en-US": "A panel with anything in it, under a button: components.popover with anchor and content.",
      "zh-CN": "按钮下方可放任意内容的面板：components.popover，参数为 anchor 和 content。",
      "ar-SA": "لوحة بأي محتوى تحت زر: components.popover مع anchor وcontent."
    },
    "components.tooltip.text": {
      "en-US": "A short text above an element when it is pointed or has the focus: only the attribute data-tooltip.",
      "zh-CN": "元素被指向或获得焦点时显示在其上方的简短文字：只需属性 data-tooltip。",
      "ar-SA": "نص قصير فوق العنصر عند تأشيره أو تركيزه: يكفي الخاصية data-tooltip."
    },
    "components.hoverCard.text": {
      "en-US": "A card that shows when its trigger is pointed or has the focus. No script.",
      "zh-CN": "触发元素被指向或获得焦点时显示的卡片，无需脚本。",
      "ar-SA": "بطاقة تظهر عند تأشير المشغّل أو تركيزه. بلا شيفرة."
    },
    "components.menubar.text": {
      "en-US": "A row of buttons, each one opens a menu.",
      "zh-CN": "一排按钮，每个按钮打开一个菜单。",
      "ar-SA": "صف من الأزرار، كل زر يفتح قائمة."
    },
    "components.navigationMenu.text": {
      "en-US": "A row of buttons, each one opens a panel with links.",
      "zh-CN": "一排按钮，每个按钮打开一个带链接的面板。",
      "ar-SA": "صف من الأزرار، كل زر يفتح لوحة بروابط."
    },
    "popups.sheet.title": {
      "en-US": "Sheet",
      "zh-CN": "侧边面板",
      "ar-SA": "لوحة جانبية"
    },
    "popups.sheet.text": {
      "en-US": "A panel at an edge of the page: side is start, end, top, or bottom. It has a title and a close button, and shows a text or a node.",
      "zh-CN": "页面边缘的面板：side 可为 start、end、top 或 bottom。包含标题和关闭按钮，可显示文字或节点。",
      "ar-SA": "لوحة عند حافة الصفحة: side هو start أو end أو top أو bottom. فيها عنوان وزر إغلاق وتعرض نصا أو عقدة."
    },
    "popups.drawer.title": {
      "en-US": "Drawer",
      "zh-CN": "抽屉",
      "ar-SA": "درج"
    },
    "popups.drawer.text": {
      "en-US": "A sheet at the bottom of the page (side: \"bottom\"), the way it is used on a phone.",
      "zh-CN": "位于页面底部的面板（side: \"bottom\"），适合手机使用。",
      "ar-SA": "لوحة جانبية في أسفل الصفحة (side: \"bottom\")، كما تُستخدم في الهاتف."
    },
    "popups.command.title": {
      "en-US": "Command",
      "zh-CN": "命令面板",
      "ar-SA": "لوحة الأوامر"
    },
    "popups.command.text": {
      "en-US": "A search with a list under it. Typing filters, the arrows move, Enter picks. It gives the value of the item, or null.",
      "zh-CN": "带列表的搜索框。输入即筛选，方向键移动，回车选择。返回所选项的 value，取消则返回 null。",
      "ar-SA": "بحث وتحته قائمة. الكتابة تصفّي والأسهم تتحرك وEnter يختار. يعطي قيمة العنصر أو null."
    },
    "demo.sheetTitle": {
      "en-US": "Edit profile",
      "zh-CN": "编辑资料",
      "ar-SA": "تعديل الملف الشخصي"
    },
    "demo.sheetText": {
      "en-US": "Change your name and image here.",
      "zh-CN": "在这里修改名称和头像。",
      "ar-SA": "غيّر اسمك وصورتك هنا."
    },
    "demo.drawerTitle": {
      "en-US": "Filters",
      "zh-CN": "筛选",
      "ar-SA": "عوامل التصفية"
    },
    "demo.drawerText": {
      "en-US": "Pick what to show.",
      "zh-CN": "选择要显示的内容。",
      "ar-SA": "اختر ما تريد عرضه."
    },
    "demo.open": {
      "en-US": "Open",
      "zh-CN": "打开",
      "ar-SA": "فتح"
    },
    "demo.save": {
      "en-US": "Save",
      "zh-CN": "保存",
      "ar-SA": "حفظ"
    },
    "section.chat": {
      "en-US": "Chat",
      "zh-CN": "聊天",
      "ar-SA": "المحادثة"
    },
    "chat.hint": {
      "en-US": "What a conversation with an assistant is made of: the message, the bubble, the marker, the trace of its steps, the attachment, the scroller, and the questionnaire.",
      "zh-CN": "与助手对话的组成部分：消息、气泡、标记、步骤轨迹、附件、滚动容器和问卷。",
      "ar-SA": "ما تتكوّن منه المحادثة مع مساعد: الرسالة والفقاعة والعلامة وأثر خطواته والمرفق وحاوية التمرير والاستبيان."
    },
    "components.aspectRatio.text": {
      "en-US": "A box with a ratio: the variable --ratio, 16 / 9 when it is not given.",
      "zh-CN": "具有固定宽高比的盒子：变量 --ratio，未设置时为 16 / 9。",
      "ar-SA": "صندوق بنسبة عرض إلى ارتفاع: المتغير --ratio، و16 / 9 إن لم يُحدد."
    },
    "components.scrollArea.text": {
      "en-US": "A box that scrolls, with a thin bar.",
      "zh-CN": "带细滚动条的可滚动盒子。",
      "ar-SA": "صندوق يتمرر بشريط رفيع."
    },
    "components.resizable.text": {
      "en-US": "Panels with a handle between them: it moves with the pointer and with the arrows (components.resizable). The class vertical stacks them.",
      "zh-CN": "面板之间有拖动手柄：可用指针和方向键移动（components.resizable）。类 vertical 使其上下排列。",
      "ar-SA": "لوحات بينها مقبض: يتحرك بالمؤشر وبالأسهم (components.resizable). الصنف vertical يرصّها عموديا."
    },
    "components.typography.text": {
      "en-US": "The text of an article: titles, paragraphs, quotes, lists, and code.",
      "zh-CN": "文章的文字样式：标题、段落、引用、列表和代码。",
      "ar-SA": "نص مقال: العناوين والفقرات والاقتباسات والقوائم والشيفرة."
    },
    "components.direction.text": {
      "en-US": "Everything follows the dir attribute (rtl or ltr), so an app works in Arabic with no other change. Press Flip to see it.",
      "zh-CN": "所有内容都遵循 dir 属性（rtl 或 ltr），因此应用无需其他改动即可支持阿拉伯语。点击 Flip 查看。",
      "ar-SA": "كل شيء يتبع الخاصية dir (rtl أو ltr)، فيعمل التطبيق بالعربية دون تغيير آخر. اضغط Flip لترى."
    },
    "components.slider.text": {
      "en-US": "A range input in the colour of the app.",
      "zh-CN": "使用应用颜色的滑块输入。",
      "ar-SA": "مؤشر نطاق بلون التطبيق."
    },
    "components.inputOtp.text": {
      "en-US": "One input for each character of a code. Typing moves on, Backspace goes back, and a pasted code fills them all (components.otp).",
      "zh-CN": "验证码的每个字符一个输入框。输入后自动前进，退格后退，粘贴的验证码会填满全部（components.otp）。",
      "ar-SA": "حقل لكل حرف من الرمز. الكتابة تنتقل للتالي والمسح يرجع واللصق يملأها كلها (components.otp)."
    },
    "components.select.text": {
      "en-US": "A button that shows the value and opens a menu of the options (components.select). The native one is Native Select.",
      "zh-CN": "显示当前值并打开选项菜单的按钮（components.select）。浏览器自带的是 Native Select。",
      "ar-SA": "زر يعرض القيمة ويفتح قائمة بالخيارات (components.select). القائمة الأصلية هي Native Select."
    },
    "components.combobox.text": {
      "en-US": "An input with a list of suggestions that follows what is typed: autocomplete.attach (assets/js/shared.js).",
      "zh-CN": "带建议列表的输入框，列表随输入变化：autocomplete.attach（assets/js/shared.js）。",
      "ar-SA": "حقل إدخال مع قائمة اقتراحات تتبع ما يُكتب: autocomplete.attach (assets/js/shared.js)."
    },
    "components.calendar.text": {
      "en-US": "A month of days, in the language of the page (components.calendar). A click picks a day.",
      "zh-CN": "以页面语言显示的月历（components.calendar）。点击选择日期。",
      "ar-SA": "شهر من الأيام بلغة الصفحة (components.calendar). النقر يختار يوما."
    },
    "components.datePicker.text": {
      "en-US": "A button that opens a calendar in a popover and shows the date that is picked.",
      "zh-CN": "打开气泡日历并显示所选日期的按钮。",
      "ar-SA": "زر يفتح تقويما في نافذة صغيرة ويعرض التاريخ المختار."
    },
    "components.chart.text": {
      "en-US": "Bars or a line, drawn in svg in the colour of the app (components.chart).",
      "zh-CN": "用应用颜色绘制的 svg 柱状图或折线图（components.chart）。",
      "ar-SA": "أعمدة أو خط مرسوم بـ svg بلون التطبيق (components.chart)."
    },
    "components.dataTable.text": {
      "en-US": "A table with a filter, a sort on each column, and pages (components.dataTable).",
      "zh-CN": "带筛选、按列排序和分页的表格（components.dataTable）。",
      "ar-SA": "جدول بتصفية وفرز لكل عمود وصفحات (components.dataTable)."
    },
    "components.carousel.text": {
      "en-US": "Items side by side that snap, with the buttons that move them (components.carousel).",
      "zh-CN": "并排吸附的内容项，以及移动它们的按钮（components.carousel）。",
      "ar-SA": "عناصر متجاورة تتوقف عند كل واحد، مع أزرار تحرّكها (components.carousel)."
    },
    "components.message.text": {
      "en-US": "A row with an avatar, and a content with a header, a bubble, and a footer. The class end is the row of the one who writes.",
      "zh-CN": "包含头像的一行，内容含页眉、气泡和页脚。类 end 表示发送者所在一行。",
      "ar-SA": "صف بصورة رمزية ومحتوى فيه ترويسة وفقاعة وتذييل. الصنف end هو صف من يكتب."
    },
    "components.bubble.text": {
      "en-US": "The surface of a message: framed, filled, or ghost (no frame). It takes up to 80% of the width.",
      "zh-CN": "消息的载体：带边框、填充或幽灵（无边框）。最多占宽度的 80%。",
      "ar-SA": "سطح الرسالة: بإطار أو مملوء أو شبحي (بلا إطار). يأخذ حتى 80% من العرض."
    },
    "components.marker.text": {
      "en-US": "A note in a conversation, as the tag kit-marker: inline, with a line under it (variant border), or a label between two lines (variant separator). With status it shows a spinner, and shimmer lights the text.",
      "zh-CN": "对话中的一条注记，用标签 kit-marker：行内、下方带线（variant border），或两条线之间的标签（variant separator）。加 status 显示加载图标，shimmer 使文字闪烁。",
      "ar-SA": "ملاحظة في المحادثة، بالوسم kit-marker: مضمّنة أو بخط تحتها (variant border) أو تسمية بين خطين (variant separator). مع status يظهر مؤشر دوّار، وshimmer يُلمّع النص."
    },
    "components.trace.text": {
      "en-US": "The steps of an agent, one line each, as the tag kit-trace-line: an icon, a heading, and a description. What is written inside it is the detail, and the line opens to show it. The status is running (shimmer) or error.",
      "zh-CN": "智能体的步骤，每步一行，用标签 kit-trace-line：图标、标题和说明。写在标签里的内容是详情，点击该行展开。状态可为 running（闪烁）或 error。",
      "ar-SA": "خطوات وكيل، سطر لكل خطوة، بالوسم kit-trace-line: أيقونة وعنوان ووصف. ما يُكتب بداخله هو التفصيل، ويُفتح السطر لعرضه. الحالة running (لمعان) أو error."
    },
    "components.attachment.text": {
      "en-US": "A file or an image with its name and its size, and actions. Several of them are a row that scrolls (attachment-group).",
      "zh-CN": "带名称和大小以及操作的文件或图片。多个附件排成可滚动的一行（attachment-group）。",
      "ar-SA": "ملف أو صورة باسمه وحجمه وإجراءات. عدة مرفقات تكوّن صفا يتمرر (attachment-group)."
    },
    "components.messageScroller.text": {
      "en-US": "The box of a conversation: follow() keeps the end in view only while the reader is at the end (components.scroller).",
      "zh-CN": "对话的容器：follow() 只在读者位于末尾时保持末尾可见（components.scroller）。",
      "ar-SA": "صندوق المحادثة: follow() يُبقي النهاية ظاهرة فقط ما دام القارئ عند النهاية (components.scroller)."
    },
    "components.questionnaire.text": {
      "en-US": "Questions one after another, with choices (single or multiple), an optional free answer, and skip for the ones that are not required (components.questionnaire).",
      "zh-CN": "逐题回答，含选项（单选或多选）、可选的自由回答，非必答题可跳过（components.questionnaire）。",
      "ar-SA": "أسئلة واحدا تلو الآخر، بخيارات (واحد أو متعدد) وإجابة حرة اختيارية وتخطٍّ لما ليس إلزاميا (components.questionnaire)."
    },
    "section.guide": {
      "en-US": "How to use",
      "zh-CN": "使用方法",
      "ar-SA": "طريقة الاستخدام"
    },
    "guide.hint": {
      "en-US": "How an app uses Kitmu, from the first line of its page to a new component. Each step has the code to copy.",
      "zh-CN": "应用如何使用 Kitmu：从页面的第一行到新增组件。每一步都附有可复制的代码。",
      "ar-SA": "كيف يستخدم التطبيق Kitmu، من أول سطر في صفحته إلى مكوّن جديد. كل خطوة معها الشيفرة للنسخ."
    },
    "guide.files.title": {
      "en-US": "1. Load the files",
      "zh-CN": "1. 加载文件",
      "ar-SA": "1. تحميل الملفات"
    },
    "guide.files.text": {
      "en-US": "Every file is in the head, in this order: the style (shared.css, then the layout.css of the app), then shared.js (type=\"module\" with blocking=\"render\", because its parts theme and icons must run before the page is shown), and app.js last, also a module. The body of an app that is a page with a header, a main, and a footer has class=\"page\" (the part page of shared.css is only for it); the main website has its own page.",
      "zh-CN": "所有文件都放在 head 中，顺序如下：样式（shared.css，然后是应用自己的 layout.css），接着是 shared.js（type=\"module\" 并带 blocking=\"render\"，因为它的 theme 和 icons 部分必须在页面显示前运行），最后是同为模块的 app.js。有页眉、主区域和页脚的应用，其 body 带有 class=\"page\"（shared.css 的 page 部分只用于它）；主网站有自己的页面。",
      "ar-SA": "كل الملفات في head بهذا الترتيب: النمط (shared.css ثم layout.css الخاص بالتطبيق)، ثم shared.js (type=\"module\" مع blocking=\"render\" لأن جزأيه theme وicons يجب أن يعملا قبل ظهور الصفحة)، وأخيرا app.js وهو وحدة أيضا. عنصر body في التطبيق ذي الترويسة والمحتوى والتذييل له class=\"page\" (جزء page من shared.css له وحده)؛ وللتطبيق الرئيسي صفحته الخاصة."
    },
    "guide.page.title": {
      "en-US": "2. Make the page",
      "zh-CN": "2. 制作页面",
      "ar-SA": "2. بناء الصفحة"
    },
    "guide.page.text": {
      "en-US": "The body has the header, the main, and the footer (and the sidebar when there is one) directly in it, none of them wrapped, and the popups element at the end. The header, the sidebar, and the footer are tags: kit-header builds the logo and the buttons (theme, account, menu), kit-sidebar builds the list and keeps what you give it with slot=\"before\" or slot=\"after\", and kit-footer builds the status line and the copyright. Write only the content of the main; the ids and the classes are the same in every app, so shared.css does the rest, on a wide screen and on a narrow one.",
      "zh-CN": "body 里直接放页眉、主区域和页脚（有侧栏时再加侧栏），都不再包裹，末尾是 popups 元素。页眉、侧栏和页脚都是标签：kit-header 生成标志和按钮（主题、账户、菜单），kit-sidebar 生成列表并保留你用 slot=\"before\" 或 slot=\"after\" 放入的内容，kit-footer 生成状态行和版权信息。只需写主区域的内容；每个应用的 id 和类名都相同，所以 shared.css 会处理其余部分，宽屏和窄屏都一样。",
      "ar-SA": "يحتوي body مباشرة على الترويسة والمحتوى والتذييل (والشريط الجانبي إن وُجد) بلا تغليف، وعنصر popups في النهاية. والترويسة والشريط الجانبي والتذييل وسوم: kit-header يبني الشعار والأزرار (المظهر والحساب والقائمة)، وkit-sidebar يبني القائمة ويحتفظ بما تعطيه بـ slot=\"before\" أو slot=\"after\"، وkit-footer يبني سطر الحالة وحقوق النشر. اكتب محتوى المحتوى الرئيسي فقط؛ المعرّفات والأصناف نفسها في كل تطبيق، فيتولى shared.css الباقي، في الشاشة الواسعة والضيقة."
    },
    "guide.components.title": {
      "en-US": "3. Use the components",
      "zh-CN": "3. 使用组件",
      "ar-SA": "3. استخدام المكوّنات"
    },
    "guide.components.text": {
      "en-US": "Find the component in the sections of this app and press Code. A component with one part is a class on an element: copy that line, and when the style changes, every app changes with it. A component with several parts is one tag, kit-alert and the like: write the tag, and its parts are built from assets/js/shared.js, so nothing is copied again when the component changes. A text of a tag can be translated with data-i18n-heading and the like. A component that is made by script (the menu, the calendar, the data table) is called from shared.js.",
      "zh-CN": "在本应用的各个分类中找到组件并点击“代码”。只有一个部分的组件是元素上的一个类：复制那一行，样式变化时所有应用随之变化。由多个部分组成的组件是一个标签，如 kit-alert：写下标签，各部分由 assets/js/shared.js 生成，组件变化时无需重新复制。标签的文字可用 data-i18n-heading 等翻译。由脚本生成的组件（菜单、日历、数据表）由 shared.js 调用。",
      "ar-SA": "ابحث عن المكوّن في أقسام هذا التطبيق واضغط «الكود». المكوّن ذو الجزء الواحد صنف على عنصر: انسخ ذلك السطر، وعندما يتغير النمط يتغير معه كل تطبيق. والمكوّن ذو الأجزاء المتعددة وسم واحد مثل kit-alert: اكتب الوسم فتُبنى أجزاؤه من assets/js/shared.js، فلا يُنسخ شيء من جديد عند تغير المكوّن. ويمكن ترجمة نص الوسم بـ data-i18n-heading ونحوه. والمكوّن الذي يُنشأ بسكربت (القائمة والتقويم وجدول البيانات) يُستدعى من shared.js."
    },
    "guide.colour.title": {
      "en-US": "4. The colour and the logo",
      "zh-CN": "4. 颜色与标志",
      "ar-SA": "4. اللون والشعار"
    },
    "guide.colour.text": {
      "en-US": "The colour of an app is written once, as brandColor in its data.js, and the page takes it as --brand. Everything that is highlighted (the primary button, the item that is on, a checked box) has that colour. An app whose buttons are white says so with one line. The logo is the favicon of the app, and its path is the one thing an app writes for the template.",
      "zh-CN": "应用颜色只在其 data.js 中以 brandColor 写一次，页面将其作为 --brand。所有高亮内容（主要按钮、选中项、勾选框）都使用该颜色。按钮为白色的应用只需一行声明。标志就是应用的 favicon，其路径是应用为模板写的唯一内容。",
      "ar-SA": "يُكتب لون التطبيق مرة واحدة، كـ brandColor في data.js، وتأخذه الصفحة كـ --brand. كل ما يُميَّز (الزر الرئيسي والعنصر المفعّل ومربع الاختيار) بهذا اللون. والتطبيق ذو الأزرار البيضاء يقول ذلك بسطر واحد. الشعار هو favicon التطبيق، ومساره هو الشيء الوحيد الذي يكتبه التطبيق للقالب."
    },
    "guide.icons.title": {
      "en-US": "5. Icons",
      "zh-CN": "5. 图标",
      "ar-SA": "5. الأيقونات"
    },
    "guide.icons.text": {
      "en-US": "An icon is the class icon plus icon-<name>, with the name of a file of assets/icons (Assetmu lists them all). It takes the colour of the text. From a script, components.icon(name) makes the same element. Do not use emoji.",
      "zh-CN": "图标是类 icon 加 icon-<名称>，名称为 assets/icons 中的文件名（Assetmu 列出了全部）。它使用文字的颜色。在脚本中，components.icon(名称) 会生成同样的元素。不要使用表情符号。",
      "ar-SA": "الأيقونة هي الصنف icon مع icon-<الاسم>، باسم ملف من assets/icons (يسردها Assetmu كلها). تأخذ لون النص. ومن سكربت يصنع components.icon(الاسم) العنصر نفسه. لا تستخدم الرموز التعبيرية."
    },
    "guide.scripts.title": {
      "en-US": "6. Messages, questions, and helpers",
      "zh-CN": "6. 消息、提问与辅助函数",
      "ar-SA": "6. الرسائل والأسئلة والدوال المساعدة"
    },
    "guide.scripts.text": {
      "en-US": "An app never makes a message box, a toast, or a menu of its own, and never uses alert, confirm, or prompt: popups.toast, popups.ask, popups.tell, popups.sheet, and popups.command are in Popups, and the helpers (menu, popover, status line, drawer, download, and more) are in Helpers.",
      "zh-CN": "应用不得自行制作消息框、轻提示或菜单，也不得使用 alert、confirm 或 prompt：popups.toast、popups.ask、popups.tell、popups.sheet 和 popups.command 在“弹出内容”中，辅助函数（菜单、气泡框、状态行、抽屉、下载等）在“辅助脚本”中。",
      "ar-SA": "لا ينشئ التطبيق صندوق رسالة أو إشعارا قصيرا أو قائمة خاصة به، ولا يستخدم alert أو confirm أو prompt: popups.toast وpopups.ask وpopups.tell وpopups.sheet وpopups.command في «النوافذ المنبثقة»، والدوال المساعدة (القائمة والنافذة الصغيرة وسطر الحالة والدرج والتنزيل وغيرها) في «الدوال المساعدة»."
    },
    "guide.rules.title": {
      "en-US": "7. What the layout.css of an app has",
      "zh-CN": "7. 应用的 layout.css 应包含什么",
      "ar-SA": "7. ما يحتويه layout.css الخاص بالتطبيق"
    },
    "guide.rules.text": {
      "en-US": "Only what is its own: the content of its main, and nothing that a template already has. What touches another element is square. A control that does not change its size has a set width, a multiple of the height. The same thing has the same name in every app. When two apps need the same new thing, it is made once here, not copied from one app to the other. The RULES.md of the project has the full list.",
      "zh-CN": "只写属于自己的内容：主区域里的内容，以及模板中没有的部分。相互紧挨的元素是方角。尺寸不变的控件有固定宽度，为高度的倍数。同一事物在每个应用中名称相同。两个应用需要同一个新东西时，在这里只做一次，不要从一个应用复制到另一个。完整列表见项目的 RULES.md。",
      "ar-SA": "فقط ما يخصه: محتوى المحتوى الرئيسي، وليس فيه شيء موجود في القوالب. ما يلامس عنصرا آخر يكون مربع الزوايا. العنصر الذي لا يتغير حجمه له عرض محدد مضاعف للارتفاع. الشيء نفسه له الاسم نفسه في كل تطبيق. وعندما يحتاج تطبيقان الشيء الجديد نفسه يُصنع مرة واحدة هنا، لا يُنسخ من تطبيق إلى آخر. القائمة الكاملة في RULES.md للمشروع."
    },
    "guide.add.title": {
      "en-US": "8. Add a component to Kitmu",
      "zh-CN": "8. 向 Kitmu 添加组件",
      "ar-SA": "8. إضافة مكوّن إلى Kitmu"
    },
    "guide.add.text": {
      "en-US": "Write its style in assets/css/shared.css (and its helper, if it has one, in assets/js/shared.js), then add its item to kitmu/data.js: a name, a group, the height of its demo, the HTML (and the script), and its text in every language. It shows here with Preview and Code, and the app that needs it uses it from there.",
      "zh-CN": "把样式写入 assets/css/shared.css（如有辅助函数，写入 assets/js/shared.js），然后在 kitmu/data.js 中添加条目：名称、分组、演示高度、HTML（以及脚本），以及各语言的文字。它会在这里以“预览”和“代码”显示，需要它的应用直接从这里使用。",
      "ar-SA": "اكتب نمطه في assets/css/shared.css (ودالته المساعدة، إن وُجدت، في assets/js/shared.js)، ثم أضف عنصره إلى kitmu/data.js: اسما ومجموعة وارتفاع العرض التوضيحي وHTML (والسكربت) ونصه بكل اللغات. يظهر هنا مع «معاينة» و«الكود»، ويستخدمه التطبيق الذي يحتاجه من هنا."
    },
    "components.tag": {
      "en-US": "A component of several parts is one tag, kit-…: it builds its parts from assets/js/shared.js, so when the component changes, every app changes with it and nothing is copied again. Put what goes in a part in a child with slot=\"footer\", \"actions\", and so on. From a script: components.make(name, attributes, children).",
      "zh-CN": "由多个部分组成的组件是一个标签 kit-…：它的各部分由 assets/js/shared.js 生成，因此组件变化时，所有应用随之变化，无需重新复制。放入某个部分的内容写成带 slot=\"footer\"、\"actions\" 等的子元素。在脚本中：components.make(名称, 属性, 子元素)。",
      "ar-SA": "المكوّن ذو الأجزاء المتعددة وسم واحد kit-…: يبني أجزاءه من assets/js/shared.js، فعندما يتغير المكوّن يتغير معه كل تطبيق دون نسخ جديد. ما يدخل في جزء يُكتب كابن بالخاصية slot=\"footer\" أو \"actions\" وهكذا. ومن سكربت: components.make(الاسم، الخصائص، الأبناء)."
    },
    "helpers.make.title": {
      "en-US": "Components as tags",
      "zh-CN": "以标签使用组件",
      "ar-SA": "المكوّنات كوسوم"
    },
    "helpers.make.text": {
      "en-US": "Makes the same element as the tag kit-… from a script. The attributes of the tag are also properties of the element: change one and the parts follow.",
      "zh-CN": "在脚本中生成与标签 kit-… 相同的元素。标签的属性同时也是元素的属性：修改其中一个，各部分随之更新。",
      "ar-SA": "يصنع من سكربت العنصر نفسه الذي يصنعه الوسم kit-…. وخصائص الوسم هي أيضا خصائص للعنصر: غيّر واحدة فتتبعها الأجزاء."
    },
    "search": {
      "en-US": "Search the kit",
      "zh-CN": "搜索组件库",
      "ar-SA": "ابحث في العدة"
    },
    "reset": {
      "en-US": "Reset",
      "zh-CN": "重置",
      "ar-SA": "إعادة تعيين"
    },
    "noResults": {
      "en-US": "Nothing found.",
      "zh-CN": "未找到内容。",
      "ar-SA": "لم يتم العثور على شيء."
    },
    "all": {
      "en-US": "All",
      "zh-CN": "全部",
      "ar-SA": "الكل"
    },
    "section.components": {
      "en-US": "Components",
      "zh-CN": "组件",
      "ar-SA": "المكوّنات"
    },
    "tag": {
      "en-US": "Tag",
      "zh-CN": "标签",
      "ar-SA": "الوسم"
    },
    "section.pages": {
      "en-US": "Pages",
      "zh-CN": "页面",
      "ar-SA": "الصفحات"
    },
    "pages.hint": {
      "en-US": "A page is made of the parts of the page (the header, the sidebar, the main, and the footer), so it is not one component of the list. These are the two pages that an app starts from: with a sidebar, and without one.",
      "zh-CN": "页面由页面部件（页眉、侧边栏、主体和页脚）组成，因此它不是列表中的单个组件。这里是应用的两种起点页面：有侧边栏的和没有侧边栏的。",
      "ar-SA": "الصفحة مكوّنة من أجزاء الصفحة (الترويسة والشريط الجانبي والمحتوى والتذييل)، لذلك ليست مكوّنا واحدا في القائمة. هاتان هما الصفحتان اللتان يبدأ منهما التطبيق: بشريط جانبي وبدونه."
    }
  },
  "helpers": [
    {
      "id": "element",
      "code": "const card = components.element(\"div\", \"card\", \"Text\");\ncard.append(components.icon(\"trash\"));"
    },
    {
      "id": "format",
      "code": "components.formatSize(1536000);   // \"1.5 MB\"\ncomponents.extensionOf(\"Image.PNG\");   // \"png\""
    },
    {
      "id": "status",
      "code": "const say = components.status(document.getElementById(\"status\"));\nsay(\"Choose a file.\");"
    },
    {
      "id": "url",
      "code": "const folder = urlState.get(\"path\");   // \"Images/Cats\", or \"\" when it is not in the address\nurlState.set({ path: \"Images\", view: \"\", q: \"cat\" });   // \"\" takes a parameter away"
    },
    {
      "id": "drawer",
      "code": "const menu = components.drawer({\n  sidebar: document.getElementById(\"sidebar\"),\n  button: document.getElementById(\"menu-button\"),\n});\nmenu.set(false);"
    },
    {
      "id": "download",
      "code": "components.download(\"notes.txt\", \"Hello\", \"text/plain\");\ncomponents.download(\"image.png\", blob);"
    },
    {
      "id": "expand",
      "code": "components.expand({\n  toggle: document.getElementById(\"code-toggle\"),\n  body: document.getElementById(\"code-body\"),\n  open: false,\n});"
    },
    {
      "id": "make",
      "code": "const alert = components.make(\"alert\", { kind: \"error\", heading: \"Failed\" }, [\"The file could not be uploaded.\"]);\ndocument.body.append(alert);\nalert.heading = \"Failed again\";   // the attributes are properties: the parts follow"
    }
  ],
  "popups": [
    {
      "id": "toast",
      "code": "popups.toast(\"Copied.\");"
    },
    {
      "id": "toastInfo",
      "code": "popups.toast(\"Syncing in the background.\", { kind: \"info\" });"
    },
    {
      "id": "toastWarning",
      "code": "popups.toast(\"Some files were skipped.\", { kind: \"warning\" });"
    },
    {
      "id": "toastError",
      "code": "popups.toast(\"Something failed.\", { kind: \"error\" });"
    },
    {
      "id": "toastHold",
      "code": "const note = popups.toast(\"Working...\", { kind: \"info\", duration: 0 });\nnote.set(\"Still working...\");\nnote.close();"
    },
    {
      "id": "toastProgress",
      "code": "const bar = popups.toast(\"Uploading 0 of 9\", { duration: 0, progress: 0 });\nbar.set(\"Uploading 3 of 9\", 3 / 9);\nbar.close();"
    },
    {
      "id": "tell",
      "code": "await popups.tell({ text: \"Saved.\" });"
    },
    {
      "id": "ask",
      "code": "if (await popups.ask({ text: \"Delete this chat?\", ok: \"Delete\", kind: \"error\" })) {\n  // the user confirmed\n}"
    },
    {
      "id": "askText",
      "code": "const name = await popups.ask({ text: \"Chat name:\", value: \"Old name\" });\n// the text, or null when the user cancels"
    },
    {
      "id": "sheet",
      "code": "await popups.sheet({ title: \"Edit profile\", text: \"Change your name and image here.\", side: \"end\" });"
    },
    {
      "id": "drawer",
      "code": "await popups.sheet({ title: \"Filters\", text: \"Pick what to show.\", side: \"bottom\" });"
    },
    {
      "id": "command",
      "code": "const value = await popups.command({\n  items: [\n    { label: \"Open\", hint: \"Ctrl O\", value: \"open\" },\n    { label: \"Save\", hint: \"Ctrl S\", value: \"save\" },\n  ],\n});\n// the value of the item that is picked, or null"
    }
  ],
  "items": [
    {
      "id": "separator",
      "name": "Separator",
      "height": 130,
      "html": "<div style=\"display: flex; flex-direction: column; gap: var(--gap-small)\">\n  <span>Above</span>\n  <hr class=\"separator\">\n  <span>Below</span>\n</div>\n<div style=\"display: flex; flex-wrap: wrap; align-items: center; gap: var(--gap-small)\">\n  <span>One</span>\n  <hr class=\"separator vertical\" style=\"height: var(--height)\">\n  <span>Two</span>\n</div>",
      "tags": [
        "layout",
        "class"
      ]
    },
    {
      "id": "empty",
      "name": "Empty",
      "height": 300,
      "html": "<kit-empty icon=\"folder\" heading=\"Nothing here yet\" text=\"Say in one line what to do to fill it.\">\n  <button slot=\"action\" class=\"primary\" type=\"button\"><span>Start</span></button>\n</kit-empty>",
      "tags": [
        "layout",
        "tag",
        "feedback",
        "container"
      ]
    },
    {
      "id": "card",
      "name": "Card",
      "height": 250,
      "html": "<kit-card heading=\"Title\" description=\"A short description.\">\n  The content of the card.\n  <button slot=\"footer\" class=\"primary\" type=\"button\"><span>Save</span></button>\n  <button slot=\"footer\" type=\"button\"><span>Cancel</span></button>\n</kit-card>",
      "tags": [
        "layout",
        "tag",
        "container"
      ]
    },
    {
      "id": "aspectRatio",
      "name": "Aspect Ratio",
      "height": 200,
      "html": "<div class=\"aspect-ratio\" style=\"--ratio: 16 / 9; max-width: 20rem; display: flex; align-items: center; justify-content: center\">16 / 9</div>",
      "tags": [
        "layout",
        "class",
        "media"
      ]
    },
    {
      "id": "scrollArea",
      "name": "Scroll Area",
      "height": 190,
      "html": "<div class=\"scroll-area\" style=\"height: 8rem; padding: var(--padding-medium); border: var(--border-width) solid var(--border); border-radius: var(--border-radius-medium)\">\n  <p>Line 1 of the text.</p>\n  <p>Line 2 of the text.</p>\n  <p>Line 3 of the text.</p>\n  <p>Line 4 of the text.</p>\n  <p>Line 5 of the text.</p>\n  <p>Line 6 of the text.</p>\n  <p>Line 7 of the text.</p>\n  <p>Line 8 of the text.</p>\n  <p>Line 9 of the text.</p>\n  <p>Line 10 of the text.</p>\n  <p>Line 11 of the text.</p>\n  <p>Line 12 of the text.</p>\n  <p>Line 13 of the text.</p>\n  <p>Line 14 of the text.</p>\n</div>",
      "tags": [
        "layout",
        "class",
        "container"
      ]
    },
    {
      "id": "resizable",
      "name": "Resizable",
      "height": 200,
      "html": "<div id=\"split\" class=\"resizable\" style=\"height: 9rem\">\n  <div class=\"resizable-panel\" style=\"width: 50%; flex: none\">One</div>\n  <div class=\"resizable-handle\"></div>\n  <div class=\"resizable-panel\" style=\"flex: 1\">Two</div>\n</div>",
      "script": "components.resizable(document.getElementById(\"split\"));",
      "tags": [
        "layout",
        "script",
        "container"
      ]
    },
    {
      "id": "typography",
      "name": "Typography",
      "height": 330,
      "html": "<div class=\"typography\">\n  <h1>The title</h1>\n  <p>A paragraph of text, with <code>code</code> in it.</p>\n  <h2>A heading</h2>\n  <blockquote>A quote.</blockquote>\n  <ul><li>One</li><li>Two</li></ul>\n</div>",
      "tags": [
        "layout",
        "class",
        "text"
      ]
    },
    {
      "id": "direction",
      "name": "Direction",
      "height": 230,
      "html": "<div id=\"box\" class=\"card\">\n  <div class=\"card-header\"><span class=\"card-title\">Direction</span><span class=\"card-description\">The text follows the dir attribute.</span></div>\n  <div class=\"card-footer\"><button id=\"flip\" type=\"button\"><span>Flip</span></button></div>\n</div>",
      "script": "document.getElementById(\"flip\").addEventListener(\"click\", () => {\n  const box = document.getElementById(\"box\");\n  box.dir = box.dir === \"rtl\" ? \"ltr\" : \"rtl\";\n});",
      "tags": [
        "layout",
        "script"
      ]
    },
    {
      "id": "alert",
      "name": "Alert",
      "height": 330,
      "html": "<div style=\"display: flex; flex-direction: column; gap: var(--gap-small)\">\n  <kit-alert kind=\"success\" heading=\"Saved\">Your changes are saved.</kit-alert>\n  <kit-alert kind=\"info\" heading=\"Syncing\">The files are synced in the background.</kit-alert>\n  <kit-alert kind=\"warning\" heading=\"Careful\">Some files were skipped.</kit-alert>\n  <kit-alert kind=\"error\" heading=\"Failed\">The file could not be uploaded.</kit-alert>\n</div>",
      "tags": [
        "display",
        "tag",
        "feedback",
        "status"
      ]
    },
    {
      "id": "badge",
      "name": "Badge",
      "height": 70,
      "html": "<div style=\"display: flex; flex-wrap: wrap; align-items: center; gap: var(--gap-small)\">\n  <span class=\"badge\">Default</span>\n  <span class=\"badge success\">Success</span>\n  <span class=\"badge info\">Info</span>\n  <span class=\"badge warning\">Warning</span>\n  <span class=\"badge error\">Error</span>\n</div>",
      "tags": [
        "display",
        "class",
        "feedback",
        "status"
      ]
    },
    {
      "id": "kbd",
      "name": "Kbd",
      "height": 70,
      "html": "<div style=\"display: flex; flex-wrap: wrap; align-items: center; gap: var(--gap-small)\">\n  <kbd class=\"kbd\">Ctrl</kbd> <span>+</span> <kbd class=\"kbd\">K</kbd>\n  <kbd class=\"kbd\">Esc</kbd>\n</div>",
      "tags": [
        "display",
        "class",
        "text"
      ]
    },
    {
      "id": "spinner",
      "name": "Spinner",
      "height": 70,
      "html": "<div style=\"display: flex; flex-wrap: wrap; align-items: center; gap: var(--gap-small)\">\n  <div class=\"spinner\"></div>\n  <span>Loading</span>\n</div>",
      "tags": [
        "display",
        "class",
        "feedback",
        "status",
        "animated"
      ]
    },
    {
      "id": "skeleton",
      "name": "Skeleton",
      "height": 150,
      "html": "<div style=\"display: flex; flex-direction: column; gap: var(--gap-small)\">\n  <div class=\"skeleton\" style=\"height: var(--height); width: 60%\"></div>\n  <div class=\"skeleton\" style=\"height: var(--height)\"></div>\n  <div class=\"skeleton\" style=\"height: var(--height); width: 80%\"></div>\n</div>",
      "tags": [
        "display",
        "class",
        "feedback",
        "status",
        "animated"
      ]
    },
    {
      "id": "progress",
      "name": "Progress",
      "height": 70,
      "html": "<div class=\"progress\"><div class=\"progress-fill\" style=\"width: 45%\"></div></div>",
      "tags": [
        "display",
        "class",
        "feedback",
        "status",
        "animated"
      ]
    },
    {
      "id": "avatar",
      "name": "Avatar",
      "height": 130,
      "html": "<div style=\"display: flex; flex-wrap: wrap; align-items: center; gap: var(--gap-small)\">\n  <span class=\"avatar\">KM</span>\n  <span class=\"avatar large\">AB</span>\n  <span class=\"avatar\" style=\"background-image: url(favicon.png)\"></span>\n</div>",
      "tags": [
        "display",
        "class",
        "media"
      ]
    },
    {
      "id": "codeBlock",
      "name": "Code Block",
      "height": 130,
      "html": "<div class=\"code-block\" dir=\"ltr\"><pre>const total = 1 + 2;\nconsole.log(total);</pre></div>",
      "tags": [
        "display",
        "class",
        "text"
      ]
    },
    {
      "id": "table",
      "name": "Table",
      "height": 190,
      "html": "<table class=\"table\">\n  <thead><tr><th>Name</th><th>Type</th><th>Size</th></tr></thead>\n  <tbody>\n    <tr><td>image.png</td><td>Image</td><td>1.5 MB</td></tr>\n    <tr><td>notes.txt</td><td>Text</td><td>2 KB</td></tr>\n    <tr><td>song.mp3</td><td>Audio</td><td>4.2 MB</td></tr>\n  </tbody>\n</table>",
      "tags": [
        "display",
        "class",
        "data",
        "list"
      ]
    },
    {
      "id": "item",
      "name": "Item",
      "height": 230,
      "html": "<div style=\"display: flex; flex-direction: column; gap: var(--gap-small)\">\n  <kit-item heading=\"Title\" description=\"The description of the item.\">\n    <span slot=\"media\" class=\"avatar\">KM</span>\n    <button slot=\"actions\" type=\"button\"><span>Open</span></button>\n  </kit-item>\n  <kit-item id=\"pressed-item\" role=\"button\" tabindex=\"0\" heading=\"An item that is pressed\" description=\"It looks like a button when the pointer is over it.\">\n    <span slot=\"media\" class=\"avatar\">KM</span>\n  </kit-item>\n</div>",
      "tags": [
        "display",
        "tag",
        "container",
        "list"
      ],
      "script": "const pressed = document.getElementById(\"pressed-item\");\nconst open = () => popups.toast(\"Pressed\");\npressed.addEventListener(\"click\", open);\npressed.addEventListener(\"keydown\", (event) => { if (event.key === \"Enter\" || event.key === \" \") { event.preventDefault(); open(); } });"
    },
    {
      "id": "chart",
      "name": "Chart",
      "height": 450,
      "html": "<div id=\"charts\" style=\"display: flex; flex-direction: column; gap: var(--gap-large); max-width: 24rem\"></div>",
      "script": "const data = [{ label: \"Mon\", value: 3 }, { label: \"Tue\", value: 7 }, { label: \"Wed\", value: 5 }, { label: \"Thu\", value: 9 }, { label: \"Fri\", value: 6 }];\ndocument.getElementById(\"charts\").append(\n  components.chart({ type: \"bar\", data }),\n  components.chart({ type: \"line\", data }),\n);",
      "tags": [
        "display",
        "script",
        "data",
        "media"
      ]
    },
    {
      "id": "dataTable",
      "name": "Data Table",
      "height": 400,
      "html": "<div id=\"files\"></div>",
      "script": "const rows = [\n  { name: \"image.png\", type: \"Image\", size: \"1.5 MB\" },\n  { name: \"notes.txt\", type: \"Text\", size: \"2 KB\" },\n  { name: \"song.mp3\", type: \"Audio\", size: \"4.2 MB\" },\n  { name: \"movie.mp4\", type: \"Video\", size: \"120 MB\" },\n  { name: \"report.pdf\", type: \"PDF\", size: \"800 KB\" },\n  { name: \"logo.svg\", type: \"Image\", size: \"6 KB\" },\n];\ndocument.getElementById(\"files\").append(components.dataTable({\n  columns: [{ key: \"name\", label: \"Name\" }, { key: \"type\", label: \"Type\" }, { key: \"size\", label: \"Size\" }],\n  rows,\n  pageSize: 4,\n}).element);",
      "tags": [
        "display",
        "script",
        "data",
        "list"
      ]
    },
    {
      "id": "carousel",
      "name": "Carousel",
      "height": 230,
      "html": "<div id=\"slides\" class=\"carousel\">\n  <div class=\"carousel-track\">\n    <div class=\"carousel-item card\"><div class=\"card-header\"><span class=\"card-title\">One</span><span class=\"card-description\">The first slide.</span></div></div>\n    <div class=\"carousel-item card\"><div class=\"card-header\"><span class=\"card-title\">Two</span><span class=\"card-description\">The second slide.</span></div></div>\n    <div class=\"carousel-item card\"><div class=\"card-header\"><span class=\"card-title\">Three</span><span class=\"card-description\">The third slide.</span></div></div>\n  </div>\n  <div class=\"carousel-controls\">\n    <button class=\"square\" type=\"button\" data-carousel=\"previous\" aria-label=\"Previous\"><span class=\"icon icon-chevron-left\"></span></button>\n    <button class=\"square\" type=\"button\" data-carousel=\"next\" aria-label=\"Next\"><span class=\"icon icon-chevron-right\"></span></button>\n  </div>\n</div>",
      "script": "components.carousel(document.getElementById(\"slides\"));",
      "tags": [
        "display",
        "script",
        "data",
        "media",
        "list",
        "animated"
      ]
    },
    {
      "id": "button",
      "name": "Button",
      "height": 110,
      "html": "<div style=\"display: flex; flex-wrap: wrap; gap: var(--gap-small)\">\n  <button type=\"button\"><span>Plain</span></button>\n  <button class=\"primary\" type=\"button\"><span>Primary</span></button>\n  <button class=\"ghost\" type=\"button\"><span>Ghost</span></button>\n  <button class=\"danger\" type=\"button\"><span>Danger</span></button>\n  <button type=\"button\"><span class=\"icon icon-download\"></span><span>With icon</span></button>\n  <button class=\"square\" type=\"button\" aria-label=\"Close\"><span class=\"icon icon-close\"></span></button>\n  <button type=\"button\" disabled><span>Disabled</span></button>\n</div>",
      "tags": [
        "actions",
        "class",
        "button"
      ]
    },
    {
      "id": "buttonGroup",
      "name": "Button Group",
      "height": 90,
      "html": "<div class=\"button-group\">\n  <button type=\"button\"><span>Left</span></button>\n  <button type=\"button\"><span>Middle</span></button>\n  <button type=\"button\"><span>Right</span></button>\n</div>",
      "tags": [
        "actions",
        "class",
        "button"
      ]
    },
    {
      "id": "toggle",
      "name": "Toggle",
      "height": 90,
      "html": "<div style=\"display: flex; flex-wrap: wrap; align-items: center; gap: var(--gap-small)\">\n  <button class=\"toggle\" type=\"button\" aria-pressed=\"false\"><span>Bold</span></button>\n  <button class=\"toggle on\" type=\"button\" aria-pressed=\"true\"><span>Italic</span></button>\n</div>",
      "tags": [
        "actions",
        "class",
        "button"
      ]
    },
    {
      "id": "toggleGroup",
      "name": "Toggle Group",
      "height": 90,
      "html": "<div class=\"segmented-control\">\n  <button class=\"on\" type=\"button\" aria-label=\"List\"><span class=\"icon icon-list\"></span></button>\n  <button type=\"button\" aria-label=\"Grid\"><span class=\"icon icon-grid\"></span></button>\n</div>",
      "tags": [
        "actions",
        "class",
        "choice",
        "button"
      ]
    },
    {
      "id": "collapsible",
      "name": "Collapsible",
      "height": 180,
      "html": "<kit-collapsible heading=\"Open part\" open>What is inside the part.</kit-collapsible>",
      "tags": [
        "actions",
        "tag",
        "container"
      ]
    },
    {
      "id": "accordion",
      "name": "Accordion",
      "height": 230,
      "html": "<div style=\"display: flex; flex-direction: column; gap: var(--gap-small)\">\n  <kit-collapsible heading=\"First part\" open>What is inside the first part.</kit-collapsible>\n  <kit-collapsible heading=\"Second part\">What is inside the second part.</kit-collapsible>\n  <kit-collapsible heading=\"Third part\">What is inside the third part.</kit-collapsible>\n</div>",
      "tags": [
        "actions",
        "tag",
        "container"
      ]
    },
    {
      "id": "breadcrumb",
      "name": "Breadcrumb",
      "height": 90,
      "html": "<kit-breadcrumbs>\n  <span role=\"button\" tabindex=\"0\">Home</span>\n  <span role=\"button\" tabindex=\"0\">Folder</span>\n  <span>File</span>\n</kit-breadcrumbs>",
      "tags": [
        "navigation",
        "tag"
      ]
    },
    {
      "id": "tabs",
      "name": "Tabs",
      "height": 100,
      "html": "<kit-tabs value=\"account\">\n  <button value=\"account\"><span>Account</span></button>\n  <button value=\"password\"><span>Password</span></button>\n  <button value=\"billing\"><span>Billing</span></button>\n</kit-tabs>",
      "script": "document.querySelector(\"kit-tabs\").addEventListener(\"change\", (event) => popups.toast(event.detail.value));",
      "tags": [
        "navigation",
        "tag",
        "script",
        "choice"
      ]
    },
    {
      "id": "pagination",
      "name": "Pagination",
      "height": 90,
      "html": "<kit-pagination pages=\"9\" page=\"3\"></kit-pagination>",
      "script": "document.querySelector(\"kit-pagination\").addEventListener(\"change\", (event) => popups.toast(\"Page \" + event.detail.page));",
      "tags": [
        "navigation",
        "tag",
        "script",
        "data"
      ]
    },
    {
      "id": "label",
      "name": "Label",
      "height": 90,
      "html": "<div style=\"display: flex; flex-wrap: wrap; align-items: center; gap: var(--gap-small)\">\n  <label class=\"field-label\" for=\"kit-agree\">Accept the terms</label>\n  <input id=\"kit-agree\" class=\"switch\" type=\"checkbox\">\n</div>",
      "tags": [
        "forms",
        "class",
        "text"
      ]
    },
    {
      "id": "field",
      "name": "Field",
      "height": 160,
      "html": "<kit-field label=\"Email\" hint=\"It is never shared.\">\n  <input type=\"email\" placeholder=\"name@example.com\">\n</kit-field>",
      "tags": [
        "forms",
        "tag",
        "input"
      ]
    },
    {
      "id": "input",
      "name": "Input",
      "height": 90,
      "html": "<input type=\"text\" placeholder=\"Type here\" aria-label=\"Text\">",
      "tags": [
        "forms",
        "class",
        "input"
      ]
    },
    {
      "id": "inputGroup",
      "name": "Input Group",
      "height": 90,
      "html": "<kit-search input-id=\"fruit-search\" placeholder=\"Search\" aria-label=\"Search\"></kit-search>",
      "tags": [
        "forms",
        "tag",
        "input"
      ]
    },
    {
      "id": "textarea",
      "name": "Textarea",
      "height": 130,
      "html": "<textarea rows=\"3\" placeholder=\"Type a message\" aria-label=\"Message\"></textarea>",
      "tags": [
        "forms",
        "class",
        "input"
      ]
    },
    {
      "id": "nativeSelect",
      "name": "Select Tag",
      "height": 90,
      "html": "<select aria-label=\"Fruit\">\n  <option>Apple</option>\n  <option>Banana</option>\n  <option>Cherry</option>\n</select>",
      "tags": [
        "forms",
        "class",
        "input",
        "choice"
      ]
    },
    {
      "id": "switch",
      "name": "Switch",
      "height": 90,
      "html": "<div style=\"display: flex; flex-wrap: wrap; align-items: center; gap: var(--gap-small)\">\n  <input class=\"switch\" type=\"checkbox\" aria-label=\"Off\">\n  <input class=\"switch\" type=\"checkbox\" aria-label=\"On\" checked>\n  <input class=\"switch\" type=\"checkbox\" aria-label=\"Disabled\" disabled>\n</div>",
      "tags": [
        "forms",
        "class",
        "input",
        "choice"
      ]
    },
    {
      "id": "checkbox",
      "name": "Checkbox",
      "height": 90,
      "html": "<div style=\"display: flex; flex-wrap: wrap; align-items: center; gap: var(--gap-small)\">\n  <input class=\"checkbox\" type=\"checkbox\" aria-label=\"Off\">\n  <input class=\"checkbox\" type=\"checkbox\" aria-label=\"On\" checked>\n  <input class=\"checkbox\" type=\"checkbox\" aria-label=\"Disabled\" disabled>\n</div>",
      "tags": [
        "forms",
        "class",
        "input",
        "choice"
      ]
    },
    {
      "id": "radioGroup",
      "name": "Radio Group",
      "height": 130,
      "html": "<div style=\"display: flex; flex-direction: column; gap: var(--gap-small)\">\n  <label style=\"display: flex; align-items: center; gap: var(--gap-small)\"><input class=\"radio\" type=\"radio\" name=\"kit-fruit\" checked> Apple</label>\n  <label style=\"display: flex; align-items: center; gap: var(--gap-small)\"><input class=\"radio\" type=\"radio\" name=\"kit-fruit\"> Banana</label>\n  <label style=\"display: flex; align-items: center; gap: var(--gap-small)\"><input class=\"radio\" type=\"radio\" name=\"kit-fruit\"> Cherry</label>\n</div>",
      "tags": [
        "forms",
        "class",
        "input",
        "choice"
      ]
    },
    {
      "id": "slider",
      "name": "Slider",
      "height": 90,
      "html": "<input class=\"slider\" type=\"range\" min=\"0\" max=\"100\" value=\"40\" aria-label=\"Volume\">",
      "tags": [
        "forms",
        "class",
        "input",
        "choice"
      ]
    },
    {
      "id": "inputOtp",
      "name": "Input OTP",
      "height": 110,
      "html": "<div id=\"code\"></div>",
      "script": "const code = components.otp({ length: 6, onComplete: (value) => popups.toast(value) });\ndocument.getElementById(\"code\").append(code.element);",
      "tags": [
        "forms",
        "script",
        "input"
      ]
    },
    {
      "id": "select",
      "name": "Select",
      "height": 260,
      "html": "<button id=\"fruit\" type=\"button\" style=\"width: calc(var(--height) * 5)\"></button>",
      "script": "components.select({\n  trigger: document.getElementById(\"fruit\"),\n  options: [{ value: \"apple\", label: \"Apple\" }, { value: \"banana\", label: \"Banana\" }, { value: \"cherry\", label: \"Cherry\" }],\n  value: \"banana\",\n  onChange: (value) => popups.toast(value),\n});",
      "tags": [
        "forms",
        "script",
        "input",
        "choice",
        "menu"
      ]
    },
    {
      "id": "combobox",
      "name": "Combobox",
      "height": 260,
      "html": "<label class=\"searchbox\">\n  <span class=\"icon icon-search\"></span>\n  <input id=\"fruit-search\" type=\"search\" placeholder=\"Search a fruit\" aria-label=\"Fruit\">\n</label>",
      "script": "autocomplete.attach(document.getElementById(\"fruit-search\"), {\n  suggestions: () => [\"Apple\", \"Apricot\", \"Banana\", \"Cherry\", \"Grape\"],\n});",
      "tags": [
        "forms",
        "script",
        "input",
        "choice",
        "menu"
      ]
    },
    {
      "id": "calendar",
      "name": "Calendar",
      "height": 420,
      "html": "<div id=\"month\"></div>",
      "script": "const month = components.calendar({ onSelect: (date) => popups.toast(date.toDateString()) });\ndocument.getElementById(\"month\").append(month.element);",
      "tags": [
        "forms",
        "script",
        "data",
        "input",
        "choice"
      ]
    },
    {
      "id": "datePicker",
      "name": "Date Picker",
      "height": 460,
      "html": "<button id=\"pick-date\" type=\"button\" style=\"width: calc(var(--height) * 6)\"><span>Pick a date</span></button>",
      "script": "const button = document.getElementById(\"pick-date\");\nbutton.addEventListener(\"click\", () => {\n  const picker = components.calendar({\n    onSelect: (date) => {\n      button.firstChild.textContent = date.toLocaleDateString();\n      components.closeOverlay();\n    },\n  });\n  components.popover({ anchor: button, content: picker.element });\n});",
      "tags": [
        "forms",
        "script",
        "data",
        "input",
        "choice"
      ]
    },
    {
      "id": "dropdownMenu",
      "name": "Dropdown Menu",
      "height": 300,
      "html": "<div style=\"display: flex; flex-wrap: wrap; align-items: center; gap: var(--gap-small)\">\n  <button id=\"open-menu\" type=\"button\"><span>Open menu</span></button>\n</div>",
      "script": "document.getElementById(\"open-menu\").addEventListener(\"click\", (event) => {\n  components.menu({\n    anchor: event.currentTarget,\n    items: [\n      { label: \"Profile\", icon: \"user\", onSelect: () => popups.toast(\"Profile\") },\n      { label: \"Settings\", icon: \"sliders\", onSelect: () => popups.toast(\"Settings\") },\n      { separator: true },\n      { label: \"Sign out\", icon: \"logout\", danger: true, onSelect: () => popups.toast(\"Signed out\") },\n    ],\n  });\n});",
      "tags": [
        "overlays",
        "script",
        "menu"
      ]
    },
    {
      "id": "contextMenu",
      "name": "Context Menu",
      "height": 300,
      "html": "<div id=\"area\" class=\"card\"><div class=\"card-header\"><span class=\"card-description\">Right-click anywhere in this card.</span></div></div>",
      "script": "document.getElementById(\"area\").addEventListener(\"contextmenu\", (event) => {\n  event.preventDefault();\n  components.menu({\n    point: { x: event.clientX, y: event.clientY },\n    items: [\n      { label: \"Copy\", icon: \"copy\", onSelect: () => popups.toast(\"Copied\") },\n      { label: \"Rename\", icon: \"pencil\" },\n      { separator: true },\n      { label: \"Delete\", icon: \"trash\", danger: true },\n    ],\n  });\n});",
      "tags": [
        "overlays",
        "script",
        "menu"
      ]
    },
    {
      "id": "popover",
      "name": "Popover",
      "height": 260,
      "html": "<div style=\"display: flex; flex-wrap: wrap; align-items: center; gap: var(--gap-small)\">\n  <button id=\"open-popover\" type=\"button\"><span>Open popover</span></button>\n</div>",
      "script": "document.getElementById(\"open-popover\").addEventListener(\"click\", (event) => {\n  components.popover({\n    anchor: event.currentTarget,\n    content: components.element(\"p\", \"\", \"Anything can go in a popover.\"),\n  });\n});",
      "tags": [
        "overlays",
        "script",
        "container"
      ]
    },
    {
      "id": "tooltip",
      "name": "Tooltip",
      "height": 130,
      "html": "<div style=\"padding-top: var(--padding-extra-large)\">\n  <button class=\"square\" type=\"button\" data-tooltip=\"Add to library\" aria-label=\"Add\"><span class=\"icon icon-plus\"></span></button>\n</div>",
      "tags": [
        "overlays",
        "class",
        "hover"
      ]
    },
    {
      "id": "hoverCard",
      "name": "Hover Card",
      "height": 260,
      "html": "<div style=\"display: flex; flex-wrap: wrap; align-items: center; gap: var(--gap-small)\">\n  <span class=\"hover-card\">\n    <button type=\"button\"><span>@kancamu</span></button>\n    <span class=\"hover-card-content\"><span class=\"avatar\">KM</span><strong>Kancamu</strong><span>One account for every app.</span></span>\n  </span>\n</div>",
      "tags": [
        "overlays",
        "class",
        "container",
        "hover"
      ]
    },
    {
      "id": "menubar",
      "name": "Menubar",
      "height": 300,
      "html": "<div class=\"menubar\">\n  <button type=\"button\" data-menu=\"file\"><span>File</span></button>\n  <button type=\"button\" data-menu=\"edit\"><span>Edit</span></button>\n  <button type=\"button\" data-menu=\"view\"><span>View</span></button>\n</div>",
      "script": "const menus = { file: [\"New\", \"Open\", \"Save\"], edit: [\"Undo\", \"Redo\"], view: [\"Zoom in\", \"Zoom out\"] };\ndocument.querySelectorAll(\"[data-menu]\").forEach((button) => button.addEventListener(\"click\", () => components.menu({\n  anchor: button,\n  items: menus[button.dataset.menu].map((label) => ({ label, onSelect: () => popups.toast(label) })),\n})));",
      "tags": [
        "overlays",
        "script",
        "menu"
      ]
    },
    {
      "id": "navigationMenu",
      "name": "Navigation Menu",
      "height": 300,
      "html": "<nav class=\"navigation-menu\">\n  <button type=\"button\" data-panel=\"start\"><span>Getting started</span></button>\n  <button type=\"button\" data-panel=\"parts\"><span>Components</span></button>\n  <button type=\"button\" data-panel=\"docs\"><span>Docs</span></button>\n</nav>",
      "script": "const panels = { start: [\"Introduction\", \"Installation\"], parts: [\"Button\", \"Card\", \"Tabs\"], docs: [\"Changelog\", \"Rules\"] };\ndocument.querySelectorAll(\"[data-panel]\").forEach((button) => button.addEventListener(\"click\", () => {\n  const list = components.element(\"div\", \"section-body\");\n  panels[button.dataset.panel].forEach((name) => list.append(components.element(\"button\", \"menu-item\", name)));\n  components.popover({ anchor: button, content: list });\n}));",
      "tags": [
        "overlays",
        "script",
        "menu"
      ]
    },
    {
      "id": "message",
      "name": "Message",
      "height": 260,
      "html": "<div class=\"message-group\">\n  <kit-message avatar=\"AI\" heading=\"Assistant\" footer=\"10:42\">How can I help you today?</kit-message>\n  <kit-message end bubble=\"filled\" footer=\"Delivered\">Show me the chat components.</kit-message>\n</div>",
      "tags": [
        "chat",
        "tag",
        "text"
      ]
    },
    {
      "id": "bubble",
      "name": "Bubble",
      "height": 300,
      "html": "<div style=\"display: flex; flex-direction: column; gap: var(--gap-small); align-items: flex-start\">\n  <div class=\"bubble\">Default</div>\n  <div class=\"bubble filled\">Filled</div>\n  <div class=\"bubble ghost\">Ghost, with no frame</div>\n  <div class=\"bubble\">With reactions<span class=\"bubble-reactions\"><span class=\"icon icon-heart\"></span><span class=\"icon icon-star\"></span></span></div>\n</div>",
      "tags": [
        "chat",
        "class",
        "text"
      ]
    },
    {
      "id": "marker",
      "name": "Marker",
      "height": 230,
      "html": "<div style=\"display: flex; flex-direction: column; gap: var(--gap-small); gap: var(--gap-medium)\">\n  <kit-marker icon=\"check\">Explored 4 files</kit-marker>\n  <kit-marker variant=\"border\" icon=\"info\">Conversation compacted</kit-marker>\n  <kit-marker variant=\"separator\">Today</kit-marker>\n  <kit-marker status shimmer>Thinking...</kit-marker>\n</div>",
      "tags": [
        "chat",
        "tag"
      ]
    },
    {
      "id": "trace",
      "name": "Trace",
      "height": 260,
      "html": "<div class=\"trace\">\n  <kit-trace-line icon=\"search\" heading=\"Searched for minimumReleaseAge\"></kit-trace-line>\n  <kit-trace-line icon=\"file-text\" heading=\"Ran node --version\" description=\"0.2 s\">v24.18.0</kit-trace-line>\n  <kit-trace-line icon=\"cpu\" heading=\"Running the tests\" status=\"running\"></kit-trace-line>\n  <kit-trace-line icon=\"alert\" heading=\"Failed to install the packages\" status=\"error\"></kit-trace-line>\n</div>",
      "tags": [
        "chat",
        "tag"
      ]
    },
    {
      "id": "attachment",
      "name": "Attachment",
      "height": 150,
      "html": "<div class=\"attachment-group\">\n  <kit-attachment icon=\"image\" name=\"workspace.png\" detail=\"PNG · 820 KB\">\n    <button slot=\"actions\" class=\"square ghost\" type=\"button\" aria-label=\"Remove\"><span class=\"icon icon-close\"></span></button>\n  </kit-attachment>\n  <kit-attachment icon=\"pdf\" name=\"report.pdf\" detail=\"Upload failed\" kind=\"error\"></kit-attachment>\n</div>",
      "tags": [
        "chat",
        "tag",
        "media"
      ]
    },
    {
      "id": "messageScroller",
      "name": "Message Scroller",
      "height": 260,
      "html": "<div id=\"thread\" class=\"message-scroller\" style=\"height: 9rem\"></div>\n<div style=\"display: flex; margin-top: var(--gap-small)\"><button id=\"add\" type=\"button\"><span>Add a message</span></button></div>",
      "script": "const thread = document.getElementById(\"thread\");\nconst follow = components.scroller(thread);\nconst add = (text) => {\n  thread.append(components.element(\"div\", \"bubble\", text));\n  follow.follow();\n};\nfor (let number = 1; number <= 6; number++) add(\"Message \" + number);\ndocument.getElementById(\"add\").addEventListener(\"click\", () => add(\"Another message\"));",
      "tags": [
        "chat",
        "script",
        "list"
      ]
    },
    {
      "id": "questionnaire",
      "name": "Questionnaire",
      "height": 430,
      "html": "<div id=\"quiz\"></div>",
      "script": "const quiz = components.questionnaire({\n  items: [\n    { name: \"direction\", required: true, prompt: \"What should we build next?\", description: \"Choose a direction.\", choices: [{ value: \"trace\", label: \"Tool call timeline\", description: \"Show what the agent ran.\" }, { value: \"approval\", label: \"Approval checkpoints\" }, { value: \"handoff\", label: \"Sub-agent handoffs\" }] },\n    { name: \"detail\", required: false, prompt: \"How much detail?\", description: \"Skip it if you are not sure.\", choices: [{ value: \"focused\", label: \"Focused\" }, { value: \"complete\", label: \"Complete\" }] },\n  ],\n  onSubmit: (answers) => popups.toast(JSON.stringify(answers)),\n});\ndocument.getElementById(\"quiz\").append(quiz.element);",
      "tags": [
        "chat",
        "script"
      ]
    }
  ],
  "guide": [
    {
      "id": "files",
      "code": "<link rel=\"stylesheet\" href=\"../assets/css/shared.css\">\n<link rel=\"stylesheet\" href=\"layout.css\">\n<script type=\"module\" src=\"../assets/js/shared.js\" blocking=\"render\"></script>\n<script type=\"module\" src=\"app.js\"></script>"
    },
    {
      "id": "page",
      "code": "<body class=\"page\">\n  <kit-header id=\"header\" theme menu></kit-header>\n  <kit-sidebar id=\"sidebar\">...</kit-sidebar>   <!-- only when the app has a sidebar -->\n  <div id=\"main\" class=\"main\" style=\"padding: var(--padding-large)\">...</div>\n  <kit-footer id=\"footer\" status></kit-footer>\n  <div id=\"popups\" class=\"popups\"></div>\n</body>"
    },
    {
      "id": "components",
      "code": "<button class=\"primary\" type=\"button\"><span>Save</span></button>\n<span class=\"badge success\">Done</span>\n<div class=\"alert error\" role=\"alert\">...</div>"
    },
    {
      "id": "colour",
      "code": "/* layout.css */\n.logo-mark { background-image: url(\"favicon.png\"); }\n\n/* only for an app whose buttons are white */\n:root { --highlight: var(--accent); --highlight-ink: var(--accent-ink); }"
    },
    {
      "id": "icons",
      "code": "<span class=\"icon icon-trash\"></span>\n\nconst glyph = components.icon(\"trash\");"
    },
    {
      "id": "scripts",
      "code": "popups.toast(\"Saved.\");\nif (await popups.ask({ text: \"Delete it?\", ok: \"Delete\", kind: \"error\" })) { ... }\ncomponents.menu({ anchor: button, items: [{ label: \"Open\", onSelect: open }] });\nconst say = components.status(document.getElementById(\"status\"));"
    },
    {
      "id": "rules"
    },
    {
      "id": "add",
      "code": "// kitmu/data.js\n{ \"id\": \"stat\", \"name\": \"Stat\", \"group\": \"display\", \"height\": 120, \"html\": \"<div class=\\\"stat\\\">...</div>\" }\n\n// and its text, in every language\n\"components.stat.text\": { \"en-US\": \"...\", \"zh-CN\": \"...\", \"ar-SA\": \"...\" }"
    }
  ],
  "tags": {
    "layout": {
      "en-US": "Layout",
      "zh-CN": "布局",
      "ar-SA": "التخطيط"
    },
    "display": {
      "en-US": "Display",
      "zh-CN": "展示",
      "ar-SA": "العرض"
    },
    "actions": {
      "en-US": "Actions",
      "zh-CN": "操作",
      "ar-SA": "الإجراءات"
    },
    "navigation": {
      "en-US": "Navigation",
      "zh-CN": "导航",
      "ar-SA": "التنقل"
    },
    "forms": {
      "en-US": "Forms",
      "zh-CN": "表单",
      "ar-SA": "النماذج"
    },
    "overlays": {
      "en-US": "Overlays",
      "zh-CN": "浮层",
      "ar-SA": "الطبقات"
    },
    "chat": {
      "en-US": "Chat",
      "zh-CN": "聊天",
      "ar-SA": "الدردشة"
    },
    "class": {
      "en-US": "CSS class",
      "zh-CN": "CSS 类",
      "ar-SA": "صنف CSS"
    },
    "tag": {
      "en-US": "Tag",
      "zh-CN": "标签",
      "ar-SA": "وسم"
    },
    "script": {
      "en-US": "Script",
      "zh-CN": "脚本",
      "ar-SA": "سكربت"
    },
    "feedback": {
      "en-US": "Feedback",
      "zh-CN": "反馈",
      "ar-SA": "ملاحظات"
    },
    "data": {
      "en-US": "Data",
      "zh-CN": "数据",
      "ar-SA": "البيانات"
    },
    "input": {
      "en-US": "Input",
      "zh-CN": "输入",
      "ar-SA": "إدخال"
    },
    "choice": {
      "en-US": "Choice",
      "zh-CN": "选择",
      "ar-SA": "اختيار"
    },
    "text": {
      "en-US": "Text",
      "zh-CN": "文本",
      "ar-SA": "نص"
    },
    "button": {
      "en-US": "Button",
      "zh-CN": "按钮",
      "ar-SA": "أزرار"
    },
    "menu": {
      "en-US": "Menu",
      "zh-CN": "菜单",
      "ar-SA": "قوائم"
    },
    "container": {
      "en-US": "Container",
      "zh-CN": "容器",
      "ar-SA": "حاويات"
    },
    "status": {
      "en-US": "Status",
      "zh-CN": "状态",
      "ar-SA": "حالة"
    },
    "media": {
      "en-US": "Media",
      "zh-CN": "媒体",
      "ar-SA": "وسائط"
    },
    "list": {
      "en-US": "List",
      "zh-CN": "列表",
      "ar-SA": "قوائم عناصر"
    },
    "hover": {
      "en-US": "Hover",
      "zh-CN": "悬停",
      "ar-SA": "تمرير"
    },
    "animated": {
      "en-US": "Animated",
      "zh-CN": "动画",
      "ar-SA": "متحرك"
    }
  },
  "pages": [
    {
      "id": "page",
      "name": "Sidebar",
      "height": 420,
      "html": "<kit-header id=\"header\" theme menu name='Name<span class=\"highlight\">mu</span>'></kit-header>\n<kit-sidebar id=\"sidebar\">\n  <span class=\"sidebar-title\">Section</span>\n  <button class=\"sidebar-item on\" type=\"button\"><span>First item</span></button>\n  <button class=\"sidebar-item\" type=\"button\"><span>Second item</span></button>\n  <button class=\"sidebar-item\" type=\"button\"><span>Third item</span></button>\n  <div class=\"sidebar-summary\" slot=\"after\">A box of numbers</div>\n</kit-sidebar>\n<div id=\"main\" class=\"main\" style=\"padding: var(--padding-large)\">\n  <div class=\"topbar\">\n    <button class=\"primary\" type=\"button\"><span class=\"icon icon-plus\"></span><span>New</span></button>\n    <button type=\"button\"><span>Other</span></button>\n  </div>\n  <p>The content of the app.</p>\n</div>\n<kit-footer id=\"footer\" status brand=\"Kancamu\"></kit-footer>\n<div id=\"popups\" class=\"popups\"></div>",
      "script": "document.getElementById(\"status\").textContent = \"3 items\";"
    },
    {
      "id": "pageSimple",
      "name": "Page",
      "height": 320,
      "html": "<kit-header id=\"header\" theme name='Name<span class=\"highlight\">mu</span>'></kit-header>\n<div id=\"main\" class=\"main\" style=\"padding: var(--padding-large)\">\n  <div class=\"topbar\">\n    <button class=\"primary\" type=\"button\"><span>Start</span></button>\n  </div>\n  <p>The content of the app. With no sidebar, the main has no border of its own.</p>\n</div>\n<kit-footer id=\"footer\" brand=\"Kancamu\"></kit-footer>\n<div id=\"popups\" class=\"popups\"></div>"
    }
  ]
};
