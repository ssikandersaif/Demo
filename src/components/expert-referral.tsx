"use client";
import { useEffect, useState } from 'react';
import { useLanguage } from '@/contexts/language-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
export function ExpertReferral() {
  const { t } = useLanguage();
  const [message, setMessage] = useState('');
  const [phone, setPhone] = useState('');
  const [consent, setConsent] = useState(false);
  const [opened, setOpened] = useState(false);
  useEffect(() => {
    try { setMessage(sessionStorage.getItem('kisan-referral') || ''); } catch { /* Manual input remains available. */ }
  }, []);
  const digits = phone.replace(/[\s+()-]/g, '');
  const validPhone = /^[1-9]\d{7,14}$/.test(digits);
  const open = () => {
    if (!consent || !validPhone || !message.trim()) return;
    window.open(`https://wa.me/${digits}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
    setOpened(true);
  };
  return <section className="mb-6 space-y-4 rounded-lg border p-4">
    <h2 className="text-xl font-semibold">{t({ en: 'Contact an agricultural expert' })}</h2>
    <p>{t({ en: 'Kisan Call Centre: national agricultural advice helpline.' })} <a className="underline" href="tel:18001801551">1800-180-1551</a></p>
    <a className="text-sm underline" href="https://www.dackkms.gov.in/account/aboutus.aspx" target="_blank" rel="noopener noreferrer">{t({ en: 'Government source' })}</a>
    <p>{t({ en: 'For WhatsApp, enter the number of an expert you know and trust. The helpline above is a telephone service; its WhatsApp availability is not verified.' })}</p>
    <label className="block" htmlFor="expert-phone">{t({ en: 'Expert WhatsApp number, including country code' })}</label>
    <Input id="expert-phone" type="tel" value={phone} onChange={e => { setPhone(e.target.value); setConsent(false); }} placeholder="+91" />
    <label className="block" htmlFor="referral-message">{t({ en: 'Review and edit your message before sharing' })}</label>
    <Textarea id="referral-message" rows={7} maxLength={4000} value={message} onChange={e => { setMessage(e.target.value); setConsent(false); }} />
    <p className="text-sm">{t({ en: 'Describe the crop, symptoms, district and urgency. State that any AI assessment is preliminary. Photographs are not attached automatically.' })}</p>
    <label className="flex items-start gap-3"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} className="mt-1 h-5 w-5" />{t({ en: 'I agree to open WhatsApp with this message and this recipient.' })}</label>
    <Button type="button" disabled={!consent || !validPhone || !message.trim()} onClick={open}>{t({ en: 'Prepare WhatsApp message' })}</Button>
    <p className="text-sm">{t({ en: 'Opening WhatsApp does not send the message. Check the recipient and press Send yourself.' })}</p>
    {opened && <p role="status">{t({ en: 'WhatsApp was requested. If no window opened, check your browser popup settings. No delivery has been confirmed.' })}</p>}
  </section>;
}
