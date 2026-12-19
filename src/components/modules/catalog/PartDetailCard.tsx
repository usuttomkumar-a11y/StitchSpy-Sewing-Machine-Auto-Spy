import { Hash, Package, Wrench } from 'lucide-react';
import { ExplodedPart, PartCategory } from '../../../types/catalog';
import { Language } from '../../../types/stitchspy';
import { VerificationBadge } from '../../VerificationBadge';

interface PartDetailCardProps {
  selectedPart: ExplodedPart;
  parts: ExplodedPart[];
  orderedParts: ExplodedPart[];
  language: Language;
  onSelectPart: (partId: string) => void;
}

const CATEGORY_LABEL: Record<PartCategory, { bn: string; en: string }> = {
  screw: { bn: 'স্ক্রু', en: 'Screw' },
  washer: { bn: 'ওয়াশার', en: 'Washer' },
  spring: { bn: 'স্প্রিং', en: 'Spring' },
  bushing: { bn: 'বুশিং', en: 'Bushing' },
  core: { bn: 'মূল অংশ', en: 'Core Part' },
  plate: { bn: 'প্লেট', en: 'Plate' },
};

export function PartDetailCard({
  selectedPart,
  parts,
  orderedParts,
  language,
  onSelectPart,
}: PartDetailCardProps) {
  return (
    <section
      className="glass-panel rounded-2xl p-4 sm:p-5"
      aria-labelledby="part-detail-heading"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-cyan-300">
            <Hash className="h-3.5 w-3.5" aria-hidden="true" />
            {selectedPart.partNo}
          </span>
          <h3 id="part-detail-heading" className="mt-1 text-lg font-bold text-slate-100">
            {selectedPart.nameBn}
          </h3>
          <p className="text-sm font-medium text-slate-300">{selectedPart.nameEn}</p>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <span className="rounded-lg border border-slate-700 bg-slate-900/80 px-2.5 py-1 text-xs font-semibold text-amber-300">
            {CATEGORY_LABEL[selectedPart.category][language]}
          </span>
          <VerificationBadge status={selectedPart.verificationStatus} language={language} />
        </div>
      </div>

      {/* Specs Grid */}
      <dl className="mt-4 grid grid-cols-2 gap-2.5">
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
          <dt className="flex items-center gap-1.5 text-xs text-slate-400">
            <Package className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
            <span>{language === 'bn' ? 'পরিমাণ (Qty)' : 'Quantity'}</span>
          </dt>
          <dd className="mt-1 font-mono text-lg font-bold tabular-nums text-slate-100">
            ×{selectedPart.qty}
          </dd>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
          <dt className="flex items-center gap-1.5 text-xs text-slate-400">
            <Wrench className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
            <span>{language === 'bn' ? 'টুল' : 'Tool Needed'}</span>
          </dt>
          <dd className="mt-1 text-xs font-bold leading-snug text-slate-100">
            {selectedPart.toolRequired}
          </dd>
        </div>
      </dl>

      {/* Simple Bangla/EN Function Description */}
      <div className="mt-3 rounded-xl border border-slate-800/80 bg-slate-900/50 p-3.5">
        <div className="text-xs font-semibold text-cyan-300">
          {language === 'bn' ? 'পার্টসের কাজ (Function)' : 'Part Function'}
        </div>
        <p className="mt-1 text-sm leading-relaxed text-slate-100">
          {selectedPart.functionText[language]}
        </p>
      </div>

      {/* Quick Parts Index List (48px grease-proof touch targets) */}
      <div className="mt-4 border-t border-slate-800/80 pt-3.5">
        <div className="mb-2 text-xs font-semibold text-slate-400">
          {language === 'bn'
            ? `তালিকাভুক্ত পার্টস (${parts.length}টি)`
            : `Filtered Parts (${parts.length})`}
        </div>
        <div className="max-h-[260px] space-y-1.5 overflow-y-auto pr-1">
          {parts.length === 0 ? (
            <p className="rounded-xl border border-slate-800 bg-slate-950/50 px-3 py-4 text-center text-xs text-slate-400">
              {language === 'bn'
                ? 'এই ফিল্টারে কোনো পার্টস পাওয়া যায়নি।'
                : 'No parts match the current filter.'}
            </p>
          ) : (
            parts.map((part) => {
              const active = part.id === selectedPart.id;
              const orderNo = orderedParts.findIndex((p) => p.id === part.id) + 1;
              return (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => onSelectPart(part.id)}
                  aria-pressed={active}
                  className={`flex min-h-[48px] w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-cyan-400/80 bg-cyan-500/16 text-cyan-100'
                      : 'border-slate-800 bg-slate-900/55 text-slate-200 hover:border-slate-600'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold ${
                        active
                          ? 'bg-cyan-400 text-slate-950'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {orderNo}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold">
                        {language === 'bn' ? part.nameBn : part.nameEn}
                      </div>
                      <div className="font-mono text-[11px] text-slate-400">
                        {part.partNo}
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-xs font-semibold text-amber-300">
                    ×{part.qty}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
