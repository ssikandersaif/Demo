"use client";
import { useMemo, useState } from 'react';
import { Header } from '@/components/header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/language-context';
import { regions, schemesForRegion } from '@/lib/schemes';
import { mockSchemes } from '@/lib/data';
import { ExternalLink } from 'lucide-react';

export default function GovtSchemesPage() {
  const { t } = useLanguage();
  const [region, setRegion] = useState('');
  const [crop, setCrop] = useState('All');
  const [submitted, setSubmitted] = useState('');
  const schemes = schemesForRegion(submitted);
  const existing = useMemo(() => mockSchemes.filter(scheme => scheme.id !== '1' && (scheme.eligibility.states.includes('All') || scheme.eligibility.states.includes(submitted)) && (crop === 'All' || scheme.eligibility.crops.includes('All') || scheme.eligibility.crops.includes(crop))), [submitted, crop]);
  return <>
    <Header title={t({ en: 'Government Schemes' })} description={t({ en: 'Explore farming support in your state. Check eligibility with the official programme before applying.' })} />
    <main className="flex-1 p-4 sm:px-8 sm:py-6">
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="h-fit"><CardHeader><CardTitle>{t({ en: 'Find Schemes' })}</CardTitle></CardHeader><CardContent>
          <form className="space-y-4" onSubmit={event => { event.preventDefault(); setSubmitted(region); }}>
            <label className="block" htmlFor="scheme-state">{t({ en: 'State or union territory' })}</label>
            <select id="scheme-state" className="w-full rounded-md border bg-background p-3" value={region} onChange={event => { setRegion(event.target.value); setSubmitted(''); }} required>
              <option value="">{t({ en: 'Select a state' })}</option>
              {regions.map(value => <option key={value} value={value}>{t({ en: value })}</option>)}
            </select>
            <label className="block" htmlFor="scheme-crop">{t({ en: 'Crop (optional)' })}</label>
            <select id="scheme-crop" className="w-full rounded-md border bg-background p-3" value={crop} onChange={event => setCrop(event.target.value)}>
              {['All', 'Paddy', 'Wheat', 'Tomato', 'Onion', 'Potato'].map(value => <option key={value} value={value}>{t({ en: value })}</option>)}
            </select>
            <Button type="submit" className="w-full" disabled={!region}>{t({ en: 'Find Schemes' })}</Button>
          </form>
        </CardContent></Card>
        <div className="space-y-4 lg:col-span-2" aria-live="polite">
          {!submitted ? <Card><CardContent className="pt-6">{t({ en: 'Select your state to explore five national farming programmes and additional existing scheme links.' })}</CardContent></Card> : <>
            <h2 className="text-xl font-semibold">{t({ en: 'Schemes to explore' })} — {t({ en: submitted })}</h2>
            <p className="text-sm text-muted-foreground">{t({ en: 'These five programmes are national, not state-exclusive. Eligibility and local availability must be confirmed. Selecting a state or crop does not approve an application.' })}</p>
            {schemes.map(scheme => <Card key={scheme.id}><CardHeader><CardTitle>{scheme.name}</CardTitle></CardHeader><CardContent className="space-y-3">
              <p>{t(scheme.benefit)}</p>
              <p><strong>{t({ en: 'Who can apply?' })} </strong>{t(scheme.eligibility)}</p>
              <p><strong>{t({ en: 'How to apply' })} </strong>{t(scheme.apply)}</p>
              <div className="flex flex-wrap gap-4">
                <a className="inline-flex min-h-11 items-center gap-2 text-primary underline" href={scheme.url} target="_blank" rel="noopener noreferrer">{t({ en: 'Official programme website' })}<ExternalLink size={16} /></a>
                <a className="inline-flex min-h-11 items-center text-primary underline" href={scheme.source} target="_blank" rel="noopener noreferrer">{t({ en: 'Government source' })}</a>
              </div>
            </CardContent></Card>)}
            <h2 className="text-lg font-semibold">{t({ en: 'Additional scheme links' })}</h2>
            <p className="text-sm text-muted-foreground">{t({ en: 'Confirm current participation, crop coverage and application dates on the official website. External websites may use a different language.' })}</p>
            {existing.map(scheme => <Card key={scheme.id}><CardHeader><CardTitle>{scheme.name}</CardTitle></CardHeader><CardContent><p>{t({ en: scheme.description })}</p><a className="inline-flex min-h-11 items-center text-primary underline" href={scheme.link} target="_blank" rel="noopener noreferrer">{t({ en: 'Learn More' })}</a></CardContent></Card>)}
          </>}
        </div>
      </div>
    </main>
  </>;
}
