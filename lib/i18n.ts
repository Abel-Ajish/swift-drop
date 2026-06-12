import { AVAILABLE_LOCALES, type Locale } from './constants';

type TranslationKeys = {
  common: {
    appName: string;
    loading: string;
    error: string;
    success: string;
    cancel: string;
    confirm: string;
    save: string;
    delete: string;
    edit: string;
    close: string;
    back: string;
    next: string;
    search: string;
    noResults: string;
    copied: string;
    copy: string;
    share: string;
    download: string;
    upload: string;
    send: string;
    receive: string;
    connect: string;
    disconnect: string;
    retry: string;
  };
  room: {
    create: string;
    join: string;
    leave: string;
    name: string;
    id: string;
    shareCode: string;
    maxUsers: string;
    mode: string;
    p2pMode: string;
    broadcastMode: string;
    settings: string;
    noRooms: string;
    scanQR: string;
    copiedToClipboard: string;
  };
  transfer: {
    sending: string;
    receiving: string;
    waiting: string;
    completed: string;
    failed: string;
    cancelled: string;
    paused: string;
    progress: string;
    speed: string;
    size: string;
    encrypting: string;
    decrypting: string;
    verifying: string;
    selectFiles: string;
    dragDrop: string;
    maxFileSize: string;
    fileTooLarge: string;
    transferRequest: string;
    acceptTransfer: string;
    rejectTransfer: string;
    cancelTransfer: string;
  };
  chat: {
    title: string;
    placeholder: string;
    send: string;
    empty: string;
    systemJoin: string;
    systemLeave: string;
  };
  settings: {
    title: string;
    theme: string;
    light: string;
    dark: string;
    system: string;
    language: string;
    notifications: string;
    autoAccept: string;
    encryption: string;
    maxFileSize: string;
    reset: string;
    about: string;
    version: string;
  };
  whiteboard: {
    title: string;
    pen: string;
    eraser: string;
    clear: string;
    undo: string;
    redo: string;
    color: string;
    strokeWidth: string;
  };
  notes: {
    title: string;
    placeholder: string;
    lastEdited: string;
  };
  history: {
    title: string;
    empty: string;
    totalTransfers: string;
    totalSize: string;
    clearAll: string;
    deleteConfirm: string;
  };
  errors: {
    connectionFailed: string;
    roomNotFound: string;
    roomFull: string;
    transferFailed: string;
    fileTooLarge: string;
    unsupportedFileType: string;
    encryptionFailed: string;
    decryptionFailed: string;
    networkError: string;
  };
};

