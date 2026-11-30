export default {
  "name": {
    "en-US": "Ca{highlight} — photos and videos from your camera",
    "zh-CN": "Ca{highlight} — 用摄像头拍照和录像",
    "ar-SA": "Ca{highlight} — صور وفيديو من كاميرتك"
  },
  "brandColor": "#ef2142",
  "resolutions": [
    {
      "id": "auto"
    },
    {
      "id": "360",
      "width": 640,
      "height": 360
    },
    {
      "id": "480",
      "width": 640,
      "height": 480
    },
    {
      "id": "720",
      "width": 1280,
      "height": 720
    },
    {
      "id": "1080",
      "width": 1920,
      "height": 1080
    },
    {
      "id": "1440",
      "width": 2560,
      "height": 1440
    },
    {
      "id": "2160",
      "width": 3840,
      "height": 2160
    },
    {
      "id": "max",
      "width": 7680,
      "height": 4320
    }
  ],
  "timers": [
    0,
    3,
    5,
    10
  ],
  "photoFormats": [
    {
      "id": "jpeg",
      "name": "JPEG",
      "mime": "image/jpeg",
      "extension": "jpg"
    },
    {
      "id": "png",
      "name": "PNG",
      "mime": "image/png",
      "extension": "png"
    },
    {
      "id": "webp",
      "name": "WebP",
      "mime": "image/webp",
      "extension": "webp"
    }
  ],
  "videoTypes": [
    {
      "mime": "video/webm;codecs=vp9,opus",
      "extension": "webm"
    },
    {
      "mime": "video/webm;codecs=vp8,opus",
      "extension": "webm"
    },
    {
      "mime": "video/webm",
      "extension": "webm"
    },
    {
      "mime": "video/mp4",
      "extension": "mp4"
    }
  ],
  "saveFolders": {
    "photo": "Images",
    "video": "Videos"
  },
  "limits": {
    "tickMs": 250,
    "countdownStepMs": 1000,
    "zoomStep": 1.1
  },
  "filePrefix": "Camu",
  "cameraErrors": {
    "NotAllowedError": "stage.denied",
    "SecurityError": "stage.denied",
    "NotFoundError": "stage.none",
    "DevicesNotFoundError": "stage.none",
    "NotReadableError": "stage.busy",
    "AbortError": "stage.busy"
  },
  "settings": {
    "defaults": {
      "camera": "",
      "resolution": "auto",
      "timer": 0,
      "mirror": true,
      "grid": false,
      "microphone": true,
      "format": "jpeg",
      "quality": 92,
      "ratio": "auto",
      "effect": "none",
      "gesture": false,
      "photoStyle": "single",
      "videoStyle": "normal",
      "interval": 5,
      "videoFormat": "auto",
      "bitrate": 0,
      "frameRate": 0,
      "smile": false,
      "scan": false
    },
    "fields": [
      {
        "id": "resolution",
        "type": "select",
        "optionsFrom": {
          "list": "resolutions",
          "value": "id",
          "labelPrefix": "resolution."
        },
        "label": "set.resolution"
      },
      {
        "id": "ratio",
        "type": "select",
        "optionsFrom": {
          "list": "ratios",
          "value": "id",
          "labelPrefix": "ratio."
        },
        "label": "set.ratio"
      },
      {
        "id": "timer",
        "type": "select",
        "optionsFrom": {
          "list": "timers",
          "labelPrefix": "timer."
        },
        "label": "set.timer"
      },
      {
        "id": "photoStyle",
        "type": "select",
        "optionsFrom": {
          "list": "modes.photo",
          "labelPrefix": "style."
        },
        "label": "set.photoStyle"
      },
      {
        "id": "videoStyle",
        "type": "select",
        "optionsFrom": {
          "list": "modes.video",
          "labelPrefix": "style."
        },
        "label": "set.videoStyle"
      },
      {
        "id": "interval",
        "type": "select",
        "optionsFrom": {
          "list": "intervals",
          "labelPrefix": "interval."
        },
        "label": "set.interval"
      },
      {
        "id": "videoFormat",
        "type": "select",
        "optionsFrom": {
          "list": "videoFormats",
          "labelPrefix": "videoFormat."
        },
        "label": "set.videoFormat"
      },
      {
        "id": "bitrate",
        "type": "select",
        "optionsFrom": {
          "list": "bitrates",
          "labelPrefix": "bitrate."
        },
        "label": "set.bitrate"
      },
      {
        "id": "frameRate",
        "type": "select",
        "optionsFrom": {
          "list": "frameRates",
          "labelPrefix": "framerate."
        },
        "label": "set.frameRate"
      },
      {
        "id": "mirror",
        "type": "checkbox",
        "label": "set.mirror",
        "hint": "mirror.hint"
      },
      {
        "id": "grid",
        "type": "checkbox",
        "label": "set.grid"
      },
      {
        "id": "microphone",
        "type": "checkbox",
        "label": "set.microphone",
        "hint": "microphone.hint"
      },
      {
        "id": "format",
        "type": "select",
        "optionsFrom": {
          "list": "photoFormats",
          "value": "id",
          "label": "name"
        },
        "label": "set.format"
      },
      {
        "id": "quality",
        "type": "range",
        "min": 50,
        "max": 100,
        "step": 1,
        "label": "set.quality"
      },
      {
        "id": "effect",
        "type": "select",
        "optionsFrom": {
          "list": "effects",
          "value": "id",
          "labelPrefix": "effect."
        },
        "label": "set.effect"
      },
      {
        "id": "gesture",
        "type": "checkbox",
        "label": "set.gesture",
        "hint": "gesture.hint"
      },
      {
        "id": "smile",
        "type": "checkbox",
        "label": "set.smile",
        "hint": "smile.hint"
      },
      {
        "id": "scan",
        "type": "checkbox",
        "label": "set.scan",
        "hint": "scan.hint"
      }
    ],
    "panels": [
      "shotData"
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
      "en-US": "Ca<span class=\"highlight\">{highlight}</span>",
      "zh-CN": "Ca<span class=\"highlight\">{highlight}</span>",
      "ar-SA": "Ca<span class=\"highlight\">{highlight}</span>"
    },
    "mode.label": {
      "en-US": "Mode",
      "zh-CN": "模式",
      "ar-SA": "الوضع"
    },
    "mode.photo": {
      "en-US": "Photo",
      "zh-CN": "照片",
      "ar-SA": "صورة"
    },
    "mode.video": {
      "en-US": "Video",
      "zh-CN": "视频",
      "ar-SA": "فيديو"
    },
    "camera.label": {
      "en-US": "Camera",
      "zh-CN": "摄像头",
      "ar-SA": "الكاميرا"
    },
    "camera.default": {
      "en-US": "Default camera",
      "zh-CN": "默认摄像头",
      "ar-SA": "الكاميرا الافتراضية"
    },
    "camera.unnamed": {
      "en-US": "Camera {number}",
      "zh-CN": "摄像头 {number}",
      "ar-SA": "الكاميرا {number}"
    },
    "resolution.label": {
      "en-US": "Resolution",
      "zh-CN": "分辨率",
      "ar-SA": "الدقة"
    },
    "resolution.auto": {
      "en-US": "Automatic (the camera chooses)",
      "zh-CN": "自动（由摄像头决定）",
      "ar-SA": "تلقائي (تختاره الكاميرا)"
    },
    "resolution.720": {
      "en-US": "HD 720p · 1280 × 720",
      "zh-CN": "HD 720p · 1280 × 720",
      "ar-SA": "HD 720p · 1280 × 720"
    },
    "resolution.1080": {
      "en-US": "Full HD 1080p · 1920 × 1080",
      "zh-CN": "Full HD 1080p · 1920 × 1080",
      "ar-SA": "Full HD 1080p · 1920 × 1080"
    },
    "resolution.2160": {
      "en-US": "4K 2160p · 3840 × 2160",
      "zh-CN": "4K 2160p · 3840 × 2160",
      "ar-SA": "4K 2160p · 3840 × 2160"
    },
    "timer.label": {
      "en-US": "Timer",
      "zh-CN": "定时器",
      "ar-SA": "المؤقّت"
    },
    "timer.0": {
      "en-US": "Off",
      "zh-CN": "关闭",
      "ar-SA": "إيقاف"
    },
    "timer.3": {
      "en-US": "3 seconds",
      "zh-CN": "3 秒",
      "ar-SA": "3 ثوانٍ"
    },
    "timer.5": {
      "en-US": "5 seconds",
      "zh-CN": "5 秒",
      "ar-SA": "5 ثوانٍ"
    },
    "timer.10": {
      "en-US": "10 seconds",
      "zh-CN": "10 秒",
      "ar-SA": "10 ثوانٍ"
    },
    "mirror.label": {
      "en-US": "Mirror",
      "zh-CN": "镜像",
      "ar-SA": "مرآة"
    },
    "mirror.hint": {
      "en-US": "Flips the preview and the photos, like a mirror. Videos are not flipped.",
      "zh-CN": "翻转预览和照片，就像镜子。视频不会翻转。",
      "ar-SA": "تقلب المعاينة والصور مثل المرآة. لا تُقلب مقاطع الفيديو."
    },
    "grid.label": {
      "en-US": "Grid",
      "zh-CN": "网格",
      "ar-SA": "شبكة"
    },
    "microphone.label": {
      "en-US": "Microphone",
      "zh-CN": "麦克风",
      "ar-SA": "الميكروفون"
    },
    "microphone.hint": {
      "en-US": "Records the sound with the video. The browser asks for the microphone when the recording starts.",
      "zh-CN": "录制视频时同时录音。开始录制时浏览器会请求使用麦克风。",
      "ar-SA": "يسجّل الصوت مع الفيديو. يطلب المتصفح الميكروفون عند بدء التسجيل."
    },
    "format.label": {
      "en-US": "Photo format",
      "zh-CN": "照片格式",
      "ar-SA": "صيغة الصورة"
    },
    "quality.label": {
      "en-US": "Photo quality",
      "zh-CN": "照片质量",
      "ar-SA": "جودة الصورة"
    },
    "shutter.photo": {
      "en-US": "Take a photo",
      "zh-CN": "拍照",
      "ar-SA": "التقاط صورة"
    },
    "shutter.video": {
      "en-US": "Start recording",
      "zh-CN": "开始录制",
      "ar-SA": "بدء التسجيل"
    },
    "shutter.stop": {
      "en-US": "Stop recording",
      "zh-CN": "停止录制",
      "ar-SA": "إيقاف التسجيل"
    },
    "shutter.cancel": {
      "en-US": "Cancel the timer",
      "zh-CN": "取消定时",
      "ar-SA": "إلغاء المؤقّت"
    },
    "stage.start": {
      "en-US": "Start the camera",
      "zh-CN": "启动摄像头",
      "ar-SA": "تشغيل الكاميرا"
    },
    "stage.starting": {
      "en-US": "Starting the camera…",
      "zh-CN": "正在启动摄像头…",
      "ar-SA": "جارٍ تشغيل الكاميرا…"
    },
    "stage.retry": {
      "en-US": "Try again",
      "zh-CN": "重试",
      "ar-SA": "حاول مجددًا"
    },
    "stage.denied": {
      "en-US": "The camera is blocked. Allow it in the settings of your browser for this site, then try again.",
      "zh-CN": "摄像头被阻止。请在浏览器设置中允许此网站使用，然后重试。",
      "ar-SA": "الكاميرا محظورة. اسمح بها في إعدادات المتصفح لهذا الموقع ثم حاول مجددًا."
    },
    "stage.none": {
      "en-US": "No camera was found on this device.",
      "zh-CN": "此设备上未找到摄像头。",
      "ar-SA": "لم يُعثر على كاميرا في هذا الجهاز."
    },
    "stage.busy": {
      "en-US": "The camera cannot be opened: another program may be using it.",
      "zh-CN": "无法打开摄像头：可能有其他程序正在使用。",
      "ar-SA": "تعذّر فتح الكاميرا: ربما يستخدمها برنامج آخر."
    },
    "stage.unsupported": {
      "en-US": "This page cannot use a camera: open it over https in a browser that supports it.",
      "zh-CN": "此页面无法使用摄像头：请通过 https 在支持的浏览器中打开。",
      "ar-SA": "لا يمكن لهذه الصفحة استخدام الكاميرا: افتحها عبر https في متصفح يدعمها."
    },
    "stage.failed": {
      "en-US": "The camera could not be started: {message}",
      "zh-CN": "无法启动摄像头：{message}",
      "ar-SA": "تعذّر تشغيل الكاميرا: {message}"
    },
    "status.idle": {
      "en-US": "Start the camera to begin. Nothing is uploaded: your photos and videos stay in this browser until you save them.",
      "zh-CN": "启动摄像头即可开始。不会上传任何内容：照片和视频在你保存之前只留在此浏览器中。",
      "ar-SA": "شغّل الكاميرا للبدء. لا يُرفع شيء: تبقى صورك ومقاطعك في هذا المتصفح حتى تحفظها."
    },
    "status.photo": {
      "en-US": "Press Space or the round button to take a photo.",
      "zh-CN": "按空格键或圆形按钮拍照。",
      "ar-SA": "اضغط المسافة أو الزر الدائري لالتقاط صورة."
    },
    "status.video": {
      "en-US": "Press Space or the round button to start recording.",
      "zh-CN": "按空格键或圆形按钮开始录制。",
      "ar-SA": "اضغط المسافة أو الزر الدائري لبدء التسجيل."
    },
    "status.recording": {
      "en-US": "Recording. Press Space or the round button to stop.",
      "zh-CN": "正在录制。按空格键或圆形按钮停止。",
      "ar-SA": "يجري التسجيل. اضغط المسافة أو الزر الدائري للإيقاف."
    },
    "shot.download": {
      "en-US": "Download",
      "zh-CN": "下载",
      "ar-SA": "تنزيل"
    },
    "shot.save": {
      "en-US": "Save to Drive",
      "zh-CN": "保存到云盘",
      "ar-SA": "حفظ في المساحة"
    },
    "shot.delete": {
      "en-US": "Delete",
      "zh-CN": "删除",
      "ar-SA": "حذف"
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
    "record.unsupported": {
      "en-US": "This browser cannot record video.",
      "zh-CN": "此浏览器无法录制视频。",
      "ar-SA": "لا يستطيع هذا المتصفح تسجيل الفيديو."
    },
    "microphone.denied": {
      "en-US": "The microphone is not available, so the video has no sound.",
      "zh-CN": "麦克风不可用，视频将没有声音。",
      "ar-SA": "الميكروفون غير متاح، لذا لن يكون للفيديو صوت."
    },
    "record.failed": {
      "en-US": "The recording failed: {message}",
      "zh-CN": "录制失败：{message}",
      "ar-SA": "فشل التسجيل: {message}"
    },
    "photo.failed": {
      "en-US": "The photo could not be made: {message}",
      "zh-CN": "无法生成照片：{message}",
      "ar-SA": "تعذّر إنشاء الصورة: {message}"
    },
    "set.resolution": {
      "en-US": "Resolution",
      "zh-CN": "分辨率",
      "ar-SA": "الدقة"
    },
    "set.timer": {
      "en-US": "Timer",
      "zh-CN": "定时器",
      "ar-SA": "المؤقّت"
    },
    "set.mirror": {
      "en-US": "Mirror",
      "zh-CN": "镜像",
      "ar-SA": "مرآة"
    },
    "set.grid": {
      "en-US": "Grid",
      "zh-CN": "网格",
      "ar-SA": "شبكة"
    },
    "set.microphone": {
      "en-US": "Microphone",
      "zh-CN": "麦克风",
      "ar-SA": "الميكروفون"
    },
    "set.format": {
      "en-US": "Photo format",
      "zh-CN": "照片格式",
      "ar-SA": "صيغة الصورة"
    },
    "set.quality": {
      "en-US": "Photo quality",
      "zh-CN": "照片质量",
      "ar-SA": "جودة الصورة"
    },
    "menu.label": {
      "en-US": "Controls",
      "zh-CN": "控制",
      "ar-SA": "عناصر التحكم"
    },
    "group.camera": {
      "en-US": "Camera",
      "zh-CN": "摄像头",
      "ar-SA": "الكاميرا"
    },
    "group.view": {
      "en-US": "View",
      "zh-CN": "视图",
      "ar-SA": "العرض"
    },
    "group.effects": {
      "en-US": "Effects",
      "zh-CN": "特效",
      "ar-SA": "المؤثرات"
    },
    "group.gesture": {
      "en-US": "Gesture",
      "zh-CN": "手势",
      "ar-SA": "الإيماءة"
    },
    "ratio.label": {
      "en-US": "Aspect ratio",
      "zh-CN": "宽高比",
      "ar-SA": "نسبة العرض إلى الارتفاع"
    },
    "ratio.auto": {
      "en-US": "Original",
      "zh-CN": "原始",
      "ar-SA": "الأصلية"
    },
    "ratio.1:1": {
      "en-US": "1:1",
      "zh-CN": "1:1",
      "ar-SA": "1:1"
    },
    "ratio.4:3": {
      "en-US": "4:3",
      "zh-CN": "4:3",
      "ar-SA": "4:3"
    },
    "ratio.3:2": {
      "en-US": "3:2",
      "zh-CN": "3:2",
      "ar-SA": "3:2"
    },
    "ratio.16:9": {
      "en-US": "16:9",
      "zh-CN": "16:9",
      "ar-SA": "16:9"
    },
    "ratio.9:16": {
      "en-US": "9:16",
      "zh-CN": "9:16",
      "ar-SA": "9:16"
    },
    "effect.none": {
      "en-US": "No effect",
      "zh-CN": "无特效",
      "ar-SA": "بلا مؤثر"
    },
    "effect.blur": {
      "en-US": "Blur the background",
      "zh-CN": "模糊背景",
      "ar-SA": "تمويه الخلفية"
    },
    "effect.pixelate": {
      "en-US": "Pixelate the background",
      "zh-CN": "背景马赛克",
      "ar-SA": "تحويل الخلفية إلى بكسلات"
    },
    "effect.mono": {
      "en-US": "Black and white",
      "zh-CN": "黑白",
      "ar-SA": "أبيض وأسود"
    },
    "effect.warm": {
      "en-US": "Warm",
      "zh-CN": "暖色",
      "ar-SA": "دافئ"
    },
    "effect.glasses": {
      "en-US": "Sunglasses",
      "zh-CN": "墨镜",
      "ar-SA": "نظارة شمسية"
    },
    "effect.clown": {
      "en-US": "Clown nose",
      "zh-CN": "小丑鼻",
      "ar-SA": "أنف المهرج"
    },
    "effect.hat": {
      "en-US": "Party hat",
      "zh-CN": "派对帽",
      "ar-SA": "قبعة الحفلات"
    },
    "effect.cat": {
      "en-US": "Cat",
      "zh-CN": "小猫",
      "ar-SA": "قطة"
    },
    "effect.mesh": {
      "en-US": "Face mesh",
      "zh-CN": "面部网格",
      "ar-SA": "شبكة الوجه"
    },
    "effect.loading": {
      "en-US": "Loading the effect… It downloads once.",
      "zh-CN": "正在加载特效…只需下载一次。",
      "ar-SA": "جارٍ تحميل المؤثر… يُنزَّل مرة واحدة."
    },
    "effect.failed": {
      "en-US": "The effect could not be loaded: {message}",
      "zh-CN": "无法加载特效：{message}",
      "ar-SA": "تعذّر تحميل المؤثر: {message}"
    },
    "gesture.label": {
      "en-US": "Control with hand gestures",
      "zh-CN": "用手势控制",
      "ar-SA": "التحكم بإيماءات اليد"
    },
    "gesture.hint": {
      "en-US": "A V sign takes the photo or starts and stops the recording, with the timer. A thumb up changes between photo and video. A closed fist stops. Hold the sign for a moment. The hand model downloads once.",
      "zh-CN": "V 手势拍照或开始/停止录制（含定时器）。竖起大拇指切换照片与视频。握拳停止。请稍作停留。手势模型只需下载一次。",
      "ar-SA": "إشارة V تلتقط الصورة أو تبدأ التسجيل وتوقفه مع المؤقّت. إبهام مرفوع يبدّل بين الصورة والفيديو. قبضة مغلقة توقف. ثبّت الإشارة لحظة. يُنزَّل نموذج اليد مرة واحدة."
    },
    "set.ratio": {
      "en-US": "Aspect ratio",
      "zh-CN": "宽高比",
      "ar-SA": "نسبة العرض إلى الارتفاع"
    },
    "set.effect": {
      "en-US": "Effect",
      "zh-CN": "特效",
      "ar-SA": "المؤثر"
    },
    "set.gesture": {
      "en-US": "Control with hand gestures",
      "zh-CN": "用手势控制",
      "ar-SA": "التحكم بإيماءات اليد"
    },
    "resolution.360": {
      "en-US": "360p · 640 × 360",
      "zh-CN": "360p · 640 × 360",
      "ar-SA": "360p · 640 × 360"
    },
    "resolution.480": {
      "en-US": "480p · 640 × 480",
      "zh-CN": "480p · 640 × 480",
      "ar-SA": "480p · 640 × 480"
    },
    "resolution.1440": {
      "en-US": "QHD 1440p · 2560 × 1440",
      "zh-CN": "QHD 1440p · 2560 × 1440",
      "ar-SA": "QHD 1440p · 2560 × 1440"
    },
    "resolution.max": {
      "en-US": "Maximum (the best the camera gives)",
      "zh-CN": "最高（摄像头支持的最佳画质）",
      "ar-SA": "الأقصى (أفضل ما تقدمه الكاميرا)"
    },
    "resolution.actual": {
      "en-US": "Now: {size}",
      "zh-CN": "当前：{size}",
      "ar-SA": "الآن: {size}"
    },
    "effect.label": {
      "en-US": "Effect",
      "zh-CN": "特效",
      "ar-SA": "المؤثر"
    },
    "gallery.label": {
      "en-US": "View all shots",
      "zh-CN": "查看所有照片和视频",
      "ar-SA": "عرض كل اللقطات"
    },
    "gallery.title": {
      "en-US": "This session",
      "zh-CN": "本次会话",
      "ar-SA": "هذه الجلسة"
    },
    "group.capture": {
      "en-US": "Capture",
      "zh-CN": "拍摄",
      "ar-SA": "الالتقاط"
    },
    "group.video": {
      "en-US": "Video",
      "zh-CN": "视频",
      "ar-SA": "الفيديو"
    },
    "group.controls": {
      "en-US": "Camera controls",
      "zh-CN": "摄像头控制",
      "ar-SA": "عناصر تحكم الكاميرا"
    },
    "group.auto": {
      "en-US": "Automatic",
      "zh-CN": "自动",
      "ar-SA": "تلقائي"
    },
    "style.label": {
      "en-US": "Style",
      "zh-CN": "样式",
      "ar-SA": "النمط"
    },
    "style.single": {
      "en-US": "Single photo",
      "zh-CN": "单张照片",
      "ar-SA": "صورة واحدة"
    },
    "style.burst": {
      "en-US": "Burst · 10 photos",
      "zh-CN": "连拍 · 10 张",
      "ar-SA": "التقاط متتابع · 10 صور"
    },
    "style.strip": {
      "en-US": "Photo strip · 4 photos",
      "zh-CN": "照片条 · 4 张",
      "ar-SA": "شريط صور · 4 صور"
    },
    "style.normal": {
      "en-US": "Normal video",
      "zh-CN": "普通视频",
      "ar-SA": "فيديو عادي"
    },
    "style.timelapse": {
      "en-US": "Time-lapse",
      "zh-CN": "延时摄影",
      "ar-SA": "فاصل زمني"
    },
    "interval.label": {
      "en-US": "Time-lapse interval",
      "zh-CN": "延时间隔",
      "ar-SA": "الفاصل بين اللقطات"
    },
    "interval.1": {
      "en-US": "1 second",
      "zh-CN": "1 秒",
      "ar-SA": "ثانية واحدة"
    },
    "interval.2": {
      "en-US": "2 seconds",
      "zh-CN": "2 秒",
      "ar-SA": "ثانيتان"
    },
    "interval.5": {
      "en-US": "5 seconds",
      "zh-CN": "5 秒",
      "ar-SA": "5 ثوانٍ"
    },
    "interval.10": {
      "en-US": "10 seconds",
      "zh-CN": "10 秒",
      "ar-SA": "10 ثوانٍ"
    },
    "interval.30": {
      "en-US": "30 seconds",
      "zh-CN": "30 秒",
      "ar-SA": "30 ثانية"
    },
    "interval.60": {
      "en-US": "1 minute",
      "zh-CN": "1 分钟",
      "ar-SA": "دقيقة واحدة"
    },
    "videoFormat.label": {
      "en-US": "Video format",
      "zh-CN": "视频格式",
      "ar-SA": "صيغة الفيديو"
    },
    "videoFormat.auto": {
      "en-US": "Automatic",
      "zh-CN": "自动",
      "ar-SA": "تلقائي"
    },
    "videoFormat.webm": {
      "en-US": "WebM",
      "zh-CN": "WebM",
      "ar-SA": "WebM"
    },
    "videoFormat.mp4": {
      "en-US": "MP4",
      "zh-CN": "MP4",
      "ar-SA": "MP4"
    },
    "bitrate.label": {
      "en-US": "Video bitrate",
      "zh-CN": "视频码率",
      "ar-SA": "معدل بتات الفيديو"
    },
    "bitrate.0": {
      "en-US": "Automatic",
      "zh-CN": "自动",
      "ar-SA": "تلقائي"
    },
    "bitrate.2": {
      "en-US": "2 Mbps",
      "zh-CN": "2 Mbps",
      "ar-SA": "2 Mbps"
    },
    "bitrate.5": {
      "en-US": "5 Mbps",
      "zh-CN": "5 Mbps",
      "ar-SA": "5 Mbps"
    },
    "bitrate.10": {
      "en-US": "10 Mbps",
      "zh-CN": "10 Mbps",
      "ar-SA": "10 Mbps"
    },
    "bitrate.25": {
      "en-US": "25 Mbps",
      "zh-CN": "25 Mbps",
      "ar-SA": "25 Mbps"
    },
    "framerate.label": {
      "en-US": "Frame rate",
      "zh-CN": "帧率",
      "ar-SA": "معدل الإطارات"
    },
    "framerate.0": {
      "en-US": "Automatic",
      "zh-CN": "自动",
      "ar-SA": "تلقائي"
    },
    "framerate.24": {
      "en-US": "24 fps",
      "zh-CN": "24 fps",
      "ar-SA": "24 fps"
    },
    "framerate.30": {
      "en-US": "30 fps",
      "zh-CN": "30 fps",
      "ar-SA": "30 fps"
    },
    "framerate.60": {
      "en-US": "60 fps",
      "zh-CN": "60 fps",
      "ar-SA": "60 fps"
    },
    "control.zoom": {
      "en-US": "Zoom",
      "zh-CN": "变焦",
      "ar-SA": "التكبير"
    },
    "control.exposureCompensation": {
      "en-US": "Exposure",
      "zh-CN": "曝光",
      "ar-SA": "التعريض"
    },
    "control.brightness": {
      "en-US": "Brightness",
      "zh-CN": "亮度",
      "ar-SA": "السطوع"
    },
    "control.contrast": {
      "en-US": "Contrast",
      "zh-CN": "对比度",
      "ar-SA": "التباين"
    },
    "control.saturation": {
      "en-US": "Saturation",
      "zh-CN": "饱和度",
      "ar-SA": "التشبع"
    },
    "control.sharpness": {
      "en-US": "Sharpness",
      "zh-CN": "锐度",
      "ar-SA": "الحدة"
    },
    "control.colorTemperature": {
      "en-US": "Colour temperature",
      "zh-CN": "色温",
      "ar-SA": "حرارة اللون"
    },
    "control.focusDistance": {
      "en-US": "Focus distance",
      "zh-CN": "对焦距离",
      "ar-SA": "مسافة التركيز"
    },
    "control.focusMode": {
      "en-US": "Focus",
      "zh-CN": "对焦",
      "ar-SA": "التركيز"
    },
    "control.exposureMode": {
      "en-US": "Exposure mode",
      "zh-CN": "曝光模式",
      "ar-SA": "وضع التعريض"
    },
    "control.whiteBalanceMode": {
      "en-US": "White balance",
      "zh-CN": "白平衡",
      "ar-SA": "توازن اللون الأبيض"
    },
    "control.torch": {
      "en-US": "Flash light",
      "zh-CN": "补光灯",
      "ar-SA": "ضوء الفلاش"
    },
    "control.value.continuous": {
      "en-US": "Automatic",
      "zh-CN": "自动",
      "ar-SA": "تلقائي"
    },
    "control.value.manual": {
      "en-US": "Manual",
      "zh-CN": "手动",
      "ar-SA": "يدوي"
    },
    "control.value.single-shot": {
      "en-US": "Once",
      "zh-CN": "单次",
      "ar-SA": "مرة واحدة"
    },
    "control.value.none": {
      "en-US": "Off",
      "zh-CN": "关闭",
      "ar-SA": "إيقاف"
    },
    "effect.green": {
      "en-US": "Green background",
      "zh-CN": "绿色背景",
      "ar-SA": "خلفية خضراء"
    },
    "effect.sunset": {
      "en-US": "Sunset background",
      "zh-CN": "日落背景",
      "ar-SA": "خلفية الغروب"
    },
    "effect.space": {
      "en-US": "Space background",
      "zh-CN": "太空背景",
      "ar-SA": "خلفية الفضاء"
    },
    "effect.devil": {
      "en-US": "Devil horns",
      "zh-CN": "恶魔角",
      "ar-SA": "قرون الشيطان"
    },
    "effect.crown": {
      "en-US": "Crown",
      "zh-CN": "皇冠",
      "ar-SA": "تاج"
    },
    "effect.tears": {
      "en-US": "Tears",
      "zh-CN": "眼泪",
      "ar-SA": "دموع"
    },
    "effect.mustache": {
      "en-US": "Mustache",
      "zh-CN": "小胡子",
      "ar-SA": "شارب"
    },
    "smile.label": {
      "en-US": "Take the photo when I smile",
      "zh-CN": "微笑时自动拍照",
      "ar-SA": "التقاط الصورة عند ابتسامي"
    },
    "smile.hint": {
      "en-US": "Smile at the camera and hold it for a moment: it works like the round button, with the timer. The face model downloads once.",
      "zh-CN": "对着摄像头微笑并稍作停留：作用与圆形按钮相同，包括定时器。人脸模型只需下载一次。",
      "ar-SA": "ابتسم للكاميرا وثبّت الابتسامة لحظة: تعمل مثل الزر الدائري مع المؤقّت. يُنزَّل نموذج الوجه مرة واحدة."
    },
    "scan.label": {
      "en-US": "Scan QR codes and barcodes",
      "zh-CN": "扫描二维码和条形码",
      "ar-SA": "مسح رموز QR والباركود"
    },
    "scan.hint": {
      "en-US": "Hold a code in front of the camera. What it says is shown, and a link can be opened. Nothing is uploaded.",
      "zh-CN": "把二维码放在摄像头前。会显示其内容，链接可以直接打开。不会上传任何内容。",
      "ar-SA": "ضع الرمز أمام الكاميرا. يظهر ما يحتويه ويمكن فتح الرابط. لا يُرفع شيء."
    },
    "scan.title": {
      "en-US": "Code found",
      "zh-CN": "发现二维码",
      "ar-SA": "تم العثور على رمز"
    },
    "scan.open": {
      "en-US": "Open the link",
      "zh-CN": "打开链接",
      "ar-SA": "فتح الرابط"
    },
    "scan.copy": {
      "en-US": "Copy",
      "zh-CN": "复制",
      "ar-SA": "نسخ"
    },
    "scan.copied": {
      "en-US": "Copied.",
      "zh-CN": "已复制。",
      "ar-SA": "تم النسخ."
    },
    "shot.copy": {
      "en-US": "Copy the photo",
      "zh-CN": "复制照片",
      "ar-SA": "نسخ الصورة"
    },
    "shot.copied": {
      "en-US": "The photo is copied.",
      "zh-CN": "照片已复制。",
      "ar-SA": "تم نسخ الصورة."
    },
    "shot.share": {
      "en-US": "Share",
      "zh-CN": "分享",
      "ar-SA": "مشاركة"
    },
    "copy.failed": {
      "en-US": "Could not copy: {message}",
      "zh-CN": "无法复制：{message}",
      "ar-SA": "تعذّر النسخ: {message}"
    },
    "store.failed": {
      "en-US": "This shot could not be kept in this browser: {message}",
      "zh-CN": "无法在此浏览器中保留这张：{message}",
      "ar-SA": "تعذّر حفظ هذه اللقطة في هذا المتصفح: {message}"
    },
    "timelapse.making": {
      "en-US": "Making the time-lapse video…",
      "zh-CN": "正在生成延时视频…",
      "ar-SA": "جارٍ إنشاء فيديو الفاصل الزمني…"
    },
    "strip.failed": {
      "en-US": "The photo strip could not be made: {message}",
      "zh-CN": "无法生成照片条：{message}",
      "ar-SA": "تعذّر إنشاء شريط الصور: {message}"
    },
    "shots.title": {
      "en-US": "Shots in this browser",
      "zh-CN": "此浏览器中的照片和视频",
      "ar-SA": "اللقطات في هذا المتصفح"
    },
    "shots.hint": {
      "en-US": "Camu keeps your photos and videos in this browser until you delete them.",
      "zh-CN": "Camu 会把你的照片和视频保留在此浏览器中，直到你删除它们。",
      "ar-SA": "يحتفظ Camu بصورك ومقاطعك في هذا المتصفح حتى تحذفها."
    },
    "shots.delete": {
      "en-US": "Delete all shots",
      "zh-CN": "删除所有照片和视频",
      "ar-SA": "حذف كل اللقطات"
    },
    "shots.confirm": {
      "en-US": "Delete {n} photos and videos kept in this browser? Those that were not saved or downloaded are lost.",
      "zh-CN": "要删除此浏览器中保留的 {n} 个照片和视频吗？未保存或下载的将会丢失。",
      "ar-SA": "هل تريد حذف {n} من الصور والمقاطع المحفوظة في هذا المتصفح؟ ما لم يُحفظ أو يُنزَّل سيضيع."
    },
    "shots.none": {
      "en-US": "There are no shots in this browser.",
      "zh-CN": "此浏览器中没有照片或视频。",
      "ar-SA": "لا توجد لقطات في هذا المتصفح."
    },
    "shots.deleted": {
      "en-US": "The shots are deleted.",
      "zh-CN": "已删除。",
      "ar-SA": "تم الحذف."
    },
    "set.photoStyle": {
      "en-US": "Photo style",
      "zh-CN": "照片样式",
      "ar-SA": "نمط الصورة"
    },
    "set.videoStyle": {
      "en-US": "Video style",
      "zh-CN": "视频样式",
      "ar-SA": "نمط الفيديو"
    },
    "set.interval": {
      "en-US": "Time-lapse interval",
      "zh-CN": "延时间隔",
      "ar-SA": "الفاصل بين اللقطات"
    },
    "set.videoFormat": {
      "en-US": "Video format",
      "zh-CN": "视频格式",
      "ar-SA": "صيغة الفيديو"
    },
    "set.bitrate": {
      "en-US": "Video bitrate",
      "zh-CN": "视频码率",
      "ar-SA": "معدل بتات الفيديو"
    },
    "set.frameRate": {
      "en-US": "Frame rate",
      "zh-CN": "帧率",
      "ar-SA": "معدل الإطارات"
    },
    "set.smile": {
      "en-US": "Take the photo when I smile",
      "zh-CN": "微笑时自动拍照",
      "ar-SA": "التقاط الصورة عند ابتسامي"
    },
    "set.scan": {
      "en-US": "Scan QR codes and barcodes",
      "zh-CN": "扫描二维码和条形码",
      "ar-SA": "مسح رموز QR والباركود"
    },
    "status.sequence": {
      "en-US": "Taking photos. Press the round button to cancel.",
      "zh-CN": "正在连续拍照。按圆形按钮取消。",
      "ar-SA": "جارٍ التقاط الصور. اضغط الزر الدائري للإلغاء."
    },
    "effect.group.effects": {
      "en-US": "Effects",
      "zh-CN": "特效",
      "ar-SA": "المؤثرات"
    },
    "effect.group.presets": {
      "en-US": "Presets",
      "zh-CN": "预设",
      "ar-SA": "الإعدادات المسبقة"
    },
    "preset.import": {
      "en-US": "Import a preset file",
      "zh-CN": "导入预设文件",
      "ar-SA": "استيراد ملف إعداد مسبق"
    },
    "preset.export": {
      "en-US": "Export this effect as a preset file",
      "zh-CN": "将此特效导出为预设文件",
      "ar-SA": "تصدير هذا المؤثر كملف إعداد مسبق"
    },
    "preset.delete": {
      "en-US": "Delete this preset",
      "zh-CN": "删除此预设",
      "ar-SA": "حذف هذا الإعداد المسبق"
    },
    "preset.imported": {
      "en-US": "The preset “{name}” is added.",
      "zh-CN": "已添加预设“{name}”。",
      "ar-SA": "تمت إضافة الإعداد المسبق «{name}»."
    },
    "preset.invalid": {
      "en-US": "This file is not a Camu preset: {message}",
      "zh-CN": "此文件不是 Camu 预设：{message}",
      "ar-SA": "هذا الملف ليس إعدادًا مسبقًا لـ Camu: {message}"
    },
    "preset.failed": {
      "en-US": "The preset could not be kept in this browser: {message}",
      "zh-CN": "无法在此浏览器中保留预设：{message}",
      "ar-SA": "تعذّر حفظ الإعداد المسبق في هذا المتصفح: {message}"
    },
    "preset.confirm": {
      "en-US": "Delete the preset “{name}”?",
      "zh-CN": "要删除预设“{name}”吗？",
      "ar-SA": "هل تريد حذف الإعداد المسبق «{name}»؟"
    },
    "preset.deleted": {
      "en-US": "The preset is deleted.",
      "zh-CN": "预设已删除。",
      "ar-SA": "تم حذف الإعداد المسبق."
    },
    "preset.exportFailed": {
      "en-US": "The preset could not be exported: {message}",
      "zh-CN": "无法导出预设：{message}",
      "ar-SA": "تعذّر تصدير الإعداد المسبق: {message}"
    }
  },
  "ratios": [
    {
      "id": "auto"
    },
    {
      "id": "1:1",
      "width": 1,
      "height": 1
    },
    {
      "id": "4:3",
      "width": 4,
      "height": 3
    },
    {
      "id": "3:2",
      "width": 3,
      "height": 2
    },
    {
      "id": "16:9",
      "width": 16,
      "height": 9
    },
    {
      "id": "9:16",
      "width": 9,
      "height": 16
    }
  ],
  "effects": [
    {
      "id": "none",
      "type": "none"
    },
    {
      "id": "blur",
      "type": "background",
      "fill": "blur",
      "amount": 0.012
    },
    {
      "id": "pixelate",
      "type": "background",
      "fill": "pixelate",
      "amount": 0.04
    },
    {
      "id": "mono",
      "type": "filter",
      "filter": "grayscale(1) contrast(1.1)"
    },
    {
      "id": "warm",
      "type": "filter",
      "filter": "sepia(0.45) saturate(1.5)"
    },
    {
      "id": "glasses",
      "type": "face",
      "parts": [
        {
          "shape": "circle",
          "at": [
            468
          ],
          "size": 0.3,
          "color": "#111111",
          "alpha": 0.85
        },
        {
          "shape": "circle",
          "at": [
            473
          ],
          "size": 0.3,
          "color": "#111111",
          "alpha": 0.85
        },
        {
          "shape": "ring",
          "at": [
            468
          ],
          "size": 0.3,
          "color": "#dadedf",
          "width": 0.015
        },
        {
          "shape": "ring",
          "at": [
            473
          ],
          "size": 0.3,
          "color": "#dadedf",
          "width": 0.015
        }
      ]
    },
    {
      "id": "clown",
      "type": "face",
      "parts": [
        {
          "shape": "circle",
          "at": [
            205
          ],
          "size": 0.13,
          "color": "#ef2142",
          "alpha": 0.45
        },
        {
          "shape": "circle",
          "at": [
            425
          ],
          "size": 0.13,
          "color": "#ef2142",
          "alpha": 0.45
        },
        {
          "shape": "circle",
          "at": [
            1
          ],
          "size": 0.15,
          "color": "#ef2142"
        }
      ]
    },
    {
      "id": "hat",
      "type": "face",
      "parts": [
        {
          "shape": "triangle",
          "at": [
            10
          ],
          "dy": -0.1,
          "size": 0.6,
          "height": 0.8,
          "color": "#f89520"
        },
        {
          "shape": "circle",
          "at": [
            10
          ],
          "size": 0.16,
          "color": "#dadedf",
          "dy": -0.9
        }
      ]
    },
    {
      "id": "cat",
      "type": "face",
      "parts": [
        {
          "shape": "triangle",
          "at": [
            103
          ],
          "dx": -0.03,
          "dy": -0.02,
          "size": 0.26,
          "height": 0.34,
          "color": "#dadedf"
        },
        {
          "shape": "triangle",
          "at": [
            332
          ],
          "dx": 0.03,
          "dy": -0.02,
          "size": 0.26,
          "height": 0.34,
          "color": "#dadedf"
        },
        {
          "shape": "circle",
          "at": [
            1
          ],
          "size": 0.09,
          "color": "#f4a6b8"
        },
        {
          "shape": "line",
          "at": [
            205
          ],
          "dx": -0.45,
          "dy": -0.05,
          "color": "#dadedf",
          "width": 0.012
        },
        {
          "shape": "line",
          "at": [
            205
          ],
          "dx": -0.45,
          "dy": 0.05,
          "color": "#dadedf",
          "width": 0.012
        },
        {
          "shape": "line",
          "at": [
            425
          ],
          "dx": 0.45,
          "dy": -0.05,
          "color": "#dadedf",
          "width": 0.012
        },
        {
          "shape": "line",
          "at": [
            425
          ],
          "dx": 0.45,
          "dy": 0.05,
          "color": "#dadedf",
          "width": 0.012
        }
      ]
    },
    {
      "id": "green",
      "type": "background",
      "fill": "color",
      "color": "#1cc93d"
    },
    {
      "id": "sunset",
      "type": "background",
      "fill": "gradient",
      "colors": [
        "#ef2142",
        "#f89520",
        "#1a1a1b"
      ]
    },
    {
      "id": "space",
      "type": "background",
      "fill": "gradient",
      "colors": [
        "#0b0b1a",
        "#2a1a5e",
        "#1782db"
      ]
    },
    {
      "id": "devil",
      "type": "face",
      "parts": [
        {
          "shape": "triangle",
          "at": [
            103
          ],
          "dx": -0.04,
          "dy": -0.05,
          "size": 0.2,
          "height": 0.35,
          "color": "#ef2142"
        },
        {
          "shape": "triangle",
          "at": [
            332
          ],
          "dx": 0.04,
          "dy": -0.05,
          "size": 0.2,
          "height": 0.35,
          "color": "#ef2142"
        }
      ]
    },
    {
      "id": "crown",
      "type": "face",
      "parts": [
        {
          "shape": "triangle",
          "at": [
            10
          ],
          "dx": -0.2,
          "dy": -0.08,
          "size": 0.22,
          "height": 0.3,
          "color": "#f89520"
        },
        {
          "shape": "triangle",
          "at": [
            10
          ],
          "dx": 0,
          "dy": -0.08,
          "size": 0.24,
          "height": 0.42,
          "color": "#f89520"
        },
        {
          "shape": "triangle",
          "at": [
            10
          ],
          "dx": 0.2,
          "dy": -0.08,
          "size": 0.22,
          "height": 0.3,
          "color": "#f89520"
        }
      ]
    },
    {
      "id": "tears",
      "type": "face",
      "parts": [
        {
          "shape": "circle",
          "at": [
            145
          ],
          "size": 0.06,
          "color": "#1782db",
          "dy": 0.15,
          "alpha": 0.8
        },
        {
          "shape": "circle",
          "at": [
            374
          ],
          "size": 0.06,
          "color": "#1782db",
          "dy": 0.15,
          "alpha": 0.8
        }
      ]
    },
    {
      "id": "mustache",
      "type": "face",
      "parts": [
        {
          "shape": "ellipse",
          "at": [
            0
          ],
          "dx": -0.1,
          "dy": -0.03,
          "size": 0.24,
          "height": 0.09,
          "tilt": -0.3,
          "color": "#1a1a1b"
        },
        {
          "shape": "ellipse",
          "at": [
            0
          ],
          "dx": 0.1,
          "dy": -0.03,
          "size": 0.24,
          "height": 0.09,
          "tilt": 0.3,
          "color": "#1a1a1b"
        }
      ]
    },
    {
      "id": "mesh",
      "type": "mesh",
      "color": "#1782db",
      "alpha": 0.6,
      "width": 0.0008
    }
  ],
  "landmarks": {
    "faceLeft": 234,
    "faceRight": 454,
    "eyeLeft": 468,
    "eyeRight": 473
  },
  "mediapipe": {
    "module": "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/vision_bundle.mjs",
    "wasm": "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm",
    "faces": 2,
    "models": {
      "segmenter": "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite",
      "face": "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
      "gesture": "https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task"
    }
  },
  "styles": {
    "single": {
      "kind": "single"
    },
    "burst": {
      "kind": "sequence",
      "count": 10,
      "gapMs": 200,
      "compose": "none"
    },
    "strip": {
      "kind": "sequence",
      "count": 4,
      "gapMs": 2000,
      "compose": "strip"
    },
    "normal": {
      "kind": "video"
    },
    "timelapse": {
      "kind": "timelapse",
      "playFps": 30
    }
  },
  "modes": {
    "photo": [
      "single",
      "burst",
      "strip"
    ],
    "video": [
      "normal",
      "timelapse"
    ]
  },
  "intervals": [
    1,
    2,
    5,
    10,
    30,
    60
  ],
  "videoFormats": [
    "auto",
    "webm",
    "mp4"
  ],
  "bitrates": [
    0,
    2,
    5,
    10,
    25
  ],
  "frameRates": [
    0,
    24,
    30,
    60
  ],
  "strip": {
    "background": "#ffffff",
    "margin": 0.04
  },
  "controls": [
    {
      "id": "zoom",
      "kind": "range"
    },
    {
      "id": "exposureCompensation",
      "kind": "range"
    },
    {
      "id": "brightness",
      "kind": "range"
    },
    {
      "id": "contrast",
      "kind": "range"
    },
    {
      "id": "saturation",
      "kind": "range"
    },
    {
      "id": "sharpness",
      "kind": "range"
    },
    {
      "id": "colorTemperature",
      "kind": "range"
    },
    {
      "id": "focusDistance",
      "kind": "range"
    },
    {
      "id": "focusMode",
      "kind": "select"
    },
    {
      "id": "exposureMode",
      "kind": "select"
    },
    {
      "id": "whiteBalanceMode",
      "kind": "select"
    },
    {
      "id": "torch",
      "kind": "toggle"
    }
  ],
  "gestures": [
    {
      "name": "Victory",
      "action": "shutter",
      "frames": 8
    },
    {
      "name": "Thumb_Up",
      "action": "mode",
      "frames": 12
    },
    {
      "name": "Closed_Fist",
      "action": "stop",
      "frames": 12
    }
  ],
  "smile": {
    "names": [
      "mouthSmileLeft",
      "mouthSmileRight"
    ],
    "threshold": 0.55,
    "frames": 6
  },
  "scanner": {
    "fallback": "https://cdn.jsdelivr.net/npm/jsqr@1.4.0/+esm",
    "everyMs": 300,
    "repeatMs": 4000,
    "size": 640
  },
  "presets": [
    "presets/pixel-pets.json"
  ],
  "presetLimits": {
    "maxBytes": 8000000,
    "maxSprites": 64,
    "maxSprite": 400000,
    "maxFixed": 8,
    "maxParts": 40,
    "maxLooks": 40,
    "maxOverlays": 12,
    "minCycle": 30,
    "landmarks": 478,
    "blends": [
      "source-over",
      "multiply",
      "screen",
      "overlay",
      "soft-light",
      "hard-light",
      "lighten",
      "darken",
      "color",
      "hue",
      "saturation",
      "luminosity"
    ]
  }
};
