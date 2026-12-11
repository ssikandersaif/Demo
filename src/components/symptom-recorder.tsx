"use client";
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/contexts/language-context';
import { Button } from '@/components/ui/button';
export function SymptomRecorder({ onText }: { onText: (text: string) => void }) {
  const { language, t } = useLanguage();
  const recorder = useRef<MediaRecorder | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const controller = useRef<AbortController | null>(null);
  const [state, setState] = useState<'idle' | 'recording' | 'loading'>('idle');
  const [error, setError] = useState(false);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
    if (recorder.current) { recorder.current.onstop = null; recorder.current.stream.getTracks().forEach(track => track.stop()); }
    controller.current?.abort();
  }, []);
  const start = async () => {
    setError(false);
    if (state === 'recording') { recorder.current?.stop(); return; }
    let stream: MediaStream | undefined;
    try {
      if (!navigator.mediaDevices || typeof MediaRecorder === 'undefined') throw new Error('Unsupported');
      const mime = ['audio/webm', 'audio/ogg'].find(type => MediaRecorder.isTypeSupported(type));
      if (!mime) throw new Error('Unsupported');
      setState('loading');
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recording = new MediaRecorder(stream, { mimeType: mime });
      recorder.current = recording;
      const chunks: Blob[] = [];
      recording.ondataavailable = event => chunks.push(event.data);
      recording.onstop = async () => {
        if (timer.current) clearTimeout(timer.current);
        recording.stream.getTracks().forEach(track => track.stop());
        setState('loading');
        try {
          const blob = new Blob(chunks, { type: mime });
          if (!blob.size || blob.size > 4 * 1024 * 1024) throw new Error('Invalid recording');
          const audio = await new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result as string); reader.onerror = reject; reader.readAsDataURL(blob); });
          controller.current = new AbortController();
          const response = await fetch('/api/v1/transcribe', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ audio, language }), signal: AbortSignal.any([controller.current.signal, AbortSignal.timeout(40000)]) });
          if (!response.ok) throw new Error('Transcription unavailable');
          const result = await response.json();
          if (!result.text) throw new Error('No speech');
          onText(result.text);
        } catch { setError(true); } finally { setState('idle'); }
      };
      recording.start(); setState('recording');
      timer.current = setTimeout(() => { if (recording.state === 'recording') recording.stop(); }, 60000);
    } catch { stream?.getTracks().forEach(track => track.stop()); setError(true); setState('idle'); }
  };
  return <div><Button type="button" variant="outline" disabled={state === 'loading'} onClick={start}>{state === 'recording' ? t({ en: 'Stop' }) : state === 'loading' ? t({ en: 'Transcribing...' }) : t({ en: 'Speak symptoms' })}</Button><p className="text-sm text-muted-foreground">{t({ en: 'Record up to one minute. You can edit the words after transcription.' })}</p>{error && <p role="alert">{t({ en: 'Voice input is unavailable. Check microphone permission or type your symptoms.' })}</p>}</div>;
}