const translations: Record<Locale, TranslationKeys> = {
  en: {
    common: {
      appName: 'SwiftDrop',
      loading: 'Loading...',
      error: 'Error',
      success: 'Success',
      cancel: 'Cancel',
      confirm: 'Confirm',
      save: 'Save',
      delete: 'Delete',
      edit: 'Edit',
      close: 'Close',
      back: 'Back',
      next: 'Next',
      search: 'Search',
      noResults: 'No results found',
      copied: 'Copied!',
      copy: 'Copy',
      share: 'Share',
      download: 'Download',
      upload: 'Upload',
      send: 'Send',
      receive: 'Receive',
      connect: 'Connect',
      disconnect: 'Disconnect',
      retry: 'Retry',
    },
    room: {
      create: 'Create Room',
      join: 'Join Room',
      leave: 'Leave Room',
      name: 'Room Name',
      id: 'Room ID',
      shareCode: 'Share Code',
      maxUsers: 'Maximum Users',
      mode: 'Room Mode',
      p2pMode: 'Peer to Peer',
      broadcastMode: 'Broadcast',
      settings: 'Room Settings',
      noRooms: 'No rooms yet',
      scanQR: 'Scan QR Code',
      copiedToClipboard: 'Room code copied to clipboard',
    },
    transfer: {
      sending: 'Sending',
      receiving: 'Receiving',
      waiting: 'Waiting',
      completed: 'Completed',
      failed: 'Failed',
      cancelled: 'Cancelled',
      paused: 'Paused',
      progress: 'Progress',
      speed: 'Speed',
      size: 'Size',
      encrypting: 'Encrypting...',
      decrypting: 'Decrypting...',
      verifying: 'Verifying...',
      selectFiles: 'Select Files',
      dragDrop: 'Drag & drop files here',
      maxFileSize: 'Maximum file size: 50GB',
      fileTooLarge: 'File is too large',
      transferRequest: 'Transfer Request',
      acceptTransfer: 'Accept',
      rejectTransfer: 'Reject',
      cancelTransfer: 'Cancel Transfer',
    },
    chat: {
      title: 'Chat',
      placeholder: 'Type a message...',
      send: 'Send',
      empty: 'No messages yet',
      systemJoin: 'joined the room',
      systemLeave: 'left the room',
    },
    settings: {
      title: 'Settings',
      theme: 'Theme',
      light: 'Light',
      dark: 'Dark',
      system: 'System',
      language: 'Language',
      notifications: 'Notifications',
      autoAccept: 'Auto-accept Transfers',
      encryption: 'Encryption',
      maxFileSize: 'Maximum File Size',
      reset: 'Reset Settings',
      about: 'About',
      version: 'Version',
    },
    whiteboard: {
      title: 'Whiteboard',
      pen: 'Pen',
      eraser: 'Eraser',
      clear: 'Clear',
      undo: 'Undo',
      redo: 'Redo',
      color: 'Color',
      strokeWidth: 'Stroke Width',
    },
    notes: {
      title: 'Shared Notes',
      placeholder: 'Start typing...',
      lastEdited: 'Last edited',
    },
    history: {
      title: 'Transfer History',
      empty: 'No transfer history',
      totalTransfers: 'Total Transfers',
      totalSize: 'Total Size',
      clearAll: 'Clear All',
      deleteConfirm: 'Are you sure you want to delete all history?',
    },
    errors: {
      connectionFailed: 'Connection failed',
      roomNotFound: 'Room not found',
      roomFull: 'Room is full',
      transferFailed: 'Transfer failed',
      fileTooLarge: 'File is too large',
      unsupportedFileType: 'Unsupported file type',
      encryptionFailed: 'Encryption failed',
      decryptionFailed: 'Decryption failed',
      networkError: 'Network error',
    },
  },
  ar: {
    common: {
      appName: 'SwiftDrop',
      loading: 'جاري التحميل...',
      error: 'خطأ',
      success: 'نجاح',
      cancel: 'إلغاء',
      confirm: 'تأكيد',
      save: 'حفظ',
      delete: 'حذف',
      edit: 'تعديل',
      close: 'إغلاق',
      back: 'رجوع',
      next: 'التالي',
      search: 'بحث',
      noResults: 'لا توجد نتائج',
      copied: 'تم النسخ!',
      copy: 'نسخ',
      share: 'مشاركة',
      download: 'تنزيل',
      upload: 'رفع',
      send: 'إرسال',
      receive: 'استقبال',
      connect: 'اتصال',
      disconnect: 'قطع الاتصال',
      retry: 'إعادة المحاولة',
    },
    room: {
      create: 'إنشاء غرفة',
      join: 'الانضمام للغرفة',
      leave: 'مغادرة الغرفة',
      name: 'اسم الغرفة',
      id: 'معرف الغرفة',
      shareCode: 'كود المشاركة',
      maxUsers: 'الحد الأقصى للمستخدمين',
      mode: 'وضع الغرفة',
      p2pMode: 'نقطة لنقطة',
      broadcastMode: 'بث',
      settings: 'إعدادات الغرفة',
      noRooms: 'لا توجد غرف بعد',
      scanQR: 'مسح رمز QR',
      copiedToClipboard: 'تم نسخ كود الغرفة',
    },
    transfer: {
      sending: 'إرسال',
      receiving: 'استقبال',
      waiting: 'انتظار',
      completed: 'مكتمل',
      failed: 'فشل',
      cancelled: 'ملغي',
      paused: 'متوقف مؤقتاً',
      progress: 'التقدم',
      speed: 'السرعة',
      size: 'الحجم',
      encrypting: 'جاري التشفير...',
      decrypting: 'جاري فك التشفير...',
      verifying: 'جاري التحقق...',
      selectFiles: 'اختيار الملفات',
      dragDrop: 'اسحب وأفلت الملفات هنا',
      maxFileSize: 'الحد الأقصى لحجم الملف: 50 جيجابايت',
      fileTooLarge: 'الملف كبير جداً',
      transferRequest: 'طلب النقل',
      acceptTransfer: 'قبول',
      rejectTransfer: 'رفض',
      cancelTransfer: 'إلغاء النقل',
    },
    chat: {
      title: 'المحادثة',
      placeholder: 'اكتب رسالة...',
      send: 'إرسال',
      empty: 'لا توجد رسائل بعد',
      systemJoin: 'انضم إلى الغرفة',
      systemLeave: 'غادر الغرفة',
    },
    settings: {
      title: 'الإعدادات',
      theme: 'المظهر',
      light: 'فاتح',
      dark: 'داكن',
      system: 'النظام',
      language: 'اللغة',
      notifications: 'الإشعارات',
      autoAccept: 'القبول التلقائي للنقل',
      encryption: 'التشفير',
      maxFileSize: 'الحد الأقصى لحجم الملف',
      reset: 'إعادة تعيين الإعدادات',
      about: 'حول',
      version: 'الإصدار',
    },
    whiteboard: {
      title: 'السبورة',
      pen: 'قلم',
      eraser: 'ممحاة',
      clear: 'مسح',
      undo: 'تراجع',
      redo: 'إعادة',
      color: 'اللون',
      strokeWidth: 'عرض الخط',
    },
    notes: {
      title: 'ملاحظات مشتركة',
      placeholder: 'ابدأ بالكتابة...',
      lastEdited: 'آخر تعديل',
    },
    history: {
      title: 'سجل النقل',
      empty: 'لا يوجد سجل نقل',
      totalTransfers: 'إجمالي النقل',
      totalSize: 'الحجم الإجمالي',
      clearAll: 'مسح الكل',
      deleteConfirm: 'هل أنت متأكد من حذف كل السجل؟',
    },
    errors: {
      connectionFailed: 'فشل الاتصال',
      roomNotFound: 'الغرفة غير موجودة',
      roomFull: 'الغرفة ممتلئة',
      transferFailed: 'فشل النقل',
      fileTooLarge: 'الملف كبير جداً',
      unsupportedFileType: 'نوع الملف غير مدعوم',
      encryptionFailed: 'فشل التشفير',
      decryptionFailed: 'فشل فك التشفير',
      networkError: 'خطأ في الشبكة',
    },
  },
  hi: {
    common: {
      appName: 'SwiftDrop',
      loading: 'लोड हो रहा है...',
      error: 'त्रुटि',
      success: 'सफल',
      cancel: 'रद्द करें',
      confirm: 'पुष्टि करें',
      save: 'सहेजें',
      delete: 'हटाएं',
      edit: 'संपादित करें',
      close: 'बंद करें',
      back: 'वापस',
      next: 'अगला',
      search: 'खोजें',
      noResults: 'कोई परिणाम नहीं',
      copied: 'कॉपी हो गया!',
      copy: 'कॉपी',
      share: 'साझा करें',
      download: 'डाउनलोड',
      upload: 'अपलोड',
      send: 'भेजें',
      receive: 'प्राप्त करें',
      connect: 'कनेक्ट',
      disconnect: 'डिस्कनेक्ट',
      retry: 'पुनः प्रयास',
    },
    room: {
      create: 'कमरा बनाएं',
      join: 'कमरे में शामिल हों',
      leave: 'कमरा छोड़ें',
      name: 'कमरे का नाम',
      id: 'कमरे की आईडी',
      shareCode: 'शेयर कोड',
      maxUsers: 'अधिकतम उपयोगकर्ता',
      mode: 'कमरे का मोड',
      p2pMode: 'पीयर टू पीयर',
      broadcastMode: 'ब्रॉडकास्ट',
      settings: 'कमरे की सेटिंग्स',
      noRooms: 'अभी कोई कमरा नहीं',
      scanQR: 'QR कोड स्कैन करें',
      copiedToClipboard: 'कमरे का कोड कॉपी हो गया',
    },
    transfer: {
      sending: 'भेज रहे हैं',
      receiving: 'प्राप्त कर रहे हैं',
      waiting: 'प्रतीक्षा',
      completed: 'पूर्ण',
      failed: 'विफल',
      cancelled: 'रद्द',
      paused: 'रोका गया',
      progress: 'प्रगति',
      speed: 'गति',
      size: 'आकार',
      encrypting: 'एन्क्रिप्ट हो रहा है...',
      decrypting: 'डिक्रिप्ट हो रहा है...',
      verifying: 'सत्यापित हो रहा है...',
      selectFiles: 'फ़ाइलें चुनें',
      dragDrop: 'फ़ाइलें यहां खींचें और छोड़ें',
      maxFileSize: 'अधिकतम फ़ाइल आकार: 50GB',
      fileTooLarge: 'फ़ाइल बहुत बड़ी है',
      transferRequest: 'ट्रांसफर अनुरोध',
      acceptTransfer: 'स्वीकार करें',
      rejectTransfer: 'अस्वीकार करें',
      cancelTransfer: 'ट्रांसफर रद्द करें',
    },
    chat: {
      title: 'चैट',
      placeholder: 'संदेश टाइप करें...',
      send: 'भेजें',
      empty: 'अभी कोई संदेश नहीं',
      systemJoin: 'कमरे में शामिल हुआ',
      systemLeave: 'कमरा छोड़ दिया',
    },
    settings: {
      title: 'सेटिंग्स',
      theme: 'थीम',
      light: 'लाइट',
      dark: 'डार्क',
      system: 'सिस्टम',
      language: 'भाषा',
      notifications: 'सूचनाएं',
      autoAccept: 'स्वतः स्वीकृत ट्रांसफर',
      encryption: 'एन्क्रिप्शन',
      maxFileSize: 'अधिकतम फ़ाइल आकार',
      reset: 'सेटिंग्स रीसेट करें',
      about: 'के बारे में',
      version: 'संस्करण',
    },
    whiteboard: {
      title: 'व्हाइटबोर्ड',
      pen: 'पेन',
      eraser: 'इरेज़र',
      clear: 'साफ़ करें',
      undo: 'पूर्ववत करें',
      redo: 'फिर से करें',
      color: 'रंग',
      strokeWidth: 'स्ट्रोक चौड़ाई',
    },
    notes: {
      title: 'साझा नोट्स',
      placeholder: 'टाइप करना शुरू करें...',
      lastEdited: 'अंतिम संपादन',
    },
    history: {
      title: 'ट्रांसफर इतिहास',
      empty: 'कोई ट्रांसफर इतिहास नहीं',
      totalTransfers: 'कुल ट्रांसफर',
      totalSize: 'कुल आकार',
      clearAll: 'सब साफ़ करें',
      deleteConfirm: 'क्या आप पूरा इतिहास हटाना चाहते हैं?',
    },
    errors: {
      connectionFailed: 'कनेक्शन विफल',
      roomNotFound: 'कमरा नहीं मिला',
      roomFull: 'कमरा भरा हुआ है',
      transferFailed: 'ट्रांसफर विफल',
      fileTooLarge: 'फ़ाइल बहुत बड़ी है',
      unsupportedFileType: 'असमर्थित फ़ाइल प्रकार',
      encryptionFailed: 'एन्क्रिप्शन विफल',
      decryptionFailed: 'डिक्रिप्शन विफल',
      networkError: 'नेटवर्क त्रुटि',
    },
  },
};

export function t(locale: Locale, path: string): string {
  const keys = path.split('.');
  let result: unknown = translations[locale];

  for (const key of keys) {
    if (result && typeof result === 'object' && key in result) {
      result = (result as Record<string, unknown>)[key];
    } else {
      return path;
    }
  }

  return typeof result === 'string' ? result : path;
}

export function isRTL(locale: Locale): boolean {
  return locale === 'ar';
}

export function getLocaleDirection(locale: Locale): 'ltr' | 'rtl' {
  return isRTL(locale) ? 'rtl' : 'ltr';
}

export function getAvailableLocales(): Locale[] {
  return [...AVAILABLE_LOCALES];
}

export function getLocaleName(locale: Locale): string {
  const names: Record<Locale, string> = {
    en: 'English',
    ar: 'العربية',
    hi: 'हिन्दी',
  };
  return names[locale] ?? locale;
}
