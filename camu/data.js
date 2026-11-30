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
      "id": "2160",
      "width": 3840,
      "height": 2160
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
    "countdownStepMs": 1000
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
      "quality": 92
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
        "id": "timer",
        "type": "select",
        "optionsFrom": {
          "list": "timers",
          "labelPrefix": "timer."
        },
        "label": "set.timer"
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
      }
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
      "en-US": "Automatic",
      "zh-CN": "自动",
      "ar-SA": "تلقائي"
    },
    "resolution.720": {
      "en-US": "HD 720p",
      "zh-CN": "HD 720p",
      "ar-SA": "HD 720p"
    },
    "resolution.1080": {
      "en-US": "Full HD 1080p",
      "zh-CN": "Full HD 1080p",
      "ar-SA": "Full HD 1080p"
    },
    "resolution.2160": {
      "en-US": "4K 2160p",
      "zh-CN": "4K 2160p",
      "ar-SA": "4K 2160p"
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
    "shots.title": {
      "en-US": "This session",
      "zh-CN": "本次会话",
      "ar-SA": "هذه الجلسة"
    },
    "shots.empty": {
      "en-US": "Your photos and videos show up here. They are kept only until you leave this page, so save them first.",
      "zh-CN": "你的照片和视频会显示在这里。它们只保留到你离开此页面，请先保存。",
      "ar-SA": "تظهر صورك ومقاطعك هنا. تبقى فقط حتى تغادر هذه الصفحة، فاحفظها أولًا."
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
    }
  }
};
