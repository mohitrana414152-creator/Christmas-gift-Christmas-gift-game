import { useEffect, useState } from 'react';
import { Check, Globe, Languages, RotateCcw, Search, X } from 'lucide-react';

declare global {
  interface Window {
    google?: {
      translate?: {
        TranslateElement?: new (
          options: { pageLanguage: string; autoDisplay?: boolean; includedLanguages?: string },
          elementId: string
        ) => void;
      };
    };
    __googleTranslateInitCallback?: () => void;
  }
}

interface TranslateLangOption {
  code: string;
  native: string;
  english: string;
}

const TRANSLATE_LANGUAGES: TranslateLangOption[] = [
  { code: 'en', native: 'English', english: 'English (Original)' },
  { code: 'hi', native: 'हिन्दी', english: 'Hindi' },
  { code: 'pa', native: 'ਪੰਜਾਬੀ', english: 'Punjabi' },
  { code: 'mr', native: 'मराठी', english: 'Marathi' },
  { code: 'gu', native: 'ગુજરાતી', english: 'Gujarati' },
  { code: 'bn', native: 'বাংলা', english: 'Bengali' },
  { code: 'ta', native: 'தமிழ்', english: 'Tamil' },
  { code: 'te', native: 'తెలుగు', english: 'Telugu' },
  { code: 'kn', native: 'ಕನ್ನಡ', english: 'Kannada' },
  { code: 'ml', native: 'മലയാളം', english: 'Malayalam' },
  { code: 'ur', native: 'اردو', english: 'Urdu' },
  { code: 'ne', native: 'नेपाली', english: 'Nepali' },
  { code: 'or', native: 'ଓଡ଼ିଆ', english: 'Odia' },
  { code: 'as', native: 'অসমীয়া', english: 'Assamese' },
  { code: 'es', native: 'Español', english: 'Spanish' },
  { code: 'fr', native: 'Français', english: 'French' },
  { code: 'de', native: 'Deutsch', english: 'German' },
  { code: 'ar', native: 'العربية', english: 'Arabic' },
  { code: 'pt', native: 'Português', english: 'Portuguese' },
  { code: 'ru', native: 'Русский', english: 'Russian' },
  { code: 'zh-CN', native: '中文', english: 'Chinese' },
  { code: 'ja', native: '日本語', english: 'Japanese' },
  { code: 'ko', native: '한국어', english: 'Korean' },
  { code: 'tr', native: 'Türkçe', english: 'Turkish' },
];

const LANG_STORAGE_KEY = 'santa_page_translate_lang_v1';

function setGoogTransCookie(langCode: string) {
  try {
    const val = langCode === 'en' ? '' : `/en/${langCode}`;
    if (val) {
      document.cookie = `googtrans=${val};path=/`;
    } else {
      document.cookie = 'googtrans=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';
    }
  } catch {
    // Ignore cookie restrictions inside sandboxed iframes
  }
}

function triggerGoogleTranslateSelect(langCode: string): boolean {
  const combo = document.querySelector<HTMLSelectElement>('select.goog-te-combo');
  if (!combo) return false;
  combo.value = langCode === 'en' ? '' : langCode;
  combo.dispatchEvent(new Event('change'));
  return true;
}

interface LanguageTranslateWidgetProps {
  onNotify: (msg: string) => void;
}

