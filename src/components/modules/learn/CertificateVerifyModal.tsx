import { useEffect, useState } from 'react';
import { Award, CheckCircle2, X, XCircle } from 'lucide-react';
import { apiClient, RemoteCertificate } from '../../../lib/api';
import { Language } from '../../../types/stitchspy';

interface CertificateVerifyModalProps {
  certId: string;
  language: Language;
  onClose: () => void;
}

export function CertificateVerifyModal({
  certId,
  language,
  onClose,
}: CertificateVerifyModalProps) {
  const [loading, setLoading] = useState(true);
  const [certificate, setCertificate] = useState<RemoteCertificate | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErrorMsg(null);
    apiClient
      .verifyCertificate(certId)
      .then((res) => {
        if (!active) return;
        setCertificate(res.certificate);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setCertificate(null);
        setErrorMsg(
          language === 'bn'
            ? 'অনলাইন সার্ভারের সাথে সংযোগ পাওয়া যায়নি অথবা এই সার্টিফিকেট আইডি পাওয়া যায়নি।'
            : 'Could not reach verification server or certificate ID was not found.'
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [certId, language]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={language === 'bn' ? 'সার্টিফিকেট যাচাই' : 'Certificate verification'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
    >
      <div className="glass-panel-strong relative w-full max-w-md rounded-2xl border border-cyan-500/40 p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label={language === 'bn' ? 'বন্ধ করুন' : 'Close'}
          className="absolute right-3 top-3 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-400 hover:bg-slate-800 hover:text-slate-100 cursor-pointer"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-400/40 bg-cyan-500/15 text-cyan-300">
            <Award className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-100">
              {language === 'bn' ? 'সার্টিফিকেট যাচাইকরণ' : 'Certificate Verification'}
            </h2>
            <p className="font-mono text-xs text-cyan-300">{certId}</p>
          </div>
        </div>

        <div className="mt-5">
          {loading ? (
            <p className="text-sm text-slate-300">
              {language === 'bn' ? 'যাচাই করা হচ্ছে...' : 'Checking server record...'}
            </p>
          ) : certificate ? (
            <div className="space-y-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4">
              <div className="flex items-center gap-2 text-emerald-300">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                <span className="text-sm font-bold">
                  {language === 'bn' ? 'ভেরিফায়েড সার্টিফিকেট' : 'Verified Certificate'}
                </span>
              </div>
              <dl className="space-y-1.5 text-sm text-slate-100">
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-400">{language === 'bn' ? 'নাম:' : 'Name:'}</dt>
                  <dd className="font-semibold">{certificate.mechanic_name}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-400">{language === 'bn' ? 'লেভেল:' : 'Level:'}</dt>
                  <dd className="font-mono">Level {certificate.level}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-400">{language === 'bn' ? 'স্কোর:' : 'Score:'}</dt>
                  <dd className="font-mono">
                    {certificate.score} / {certificate.total}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-400">{language === 'bn' ? 'তারিখ:' : 'Issued:'}</dt>
                  <dd className="font-mono text-xs">{certificate.issued_at.slice(0, 10)}</dd>
                </div>
              </dl>
            </div>
          ) : (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-200">
              <XCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-cyan-400 px-5 text-sm font-bold text-slate-950 hover:bg-cyan-300 cursor-pointer"
        >
          {language === 'bn' ? 'ঠিক আছে' : 'Done'}
        </button>
      </div>
    </div>
  );
}
