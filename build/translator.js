import { localizedStrings } from "./localizedStrings.js";
export class Translator {
    constructor() {
        this.locale = Translator.detectLocale();
    }
    static detectLocale() {
        if (typeof navigator === "undefined") {
            return "en";
        }
        const clientLanguages = navigator.languages !== undefined ? navigator.languages : [navigator.language];
        const primaryLanguage = clientLanguages.find((language) => typeof language === "string") || "en";
        return primaryLanguage.toLowerCase().startsWith("ru") ? "ru" : "en";
    }
    translatedStringForKey(key) {
        if (!(this.locale in localizedStrings)) {
            return `No locale: "${this.locale}" - key: "${key}"`;
        }
        if (!(key in localizedStrings[this.locale])) {
            return `No key: "${key}" - locale: "${this.locale}"`;
        }
        const output = localizedStrings[this.locale][key];
        return output;
    }
}
