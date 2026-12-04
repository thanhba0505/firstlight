import type { FxPresetId, LocaleCode, MoodId } from './types';

export interface FirstlightDict {
  locale: LocaleCode;
  common: {
    save: string;
    cancel: string;
    close: string;
    add: string;
    edit: string;
    delete: string;
    reset: string;
    home: string;
    or: string;
    on: string;
    off: string;
    syncing: string;
    synced: string;
    notSynced: string;
    loading: string;
    apply: string;
    inUse: string;
  };
  moods: Record<MoodId, { label: string; greeting: string; description: string }>;
  fx: Record<FxPresetId, { label: string; desc: string }>;
  topBar: {
    cycleMoodTitle: string;
    pauseMotion: string;
    resumeMotion: string;
    cycleFxTitle: string;
    themes: string;
    themesTitle: string;
    customize: string;
    customizeTitle: string;
    toggleLanguageTitle: string;
    accountTitleGuest: string;
    accountLabel: string;
    weatherDefault: string;
  };
  clock: {
    today: string;
    weekdays: string[];
    formatDate: (date: Date) => string;
  };
  omnibar: {
    placeholder: string;
    selectEngineAria: string;
    removeBangAria: string;
    focusShortcutTitle: string;
    searchingToast: (query: string, target: string) => string;
    openingUrlToast: (host: string) => string;
    engineChangedToast: (engine: string) => string;
  };
  widgets: {
    focusTitle: string;
    focusPlaceholder: string;
    focusAddAria: string;
    focusEditAria: string;
    focusDeleteAria: string;
    focusClearDone: string;
    notesTitle: string;
    notesPlaceholder: string;
    linksEmpty: string;
  };
  dock: {
    addTitle: string;
    editTitle: string;
    addShort: string;
    openNewTab: string;
    editBookmark: string;
    moveLeft: string;
    moveRight: string;
    toggleStar: string;
    deleteBookmark: string;
    namePlaceholder: string;
    urlPlaceholder: string;
    glyphPlaceholder: string;
    tileHint: string;
    contextAria: string;
  };
  customize: {
    title: string;
    language: string;
    circadian: string;
    autoByTime: string;
    clockAndWeather: string;
    clockFormat: string;
    showSeconds: string;
    weatherCity: string;
    detectGps: string;
    detectingGps: string;
    defaultCity: string;
    motionSection: string;
    motionPaused: string;
    motionActive: string;
    motionAmplitude: string;
    glassSection: string;
    blurLabel: string;
    opacityLabel: string;
    widgetsSection: string;
    searchSection: string;
    displayEffectsSection: string;
    backupSection: string;
    widgetFixedBadge: string;
    widgetLinksCount: (count: number) => string;
    widgetDragHint: string;
    widgetAddButton: string;
    widgetCreateTitle: string;
    widgetEditTitle: string;
    widgetNamePlaceholder: string;
    widgetLinkNamePlaceholder: string;
    widgetLinkDescPlaceholder: string;
    widgetLinkUrlPlaceholder: string;
    widgetAddLink: string;
    widgetMaxVisibleToast: (max: number) => string;
    widgetCreatedToast: (title: string) => string;
    widgetUpdatedToast: string;
    widgetDeletedToast: string;
    widgetLabels: {
      tilt: string;
      solar: string;
      focus: string;
      notes: string;
      eco: string;
      weather: string;
      quickBangs: string;
      openInNewTab: string;
      grain: string;
    };
    bangsSection: string;
    bangCodePlaceholder: string;
    bangNamePlaceholder: string;
    bangUrlPlaceholder: string;
    resetBangs: string;
    exportJson: string;
    importJson: string;
    resetDefaults: string;
  };
  account: {
    titleSignedIn: string;
    titleGuest: string;
    syncTitle: string;
    lastSync: string;
    syncNow: string;
    signOut: string;
    guestHint: string;
    openStandalone: string;
  };
  auth: {
    login: string;
    register: string;
    usernameOrEmail: string;
    username: string;
    usernamePlaceholderLogin: string;
    usernamePlaceholderRegister: string;
    emailOptional: string;
    password: string;
    remember: string;
    continueGoogle: string;
    registerGoogle: string;
    connectingGoogle: string;
    genericError: string;
    googleError: string;
    googleNotConfigured: string;
    loginPageSubtitle: string;
    callbackVerifying: string;
    callbackVerifyingDesc: string;
    callbackSuccess: string;
    callbackSuccessDesc: string;
    callbackFailed: string;
    callbackMissingToken: string;
    backToLogin: string;
  };
  gallery: {
    title: string;
    subtitle: string;
    samplePlaceholder: string;
  };
  toasts: {
    moodChanged: (label: string) => string;
    fxChanged: (label: string) => string;
    motionPaused: string;
    motionResumed: string;
    taskAdded: string;
    taskCleared: (count: number) => string;
    bookmarkAdded: (label: string) => string;
    bookmarkUpdated: string;
    bookmarkDeleted: string;
    bangAdded: (code: string) => string;
    bangReset: string;
    exported: string;
    imported: string;
    invalidJson: string;
    readJsonFailed: string;
    resetDone: string;
    welcomeSyncing: (username: string) => string;
    synced: string;
    syncFailed: string;
    signedOut: string;
    gpsSuccess: string;
    gpsFailed: string;
    gpsUnsupported: string;
    languageChanged: string;
  };
}

