type SimpleMeLanguage = 'zh' | 'en' | 'ja';

interface Window {
  __simplemeLanguage?: boolean;
  simplemeLanguage?: {
    current(): SimpleMeLanguage;
    apply(doc: Document, lang: SimpleMeLanguage): void;
    translate(value: string, lang: SimpleMeLanguage): string;
  };
}
