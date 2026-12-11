"use client";
import { useLanguage } from '@/contexts/language-context';
export function LocalizedText({ text }: { text: string }) {
  const { t } = useLanguage();
  return <>{t({ en: text })}</>;
}
