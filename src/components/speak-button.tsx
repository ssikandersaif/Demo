"use client";
import { useEffect, useState } from 'react';
import { useLanguage } from '@/contexts/language-context';
import { Button } from '@/components/ui/button';
import { Volume2, Square } from 'lucide-react';
export function SpeakButton({ text }: { text: string }) {
  const { language, t } = useLanguage();
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => () => { window.speechSynthesis?.cancel(); }, [language, text]);
  const speak = () => {
    if (!('speechSynthesis' in window)) { setError(true); return; }
    if (speaking) { speechSynthesis.cancel(); setSpeaking(false); return; }
    const voice = speechSynthesis.getVoices().find(value => value.lang.split('-')[0] === language);
    if (!voice) { setError(true); return; }
    setError(false);
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voice.lang;
    utterance.voice = voice;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => { setSpeaking(false); setError(true); };
    setSpeaking(true);
    speechSynthesis.speak(utterance);
  };
  return <div><Button type="button" variant="outline" onClick={speak}>{speaking ? <Square className="mr-2 h-4 w-4" /> : <Volume2 className="mr-2 h-4 w-4" />}{speaking ? t({ en: 'Stop' }) : t({ en: 'Listen' })}</Button>{error && <p role="status" className="text-sm">{t({ en: 'A voice for this language is unavailable on this browser. Please read the text.' })}</p>}</div>;
}
