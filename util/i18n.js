// util/i18n.js
import * as Localization from "expo-localization";
import i18n from "i18n-js"; // ✅ lowercase!

// ✅ Semua translation
i18n.translations = {
  en: {
    greeting: "Welcome",
    logout: "Logout",
    save: "Save Changes",
    editName: "Edit Full Name",
    libraryTitle: "Libraries & Bookstores",
    searchPlaceholder: "Search for libraries or Gramedia...",
    sortBy: "Sort by:",
    nearest: "Nearest",
    rating: "Rating",
    reviews: "Reviews",
    nearestLocation: "Nearest location",
    searchLibraryPrompt: "Search library or Gramedia",
    searchResultsFor: "Search results for",
    noResultsFor: "No results for",
    noNearbyResults: "No nearby libraries or bookstores found",
    libraryMapTitle: "Library & Gramedia Locations",
  },
  id: {
    greeting: "Selamat Datang",
    logout: "Keluar",
    save: "Simpan Perubahan",
    editName: "Edit Nama Lengkap",
    libraryTitle: "Perpustakaan & Toko Buku",
    searchPlaceholder: "Cari perpustakaan atau Gramedia...",
    sortBy: "Urutkan:",
    nearest: "Terdekat",
    rating: "Rating",
    reviews: "Ulasan",
    nearestLocation: "Lokasi terdekat",
    searchLibraryPrompt: "Cari perpustakaan atau Gramedia",
    searchResultsFor: "Hasil pencarian untuk",
    noResultsFor: "Tidak ditemukan hasil untuk",
    noNearbyResults: "Tidak ditemukan perpustakaan atau toko buku di sekitar Anda",
    libraryMapTitle: "Lokasi Perpustakaan & Gramedia",
  },
};

i18n.fallbacks = true;
i18n.locale = Localization.locale;

let currentLocale = Localization.locale;

export const setLocale = (lang) => {
  if (typeof lang === "string") {
    i18n.locale = lang;
    currentLocale = lang;
  } else {
    console.warn("setLocale expects a string, got:", typeof lang);
  }
};

export const getCurrentLocale = () => currentLocale;

export default i18n; // ✅ lowercase!