const VI_DICT: FirstlightDict = {
  locale: 'vi',
  common: {
    save: 'Lưu',
    cancel: 'Hủy',
    close: 'Đóng',
    add: 'Thêm',
    edit: 'Sửa',
    delete: 'Xóa',
    reset: 'Đặt lại',
    home: 'Trang chủ',
    or: 'hoặc',
    on: 'Bật',
    off: 'Tắt',
    syncing: 'Đang đồng bộ...',
    synced: 'Đã đồng bộ',
    notSynced: 'Chưa đồng bộ',
    loading: 'Đang xử lý...',
    apply: 'Áp dụng →',
    inUse: 'Đang dùng · ',
  },
  moods: {
    dawn: {
      label: 'Dawn',
      greeting: 'Chào bình minh mới',
      description: 'Nền xanh đêm dịu với ánh hổ phách bình minh ấm áp.',
    },
    daylight: {
      label: 'Daylight',
      greeting: 'Tập trung nhẹ nhàng buổi sáng',
      description: 'Tông vịnh ngọc lam trầm mát mắt, sắc nét và dịu nhẹ cho ban ngày.',
    },
    dusk: {
      label: 'Golden Dusk',
      greeting: 'Chiều dịu lại rồi',
      description: 'Chàm tím hoàng hôn kết hợp ánh cam ấm áp cuối ngày.',
    },
    midnight: {
      label: 'Midnight',
      greeting: 'Không gian dịu mắt đêm muộn',
      description: 'Tối sâu tĩnh lặng cùng ánh trăng xanh nhạt, giảm chói tối đa.',
    },
  },
  fx: {
    rays: { label: 'Dawn Rays', desc: 'Tia sáng & sao 4 cánh' },
    firefly: { label: 'Firefly', desc: 'Đom đóm vàng dịu nhẹ' },
    constellation: { label: 'Constellation', desc: 'Mạng lưới chòm sao' },
    aurora: { label: 'Aurora Ribbon', desc: 'Dải cực quang chuyển sắc' },
  },
  topBar: {
    cycleMoodTitle: 'Đổi giao diện (T)',
    pauseMotion: 'Tạm dừng hiệu ứng (M)',
    resumeMotion: 'Bật hiệu ứng (M)',
    cycleFxTitle: 'Đổi hiệu ứng chuột (E)',
    themes: '4 Themes',
    themesTitle: 'Xem 4 giao diện',
    customize: 'Tùy biến',
    customizeTitle: 'Tùy biến (⌘,)',
    toggleLanguageTitle: 'Đổi ngôn ngữ (VI / EN)',
    accountTitleGuest: 'Tài khoản',
    accountLabel: 'Mở bảng tài khoản',
    weatherDefault: 'Sương sớm',
  },
  clock: {
    today: 'Hôm nay',
    weekdays: ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'],
    formatDate: (date) => {
      const days = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
      return `${days[date.getDay()]}, ${date.getDate()} tháng ${date.getMonth() + 1}`;
    },
  },
  omnibar: {
    placeholder: 'Tìm kiếm hoặc gõ !gh !ai !mdn...',
    selectEngineAria: 'Chọn công cụ tìm kiếm',
    removeBangAria: 'Xóa lệnh tìm nhanh',
    focusShortcutTitle: 'Tìm kiếm nhanh (F)',
    searchingToast: (q, target) => `Đang tìm "${q}" trên ${target}`,
    openingUrlToast: (host) => `Đang mở ${host}`,
    engineChangedToast: (engine) => `Tìm kiếm mặc định: ${engine}`,
  },
  widgets: {
    focusTitle: 'Tiêu điểm hôm nay',
    focusPlaceholder: 'Thêm việc quan trọng...',
    focusAddAria: 'Thêm tiêu điểm',
    focusEditAria: 'Sửa tiêu điểm',
    focusDeleteAria: 'Xóa tiêu điểm',
    focusClearDone: 'Dọn đã xong',
    notesTitle: 'Ghi chú nhanh',
    notesPlaceholder: 'Ý tưởng nhanh, đường dẫn hoặc ghi nhớ trong ngày...',
    linksEmpty: 'Chưa có liên kết nào',
  },
  dock: {
    addTitle: 'Thêm lối tắt',
    editTitle: 'Sửa lối tắt',
    addShort: 'Thêm',
    openNewTab: 'Mở tab mới',
    editBookmark: 'Chỉnh sửa',
    moveLeft: 'Đẩy sang trái',
    moveRight: 'Đẩy sang phải',
    toggleStar: 'Gắn / bỏ sao',
    deleteBookmark: 'Xóa lối tắt',
    namePlaceholder: 'Tên (vd: Claude)',
    urlPlaceholder: 'URL (vd: claude.ai)',
    glyphPlaceholder: 'Ký tự (vd: CL)',
    tileHint: 'Chuột phải để sửa · Kéo để sắp xếp',
    contextAria: 'Tùy chỉnh lối tắt',
  },
  customize: {
    title: 'Tùy biến',
    language: 'Ngôn ngữ',
    circadian: 'Giao diện',
    autoByTime: 'Tự động theo giờ',
    clockAndWeather: 'Đồng hồ & Thời tiết',
    clockFormat: 'Định dạng giờ',
    showSeconds: 'Hiển thị giây',
    weatherCity: 'Vị trí thời tiết',
    detectGps: 'Vị trí hiện tại',
    detectingGps: 'Đang định vị...',
    defaultCity: 'Mặc định (TP. HCM)',
    motionSection: 'Hiệu ứng',
    motionPaused: 'Đang tắt',
    motionActive: 'Đang bật',
    motionAmplitude: 'Biên độ chuyển động',
    glassSection: 'Bề mặt kính',
    blurLabel: 'Độ mờ',
    opacityLabel: 'Độ đậm nền',
    widgetsSection: 'Tiện ích',
    searchSection: 'Tìm kiếm & Lệnh (!)',
    displayEffectsSection: 'Hiển thị & Hiệu ứng',
    backupSection: 'Sao lưu & Đặt lại',
    widgetFixedBadge: 'Cố định',
    widgetLinksCount: (count) => `${count} mục`,
    widgetDragHint: 'Kéo thả để sắp xếp thứ tự',
    widgetAddButton: 'Tạo widget mới',
    widgetCreateTitle: 'Tạo widget liên kết',
    widgetEditTitle: 'Sửa widget',
    widgetNamePlaceholder: 'Tên widget (vd: Công việc)',
    widgetLinkNamePlaceholder: 'Tên liên kết',
    widgetLinkDescPlaceholder: 'Mô tả ngắn (tùy chọn)',
    widgetLinkUrlPlaceholder: 'URL (vd: notion.so)',
    widgetAddLink: 'Thêm mục',
    widgetMaxVisibleToast: (max) => `Tối đa hiển thị ${max} tiện ích cùng lúc`,
    widgetCreatedToast: (title) => `Đã tạo "${title}"`,
    widgetUpdatedToast: 'Đã cập nhật tiện ích',
    widgetDeletedToast: 'Đã xóa tiện ích',
    widgetLabels: {
      tilt: 'Nghiêng kính 3D',
      solar: 'Vòng cung mặt trời',
      focus: 'Tiêu điểm hôm nay',
      notes: 'Ghi chú nhanh',
      eco: 'Prism Hub',
      weather: 'Thời tiết',
      quickBangs: 'Nút tìm nhanh (!)',
      openInNewTab: 'Mở ở tab mới',
      grain: 'Hạt nền mịn',
    },
    bangsSection: 'Lệnh tìm nhanh (!)',
    bangCodePlaceholder: 'Mã (vd: !gpt)',
    bangNamePlaceholder: 'Tên (vd: ChatGPT)',
    bangUrlPlaceholder: 'URL mẫu (vd: https://chatgpt.com/?q=)',
    resetBangs: 'Mặc định',
    exportJson: 'Xuất JSON',
    importJson: 'Nhập JSON',
    resetDefaults: 'Đặt lại',
  },
  account: {
    titleSignedIn: 'Tài khoản',
    titleGuest: 'Đăng nhập',
    syncTitle: 'Đồng bộ Cloud',
    lastSync: 'Đồng bộ gần nhất',
    syncNow: 'Đồng bộ ngay',
    signOut: 'Đăng xuất',
    guestHint: 'Đăng nhập để lưu và đồng bộ cài đặt giữa các thiết bị.',
    openStandalone: 'Mở trang riêng',
  },
  auth: {
    login: 'Đăng nhập',
    register: 'Đăng ký',
    usernameOrEmail: 'Tên đăng nhập hoặc Email',
    username: 'Tên đăng nhập',
    usernamePlaceholderLogin: 'username hoặc email',
    usernamePlaceholderRegister: 'vd: thanhba',
    emailOptional: 'Email (tùy chọn)',
    password: 'Mật khẩu',
    remember: 'Ghi nhớ',
    continueGoogle: 'Tiếp tục với Google',
    registerGoogle: 'Đăng ký bằng Google',
    connectingGoogle: 'Đang kết nối Google...',
    genericError: 'Có lỗi xảy ra, vui lòng thử lại.',
    googleError: 'Đăng nhập bằng Google thất bại.',
    googleNotConfigured: 'Chưa cấu hình Google Sign-In.',
    loginPageSubtitle: 'Lưu và đồng bộ giao diện, lối tắt và ghi chú của bạn.',
    callbackVerifying: 'Đang xác thực Google...',
    callbackVerifyingDesc: 'Vui lòng đợi trong giây lát.',
    callbackSuccess: 'Đăng nhập thành công',
    callbackSuccessDesc: 'Đang chuyển về trang chủ...',
    callbackFailed: 'Xác thực thất bại',
    callbackMissingToken: 'Không tìm thấy mã xác thực từ Google.',
    backToLogin: 'Quay lại',
  },
  gallery: {
    title: '4 Giao diện theo thời gian',
    subtitle: 'Chọn giao diện phù hợp với thời điểm trong ngày',
    samplePlaceholder: 'Tìm kiếm hoặc !gh...',
  },
  toasts: {
    moodChanged: (label) => `Giao diện: ${label}`,
    fxChanged: (label) => `Hiệu ứng: ${label}`,
    motionPaused: 'Đã tạm dừng hiệu ứng',
    motionResumed: 'Đã bật hiệu ứng',
    taskAdded: 'Đã thêm tiêu điểm',
    taskCleared: (count) => `Đã dọn ${count} mục hoàn thành`,
    bookmarkAdded: (label) => `Đã thêm "${label}"`,
    bookmarkUpdated: 'Đã cập nhật lối tắt',
    bookmarkDeleted: 'Đã xóa lối tắt',
    bangAdded: (code) => `Đã thêm lệnh ${code}`,
    bangReset: 'Đã khôi phục lệnh mặc định',
    exported: 'Đã xuất tệp sao lưu',
    imported: 'Đã khôi phục cài đặt',
    invalidJson: 'Tệp không đúng định dạng',
    readJsonFailed: 'Không thể đọc tệp',
    resetDone: 'Đã đặt lại mặc định',
    welcomeSyncing: (u) => `Chào ${u}! Đang đồng bộ...`,
    synced: 'Đã đồng bộ xong',
    syncFailed: 'Không thể kết nối Cloud',
    signedOut: 'Đã đăng xuất',
    gpsSuccess: 'Đã cập nhật vị trí hiện tại',
    gpsFailed: 'Không thể lấy vị trí',
    gpsUnsupported: 'Trình duyệt không hỗ trợ định vị',
    languageChanged: 'Đã chuyển sang Tiếng Việt',
  },
};

