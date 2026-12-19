import { ChangeEvent, FormEvent, useState } from 'react';
import { CheckCircle2, ImagePlus, Send } from 'lucide-react';
import { useDatabase } from '../../../context/DatabaseContext';
import { apiClient } from '../../../lib/api';
import { RequestKind } from '../../../types/database';
import { Language } from '../../../types/stitchspy';

interface RequestModelFormProps {
  language: Language;
}

/** Compresses uploaded image via canvas into a tiny JPEG thumbnail safe for localStorage. */
function compressImageThumbnail(file: File): Promise<string | undefined> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        try {
          const maxSide = 220;
          const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(undefined);
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.62);
          resolve(dataUrl.length < 48000 ? dataUrl : undefined);
        } catch {
          resolve(undefined);
        }
      };
      img.onerror = () => resolve(undefined);
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      } else {
        resolve(undefined);
      }
    };
    reader.onerror = () => resolve(undefined);
    reader.readAsDataURL(file);
  });
}

export function RequestModelForm({ language }: RequestModelFormProps) {
  const { addModelRequest, cloudAvailable } = useDatabase();
  const [kind, setKind] = useState<RequestKind>('machine');
  const [brandOrModel, setBrandOrModel] = useState('');
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoName, setPhotoName] = useState<string | undefined>();
  const [photoThumb, setPhotoThumb] = useState<string | undefined>();
  const [photoNotice, setPhotoNotice] = useState<string | null>(null);
  const [submittedMsg, setSubmittedMsg] = useState(false);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setPhotoNotice(
        language === 'bn'
          ? 'শুধু JPEG, PNG অথবা WebP ছবি আপলোড করা যাবে।'
          : 'Only JPEG, PNG, or WebP raster images are allowed.'
      );
      return;
    }
    setPhotoFile(file);
    setPhotoName(file.name);
    const thumb = await compressImageThumbnail(file);
    if (thumb) {
      setPhotoThumb(thumb);
      setPhotoNotice(null);
    } else {
      setPhotoThumb(undefined);
      setPhotoNotice(
        language === 'bn'
          ? 'ছবিটি বড় হওয়ায় শুধু ফাইলের নাম সংরক্ষিত হয়েছে।'
          : 'Image too large for local storage; filename saved as fallback metadata.'
      );
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!brandOrModel.trim()) return;

    const cleanBrand = brandOrModel.trim();
    const cleanTitle =
      title.trim() ||
      (kind === 'machine' ? `${cleanBrand} timing spec` : `${cleanBrand} error code`);

    if (cloudAvailable) {
      try {
        const fd = new FormData();
        fd.append('request_type', kind === 'error' ? 'error_code' : 'machine');
        fd.append('requested_brand', cleanBrand.split(/\s+/)[0] || cleanBrand);
        fd.append('requested_model', cleanBrand);
        fd.append('notes', [cleanTitle, notes.trim()].filter(Boolean).join(' — '));
        if (photoFile) {
          fd.append('photo', photoFile);
        }
        await apiClient.submitRequestForm(fd);
      } catch {
        // Always keep local queue fallback so factory mechanics never lose a submission
      }
    }

    addModelRequest({
      kind,
      brandOrModel: cleanBrand,
      title: cleanTitle,
      notes: notes.trim(),
      photoName,
      photoThumbDataUrl: photoThumb,
    });
    setBrandOrModel('');
    setTitle('');
    setNotes('');
    setPhotoFile(null);
    setPhotoName(undefined);
    setPhotoThumb(undefined);
    setPhotoNotice(null);
    setSubmittedMsg(true);
    window.setTimeout(() => setSubmittedMsg(false), 3500);
  };

  return (
    <section className="glass-panel rounded-2xl p-5" aria-labelledby="request-model-heading">
      <h2 id="request-model-heading" className="text-lg font-bold text-slate-100">
        {language === 'bn'
          ? 'নতুন মডেল রিকোয়েস্ট করুন (Request New Model)'
          : 'Request Missing Machine / Error Code'}
      </h2>
      <p className="mt-1 text-xs text-slate-400">
        {language === 'bn'
          ? 'যে মেশিন, কন্ট্রোল বক্স বা এরর কোড অ্যাপে নেই তা এখানে পাঠান — অ্যাডমিন প্যানেল থেকে সরাসরি যুক্ত করা যাবে।'
          : 'Submit a missing model, control board brand, or error code. Submitted requests appear directly inside Admin Mode.'}
      </p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setKind('machine')}
            aria-pressed={kind === 'machine'}
            className={`min-h-[48px] rounded-xl border px-3 text-xs font-bold transition-colors cursor-pointer sm:text-sm ${
              kind === 'machine'
                ? 'border-cyan-400 bg-cyan-500/20 text-cyan-100'
                : 'border-slate-800 bg-slate-900/65 text-slate-300'
            }`}
          >
            {language === 'bn' ? 'মেশিন মডেল' : 'Machine Model'}
          </button>
          <button
            type="button"
            onClick={() => setKind('error')}
            aria-pressed={kind === 'error'}
            className={`min-h-[48px] rounded-xl border px-3 text-xs font-bold transition-colors cursor-pointer sm:text-sm ${
              kind === 'error'
                ? 'border-amber-400 bg-amber-500/20 text-amber-100'
                : 'border-slate-800 bg-slate-900/65 text-slate-300'
            }`}
          >
            {language === 'bn' ? 'বোর্ড এরর কোড' : 'Control Board Error'}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="req-brand-model" className="mb-1 block text-xs font-semibold text-slate-300">
              {kind === 'machine'
                ? language === 'bn'
                  ? 'ব্র্যান্ড ও মডেল *'
                  : 'Brand & Model *'
                : language === 'bn'
                ? 'বোর্ড ব্র্যান্ড ও এরর কোড *'
                : 'Board Brand & Error Code *'}
            </label>
            <input
              id="req-brand-model"
              type="text"
              required
              value={brandOrModel}
              onChange={(e) => setBrandOrModel(e.target.value)}
              placeholder={kind === 'machine' ? 'e.g. SIRUBA F007K' : 'e.g. Zoje E-28'}
              className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="req-title" className="mb-1 block text-xs font-semibold text-slate-300">
              {language === 'bn' ? 'সংক্ষিপ্ত শিরোনাম' : 'Short Summary'}
            </label>
            <input
              id="req-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={language === 'bn' ? 'যেমন: লুপার গ্যাপ মাপ' : 'e.g. Looper gap spec'}
              className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="req-notes" className="mb-1 block text-xs font-semibold text-slate-300">
            {language === 'bn' ? 'নোট / সমস্যা বিবরণ' : 'Notes / Details'}
          </label>
          <textarea
            id="req-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={
              language === 'bn'
                ? 'কোন ফ্যাব্রিকে সমস্যা হচ্ছে বা LED-তে কী দেখাচ্ছে লিখুন...'
                : 'Describe timing symptoms or LED display code behavior...'
            }
            className="w-full rounded-xl border border-slate-700 bg-slate-950/80 p-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-600 bg-slate-900/60 px-4 text-xs font-semibold text-slate-200 hover:border-cyan-400">
            <ImagePlus className="h-4 w-4 text-cyan-400" aria-hidden="true" />
            <span>
              {language === 'bn'
                ? 'নেমপ্লেট / LED ছবি (ঐচ্ছিক)'
                : 'Nameplate / LED Photo (Optional)'}
            </span>
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} className="sr-only" />
          </label>

          {photoThumb && (
            <img
              src={photoThumb}
              alt="Uploaded thumbnail preview"
              className="h-12 w-12 rounded-lg border border-slate-700 object-cover"
            />
          )}
          {photoName && !photoThumb && (
            <span className="font-mono text-xs text-slate-400">{photoName}</span>
          )}
        </div>

        {photoNotice && <p className="text-xs text-amber-300">{photoNotice}</p>}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-cyan-400 px-5 text-sm font-bold text-slate-950 hover:bg-cyan-300 cursor-pointer"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{language === 'bn' ? 'রিকোয়েস্ট পাঠান' : 'Submit Request'}</span>
          </button>

          {submittedMsg && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {language === 'bn'
                ? 'রিকোয়েস্ট সংরক্ষিত হয়েছে — Admin Mode-এ দেখুন!'
                : 'Request saved — visible in Admin Mode!'}
            </span>
          )}
        </div>
      </form>
    </section>
  );
}
