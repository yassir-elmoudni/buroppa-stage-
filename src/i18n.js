export const translations = {
  fr: {
    selectLanguage: "Sélectionner la langue",
    enterName: "Entrez votre nom",
    namePlaceholder: "Votre nom",
    continue: "Continuer",
    back: "Retour",
    microphone: "Microphone",
    listening: "Écoute en cours...",
    notListening: "Cliquez pour écouter",
    micPermissionError: "Autorisation microphone requise",
    micNotSupported: "Microphone non supporté",
    stopListening: "Arrêter l'écoute",
    processing: "Traitement en cours...",
    transcription: "Transcription",
    productsFound: "Produits trouvés",
    processingError: "Erreur lors du traitement",
    buttonError: "Erreur lors du clic sur le bouton"
  },
  en: {
    selectLanguage: "Select language",
    enterName: "Enter your name",
    namePlaceholder: "Your name",
    continue: "Continue",
    back: "Back",
    microphone: "Microphone",
    listening: "Listening...",
    notListening: "Click to listen",
    micPermissionError: "Microphone permission required",
    micNotSupported: "Microphone not supported",
    stopListening: "Stop listening",
    processing: "Processing...",
    transcription: "Transcription",
    productsFound: "Products found",
    processingError: "Processing error",
    buttonError: "Button click error"
  },
  ar: {
    selectLanguage: "اختر اللغة",
    enterName: "أدخل اسمك",
    namePlaceholder: "اسمك",
    continue: "متابعة",
    back: "رجوع",
    microphone: "ميكروفون",
    listening: "أستمع...",
    notListening: "انقر للاستماع",
    micPermissionError: "إذن الميكروفون مطلوب",
    micNotSupported: "الميكروفون غير مدعوم",
    stopListening: "إيقاف الاستماع",
    processing: "جاري المعالجة...",
    transcription: "النص المحول",
    productsFound: "المنتجات الموجودة",
    processingError: "خطأ في المعالجة",
    buttonError: "خطأ في النقر على الزر"
  }
};

export const getText = (lang, key) => {
  return translations[lang]?.[key] || translations.en[key] || key;
}; 