const EN_DICT: FirstlightDict = {
  locale: 'en',
  common: {
    save: 'Save',
    cancel: 'Cancel',
    close: 'Close',
    add: 'Add',
    edit: 'Edit',
    delete: 'Delete',
    reset: 'Reset',
    home: 'Home',
    or: 'or',
    on: 'On',
    off: 'Off',
    syncing: 'Syncing...',
    synced: 'Synced',
    notSynced: 'Not synced',
    loading: 'Loading...',
    apply: 'Apply →',
    inUse: 'Active · ',
  },
  moods: {
    dawn: {
      label: 'Dawn',
      greeting: 'Good morning',
      description: 'Deep midnight slate paired with warm morning amber glow.',
    },
    daylight: {
      label: 'Daylight',
      greeting: 'Calm focus ahead',
      description: 'Deep oceanic teal daytime dark theme with crisp zero-glare contrast.',
    },
    dusk: {
      label: 'Golden Dusk',
      greeting: 'Winding down',
      description: 'Indigo twilight blended with warm terracotta sunset tones.',
    },
    midnight: {
      label: 'Midnight',
      greeting: 'Quiet late night',
      description: 'Low-glare obsidian night mode with soft moonlight accents.',
    },
  },
  fx: {
    rays: { label: 'Dawn Rays', desc: 'Light rays & 4-point stars' },
    firefly: { label: 'Firefly', desc: 'Warm drifting fireflies' },
    constellation: { label: 'Constellation', desc: 'Connected star web' },
    aurora: { label: 'Aurora Ribbon', desc: 'Flowing aurora trail' },
  },
  topBar: {
    cycleMoodTitle: 'Switch theme (T)',
    pauseMotion: 'Pause motion (M)',
    resumeMotion: 'Resume motion (M)',
    cycleFxTitle: 'Switch cursor FX (E)',
    themes: '4 Themes',
    themesTitle: 'Compare 4 themes',
    customize: 'Customize',
    customizeTitle: 'Customize (⌘,)',
    toggleLanguageTitle: 'Switch language (VI / EN)',
    accountTitleGuest: 'Account',
    accountLabel: 'Open account drawer',
    weatherDefault: 'Clear sky',
  },
  clock: {
    today: 'Today',
    weekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    formatDate: (date) =>
      date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }),
  },
  omnibar: {
    placeholder: 'Search web or type !gh !ai !mdn...',
    selectEngineAria: 'Select search engine',
    removeBangAria: 'Remove search bang',
    focusShortcutTitle: 'Focus search (F)',
    searchingToast: (q, target) => `Searching "${q}" on ${target}`,
    openingUrlToast: (host) => `Opening ${host}`,
    engineChangedToast: (engine) => `Default engine: ${engine}`,
  },
  widgets: {
    focusTitle: 'Daily Focus',
    focusPlaceholder: 'Add a key task...',
    focusAddAria: 'Add task',
    focusEditAria: 'Edit task',
    focusDeleteAria: 'Delete task',
    focusClearDone: 'Clear done',
    notesTitle: 'Quick Notes',
    notesPlaceholder: 'Quick ideas, links, or reminders...',
    linksEmpty: 'No links yet',
  },
  dock: {
    addTitle: 'Add shortcut',
    editTitle: 'Edit shortcut',
    addShort: 'Add',
    openNewTab: 'Open in new tab',
    editBookmark: 'Edit',
    moveLeft: 'Move left',
    moveRight: 'Move right',
    toggleStar: 'Toggle star',
    deleteBookmark: 'Delete',
    namePlaceholder: 'Name (e.g. Claude)',
    urlPlaceholder: 'URL (e.g. claude.ai)',
    glyphPlaceholder: 'Code (e.g. CL)',
    tileHint: 'Right-click to edit · Drag to reorder',
    contextAria: 'Shortcut actions',
  },
  customize: {
    title: 'Customize',
    language: 'Language',
    circadian: 'Theme',
    autoByTime: 'Auto by time',
    clockAndWeather: 'Clock & Weather',
    clockFormat: 'Time format',
    showSeconds: 'Show seconds',
    weatherCity: 'Weather location',
    detectGps: 'Use my location',
    detectingGps: 'Locating...',
    defaultCity: 'Default (Ho Chi Minh)',
    motionSection: 'Motion',
    motionPaused: 'Paused',
    motionActive: 'Active',
    motionAmplitude: 'Motion strength',
    glassSection: 'Glass surface',
    blurLabel: 'Blur',
    opacityLabel: 'Opacity',
    widgetsSection: 'Widgets',
    searchSection: 'Search & Bangs (!)',
    displayEffectsSection: 'Display & Effects',
    backupSection: 'Backup & Reset',
    widgetFixedBadge: 'Built-in',
    widgetLinksCount: (count) => `${count} links`,
    widgetDragHint: 'Drag to reorder widgets',
    widgetAddButton: 'New widget',
    widgetCreateTitle: 'Create link widget',
    widgetEditTitle: 'Edit widget',
    widgetNamePlaceholder: 'Widget name (e.g. Work)',
    widgetLinkNamePlaceholder: 'Link name',
    widgetLinkDescPlaceholder: 'Short note (optional)',
    widgetLinkUrlPlaceholder: 'URL (e.g. notion.so)',
    widgetAddLink: 'Add link',
    widgetMaxVisibleToast: (max) => `Up to ${max} widgets can be shown at once`,
    widgetCreatedToast: (title) => `Created "${title}"`,
    widgetUpdatedToast: 'Widget updated',
    widgetDeletedToast: 'Widget removed',
    widgetLabels: {
      tilt: '3D card tilt',
      solar: 'Solar arc',
      focus: 'Daily Focus',
      notes: 'Quick Notes',
      eco: 'Prism Hub',
      weather: 'Weather',
      quickBangs: 'Quick bangs (!)',
      openInNewTab: 'Open in new tab',
      grain: 'Subtle grain',
    },
    bangsSection: 'Quick bangs (!)',
    bangCodePlaceholder: 'Code (e.g. !gpt)',
    bangNamePlaceholder: 'Name (e.g. ChatGPT)',
    bangUrlPlaceholder: 'URL prefix (e.g. https://chatgpt.com/?q=)',
    resetBangs: 'Defaults',
    exportJson: 'Export JSON',
    importJson: 'Import JSON',
    resetDefaults: 'Reset',
  },
  account: {
    titleSignedIn: 'Account',
    titleGuest: 'Sign in',
    syncTitle: 'Cloud Sync',
    lastSync: 'Last synced',
    syncNow: 'Sync now',
    signOut: 'Sign out',
    guestHint: 'Sign in to save and sync your setup across devices.',
    openStandalone: 'Full page',
  },
  auth: {
    login: 'Sign in',
    register: 'Sign up',
    usernameOrEmail: 'Username or Email',
    username: 'Username',
    usernamePlaceholderLogin: 'username or email',
    usernamePlaceholderRegister: 'e.g. alex',
    emailOptional: 'Email (optional)',
    password: 'Password',
    remember: 'Remember me',
    continueGoogle: 'Continue with Google',
    registerGoogle: 'Sign up with Google',
    connectingGoogle: 'Connecting Google...',
    genericError: 'Something went wrong. Please try again.',
    googleError: 'Google sign-in failed.',
    googleNotConfigured: 'Google Sign-In is not configured.',
    loginPageSubtitle: 'Save and sync your theme, shortcuts, and notes.',
    callbackVerifying: 'Signing in with Google...',
    callbackVerifyingDesc: 'Please wait a moment.',
    callbackSuccess: 'Signed in',
    callbackSuccessDesc: 'Redirecting to home...',
    callbackFailed: 'Sign-in failed',
    callbackMissingToken: 'Missing Google authentication token.',
    backToLogin: 'Back',
  },
  gallery: {
    title: '4 Circadian Themes',
    subtitle: 'Pick a mood that matches your time of day',
    samplePlaceholder: 'Search or !gh...',
  },
  toasts: {
    moodChanged: (label) => `Theme: ${label}`,
    fxChanged: (label) => `FX: ${label}`,
    motionPaused: 'Motion paused',
    motionResumed: 'Motion resumed',
    taskAdded: 'Task added',
    taskCleared: (count) => `Cleared ${count} completed`,
    bookmarkAdded: (label) => `Added "${label}"`,
    bookmarkUpdated: 'Shortcut updated',
    bookmarkDeleted: 'Shortcut removed',
    bangAdded: (code) => `Added ${code}`,
    bangReset: 'Restored default bangs',
    exported: 'Backup exported',
    imported: 'Settings restored',
    invalidJson: 'Invalid backup file',
    readJsonFailed: 'Unable to read file',
    resetDone: 'Reset to defaults',
    welcomeSyncing: (u) => `Welcome ${u}! Syncing...`,
    synced: 'Synced',
    syncFailed: 'Unable to reach Cloud',
    signedOut: 'Signed out',
    gpsSuccess: 'Location updated',
    gpsFailed: 'Could not detect location',
    gpsUnsupported: 'Geolocation unavailable',
    languageChanged: 'Switched to English',
  },
};

