export default {
  "name": {
    "en-US": "Calc{highlight} — a calculator in your browser",
    "zh-CN": "Calc{highlight} — 浏览器里的计算器",
    "ar-SA": "Calc{highlight} — آلة حاسبة في متصفحك"
  },
  "brandColor": "#f89520",
  "limits": {
    "exponentAbove": 1000000000000000,
    "exponentBelow": 0.000001,
    "zeroBelow": 1e-15,
    "factorialMax": 170,
    "historyMax": 200
  },
  "aliases": {
    "×": "*",
    "÷": "/",
    "−": "-",
    "–": "-",
    "π": "pi",
    "√": "sqrt",
    "∛": "cbrt"
  },
  "shortcuts": {
    "Enter": "equals",
    "=": "equals",
    "Escape": "clear"
  },
  "constants": [
    {
      "id": "pi",
      "math": "PI"
    },
    {
      "id": "e",
      "math": "E"
    }
  ],
  "functions": [
    {
      "id": "sin",
      "math": "sin",
      "angle": "in"
    },
    {
      "id": "cos",
      "math": "cos",
      "angle": "in"
    },
    {
      "id": "tan",
      "math": "tan",
      "angle": "in"
    },
    {
      "id": "asin",
      "math": "asin",
      "angle": "out"
    },
    {
      "id": "acos",
      "math": "acos",
      "angle": "out"
    },
    {
      "id": "atan",
      "math": "atan",
      "angle": "out"
    },
    {
      "id": "sinh",
      "math": "sinh"
    },
    {
      "id": "cosh",
      "math": "cosh"
    },
    {
      "id": "tanh",
      "math": "tanh"
    },
    {
      "id": "ln",
      "math": "log"
    },
    {
      "id": "log",
      "math": "log10"
    },
    {
      "id": "log2",
      "math": "log2"
    },
    {
      "id": "exp",
      "math": "exp"
    },
    {
      "id": "sqrt",
      "math": "sqrt"
    },
    {
      "id": "cbrt",
      "math": "cbrt"
    },
    {
      "id": "abs",
      "math": "abs"
    },
    {
      "id": "floor",
      "math": "floor"
    },
    {
      "id": "ceil",
      "math": "ceil"
    },
    {
      "id": "round",
      "math": "round"
    }
  ],
  "angles": [
    {
      "id": "deg",
      "radians": 0.017453292519943295
    },
    {
      "id": "rad",
      "radians": 1
    }
  ],
  "modes": [
    {
      "id": "standard",
      "columns": 4,
      "rows": [
        [
          {
            "id": "memoryClear",
            "label": "MC",
            "action": "memoryClear",
            "title": "key.memoryClear",
            "kind": "memory"
          },
          {
            "id": "memoryRecall",
            "label": "MR",
            "action": "memoryRecall",
            "title": "key.memoryRecall",
            "kind": "memory"
          },
          {
            "id": "memoryAdd",
            "label": "M+",
            "action": "memoryAdd",
            "title": "key.memoryAdd",
            "kind": "memory"
          },
          {
            "id": "memorySubtract",
            "label": "M−",
            "action": "memorySubtract",
            "title": "key.memorySubtract",
            "kind": "memory"
          }
        ],
        [
          {
            "id": "backspace",
            "label": "⌫",
            "action": "backspace",
            "title": "key.backspace",
            "kind": "action"
          },
          {
            "id": "op%",
            "label": "%",
            "insert": "%",
            "kind": "operator",
            "continues": true
          },
          {
            "id": "ans",
            "label": "Ans",
            "insert": "Ans",
            "kind": "function",
            "title": "key.ans"
          },
          {
            "id": "op^",
            "label": "^",
            "insert": "^",
            "kind": "operator",
            "continues": true
          }
        ],
        [
          {
            "id": "clear",
            "label": "C",
            "action": "clear",
            "title": "key.clear",
            "kind": "danger"
          },
          {
            "id": "open",
            "label": "(",
            "insert": "(",
            "kind": "operator"
          },
          {
            "id": "op)",
            "label": ")",
            "insert": ")",
            "kind": "operator",
            "continues": true
          },
          {
            "id": "op÷",
            "label": "÷",
            "insert": "÷",
            "kind": "operator",
            "continues": true
          }
        ],
        [
          {
            "id": "k7",
            "label": "7",
            "insert": "7",
            "kind": "digit"
          },
          {
            "id": "k8",
            "label": "8",
            "insert": "8",
            "kind": "digit"
          },
          {
            "id": "k9",
            "label": "9",
            "insert": "9",
            "kind": "digit"
          },
          {
            "id": "op×",
            "label": "×",
            "insert": "×",
            "kind": "operator",
            "continues": true
          }
        ],
        [
          {
            "id": "k4",
            "label": "4",
            "insert": "4",
            "kind": "digit"
          },
          {
            "id": "k5",
            "label": "5",
            "insert": "5",
            "kind": "digit"
          },
          {
            "id": "k6",
            "label": "6",
            "insert": "6",
            "kind": "digit"
          },
          {
            "id": "op−",
            "label": "−",
            "insert": "−",
            "kind": "operator",
            "continues": true
          }
        ],
        [
          {
            "id": "k1",
            "label": "1",
            "insert": "1",
            "kind": "digit"
          },
          {
            "id": "k2",
            "label": "2",
            "insert": "2",
            "kind": "digit"
          },
          {
            "id": "k3",
            "label": "3",
            "insert": "3",
            "kind": "digit"
          },
          {
            "id": "op+",
            "label": "+",
            "insert": "+",
            "kind": "operator",
            "continues": true
          }
        ],
        [
          {
            "id": "negate",
            "label": "±",
            "action": "negate",
            "title": "key.negate",
            "kind": "operator"
          },
          {
            "id": "k0",
            "label": "0",
            "insert": "0",
            "kind": "digit"
          },
          {
            "id": "kdot",
            "label": ".",
            "insert": ".",
            "kind": "digit"
          },
          {
            "id": "equals",
            "label": "=",
            "action": "equals",
            "title": "key.equals",
            "kind": "equals"
          }
        ]
      ]
    },
    {
      "id": "scientific",
      "columns": 7,
      "rows": [
        [
          {
            "id": "fsin",
            "label": "sin",
            "insert": "sin(",
            "kind": "function"
          },
          {
            "id": "fcos",
            "label": "cos",
            "insert": "cos(",
            "kind": "function"
          },
          {
            "id": "ftan",
            "label": "tan",
            "insert": "tan(",
            "kind": "function"
          },
          {
            "id": "memoryClear",
            "label": "MC",
            "action": "memoryClear",
            "title": "key.memoryClear",
            "kind": "memory"
          },
          {
            "id": "memoryRecall",
            "label": "MR",
            "action": "memoryRecall",
            "title": "key.memoryRecall",
            "kind": "memory"
          },
          {
            "id": "memoryAdd",
            "label": "M+",
            "action": "memoryAdd",
            "title": "key.memoryAdd",
            "kind": "memory"
          },
          {
            "id": "memorySubtract",
            "label": "M−",
            "action": "memorySubtract",
            "title": "key.memorySubtract",
            "kind": "memory"
          }
        ],
        [
          {
            "id": "fasin",
            "label": "sin⁻¹",
            "insert": "asin(",
            "kind": "function"
          },
          {
            "id": "facos",
            "label": "cos⁻¹",
            "insert": "acos(",
            "kind": "function"
          },
          {
            "id": "fatan",
            "label": "tan⁻¹",
            "insert": "atan(",
            "kind": "function"
          },
          {
            "id": "backspace",
            "label": "⌫",
            "action": "backspace",
            "title": "key.backspace",
            "kind": "action"
          },
          {
            "id": "op%",
            "label": "%",
            "insert": "%",
            "kind": "operator",
            "continues": true
          },
          {
            "id": "ans",
            "label": "Ans",
            "insert": "Ans",
            "kind": "function",
            "title": "key.ans"
          },
          {
            "id": "op^",
            "label": "^",
            "insert": "^",
            "kind": "operator",
            "continues": true
          }
        ],
        [
          {
            "id": "fsinh",
            "label": "sinh",
            "insert": "sinh(",
            "kind": "function"
          },
          {
            "id": "fcosh",
            "label": "cosh",
            "insert": "cosh(",
            "kind": "function"
          },
          {
            "id": "ftanh",
            "label": "tanh",
            "insert": "tanh(",
            "kind": "function"
          },
          {
            "id": "clear",
            "label": "C",
            "action": "clear",
            "title": "key.clear",
            "kind": "danger"
          },
          {
            "id": "open",
            "label": "(",
            "insert": "(",
            "kind": "operator"
          },
          {
            "id": "op)",
            "label": ")",
            "insert": ")",
            "kind": "operator",
            "continues": true
          },
          {
            "id": "op÷",
            "label": "÷",
            "insert": "÷",
            "kind": "operator",
            "continues": true
          }
        ],
        [
          {
            "id": "fln",
            "label": "ln",
            "insert": "ln(",
            "kind": "function"
          },
          {
            "id": "flog",
            "label": "log",
            "insert": "log(",
            "kind": "function"
          },
          {
            "id": "fexp",
            "label": "eˣ",
            "insert": "exp(",
            "kind": "function"
          },
          {
            "id": "k7",
            "label": "7",
            "insert": "7",
            "kind": "digit"
          },
          {
            "id": "k8",
            "label": "8",
            "insert": "8",
            "kind": "digit"
          },
          {
            "id": "k9",
            "label": "9",
            "insert": "9",
            "kind": "digit"
          },
          {
            "id": "op×",
            "label": "×",
            "insert": "×",
            "kind": "operator",
            "continues": true
          }
        ],
        [
          {
            "id": "fsqrt",
            "label": "√",
            "insert": "sqrt(",
            "kind": "function"
          },
          {
            "id": "fcbrt",
            "label": "∛",
            "insert": "cbrt(",
            "kind": "function"
          },
          {
            "id": "fabs",
            "label": "|x|",
            "insert": "abs(",
            "kind": "function"
          },
          {
            "id": "k4",
            "label": "4",
            "insert": "4",
            "kind": "digit"
          },
          {
            "id": "k5",
            "label": "5",
            "insert": "5",
            "kind": "digit"
          },
          {
            "id": "k6",
            "label": "6",
            "insert": "6",
            "kind": "digit"
          },
          {
            "id": "op−",
            "label": "−",
            "insert": "−",
            "kind": "operator",
            "continues": true
          }
        ],
        [
          {
            "id": "fsquare",
            "label": "x²",
            "insert": "^2",
            "kind": "operator",
            "continues": true
          },
          {
            "id": "fcube",
            "label": "x³",
            "insert": "^3",
            "kind": "operator",
            "continues": true
          },
          {
            "id": "fact",
            "label": "n!",
            "insert": "!",
            "kind": "operator",
            "continues": true
          },
          {
            "id": "k1",
            "label": "1",
            "insert": "1",
            "kind": "digit"
          },
          {
            "id": "k2",
            "label": "2",
            "insert": "2",
            "kind": "digit"
          },
          {
            "id": "k3",
            "label": "3",
            "insert": "3",
            "kind": "digit"
          },
          {
            "id": "op+",
            "label": "+",
            "insert": "+",
            "kind": "operator",
            "continues": true
          }
        ],
        [
          {
            "id": "cpi",
            "label": "π",
            "insert": "π",
            "kind": "digit"
          },
          {
            "id": "ce",
            "label": "e",
            "insert": "e",
            "kind": "digit"
          },
          {
            "id": "finverse",
            "label": "1/x",
            "insert": "^(-1)",
            "kind": "operator",
            "continues": true
          },
          {
            "id": "negate",
            "label": "±",
            "action": "negate",
            "title": "key.negate",
            "kind": "operator"
          },
          {
            "id": "k0",
            "label": "0",
            "insert": "0",
            "kind": "digit"
          },
          {
            "id": "kdot",
            "label": ".",
            "insert": ".",
            "kind": "digit"
          },
          {
            "id": "equals",
            "label": "=",
            "action": "equals",
            "title": "key.equals",
            "kind": "equals"
          }
        ]
      ]
    }
  ],
  "settings": {
    "defaults": {
      "mode": "standard",
      "angle": "deg",
      "precision": 12,
      "grouping": true,
      "historyLimit": 50
    },
    "fields": [
      {
        "id": "mode",
        "type": "select",
        "optionsFrom": {
          "list": "modes",
          "value": "id",
          "labelPrefix": "tab."
        },
        "label": "set.mode"
      },
      {
        "id": "angle",
        "type": "select",
        "optionsFrom": {
          "list": "angles",
          "value": "id",
          "labelPrefix": "angle.name."
        },
        "label": "set.angle"
      },
      {
        "id": "precision",
        "type": "range",
        "min": 6,
        "max": 15,
        "step": 1,
        "label": "set.precision",
        "hint": "set.precision.hint"
      },
      {
        "id": "grouping",
        "type": "checkbox",
        "label": "set.grouping"
      },
      {
        "id": "historyLimit",
        "type": "number",
        "min": 0,
        "max": 200,
        "step": 10,
        "label": "set.historyLimit",
        "hint": "set.historyLimit.hint"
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
      "en-US": "Calc<span class=\"highlight\">{highlight}</span>",
      "zh-CN": "Calc<span class=\"highlight\">{highlight}</span>",
      "ar-SA": "Calc<span class=\"highlight\">{highlight}</span>"
    },
    "tab.standard": {
      "en-US": "Standard",
      "zh-CN": "标准",
      "ar-SA": "عادية"
    },
    "tab.scientific": {
      "en-US": "Scientific",
      "zh-CN": "科学",
      "ar-SA": "علمية"
    },
    "set.mode": {
      "en-US": "Calculator",
      "zh-CN": "计算器",
      "ar-SA": "الآلة الحاسبة"
    },
    "set.angle": {
      "en-US": "Angles",
      "zh-CN": "角度",
      "ar-SA": "الزوايا"
    },
    "set.precision": {
      "en-US": "Digits",
      "zh-CN": "有效数字",
      "ar-SA": "الأرقام"
    },
    "set.precision.hint": {
      "en-US": "How many digits of a result are kept (6 to 15).",
      "zh-CN": "结果保留的有效数字位数（6 到 15）。",
      "ar-SA": "عدد أرقام النتيجة المحفوظة (من 6 إلى 15)."
    },
    "set.grouping": {
      "en-US": "Group the digits (1,000)",
      "zh-CN": "分组数字 (1,000)",
      "ar-SA": "تجميع الأرقام (1,000)"
    },
    "set.historyLimit": {
      "en-US": "History",
      "zh-CN": "历史记录",
      "ar-SA": "السجل"
    },
    "set.historyLimit.hint": {
      "en-US": "How many calculations are kept. 0 keeps none.",
      "zh-CN": "保留多少条计算记录。0 表示不保留。",
      "ar-SA": "عدد العمليات المحفوظة. 0 لا يحفظ شيئًا."
    },
    "history.title": {
      "en-US": "History",
      "zh-CN": "历史记录",
      "ar-SA": "السجل"
    },
    "history.empty": {
      "en-US": "No calculations yet.",
      "zh-CN": "还没有计算记录。",
      "ar-SA": "لا توجد عمليات بعد."
    },
    "history.clear": {
      "en-US": "Clear the history",
      "zh-CN": "清空历史记录",
      "ar-SA": "مسح السجل"
    },
    "history.clearTitle": {
      "en-US": "Clear the history?",
      "zh-CN": "清空历史记录？",
      "ar-SA": "مسح السجل؟"
    },
    "history.clearText": {
      "en-US": "All the calculations are deleted from this browser.",
      "zh-CN": "所有计算记录都将从此浏览器中删除。",
      "ar-SA": "ستُحذف كل العمليات من هذا المتصفح."
    },
    "history.use": {
      "en-US": "Use {expression}",
      "zh-CN": "使用 {expression}",
      "ar-SA": "استخدام {expression}"
    },
    "copy": {
      "en-US": "Copy the result",
      "zh-CN": "复制结果",
      "ar-SA": "نسخ النتيجة"
    },
    "toast.copied": {
      "en-US": "Copied.",
      "zh-CN": "已复制。",
      "ar-SA": "تم النسخ."
    },
    "angle.name.deg": {
      "en-US": "Degrees",
      "zh-CN": "角度",
      "ar-SA": "درجات"
    },
    "angle.name.rad": {
      "en-US": "Radians",
      "zh-CN": "弧度",
      "ar-SA": "راديان"
    },
    "angle.deg": {
      "en-US": "DEG",
      "zh-CN": "度",
      "ar-SA": "درجة"
    },
    "angle.rad": {
      "en-US": "RAD",
      "zh-CN": "弧度",
      "ar-SA": "راديان"
    },
    "angle.toggle": {
      "en-US": "Angles: {unit}",
      "zh-CN": "角度：{unit}",
      "ar-SA": "الزوايا: {unit}"
    },
    "expression.label": {
      "en-US": "Expression",
      "zh-CN": "表达式",
      "ar-SA": "العملية"
    },
    "result.label": {
      "en-US": "Result",
      "zh-CN": "结果",
      "ar-SA": "النتيجة"
    },
    "memory.mark": {
      "en-US": "M",
      "zh-CN": "M",
      "ar-SA": "M"
    },
    "key.memoryClear": {
      "en-US": "Clear the memory",
      "zh-CN": "清除记忆",
      "ar-SA": "مسح الذاكرة"
    },
    "key.memoryRecall": {
      "en-US": "Recall the memory",
      "zh-CN": "调用记忆",
      "ar-SA": "استرجاع الذاكرة"
    },
    "key.memoryAdd": {
      "en-US": "Add to the memory",
      "zh-CN": "加到记忆",
      "ar-SA": "إضافة إلى الذاكرة"
    },
    "key.memorySubtract": {
      "en-US": "Subtract from the memory",
      "zh-CN": "从记忆中减去",
      "ar-SA": "طرح من الذاكرة"
    },
    "key.backspace": {
      "en-US": "Delete the last character",
      "zh-CN": "删除最后一个字符",
      "ar-SA": "حذف آخر حرف"
    },
    "key.clear": {
      "en-US": "Clear",
      "zh-CN": "清除",
      "ar-SA": "مسح"
    },
    "key.negate": {
      "en-US": "Change the sign",
      "zh-CN": "切换正负号",
      "ar-SA": "تغيير الإشارة"
    },
    "key.equals": {
      "en-US": "Show the result",
      "zh-CN": "显示结果",
      "ar-SA": "إظهار النتيجة"
    },
    "key.ans": {
      "en-US": "The last result",
      "zh-CN": "上一个结果",
      "ar-SA": "النتيجة الأخيرة"
    },
    "keypad.label": {
      "en-US": "Keys",
      "zh-CN": "按键",
      "ar-SA": "المفاتيح"
    },
    "status.ready": {
      "en-US": "Type or press the keys. Enter shows the result.",
      "zh-CN": "输入或点按按键。按 Enter 显示结果。",
      "ar-SA": "اكتب أو اضغط المفاتيح. Enter يُظهر النتيجة."
    },
    "status.result": {
      "en-US": "{expression} = {result}",
      "zh-CN": "{expression} = {result}",
      "ar-SA": "{expression} = {result}"
    },
    "status.memory": {
      "en-US": "Memory: {value}",
      "zh-CN": "记忆：{value}",
      "ar-SA": "الذاكرة: {value}"
    },
    "status.memoryEmpty": {
      "en-US": "The memory is empty.",
      "zh-CN": "记忆为空。",
      "ar-SA": "الذاكرة فارغة."
    },
    "error.syntax": {
      "en-US": "This expression is not complete or not valid.",
      "zh-CN": "此表达式不完整或无效。",
      "ar-SA": "هذه العملية غير مكتملة أو غير صالحة."
    },
    "error.divide": {
      "en-US": "Cannot divide by zero.",
      "zh-CN": "不能除以零。",
      "ar-SA": "لا يمكن القسمة على صفر."
    },
    "error.domain": {
      "en-US": "This number is outside what the function accepts.",
      "zh-CN": "此数值超出函数的定义范围。",
      "ar-SA": "هذا الرقم خارج ما تقبله الدالة."
    },
    "error.big": {
      "en-US": "The result is too big.",
      "zh-CN": "结果太大。",
      "ar-SA": "النتيجة كبيرة جدًا."
    }
  }
};
