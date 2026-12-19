import { Activity, BookOpen, ShieldCheck } from 'lucide-react';
import { useDatabase } from '../../../context/DatabaseContext';
import { TIMING_GLOSSARY, TRANSLATIONS } from '../../../i18n/translations';
import { Language } from '../../../types/stitchspy';
import { PWAInstallButton } from '../../PWAInstallButton';
import { QuizAndCertificate } from './QuizAndCertificate';
import { RequestModelForm } from './RequestModelForm';
import { AdminPanel } from './AdminPanel';
import { AccountSyncBar } from './AccountSyncBar';

interface LearnAdminModuleProps {
  language: Language;
}

export function LearnAdminModule({ language }: LearnAdminModuleProps) {
  const t = TRANSLATIONS[language].upcoming;
  const { state, machines, errorCodes } = useDatabase();

  return (
    <div className="space-y-6">
      {/* Header + Live Release Feed / Auto-Update badge */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2.5 text-cyan-300">
            <BookOpen className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="text-xs font-semibold">Module 04</span>
          </div>
          <h1 className="mt-1.5 text-2xl font-bold text-slate-100 sm:text-3xl">
            {language === 'bn'
              ? 'শিখুন ও অ্যাডমিন (Learn, Quiz & Live Update)'
              : 'Learn, Quiz, Request & Live Update'}
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-300">
            {language === 'bn'
              ? 'কুইজ দিয়ে ভেরিফায়েড সার্টিফিকেট নিন, নতুন মডেলের রিকোয়েস্ট পাঠান এবং Admin Mode থেকে সরাসরি লাইভ আপডেট প্রকাশ করুন।'
              : 'Earn your Level 1 mechanic certificate, request missing machines, and publish live updates via Admin Mode.'}
          </p>
        </div>

        <div className="rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-2.5 text-right">
          <div className="flex items-center justify-end gap-1.5 font-mono text-xs font-bold text-cyan-300" data-testid="db-version-badge">
            <Activity className="h-3.5 w-3.5" aria-hidden="true" />
            <span>DB v{state.version}.0</span>
          </div>
          <div className="mt-0.5 text-[11px] text-slate-300">
            {machines.length} {language === 'bn' ? 'মডেল' : 'models'} · {errorCodes.length}{' '}
            {language === 'bn' ? 'এরর' : 'errors'}
          </div>
        </div>
      </div>

      {/* Release Feed strip */}
      <section className="glass-panel rounded-2xl p-4" aria-label="Release Feed">
        <div className="mb-2 text-xs font-semibold text-amber-300">
          {language === 'bn' ? 'সর্বশেষ অটো-আপডেট ফিড' : 'Latest Auto-Update Feed'}
        </div>
        <div className="flex flex-wrap gap-2">
          {state.releaseFeed.slice(0, 4).map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs"
            >
              <span className="font-mono font-bold text-cyan-300">v{item.version}.0</span>
              <span className="mx-1.5 text-slate-500">·</span>
              <span className="font-semibold text-slate-100">{item.title}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Optional Free Phone + PIN Cloud Sync */}
      <AccountSyncBar language={language} />

      {/* Gamification, Quiz & Certificate */}
      <QuizAndCertificate language={language} />

      {/* Request New Model Form */}
      <RequestModelForm language={language} />

      {/* Live Admin Auto-Update Panel */}
      <AdminPanel language={language} />

      {/* Offline PWA readiness & in-app install card */}
      <div className="glass-panel flex flex-col items-start justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-cyan-400" aria-hidden="true" />
          <div>
            <h2 className="text-base font-semibold text-slate-100">{t.pwaCardTitle}</h2>
            <p className="mt-1 text-sm text-slate-300">{t.pwaCardDesc}</p>
          </div>
        </div>
        <PWAInstallButton language={language} />
      </div>

      {/* Essential Glossary */}
      <section aria-labelledby="glossary-heading">
        <h2 id="glossary-heading" className="mb-3 text-lg font-semibold text-slate-100">
          {t.glossaryTitle}
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {TIMING_GLOSSARY.map((item) => (
            <div key={item.term} className="glass-panel rounded-2xl p-5">
              <div className="font-mono text-base font-bold text-amber-300">{item.term}</div>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">{item[language]}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
