export default {
  "name": {
    "en-US": "Studio{highlight} — remove backgrounds, upscale, and compress",
    "zh-CN": "Studio{highlight} — 移除背景、放大和压缩",
    "ar-SA": "Studio{highlight} — إزالة الخلفيات والتكبير والضغط"
  },
  "brandColor": "#ef2142",
  "models": [
    {
      "id": "briaai/RMBG-1.4",
      "name": "RMBG 1.4",
      "loader": "custom",
      "dtype": "fp32",
      "dtypeWithFloat16": "fp16",
      "size": 1024,
      "hint": {
        "en-US": "any object, the most exact",
        "zh-CN": "任何物体，最精确",
        "ar-SA": "أي جسم، الأدق"
      },
      "tool": "cutout",
      "group": "models.group.cutout",
      "choose": "model"
    },
    {
      "id": "wonfy/BiRefNet_lite-ONNX-webgpu",
      "name": "BiRefNet lite",
      "loader": "pipeline",
      "dtype": "fp32",
      "dtypeWithFloat16": "fp16",
      "hint": {
        "en-US": "sharp edges and fine hair",
        "zh-CN": "边缘锐利，发丝细腻",
        "ar-SA": "حواف حادة وشعر دقيق"
      },
      "tool": "cutout",
      "group": "models.group.cutout",
      "choose": "model"
    },
    {
      "id": "Xenova/modnet",
      "name": "MODNet",
      "loader": "pipeline",
      "dtype": "fp32",
      "hint": {
        "en-US": "portraits, small and fast",
        "zh-CN": "人像，小而快",
        "ar-SA": "الصور الشخصية، صغير وسريع"
      },
      "tool": "cutout",
      "group": "models.group.cutout",
      "choose": "model"
    },
    {
      "id": "Xenova/swin2SR-lightweight-x2-64",
      "name": "Swin2SR lite ×2",
      "tool": "upscale",
      "loader": "upscale",
      "dtype": "fp32",
      "scale": 2,
      "mb": 8,
      "choose": "upscaleModel",
      "group": "models.group.upscale",
      "hint": {
        "en-US": "twice as big, very small and fast",
        "zh-CN": "放大 2 倍，非常小而快",
        "ar-SA": "ضعف الحجم، صغير جدًا وسريع"
      }
    },
    {
      "id": "Xenova/swin2SR-classical-sr-x2-64",
      "name": "Swin2SR ×2",
      "tool": "upscale",
      "loader": "upscale",
      "dtype": "fp32",
      "scale": 2,
      "mb": 54,
      "choose": "upscaleModel",
      "group": "models.group.upscale",
      "hint": {
        "en-US": "twice as big, sharper details",
        "zh-CN": "放大 2 倍，细节更清晰",
        "ar-SA": "ضعف الحجم، تفاصيل أوضح"
      }
    },
    {
      "id": "Xenova/swin2SR-realworld-sr-x4-64-bsrgan-psnr",
      "name": "Swin2SR real-world ×4",
      "tool": "upscale",
      "loader": "upscale",
      "dtype": "fp32",
      "scale": 4,
      "mb": 53,
      "choose": "upscaleModel",
      "group": "models.group.upscale",
      "hint": {
        "en-US": "four times as big, for real images with noise",
        "zh-CN": "放大 4 倍，适合有噪点的真实图片",
        "ar-SA": "أربعة أضعاف الحجم، للصور الحقيقية ذات التشويش"
      }
    }
  ],
  "saveFolder": "Images",
  "media": {
    "image": [
      "png",
      "jpg",
      "jpeg",
      "gif",
      "webp",
      "bmp",
      "avif",
      "svg",
      "ico"
    ],
    "video": [
      "mp4",
      "webm",
      "mov",
      "m4v",
      "ogv"
    ],
    "audio": [
      "mp3",
      "wav",
      "ogg",
      "m4a",
      "aac",
      "flac",
      "opus",
      "weba"
    ]
  },
  "mimeTypes": {
    "png": "image/png",
    "jpg": "image/jpeg",
    "jpeg": "image/jpeg",
    "gif": "image/gif",
    "webp": "image/webp",
    "bmp": "image/bmp",
    "avif": "image/avif",
    "mp4": "video/mp4",
    "webm": "video/webm",
    "mov": "video/quicktime",
    "m4v": "video/mp4",
    "ogv": "video/ogg",
    "svg": "image/svg+xml",
    "ico": "image/x-icon",
    "mp3": "audio/mpeg",
    "wav": "audio/wav",
    "ogg": "audio/ogg",
    "m4a": "audio/mp4",
    "aac": "audio/aac",
    "flac": "audio/flac",
    "opus": "audio/ogg",
    "weba": "audio/webm"
  },
  "backgrounds": [
    "transparent",
    "white",
    "black",
    "custom"
  ],
  "downloadSuffix": {
    "cutout": "-no-background",
    "upscale": "-upscaled",
    "compress": "-compressed",
    "convert": ""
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
    "logo": {
      "en-US": "Studio<span class=\"highlight\">{highlight}</span>",
      "zh-CN": "Studio<span class=\"highlight\">{highlight}</span>",
      "ar-SA": "Studio<span class=\"highlight\">{highlight}</span>"
    },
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
    "drop.title": {
      "en-US": "Drop a file here",
      "zh-CN": "把文件拖到这里",
      "ar-SA": "أفلت ملفًا هنا"
    },
    "drop.text": {
      "en-US": "or paste an image (Ctrl+V), or choose a file. It never leaves your device: everything runs in your browser. A video is done frame by frame; WebM and MP4 keep its sound.",
      "zh-CN": "也可以粘贴图片（Ctrl+V）或选择文件。文件不会离开你的设备：一切都在浏览器中运行。视频会逐帧处理；WebM 和 MP4 会保留声音。",
      "ar-SA": "أو الصق صورة (Ctrl+V) أو اختر ملفًا. لا يغادر جهازك أبدًا: كل شيء يعمل في متصفحك. يُعالج الفيديو إطارًا بإطار، ويحتفظ WebM وMP4 بصوته."
    },
    "choose": {
      "en-US": "Choose file",
      "zh-CN": "选择文件",
      "ar-SA": "اختر ملفًا"
    },
    "original": {
      "en-US": "Original",
      "zh-CN": "原图",
      "ar-SA": "الأصل"
    },
    "result": {
      "en-US": "Result",
      "zh-CN": "结果",
      "ar-SA": "النتيجة"
    },
    "background.label": {
      "en-US": "Background",
      "zh-CN": "背景",
      "ar-SA": "الخلفية"
    },
    "background.transparent": {
      "en-US": "Transparent",
      "zh-CN": "透明",
      "ar-SA": "شفافة"
    },
    "background.white": {
      "en-US": "White",
      "zh-CN": "白色",
      "ar-SA": "بيضاء"
    },
    "background.black": {
      "en-US": "Black",
      "zh-CN": "黑色",
      "ar-SA": "سوداء"
    },
    "download": {
      "en-US": "Download PNG",
      "zh-CN": "下载 PNG",
      "ar-SA": "تنزيل PNG"
    },
    "another": {
      "en-US": "New file",
      "zh-CN": "新文件",
      "ar-SA": "ملف جديد"
    },
    "status.loadingModel": {
      "en-US": "Loading the model… {percent}%",
      "zh-CN": "正在加载模型… {percent}%",
      "ar-SA": "جارٍ تحميل النموذج… {percent}%"
    },
    "status.preparingModel": {
      "en-US": "Preparing the model on your graphics card…",
      "zh-CN": "正在你的显卡上准备模型…",
      "ar-SA": "جارٍ تجهيز النموذج على بطاقة الرسوميات…"
    },
    "status.done": {
      "en-US": "Done in {seconds} s · {width} × {height}",
      "zh-CN": "完成，用时 {seconds} 秒 · {width} × {height}",
      "ar-SA": "تم في {seconds} ث · {width} × {height}"
    },
    "error.noGpu": {
      "en-US": "WebGPU is not available in this browser, so the model cannot run. Use a recent Chrome or Edge.",
      "zh-CN": "此浏览器不支持 WebGPU，模型无法运行。请使用较新的 Chrome 或 Edge。",
      "ar-SA": "WebGPU غير متاح في هذا المتصفح، لذا لا يمكن تشغيل النموذج. استخدم Chrome أو Edge حديثًا."
    },
    "error.failed": {
      "en-US": "Could not remove the background: {message}",
      "zh-CN": "无法移除背景：{message}",
      "ar-SA": "تعذرت إزالة الخلفية: {message}"
    },
    "account": {
      "en-US": "Account",
      "zh-CN": "账户",
      "ar-SA": "الحساب"
    },
    "drive.choose": {
      "en-US": "From Drive",
      "zh-CN": "从云盘选择",
      "ar-SA": "من المساحة"
    },
    "drive.save": {
      "en-US": "Save to Drive",
      "zh-CN": "保存到云盘",
      "ar-SA": "حفظ في المساحة"
    },
    "drive.title": {
      "en-US": "Choose a file from your Drive",
      "zh-CN": "从你的云盘选择文件",
      "ar-SA": "اختر ملفًا من مساحتك"
    },
    "drive.search": {
      "en-US": "Search by name…",
      "zh-CN": "按名称搜索…",
      "ar-SA": "ابحث بالاسم…"
    },
    "drive.searchLabel": {
      "en-US": "Search the images and videos of your Drive",
      "zh-CN": "搜索云盘中的图片和视频",
      "ar-SA": "البحث في صور ومقاطع مساحتك"
    },
    "drive.loading": {
      "en-US": "Loading your files…",
      "zh-CN": "正在加载你的文件…",
      "ar-SA": "جارٍ تحميل ملفاتك…"
    },
    "drive.empty": {
      "en-US": "There are no images or videos in your Drive.",
      "zh-CN": "你的云盘里没有图片或视频。",
      "ar-SA": "لا توجد صور أو مقاطع فيديو في مساحتك."
    },
    "drive.noMatches": {
      "en-US": "No file matches this name.",
      "zh-CN": "没有与此名称匹配的文件。",
      "ar-SA": "لا يوجد ملف يطابق هذا الاسم."
    },
    "drive.failed": {
      "en-US": "Could not read your Drive: {message}",
      "zh-CN": "无法读取你的云盘：{message}",
      "ar-SA": "تعذرت قراءة مساحتك: {message}"
    },
    "drive.opening": {
      "en-US": "Opening {name}…",
      "zh-CN": "正在打开 {name}…",
      "ar-SA": "جارٍ فتح {name}…"
    },
    "save.prompt": {
      "en-US": "Save to your Drive as:",
      "zh-CN": "保存到你的云盘，文件名：",
      "ar-SA": "احفظ في مساحتك باسم:"
    },
    "save.exists": {
      "en-US": "{path} is already in your Drive. Replace it?",
      "zh-CN": "你的云盘里已有 {path}。要替换吗？",
      "ar-SA": "{path} موجود بالفعل في مساحتك. هل تريد استبداله؟"
    },
    "save.replace": {
      "en-US": "Replace",
      "zh-CN": "替换",
      "ar-SA": "استبدال"
    },
    "save.invalid": {
      "en-US": "This name is not allowed.",
      "zh-CN": "不允许使用此名称。",
      "ar-SA": "هذا الاسم غير مسموح."
    },
    "save.saving": {
      "en-US": "Saving to your Drive…",
      "zh-CN": "正在保存到你的云盘…",
      "ar-SA": "جارٍ الحفظ في مساحتك…"
    },
    "save.saved": {
      "en-US": "Saved to your Drive: {path}",
      "zh-CN": "已保存到你的云盘：{path}",
      "ar-SA": "تم الحفظ في مساحتك: {path}"
    },
    "save.failed": {
      "en-US": "Could not save to your Drive: {message}",
      "zh-CN": "无法保存到你的云盘：{message}",
      "ar-SA": "تعذر الحفظ في مساحتك: {message}"
    },
    "model.label": {
      "en-US": "Model",
      "zh-CN": "模型",
      "ar-SA": "النموذج"
    },
    "error.gpu": {
      "en-US": "The graphics card could not run this model ({message}). Reload the page before you try again.",
      "zh-CN": "显卡无法运行此模型（{message}）。请先刷新页面再试。",
      "ar-SA": "تعذر على بطاقة الرسوميات تشغيل هذا النموذج ({message}). أعد تحميل الصفحة قبل المحاولة مجددًا."
    },
    "error.reload": {
      "en-US": "The graphics card needs a fresh start: reload the page.",
      "zh-CN": "显卡需要重新开始：请刷新页面。",
      "ar-SA": "تحتاج بطاقة الرسوميات إلى بداية جديدة: أعد تحميل الصفحة."
    },
    "video.fpsShort": {
      "en-US": "FPS",
      "zh-CN": "帧率",
      "ar-SA": "إطارات/ث"
    },
    "video.fps": {
      "en-US": "Frames per second to process, for videos",
      "zh-CN": "视频每秒处理的帧数",
      "ar-SA": "عدد الإطارات في الثانية للفيديو"
    },
    "download.video": {
      "en-US": "Download video",
      "zh-CN": "下载视频",
      "ar-SA": "تنزيل الفيديو"
    },
    "download.frames": {
      "en-US": "Download frames",
      "zh-CN": "下载帧图",
      "ar-SA": "تنزيل الإطارات"
    },
    "stop": {
      "en-US": "Stop",
      "zh-CN": "停止",
      "ar-SA": "إيقاف"
    },
    "status.encoding": {
      "en-US": "Making the file… frame {done} of {total}",
      "zh-CN": "正在生成文件… 第 {done} / {total} 帧",
      "ar-SA": "جارٍ إنشاء الملف… الإطار {done} من {total}"
    },
    "status.doneVideo": {
      "en-US": "Done in {seconds} s · {frames} frames · {width} × {height}",
      "zh-CN": "完成，用时 {seconds} 秒 · {frames} 帧 · {width} × {height}",
      "ar-SA": "تم في {seconds} ث · {frames} إطارًا · {width} × {height}"
    },
    "error.noVideo": {
      "en-US": "This browser cannot read this video.",
      "zh-CN": "此浏览器无法读取该视频。",
      "ar-SA": "لا يستطيع هذا المتصفح قراءة هذا الفيديو."
    },
    "error.noRecorder": {
      "en-US": "This browser cannot make a WebM file. Download the frames instead.",
      "zh-CN": "此浏览器无法生成 WebM 文件。请改为下载帧图。",
      "ar-SA": "لا يستطيع هذا المتصفح إنشاء ملف WebM. نزّل الإطارات بدلًا من ذلك."
    },
    "background.custom": {
      "en-US": "Colour",
      "zh-CN": "颜色",
      "ar-SA": "لون"
    },
    "format.label": {
      "en-US": "Video format",
      "zh-CN": "视频格式",
      "ar-SA": "صيغة الفيديو"
    },
    "format.noAlpha": {
      "en-US": "no transparency",
      "zh-CN": "不支持透明",
      "ar-SA": "بلا شفافية"
    },
    "status.encodingGif": {
      "en-US": "Making the GIF… frame {done} of {total}",
      "zh-CN": "正在生成 GIF… 第 {done} / {total} 帧",
      "ar-SA": "جارٍ إنشاء GIF… الإطار {done} من {total}"
    },
    "set.models.label": {
      "en-US": "Models",
      "zh-CN": "模型",
      "ar-SA": "النماذج"
    },
    "set.models.hint": {
      "en-US": "Choose the model of each tool. The files of a model are kept in this browser: delete them to free the space, and the model downloads again when you use it.",
      "zh-CN": "为每个工具选择模型。模型文件保存在此浏览器中：删除后可释放空间，再次使用时会重新下载。",
      "ar-SA": "اختر نموذج كل أداة. تُحفظ ملفات النموذج في هذا المتصفح: احذفها لتحرير المساحة، وسيُنزَّل النموذج مجددا عند استخدامه."
    },
    "confirm.deleteModel": {
      "en-US": "Delete the downloaded files of {name} ({size})? They will download again when you use it.",
      "zh-CN": "删除 {name} 的已下载文件（{size}）？再次使用时会重新下载。",
      "ar-SA": "هل تريد حذف الملفات المنزّلة لـ {name} ({size})؟ ستُنزَّل مرة أخرى عند استخدامه."
    },
    "toast.modelDeleted": {
      "en-US": "{name} deleted",
      "zh-CN": "已删除 {name}",
      "ar-SA": "تم حذف {name}"
    },
    "models.delete": {
      "en-US": "Delete",
      "zh-CN": "删除",
      "ar-SA": "حذف"
    },
    "models.downloaded": {
      "en-US": "Downloaded",
      "zh-CN": "已下载",
      "ar-SA": "تم التنزيل"
    },
    "models.notDownloaded": {
      "en-US": "Not downloaded",
      "zh-CN": "未下载",
      "ar-SA": "غير منزَّل"
    },
    "status.idle.cutout": {
      "en-US": "Choose an image or a video to remove its background.",
      "zh-CN": "选择一张图片或一个视频来移除背景。",
      "ar-SA": "اختر صورة أو فيديو لإزالة خلفيته."
    },
    "status.idle.upscale": {
      "en-US": "Choose an image or a video to make it bigger and sharper.",
      "zh-CN": "选择一张图片或一个视频，把它放大并变得更清晰。",
      "ar-SA": "اختر صورة أو فيديو لتكبيره وجعله أكثر وضوحًا."
    },
    "status.processing.cutout": {
      "en-US": "Removing the background…",
      "zh-CN": "正在移除背景…",
      "ar-SA": "جارٍ إزالة الخلفية…"
    },
    "status.processing.upscale": {
      "en-US": "Upscaling… part {done} of {total}",
      "zh-CN": "正在放大… 第 {done} / {total} 块",
      "ar-SA": "جارٍ التكبير… الجزء {done} من {total}"
    },
    "status.frame.cutout": {
      "en-US": "Removing the background… frame {done} of {total}",
      "zh-CN": "正在移除背景… 第 {done} / {total} 帧",
      "ar-SA": "جارٍ إزالة الخلفية… الإطار {done} من {total}"
    },
    "status.frame.upscale": {
      "en-US": "Upscaling… frame {done} of {total}",
      "zh-CN": "正在放大… 第 {done} / {total} 帧",
      "ar-SA": "جارٍ التكبير… الإطار {done} من {total}"
    },
    "status.stopped": {
      "en-US": "Stopped.",
      "zh-CN": "已停止。",
      "ar-SA": "تم الإيقاف."
    },
    "error.tooLarge": {
      "en-US": "This image would be {width} × {height} after the upscale, which is too big for the browser. Use a smaller image or the ×2 model.",
      "zh-CN": "放大后此图片将达到 {width} × {height}，浏览器无法处理。请使用更小的图片或 ×2 模型。",
      "ar-SA": "ستصبح هذه الصورة {width} × {height} بعد التكبير، وهذا أكبر مما يتحمله المتصفح. استخدم صورة أصغر أو نموذج ×2."
    },
    "error.tooLargeVideo": {
      "en-US": "The {frames} frames would be {width} × {height} each after the upscale, which is too much for the memory. Use fewer frames per second, a shorter video, or the ×2 model.",
      "zh-CN": "放大后 {frames} 帧每帧达到 {width} × {height}，内存无法容纳。请降低帧率、使用更短的视频或 ×2 模型。",
      "ar-SA": "ستكون {frames} إطارًا بحجم {width} × {height} لكل إطار بعد التكبير، وهذا أكثر مما تتحمله الذاكرة. استخدم عددًا أقل من الإطارات في الثانية أو فيديو أقصر أو نموذج ×2."
    },
    "models.group.cutout": {
      "en-US": "Remove background",
      "zh-CN": "移除背景",
      "ar-SA": "إزالة الخلفية"
    },
    "models.group.upscale": {
      "en-US": "Upscale",
      "zh-CN": "放大",
      "ar-SA": "تكبير"
    },
    "error.notImage": {
      "en-US": "This file is not an image or a video.",
      "zh-CN": "此文件不是图片或视频。",
      "ar-SA": "هذا الملف ليس صورة ولا فيديو."
    },
    "tool.cutout": {
      "en-US": "Remove background",
      "zh-CN": "移除背景",
      "ar-SA": "إزالة الخلفية"
    },
    "tool.upscale": {
      "en-US": "Upscale",
      "zh-CN": "放大",
      "ar-SA": "تكبير"
    },
    "tools.label": {
      "en-US": "Tools",
      "zh-CN": "工具",
      "ar-SA": "الأدوات"
    },
    "tool.compress": {
      "en-US": "Compress",
      "zh-CN": "压缩",
      "ar-SA": "ضغط"
    },
    "status.idle.compress": {
      "en-US": "Choose an image or a video to make it smaller.",
      "zh-CN": "选择一张图片或一个视频，让它变小。",
      "ar-SA": "اختر صورة أو فيديو لتصغير حجمه."
    },
    "compress.quality": {
      "en-US": "Quality",
      "zh-CN": "质量",
      "ar-SA": "الجودة"
    },
    "compress.format": {
      "en-US": "Format",
      "zh-CN": "格式",
      "ar-SA": "الصيغة"
    },
    "compress.size": {
      "en-US": "Size",
      "zh-CN": "尺寸",
      "ar-SA": "الحجم"
    },
    "compress.resolution": {
      "en-US": "Resolution",
      "zh-CN": "分辨率",
      "ar-SA": "الدقة"
    },
    "compress.run": {
      "en-US": "Compress",
      "zh-CN": "压缩",
      "ar-SA": "ضغط"
    },
    "compress.waiting": {
      "en-US": "Choose the options, then press Compress.",
      "zh-CN": "选择选项，然后点击压缩。",
      "ar-SA": "اختر الخيارات ثم اضغط على ضغط."
    },
    "compress.imageQuality": {
      "en-US": "Quality of images",
      "zh-CN": "图片质量",
      "ar-SA": "جودة الصور"
    },
    "compress.imageFormat": {
      "en-US": "Format of images",
      "zh-CN": "图片格式",
      "ar-SA": "صيغة الصور"
    },
    "compress.imageSide": {
      "en-US": "Longest side of images",
      "zh-CN": "图片最长边",
      "ar-SA": "أطول ضلع للصور"
    },
    "compress.videoQuality": {
      "en-US": "Quality of videos",
      "zh-CN": "视频质量",
      "ar-SA": "جودة الفيديو"
    },
    "compress.videoFormat": {
      "en-US": "Format of videos",
      "zh-CN": "视频格式",
      "ar-SA": "صيغة الفيديو"
    },
    "compress.videoResolution": {
      "en-US": "Resolution of videos",
      "zh-CN": "视频分辨率",
      "ar-SA": "دقة الفيديو"
    },
    "compress.videoFps": {
      "en-US": "Frames per second of videos",
      "zh-CN": "视频每秒帧数",
      "ar-SA": "عدد إطارات الفيديو في الثانية"
    },
    "compress.side.original": {
      "en-US": "Original size",
      "zh-CN": "原始尺寸",
      "ar-SA": "الحجم الأصلي"
    },
    "compress.resolution.original": {
      "en-US": "Original",
      "zh-CN": "原始",
      "ar-SA": "الأصلية"
    },
    "original.size": {
      "en-US": "Original · {size}",
      "zh-CN": "原始 · {size}",
      "ar-SA": "الأصل · {size}"
    },
    "result.size": {
      "en-US": "Result · {size} ({percent})",
      "zh-CN": "结果 · {size}（{percent}）",
      "ar-SA": "النتيجة · {size} ({percent})"
    },
    "status.compressed": {
      "en-US": "Made {percent} smaller: {from} to {to}.",
      "zh-CN": "缩小了 {percent}：{from} → {to}。",
      "ar-SA": "تم التصغير بنسبة {percent}: من {from} إلى {to}."
    },
    "status.compressedBigger": {
      "en-US": "The result is bigger than the original ({from} to {to}). Try a lower quality or a smaller size.",
      "zh-CN": "结果比原文件更大（{from} → {to}）。请降低质量或缩小尺寸。",
      "ar-SA": "النتيجة أكبر من الأصل (من {from} إلى {to}). جرّب جودة أقل أو حجمًا أصغر."
    },
    "status.compressing": {
      "en-US": "Compressing the video… frame {done} of {total}",
      "zh-CN": "正在压缩视频… 第 {done} / {total} 帧",
      "ar-SA": "جارٍ ضغط الفيديو… الإطار {done} من {total}"
    },
    "status.compressingAudio": {
      "en-US": "Preparing the audio…",
      "zh-CN": "正在准备音频…",
      "ar-SA": "جارٍ تجهيز الصوت…"
    },
    "status.compressedVideo": {
      "en-US": "Done in {seconds} s.",
      "zh-CN": "完成，用时 {seconds} 秒。",
      "ar-SA": "تم في {seconds} ثانية."
    },
    "error.noEncoder": {
      "en-US": "This browser cannot make this format. Choose another format.",
      "zh-CN": "此浏览器无法生成该格式，请选择其他格式。",
      "ar-SA": "لا يستطيع هذا المتصفح إنشاء هذه الصيغة. اختر صيغة أخرى."
    },
    "error.noWebCodecs": {
      "en-US": "Compressing a video needs a newer browser (WebCodecs).",
      "zh-CN": "压缩视频需要较新的浏览器（WebCodecs）。",
      "ar-SA": "ضغط الفيديو يحتاج إلى متصفح أحدث (WebCodecs)."
    },
    "error.gifCompress": {
      "en-US": "An animated GIF cannot be compressed here.",
      "zh-CN": "此处无法压缩动态 GIF。",
      "ar-SA": "لا يمكن ضغط صورة GIF متحركة هنا."
    },
    "error.tooLong": {
      "en-US": "This video is too long to compress here.",
      "zh-CN": "此视频太长，无法在此压缩。",
      "ar-SA": "هذا الفيديو طويل جدًا ولا يمكن ضغطه هنا."
    },
    "warning.noAudio": {
      "en-US": "The audio could not be kept.",
      "zh-CN": "无法保留音频。",
      "ar-SA": "تعذر الاحتفاظ بالصوت."
    },
    "compress.side.4096": {
      "en-US": "4096 px",
      "zh-CN": "4096 像素",
      "ar-SA": "4096 بكسل"
    },
    "compress.side.2560": {
      "en-US": "2560 px",
      "zh-CN": "2560 像素",
      "ar-SA": "2560 بكسل"
    },
    "compress.side.1920": {
      "en-US": "1920 px",
      "zh-CN": "1920 像素",
      "ar-SA": "1920 بكسل"
    },
    "compress.side.1280": {
      "en-US": "1280 px",
      "zh-CN": "1280 像素",
      "ar-SA": "1280 بكسل"
    },
    "compress.side.1024": {
      "en-US": "1024 px",
      "zh-CN": "1024 像素",
      "ar-SA": "1024 بكسل"
    },
    "compress.side.640": {
      "en-US": "640 px",
      "zh-CN": "640 像素",
      "ar-SA": "640 بكسل"
    },
    "compress.resolution.1080": {
      "en-US": "1080p",
      "zh-CN": "1080p",
      "ar-SA": "1080p"
    },
    "compress.resolution.720": {
      "en-US": "720p",
      "zh-CN": "720p",
      "ar-SA": "720p"
    },
    "compress.resolution.480": {
      "en-US": "480p",
      "zh-CN": "480p",
      "ar-SA": "480p"
    },
    "compress.resolution.360": {
      "en-US": "360p",
      "zh-CN": "360p",
      "ar-SA": "360p"
    },
    "download.file": {
      "en-US": "Download",
      "zh-CN": "下载",
      "ar-SA": "تنزيل"
    },
    "tool.convert": {
      "en-US": "Convert",
      "zh-CN": "转换",
      "ar-SA": "تحويل"
    },
    "status.idle.convert": {
      "en-US": "Choose an image, a video, or an audio file to change its format.",
      "zh-CN": "选择一张图片、一个视频或一个音频文件来转换格式。",
      "ar-SA": "اختر صورة أو فيديو أو ملفًا صوتيًا لتغيير صيغته."
    },
    "convert.run": {
      "en-US": "Convert",
      "zh-CN": "转换",
      "ar-SA": "تحويل"
    },
    "convert.waiting": {
      "en-US": "Choose the format and the options, then press Convert.",
      "zh-CN": "选择格式和选项，然后点击转换。",
      "ar-SA": "اختر الصيغة والخيارات ثم اضغط على تحويل."
    },
    "convert.ready": {
      "en-US": "{name} is ready ({size}). Use Download to get it.",
      "zh-CN": "{name} 已就绪（{size}）。点击下载即可获取。",
      "ar-SA": "{name} جاهز ({size}). استخدم تنزيل للحصول عليه."
    },
    "convert.imageFormat": {
      "en-US": "Convert images to",
      "zh-CN": "将图片转换为",
      "ar-SA": "تحويل الصور إلى"
    },
    "convert.animationFormat": {
      "en-US": "Convert animated GIFs to",
      "zh-CN": "将动态 GIF 转换为",
      "ar-SA": "تحويل صور GIF المتحركة إلى"
    },
    "convert.videoFormat": {
      "en-US": "Convert videos to",
      "zh-CN": "将视频转换为",
      "ar-SA": "تحويل الفيديو إلى"
    },
    "convert.audioFormat": {
      "en-US": "Convert audio to",
      "zh-CN": "将音频转换为",
      "ar-SA": "تحويل الصوت إلى"
    },
    "compress.audioQuality": {
      "en-US": "Quality of audio",
      "zh-CN": "音频质量",
      "ar-SA": "جودة الصوت"
    },
    "status.converted": {
      "en-US": "Converted to {format}: {from} to {to}.",
      "zh-CN": "已转换为 {format}：{from} → {to}。",
      "ar-SA": "تم التحويل إلى {format}: من {from} إلى {to}."
    },
    "status.convertingAudio": {
      "en-US": "Converting the audio… {percent}",
      "zh-CN": "正在转换音频… {percent}",
      "ar-SA": "جارٍ تحويل الصوت… {percent}"
    },
    "error.noAudio": {
      "en-US": "This file has no audio that the browser can read.",
      "zh-CN": "此文件没有浏览器可读取的音频。",
      "ar-SA": "لا يحتوي هذا الملف على صوت يستطيع المتصفح قراءته."
    },
    "error.noImage": {
      "en-US": "This image cannot be read.",
      "zh-CN": "无法读取这张图片。",
      "ar-SA": "تعذرت قراءة هذه الصورة."
    },
    "convert.format.png": {
      "en-US": "PNG",
      "zh-CN": "PNG",
      "ar-SA": "PNG"
    },
    "convert.format.jpeg": {
      "en-US": "JPEG",
      "zh-CN": "JPEG",
      "ar-SA": "JPEG"
    },
    "convert.format.webp": {
      "en-US": "WebP",
      "zh-CN": "WebP",
      "ar-SA": "WebP"
    },
    "convert.format.gif": {
      "en-US": "GIF",
      "zh-CN": "GIF",
      "ar-SA": "GIF"
    },
    "convert.format.bmp": {
      "en-US": "BMP",
      "zh-CN": "BMP",
      "ar-SA": "BMP"
    },
    "convert.format.ico": {
      "en-US": "ICO",
      "zh-CN": "ICO",
      "ar-SA": "ICO"
    },
    "convert.format.pdf": {
      "en-US": "PDF",
      "zh-CN": "PDF",
      "ar-SA": "PDF"
    },
    "convert.format.mp4": {
      "en-US": "MP4 (H.264)",
      "zh-CN": "MP4 (H.264)",
      "ar-SA": "MP4 (H.264)"
    },
    "convert.format.webm": {
      "en-US": "WebM (VP9)",
      "zh-CN": "WebM (VP9)",
      "ar-SA": "WebM (VP9)"
    },
    "convert.format.mp3": {
      "en-US": "MP3",
      "zh-CN": "MP3",
      "ar-SA": "MP3"
    },
    "convert.format.m4a": {
      "en-US": "M4A (AAC)",
      "zh-CN": "M4A (AAC)",
      "ar-SA": "M4A (AAC)"
    },
    "convert.format.wav": {
      "en-US": "WAV",
      "zh-CN": "WAV",
      "ar-SA": "WAV"
    },
    "convert.format.opus": {
      "en-US": "Opus (WebM)",
      "zh-CN": "Opus (WebM)",
      "ar-SA": "Opus (WebM)"
    }
  },
  "video": {
    "fpsOptions": [
      5,
      10,
      15,
      24,
      30
    ],
    "bitsPerPixel": 0.2,
    "frameDigits": 5,
    "formats": [
      {
        "id": "webm",
        "name": "WebM",
        "extension": "webm",
        "recorderTypes": [
          "video/webm;codecs=vp9",
          "video/webm;codecs=vp8",
          "video/webm"
        ],
        "alpha": true
      },
      {
        "id": "mp4",
        "name": "MP4",
        "extension": "mp4",
        "recorderTypes": [
          "video/mp4;codecs=avc1",
          "video/mp4"
        ],
        "alpha": false
      },
      {
        "id": "gif",
        "name": "GIF",
        "extension": "gif",
        "alpha": true
      }
    ],
    "gif": {
      "levels": {
        "red": 6,
        "green": 7,
        "blue": 6
      },
      "alphaThreshold": 128
    }
  },
  "settings": {
    "defaults": {
      "tool": "cutout",
      "upscaleModel": "Xenova/swin2SR-lightweight-x2-64",
      "model": "briaai/RMBG-1.4",
      "fps": 10,
      "format": "webm",
      "background": "transparent",
      "customColour": "#00b140",
      "imageQuality": 80,
      "imageFormat": "webp",
      "imageSide": "original",
      "videoQuality": 50,
      "videoFormat": "mp4",
      "videoResolution": "original",
      "videoFps": 30,
      "convertImageFormat": "png",
      "convertAnimationFormat": "mp4",
      "convertVideoFormat": "mp4",
      "convertAudioFormat": "mp3",
      "audioQuality": 75
    },
    "fields": [
      {
        "id": "background",
        "type": "select",
        "optionsFrom": {
          "list": "backgrounds",
          "labelPrefix": "background."
        },
        "label": "background.label"
      },
      {
        "id": "customColour",
        "type": "color",
        "label": "background.custom"
      },
      {
        "id": "fps",
        "type": "select",
        "optionsFrom": {
          "list": "video.fpsOptions"
        },
        "label": "video.fps"
      },
      {
        "id": "format",
        "type": "select",
        "optionsFrom": {
          "list": "video.formats",
          "value": "id",
          "label": "name"
        },
        "label": "format.label"
      },
      {
        "id": "imageQuality",
        "type": "range",
        "min": 1,
        "max": 100,
        "step": 1,
        "label": "compress.imageQuality"
      },
      {
        "id": "imageFormat",
        "type": "select",
        "optionsFrom": {
          "list": "compress.image.formats",
          "value": "id",
          "label": "name"
        },
        "label": "compress.imageFormat"
      },
      {
        "id": "imageSide",
        "type": "select",
        "optionsFrom": {
          "list": "compress.image.sides",
          "labelPrefix": "compress.side."
        },
        "label": "compress.imageSide"
      },
      {
        "id": "videoQuality",
        "type": "range",
        "min": 1,
        "max": 100,
        "step": 1,
        "label": "compress.videoQuality"
      },
      {
        "id": "videoFormat",
        "type": "select",
        "optionsFrom": {
          "list": "compress.video.formats",
          "value": "id",
          "label": "name"
        },
        "label": "compress.videoFormat"
      },
      {
        "id": "videoResolution",
        "type": "select",
        "optionsFrom": {
          "list": "compress.video.resolutions",
          "labelPrefix": "compress.resolution."
        },
        "label": "compress.videoResolution"
      },
      {
        "id": "videoFps",
        "type": "select",
        "optionsFrom": {
          "list": "compress.video.fpsOptions"
        },
        "label": "compress.videoFps"
      },
      {
        "id": "convertImageFormat",
        "type": "select",
        "optionsFrom": {
          "list": "convert.targets.image",
          "labelPrefix": "convert.format."
        },
        "label": "convert.imageFormat"
      },
      {
        "id": "convertAnimationFormat",
        "type": "select",
        "optionsFrom": {
          "list": "convert.targets.animation",
          "labelPrefix": "convert.format."
        },
        "label": "convert.animationFormat"
      },
      {
        "id": "convertVideoFormat",
        "type": "select",
        "optionsFrom": {
          "list": "convert.targets.video",
          "labelPrefix": "convert.format."
        },
        "label": "convert.videoFormat"
      },
      {
        "id": "convertAudioFormat",
        "type": "select",
        "optionsFrom": {
          "list": "convert.targets.audio",
          "labelPrefix": "convert.format."
        },
        "label": "convert.audioFormat"
      },
      {
        "id": "audioQuality",
        "type": "range",
        "min": 1,
        "max": 100,
        "step": 1,
        "label": "compress.audioQuality"
      }
    ],
    "models": {
      "cache": "transformers-cache",
      "choose": "model",
      "list": "models",
      "repo": "id"
    },
    "panels": [
      "modelList"
    ]
  },
  "upscale": {
    "tile": 128,
    "overlap": 16,
    "maxPixels": 64000000,
    "maxVideoBytes": 1500000000
  },
  "tools": [
    {
      "id": "cutout",
      "icon": "layers"
    },
    {
      "id": "upscale",
      "icon": "arrow-up"
    },
    {
      "id": "compress",
      "icon": "archive"
    },
    {
      "id": "convert",
      "icon": "swap"
    }
  ],
  "compress": {
    "delay": 250,
    "image": {
      "formats": [
        {
          "id": "webp",
          "name": "WebP",
          "type": "image/webp",
          "extension": "webp",
          "lossy": true,
          "opaque": false,
          "encoder": "canvas"
        },
        {
          "id": "jpeg",
          "name": "JPEG",
          "type": "image/jpeg",
          "extension": "jpg",
          "lossy": true,
          "opaque": true,
          "encoder": "canvas"
        },
        {
          "id": "png",
          "name": "PNG",
          "type": "image/png",
          "extension": "png",
          "lossy": false,
          "opaque": false,
          "encoder": "canvas"
        }
      ],
      "sides": [
        "original",
        "4096",
        "2560",
        "1920",
        "1280",
        "1024",
        "640"
      ]
    },
    "video": {
      "formats": [
        {
          "id": "mp4",
          "name": "MP4 (H.264)",
          "extension": "mp4",
          "muxer": "mp4",
          "codec": "avc",
          "audio": [
            "mp4a.40.2",
            "opus"
          ],
          "levels": [
            [
              921600,
              "avc1.64001f"
            ],
            [
              2088960,
              "avc1.640028"
            ],
            [
              8912896,
              "avc1.640033"
            ],
            [
              33177600,
              "avc1.640034"
            ]
          ]
        },
        {
          "id": "webm",
          "name": "WebM (VP9)",
          "extension": "webm",
          "muxer": "webm",
          "codec": "V_VP9",
          "audio": [
            "opus"
          ],
          "levels": [
            [
              921600,
              "vp09.00.31.08"
            ],
            [
              2088960,
              "vp09.00.40.08"
            ],
            [
              8912896,
              "vp09.00.50.08"
            ],
            [
              33177600,
              "vp09.00.51.08"
            ]
          ]
        }
      ],
      "muxers": {
        "mp4": "https://cdn.jsdelivr.net/npm/mp4-muxer@5.2.2/+esm",
        "webm": "https://cdn.jsdelivr.net/npm/webm-muxer@5.1.4/+esm"
      },
      "resolutions": [
        "original",
        "1080",
        "720",
        "480",
        "360"
      ],
      "fpsOptions": [
        30,
        24,
        15
      ],
      "minBitsPerPixel": 0.02,
      "maxBitsPerPixel": 0.25,
      "audioBitrate": 96000,
      "audioSampleRate": 48000,
      "audioChannels": 2,
      "audioChunkSeconds": 1,
      "maxAudioBytes": 536870912,
      "keyFrameSeconds": 2,
      "queue": 8,
      "maxFrames": 108000,
      "animationFps": 30,
      "animationDelay": 100000
    }
  },
  "convert": {
    "libraries": {
      "mp3": "https://cdn.jsdelivr.net/npm/@breezystack/lamejs@1.2.7/+esm"
    },
    "targets": {
      "image": [
        "png",
        "jpeg",
        "webp",
        "gif",
        "bmp",
        "ico",
        "pdf"
      ],
      "animation": [
        "mp4",
        "webm",
        "png",
        "jpeg",
        "webp",
        "bmp"
      ],
      "video": [
        "mp4",
        "webm",
        "gif",
        "mp3",
        "m4a",
        "wav",
        "opus",
        "png",
        "jpeg",
        "webp"
      ],
      "audio": [
        "mp3",
        "m4a",
        "wav",
        "opus"
      ]
    },
    "formats": {
      "png": {
        "name": "PNG",
        "extension": "png",
        "encoder": "canvas",
        "type": "image/png",
        "family": "image",
        "lossy": false,
        "opaque": false,
        "folder": "Images"
      },
      "jpeg": {
        "name": "JPEG",
        "extension": "jpg",
        "encoder": "canvas",
        "type": "image/jpeg",
        "family": "image",
        "lossy": true,
        "opaque": true,
        "folder": "Images"
      },
      "webp": {
        "name": "WebP",
        "extension": "webp",
        "encoder": "canvas",
        "type": "image/webp",
        "family": "image",
        "lossy": true,
        "opaque": false,
        "folder": "Images"
      },
      "gif": {
        "name": "GIF",
        "extension": "gif",
        "encoder": "gif",
        "family": "auto",
        "lossy": false,
        "opaque": false,
        "maxFps": 15,
        "maxSide": 480,
        "maxFrames": 600,
        "folder": "Images"
      },
      "bmp": {
        "name": "BMP",
        "extension": "bmp",
        "encoder": "bmp",
        "family": "image",
        "lossy": false,
        "opaque": false,
        "folder": "Images"
      },
      "ico": {
        "name": "ICO",
        "extension": "ico",
        "encoder": "ico",
        "family": "image",
        "lossy": false,
        "opaque": false,
        "maxSide": 256,
        "folder": "Images"
      },
      "pdf": {
        "name": "PDF",
        "extension": "pdf",
        "encoder": "pdf",
        "family": "image",
        "lossy": true,
        "opaque": true,
        "folder": "Documents"
      },
      "mp4": {
        "name": "MP4 (H.264)",
        "extension": "mp4",
        "encoder": "video",
        "family": "video",
        "lossy": true,
        "folder": "Videos"
      },
      "webm": {
        "name": "WebM (VP9)",
        "extension": "webm",
        "encoder": "video",
        "family": "video",
        "lossy": true,
        "folder": "Videos"
      },
      "mp3": {
        "name": "MP3",
        "extension": "mp3",
        "encoder": "mp3",
        "family": "audio",
        "lossy": true,
        "minKbps": 64,
        "maxKbps": 320,
        "folder": "Audio"
      },
      "m4a": {
        "name": "M4A (AAC)",
        "extension": "m4a",
        "encoder": "audio",
        "family": "audio",
        "lossy": true,
        "minKbps": 64,
        "maxKbps": 256,
        "muxer": "mp4",
        "audio": [
          "mp4a.40.2"
        ],
        "folder": "Audio"
      },
      "wav": {
        "name": "WAV",
        "extension": "wav",
        "encoder": "wav",
        "family": "audio",
        "lossy": false,
        "folder": "Audio"
      },
      "opus": {
        "name": "Opus (WebM)",
        "extension": "weba",
        "encoder": "audio",
        "family": "audio",
        "lossy": true,
        "minKbps": 32,
        "maxKbps": 192,
        "muxer": "webm",
        "audio": [
          "opus"
        ],
        "folder": "Audio"
      }
    },
    "bitrateSteps": [
      256,
      192,
      160,
      128,
      96,
      64,
      48,
      32
    ]
  }
};
