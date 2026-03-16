import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        translation: {
          "common": {
            "home": "Home",
            "cars": "Fleet",
            "branches": "Branches",
            "profile": "Profile",
            "login": "Login",
            "register": "Register",
            "logout": "Logout"
          },
          "hero": {
            "title": "EXPERIENCE THE PREMIUM AUTOMOTIVE",
            "subtitle": "Unleash the ultimate driving sensation with ByLian's elite collection.",
            "cta": "Explore Fleet"
          },
          "status": {
            "pioneer": "PIONEER",
            "active": "ACTIVE",
            "available": "AVAILABLE"
          }
        }
      },
      id: {
        translation: {
          "common": {
            "home": "Beranda",
            "cars": "Armada",
            "branches": "Cabang",
            "profile": "Profil",
            "login": "Masuk",
            "register": "Daftar",
            "logout": "Keluar"
          },
          "hero": {
            "title": "RASAKAN PENGALAMAN OTOMOTIF PREMIUM",
            "subtitle": "Rasakan sensasi berkendara mutakhir dengan koleksi elit ByLian.",
            "cta": "Eksplorasi Armada"
          },
          "status": {
            "pioneer": "PELOPOR",
            "active": "AKTIF",
            "available": "TERSEDIA"
          }
        }
      },
      ar: {
        translation: {
          "common": {
            "home": "الرئيسية",
            "cars": "الأسطول",
            "branches": "الفروع",
            "profile": "الملف الشخصي",
            "login": "تسجيل الدخول",
            "register": "التسجيل"
          },
          "hero": {
            "title": "تجربة السيارات الفاخرة",
            "subtitle": "أطلق العنان لإحساس القيادة النهائي مع مجموعة ByLian العريقة."
          }
        }
      },
      ja: {
        translation: {
          "common": {
            "home": "ホーム",
            "cars": "フリート",
            "branches": "支店",
            "profile": "プロフィール",
            "login": "ログイン",
            "register": "登録"
          },
          "hero": {
            "title": "プレミアム・オートモーティブ体験",
            "subtitle": "ByLianのエリートコレクションで最高のドライビング感覚を。"
          }
        }
      },
      zh: {
        translation: {
          "common": {
            "home": "首页",
            "cars": "车队",
            "branches": "分行",
            "profile": "个人资料",
            "login": "登录",
            "register": "注册"
          },
          "hero": {
            "title": "极致汽车体验",
            "subtitle": "通过 ByLian 的精英收藏，释放终极驾驶快感。"
          }
        }
      }
    },
    fallbackLng: 'id',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
