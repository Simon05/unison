import { createContext, useContext, useMemo, type ReactNode } from "react";

export type Lang = "en" | "ar";

/** The built-in words of Core components. A component never hard-codes one: it reads them here. */
const words = {
  en: {
    close: "Close", cancel: "Cancel", loading: "Loading", clear: "Clear", remove: "Remove", retry: "Try again", search: "Search", select: "Choose", today: "Today",
    more: "More", showOptions: "Show options", previous: "Previous", next: "Next", page: "Page", perPage: "per page", of: "of", pagination: "Pages", breadcrumb: "Breadcrumb",
    increase: "Increase", decrease: "Decrease", selectAll: "Select all", selected: "selected", none: "No results", noneFor: "No results for", openCalendar: "Open calendar", showMore: "Show more", showLess: "Show less",
    showPassword: "Show password", hidePassword: "Hide password", upload: "Drop a file here, or click to choose", uploading: "Uploading", uploadFailed: "Upload failed",
    notAvailable: "Not available", up: "Up", down: "Down", unchanged: "Unchanged", step: "Step", done: "done", current: "current", todo: "to do", error: "error",
    skip: "Skip", finish: "Finish", tour: "Guided tips", skipToContent: "Skip to content", recent: "Recent searches", clearRecent: "Clear history", results: "Results",
    searchPlaceholder: "Search or type a command…", navigateHint: "Move", openHint: "Open", closeHint: "Close",
    code: "Verification code", codeChecking: "Checking the code", codeVerified: "Verified", codeWrong: "That code didn't work. Try again.", codeQuestion: "Didn't get a code?",
    codeResendIn: "Resend in", codeResend: "Resend code", codeResent: "A new code is on its way", codeCanResend: "You can resend the code now",
    chartEmpty: "No data for this period yet.", chartError: "This chart could not load.", chartMissing: "No data", chart: "chart",
    dateInvalid: "Enter a date, for example", dateRange: "This date is outside the allowed period.",
  },
  ar: {
    close: "إغلاق", cancel: "إلغاء", loading: "جارٍ التحميل", clear: "مسح", remove: "إزالة", retry: "إعادة المحاولة", search: "بحث", select: "اختيار", today: "اليوم",
    more: "المزيد", showOptions: "عرض الخيارات", previous: "السابق", next: "التالي", page: "صفحة", perPage: "لكل صفحة", of: "من", pagination: "الصفحات", breadcrumb: "مسار التنقل",
    increase: "زيادة", decrease: "إنقاص", selectAll: "تحديد الكل", selected: "محدد", none: "لا توجد نتائج", noneFor: "لا توجد نتائج عن", openCalendar: "فتح التقويم", showMore: "عرض المزيد", showLess: "عرض أقل",
    showPassword: "إظهار كلمة المرور", hidePassword: "إخفاء كلمة المرور", upload: "أفلت ملفًا هنا أو انقر للاختيار", uploading: "جارٍ الرفع", uploadFailed: "فشل الرفع",
    notAvailable: "غير متوفر", up: "ارتفاع", down: "انخفاض", unchanged: "دون تغيير", step: "الخطوة", done: "مكتملة", current: "الحالية", todo: "قادمة", error: "خطأ",
    skip: "تخطي", finish: "إنهاء", tour: "نصائح إرشادية", skipToContent: "انتقل إلى المحتوى", recent: "عمليات البحث الأخيرة", clearRecent: "مسح السجل", results: "النتائج",
    searchPlaceholder: "ابحث أو اكتب أمرًا…", navigateHint: "تنقل", openHint: "فتح", closeHint: "إغلاق",
    code: "رمز التحقق", codeChecking: "جارٍ التحقق من الرمز", codeVerified: "تم التحقق", codeWrong: "الرمز غير صحيح. حاول مجددًا.", codeQuestion: "لم يصلك الرمز؟",
    codeResendIn: "إعادة الإرسال بعد", codeResend: "إعادة إرسال الرمز", codeResent: "رمز جديد في الطريق", codeCanResend: "يمكنك طلب رمز جديد الآن",
    chartEmpty: "لا توجد بيانات لهذه الفترة بعد.", chartError: "تعذّر تحميل هذا الرسم.", chartMissing: "لا توجد بيانات", chart: "رسم بياني",
    dateInvalid: "أدخل تاريخًا، مثل", dateRange: "هذا التاريخ خارج الفترة المسموح بها.",
  },
} as const;

export type WordKey = keyof (typeof words)["en"];
export type Words = Record<WordKey, string>;

interface Locale { lang: Lang; locale: string }
const defaults: Record<Lang, string> = { en: "en-GB", ar: "ar-EG" };
const LocaleContext = createContext<Locale>({ lang: "en", locale: defaults.en });

export interface LocaleProviderProps {
  /** Language of the built-in words. Use the same value as `<html lang>`. */
  lang: Lang;
  /** How dates and numbers are written, e.g. "en-US" or "ar-AE". Default "en-GB" or "ar-EG". */
  locale?: string;
  children: ReactNode;
}

/** Sets the language of built-in words, dates and numbers. Put it once, around the app. Without it everything is in English. */
export function LocaleProvider({ lang, locale, children }: LocaleProviderProps) {
  const value = useMemo(() => ({ lang, locale: locale ?? defaults[lang] }), [lang, locale]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

/** The current language and the tag that dates and numbers follow. */
export const useLocale = (): Locale => useContext(LocaleContext);

/** The built-in words in the current language. */
export const useWords = (): Words => words[useContext(LocaleContext).lang];

/**
 * One way to write a date. `short` "15 Nov 2026" for lists, `long` "15 November 2026" inside a text, `time` "15 Nov 2026, 22:30" for activity.
 * A plain "2026-11-15" is a calendar day and never shifts with the time zone.
 */
export function formatDate(value: Date | string | number, locale: string = defaults.en, style: "short" | "long" | "time" = "short"): string {
  const dayOnly = typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = new Date(dayOnly ? `${value}T00:00:00Z` : value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(locale, {
    day: "numeric", month: style === "long" ? "long" : "short", year: "numeric",
    ...(style === "time" ? { hour: "2-digit", minute: "2-digit" } : {}),
    ...(dayOnly ? { timeZone: "UTC" } : {}),
  }).format(date);
}

/** "10,000" in English, "١٠٬٠٠٠" in Arabic (Egypt). */
export const formatNumber = (value: number, locale: string = defaults.en, options?: Intl.NumberFormatOptions): string => new Intl.NumberFormat(locale, options).format(value);
