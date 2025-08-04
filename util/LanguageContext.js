import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import i18n, { setLocale, getCurrentLocale } from "./i18n";


const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState("id");

  useEffect(() => {
    const loadLanguage = async () => {
      const storedLang = await AsyncStorage.getItem("appLang");
      const initialLang = storedLang || getCurrentLocale().startsWith("id") ? "id" : "en";
      setLanguage(initialLang);
      setLocale(initialLang);
    };
    loadLanguage();
  }, []);

  const toggleLanguage = async () => {
    const newLang = language === "id" ? "en" : "id";
    setLanguage(newLang);
    setLocale(newLang);
    await AsyncStorage.setItem("appLang", newLang);
  };

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
