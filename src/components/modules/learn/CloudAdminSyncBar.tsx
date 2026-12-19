import { ChangeEvent, FormEvent, useState } from 'react';
import { Check, Cloud, Lock, LogOut, Upload, X } from 'lucide-react';
import {
  AdminOverviewPayload,
  apiClient,
  getAdminToken,
  RemoteAdminRequest,
  RemoteDraftUpdate,
  resolveMediaUrl,
  setAdminToken,
} from '../../../lib/api';
import { useDatabase } from '../../../context/DatabaseContext';
import { Language } from '../../../types/stitchspy';

export function CloudAdminSyncBar({ language }: { language: Language }) {
  const { cloudAvailable, refreshFromCloud } = useDatabase();
  const [adminKeyInput, setAdminKeyInput] = useState('');
  const [loggedIn, setLoggedIn] = useState(() => Boolean(getAdminToken()));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [overview, setOverview] = useState<AdminOverviewPayload | null>(null);
  const [requests, setRequests] = useState<RemoteAdminRequest[]>([]);
  const [drafts, setDrafts] = useState<RemoteDraftUpdate[]>([]);
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);

  if (!cloudAvailable) {
    return null;
  }

  const loadAdminData = async () => {
    const [ov, reqs, drfs] = await Promise.all([
      apiClient.getAdminOverview(),
      apiClient.getAdminRequests(),
      apiClient.getAdminDrafts(),
    ]);
    setOverview(ov);
    setRequests(reqs.requests);
    setDrafts(drfs.drafts);
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await apiClient.adminLogin(adminKeyInput);
      setAdminToken(res.token);
      setAdminKeyInput('');
      setLoggedIn(true);
      await loadAdminData();
      setMsg(language === 'bn' ? 'Cloudflare Admin সেশন সক্রিয় হয়েছে।' : 'Cloudflare Admin session active.');
    } catch (err) {
      setMsg((err as { message?: string })?.message ?? 'Admin login failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      await apiClient.adminLogout();
    } catch {
      // ignore network errors
    }
    setAdminToken(null);
    setLoggedIn(false);
    setOverview(null);
    setRequests([]);
    setDrafts([]);
  };

  const handleMediaUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const res = await apiClient.uploadAdminMedia(file, 'diagrams');
      setMediaUrl(resolveMediaUrl(res.url));
      setMsg(`Uploaded to R2: ${res.key}`);
    } catch (err) {
      setMsg((err as { message?: string })?.message ?? 'Media upload failed.');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const handlePatchRequest = async (id: string, status: 'published' | 'dismissed') => {
    await apiClient.patchAdminRequest(id, status);
    await loadAdminData();
    await refreshFromCloud();
  };

  const handlePatchDraft = async (id: string, status: 'approved' | 'rejected') => {
    await apiClient.patchAdminDraft(id, status);
    await loadAdminData();
  };

  return (
    <div className="rounded-2xl border border-cyan-500/40 bg-cyan-950/20 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-cyan-300">
          <Cloud className="h-4 w-4" aria-hidden="true" />
          <span>
            {language === 'bn'
              ? 'Cloudflare D1 / R2 লাইভ অ্যাডমিন'
              : 'Cloudflare D1 / R2 Live Admin'}
          </span>
        </div>
        {loggedIn && (
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-slate-200 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{language === 'bn' ? 'সেশন বন্ধ' : 'Sign Out'}</span>
          </button>
        )}
      </div>

      {loggedIn && (
        <p className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-[11px] font-medium text-amber-200" data-testid="admin-reload-note">
          {language === 'bn'
            ? 'নিরাপত্তার জন্য অ্যাডমিন টোকেন শুধু মেমোরিতে রাখা হয় — পেজ রিলোড করলে Admin সেশন লগ আউট হয়ে যাবে।'
            : 'For security, the admin token is kept in memory only — reloading the page logs Admin out.'}
        </p>
      )}

      {!loggedIn ? (
        <form onSubmit={handleLogin} className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
            <input
              type="password"
              required
              minLength={8}
              value={adminKeyInput}
              onChange={(e) => setAdminKeyInput(e.target.value)}
              placeholder={language === 'bn' ? 'সার্ভার Admin Key দিন' : 'Enter server ADMIN_API_KEY'}
              className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-900 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-cyan-400 px-5 text-sm font-bold text-slate-950 hover:bg-cyan-300 disabled:opacity-60 cursor-pointer"
          >
            {busy ? '...' : language === 'bn' ? 'অ্যাডমিন লগইন' : 'Admin Sign In'}
          </button>
        </form>
      ) : (
        <div className="space-y-4">
          {overview && (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-slate-400">D1 Machines</div>
                <div className="mt-0.5 font-mono text-base font-bold text-slate-100">{overview.counts.machines}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-slate-400">Error Codes</div>
                <div className="mt-0.5 font-mono text-base font-bold text-amber-300">{overview.counts.errors}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-slate-400">Pending Requests</div>
                <div className="mt-0.5 font-mono text-base font-bold text-cyan-300">{overview.counts.pendingRequests}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-slate-400">Cron Drafts</div>
                <div className="mt-0.5 font-mono text-base font-bold text-emerald-300">{overview.counts.pendingDrafts}</div>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-dashed border-cyan-500/60 bg-slate-900 px-3.5 text-xs font-semibold text-cyan-200 hover:bg-slate-800">
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{language === 'bn' ? 'R2 মিডিয়া আপলোড (WebM/JSON/Image)' : 'Upload R2 Media'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,video/webm,application/json"
                onChange={handleMediaUpload}
                className="sr-only"
              />
            </label>
            {mediaUrl && (
              <span className="font-mono text-[11px] text-emerald-300 break-all">{mediaUrl}</span>
            )}
          </div>

          {requests.filter((r) => r.status === 'pending').length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-300">Cloud Requests Queue</div>
              {requests
                .filter((r) => r.status === 'pending')
                .slice(0, 5)
                .map((r) => (
                  <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs">
                    <div className="flex items-center gap-3">
                      {r.imageUrl && (
                        <img
                          src={resolveMediaUrl(r.imageUrl) ?? ''}
                          alt="Request attachment"
                          className="h-10 w-10 rounded-lg border border-slate-700 object-cover"
                        />
                      )}
                      <div>
                        <div className="font-bold text-slate-100">{r.requested_brand} {r.requested_model}</div>
                        <div className="text-slate-400">{r.notes}</div>
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => handlePatchRequest(r.id, 'published')}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 text-emerald-200 cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Published</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePatchRequest(r.id, 'dismissed')}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-slate-800 px-2.5 text-slate-300 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Dismiss</span>
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {drafts.filter((d) => d.status === 'pending_review').length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-semibold text-amber-300">Cron Draft Review Queue</div>
              {drafts
                .filter((d) => d.status === 'pending_review')
                .slice(0, 5)
                .map((d) => (
                  <div key={d.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/35 bg-amber-950/15 p-3 text-xs">
                    <div>
                      <div className="font-bold text-slate-100">{d.brand} {d.candidate_model}</div>
                      <div className="text-slate-400">{d.source_name}</div>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => handlePatchDraft(d.id, 'approved')}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 text-emerald-200 cursor-pointer"
                      >
                        <span>Approve</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePatchDraft(d.id, 'rejected')}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-slate-800 px-2.5 text-slate-300 cursor-pointer"
                      >
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {overview && overview.missingDemand.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-cyan-300">
                {language === 'bn' ? 'শীর্ষ ২০ অমিল খোঁজ (D1)' : 'Top 20 Missing Demand (D1)'}
              </div>
              <div className="max-h-44 space-y-1 overflow-y-auto pr-1">
                {overview.missingDemand.map((d, idx) => (
                  <div
                    key={`${d.module}-${d.query_text}-${idx}`}
                    className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/70 px-2.5 py-1.5 text-xs"
                  >
                    <span className="truncate font-mono text-slate-100">
                      {d.query_text}{' '}
                      <span className="text-slate-400">({d.module})</span>
                    </span>
                    <span className="shrink-0 font-mono font-bold text-amber-300">
                      ×{d.hits}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {msg && <p className="text-xs font-medium text-amber-200">{msg}</p>}
    </div>
  );
}