export function getDict(locale: LocaleCode): FirstlightDict {
  return locale === 'en' ? EN_DICT : VI_DICT;
}

export function getWeatherConditionLabel(code: number, locale: LocaleCode): string {
  if (locale === 'en') {
    if (code === 0) return 'Clear sky';
    if (code <= 2) return 'Partly cloudy';
    if (code === 3) return 'Overcast';
    if (code === 45 || code === 48) return 'Light fog';
    if (code >= 51 && code <= 57) return 'Drizzle';
    if (code >= 61 && code <= 67) return 'Rain';
    if (code >= 71 && code <= 77) return 'Snow';
    if (code >= 80 && code <= 82) return 'Showers';
    if (code >= 95) return 'Thunderstorm';
    return 'Mild';
  }
  if (code === 0) return 'Trời quang';
  if (code <= 2) return 'Ít mây';
  if (code === 3) return 'Nhiều mây';
  if (code === 45 || code === 48) return 'Sương mù nhẹ';
  if (code >= 51 && code <= 57) return 'Mưa phùn';
  if (code >= 61 && code <= 67) return 'Mưa rào';
  if (code >= 71 && code <= 77) return 'Tuyết rơi';
  if (code >= 80 && code <= 82) return 'Mưa rào rải rác';
  if (code >= 95) return 'Giông bão';
  return 'Dịu mát';
}
