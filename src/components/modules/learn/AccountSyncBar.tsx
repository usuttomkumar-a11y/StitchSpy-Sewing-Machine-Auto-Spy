import { FormEvent, useState } from 'react';
import { Cloud, LogIn, LogOut, UserPlus } from 'lucide-react';
import { useDatabase } from '../../../context/DatabaseContext';
import { apiClient, setUserToken } from '../../../lib/api';
import { Language } from '../../../types/stitchspy';

export function AccountSyncBar({ language }: { language: Language }) {
  const { userAccount, setUserAccount, syncMode } = useDatabase();
  const [openMode, setOpenMode] = useState<'none' | 'login' | 'register'>('none');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    try {
      if (openMode === 'register') {
        const res = await apiClient.registerUser({ phone, name, pin });
        setUserToken(res.token);
        setUserAccount(res.user);
      } else {
        const res = await apiClient.loginUser({ phone, pin });
        setUserToken(res.token);
        setUserAccount(res.user);
      }
      setOpenMode('none');
      setPin('');
    } catch (err) {
      const msg = (err as { message?: string })?.message ?? 'Could not connect to server.';
      setErrorMsg(msg);
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      await apiClient.logoutUser();
    } catch {
      // Ignore network errors on logout
    }
    setUserToken(null);
    setUserAccount(null);
  };

  if (userAccount) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-sm">
        <div className="flex items-center gap-2 text-emerald-200">
          <Cloud className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="font-semibold">{userAccount.name}</span>
          <span className="font-mono text-xs text-emerald-300">
            ({userAccount.xp_points} XP)
          </span>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{language === 'bn' ? 'লগআউট' : 'Sign Out'}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300">
            <Cloud className="h-4 w-4" aria-hidden="true" />
            <span>
              {language === 'bn'
                ? 'ঐচ্ছিক ক্লাউড প্রোগ্রেস সিঙ্ক (ফ্রি)'
                : 'Optional Cloud Progress Sync (Free)'}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            {language === 'bn'
              ? 'গেস্ট মোডে সব ফিচার খোলা আছে। অন্য ফোনে XP সিঙ্ক রাখতে চাইলে ফোন নম্বর ও পিন দিয়ে যুক্ত হন।'
              : 'All features stay open in guest mode. Sign in with phone + PIN to sync XP across devices.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setOpenMode(openMode === 'login' ? 'none' : 'login');
              setErrorMsg(null);
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 text-xs font-semibold text-slate-200 hover:border-cyan-500/60 cursor-pointer"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>{language === 'bn' ? 'লগইন' : 'Sign In'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setOpenMode(openMode === 'register' ? 'none' : 'register');
              setErrorMsg(null);
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-cyan-500/50 bg-cyan-500/15 px-3.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 cursor-pointer"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            <span>{language === 'bn' ? 'নতুন অ্যাকাউন্ট' : 'Register'}</span>
          </button>
        </div>
      </div>

      {openMode !== 'none' && (
        <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-800 pt-4 sm:grid-cols-4">
          {openMode === 'register' && (
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={language === 'bn' ? 'আপনার নাম' : 'Your Name'}
              className="min-h-[48px] rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          )}
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={language === 'bn' ? 'ফোন নম্বর' : 'Phone Number'}
            className="min-h-[48px] rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
          />
          <input
            type="password"
            inputMode="numeric"
            required
            minLength={4}
            maxLength={12}
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder={language === 'bn' ? '৪–১২ সংখ্যার পিন' : '4-12 digit PIN'}
            className="min-h-[48px] rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-cyan-400 px-4 text-sm font-bold text-slate-950 hover:bg-cyan-300 disabled:opacity-60 cursor-pointer"
          >
            {busy
              ? '...'
              : openMode === 'register'
              ? language === 'bn'
                ? 'তৈরি করুন'
                : 'Create'
              : language === 'bn'
              ? 'প্রবেশ করুন'
              : 'Continue'}
          </button>
          {errorMsg && (
            <p className="text-xs text-amber-300 sm:col-span-4">
              {errorMsg}
              {syncMode === 'local'
                ? language === 'bn'
                  ? ' (ক্লাউড Worker API চালু হলে সিঙ্ক সক্রিয় হবে।)'
                  : ' (Connect Cloudflare Worker API to enable cloud account sync.)'
                : ''}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