export function LanguageTranslateWidget({ onNotify }: LanguageTranslateWidgetProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeLang, setActiveLang] = useState<string>(() => {
    try {
      return window.localStorage.getItem(LANG_STORAGE_KEY) || 'en';
    } catch {
      return 'en';
    }
  });
  const [scriptLoaded, setScriptLoaded] = useState(false);

  const ensureGoogleTranslateLoaded = (targetLang?: string) => {
    if (window.google?.translate?.TranslateElement) {
      setScriptLoaded(true);
      if (targetLang) {
        triggerGoogleTranslateSelect(targetLang);
      }
      return;
    }

    if (document.getElementById('google-translate-script')) return;

    window.__googleTranslateInitCallback = () => {
      try {
        if (window.google?.translate?.TranslateElement) {
          new window.google.translate.TranslateElement(
            {
              pageLanguage: 'en',
              autoDisplay: false,
            },
            'google_translate_element_host'
          );
          setScriptLoaded(true);
          if (targetLang && targetLang !== 'en') {
            window.setTimeout(() => triggerGoogleTranslateSelect(targetLang), 350);
          }
        }
      } catch {
        // Ignore widget init errors in restricted offline views
      }
    };

    const script = document.createElement('script');
    script.id = 'google-translate-script';
    script.src = 'https://translate.google.com/translate_a/element.js?cb=__googleTranslateInitCallback';
    script.async = true;
    script.onerror = () => {
      onNotify('Live translate needs internet. Built-in Hindi/Hinglish/English/Spanish are always ready!');
    };
    document.body.appendChild(script);
  };

  useEffect(() => {
    // Load script lazily when modal opens or if user previously chose a translated language
    if (activeLang !== 'en' || open) {
      ensureGoogleTranslateLoaded(activeLang !== 'en' ? activeLang : undefined);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleSelectLanguage = (lang: TranslateLangOption) => {
    setActiveLang(lang.code);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang.code);
    } catch {
      // Ignore storage error
    }
    setGoogTransCookie(lang.code);
    document.documentElement.lang = lang.code;

    if (lang.code === 'en') {
      if (!triggerGoogleTranslateSelect('en')) {
        window.location.reload();
      } else {
        onNotify('Language reset to English.');
      }
      setOpen(false);
      return;
    }

    ensureGoogleTranslateLoaded(lang.code);
    const appliedImmediately = triggerGoogleTranslateSelect(lang.code);
    if (!appliedImmediately) {
      window.setTimeout(() => {
        triggerGoogleTranslateSelect(lang.code);
      }, 900);
    }
    onNotify(`Translating screen to ${lang.native} (${lang.english})…`);
    setOpen(false);
  };

  const currentMeta = TRANSLATE_LANGUAGES.find((l) => l.code === activeLang) ?? TRANSLATE_LANGUAGES[0];
  const filtered = TRANSLATE_LANGUAGES.filter((l) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      l.native.toLowerCase().includes(q) ||
      l.english.toLowerCase().includes(q) ||
      l.code.toLowerCase().includes(q)
    );
  });

  return (
    <>
      {/* Hidden host required by Google Translate Element */}
      <div id="google_translate_element_host" aria-hidden="true" />

      {/* Always-accessible compact Translate button (positioned cleanly away from primary action buttons) */}
      <button
        type="button"
        data-open-translate-btn="true"
        onClick={() => setOpen(true)}
        aria-label="Translate screen to any language"
        className="notranslate fixed bottom-3 left-3 z-40 inline-flex items-center gap-1.5 rounded-full border-2 border-cyan-300/85 bg-[#0b1b3a]/95 px-3 py-1.5 text-[11px] font-black text-cyan-100 shadow-[0_8px_24px_rgba(0,0,0,0.6)] backdrop-blur-md hover:border-amber-300 hover:text-white active:scale-95 transition"
      >
        <Languages className="h-3.5 w-3.5 text-amber-300 shrink-0" />
        <span>{activeLang === 'en' ? 'Translate' : currentMeta.native}</span>
      </button>

      {/* Clean Full-Screen Language Picker Modal */}
      {open && (
        <div
          className="notranslate fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Translate Screen Language Picker"
        >
          <div className="flex w-full max-w-md max-h-[85vh] flex-col rounded-3xl border-2 border-cyan-300/60 bg-[#0b1730] text-white shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#071022] px-4 py-3">
              <div className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-cyan-300" />
                <div>
                  <h3 className="text-sm sm:text-base font-black leading-tight">Translate Entire Screen</h3>
                  <div className="text-[10px] font-bold text-amber-200/90">
                    Choose any language · अपनी भाषा चुनें
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close translate picker"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-3 border-b border-white/10 flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-frost/60" />
                <input
                  type="text"
                  data-translate-search="true"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search Hindi, Punjabi, Urdu, Tamil..."
                  className="w-full rounded-xl bg-black/40 border border-white/15 pl-8 pr-3 py-2 text-xs font-bold text-white outline-none focus:border-cyan-300"
                />
              </div>
              {activeLang !== 'en' && (
                <button
                  type="button"
                  onClick={() => handleSelectLanguage(TRANSLATE_LANGUAGES[0])}
                  className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-white/10 hover:bg-white/20 px-2.5 py-2 text-[11px] font-bold text-amber-200"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-3 grid grid-cols-2 gap-2">
              {filtered.map((lang) => {
                const selected = activeLang === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    data-translate-lang={lang.code}
                    onClick={() => handleSelectLanguage(lang)}
                    className={`flex items-center justify-between gap-1 rounded-xl border px-3 py-2.5 text-left transition ${
                      selected
                        ? 'border-amber-300 bg-amber-400/20 text-amber-200'
                        : 'border-white/10 bg-black/30 text-white hover:border-cyan-300/60'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-black truncate">{lang.native}</div>
                      <div className="text-[10px] text-frost/70 truncate">{lang.english}</div>
                    </div>
                    {selected && <Check className="h-4 w-4 text-amber-300 shrink-0" />}
                  </button>
                );
              })}
              {filtered.length === 0 && (
                <div className="col-span-2 py-6 text-center text-xs text-frost/70">
                  No matching language found.
                </div>
              )}
            </div>

            <div className="border-t border-white/10 bg-[#071022] px-4 py-2 text-[10px] text-frost/70 text-center">
              {scriptLoaded
                ? 'Live screen translation powered by Google Translate (Free)'
                : 'Tap any language to translate the whole app instantly.'}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
