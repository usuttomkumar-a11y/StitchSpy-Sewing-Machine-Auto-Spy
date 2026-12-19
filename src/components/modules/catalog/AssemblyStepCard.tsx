import { ArrowDownLeft, ArrowUpRight, ShieldAlert, Wrench } from 'lucide-react';
import { AssemblyMode, ExplodedPart } from '../../../types/catalog';
import { Language } from '../../../types/stitchspy';

interface AssemblyStepCardProps {
  part: ExplodedPart;
  stepNumber: number;
  totalSteps: number;
  mode: AssemblyMode;
  language: Language;
}

export function AssemblyStepCard({
  part,
  stepNumber,
  totalSteps,
  mode,
  language,
}: AssemblyStepCardProps) {
  const isDisassemble = mode === 'disassemble';
  const instruction = isDisassemble
    ? part.disassembleInstruction[language]
    : part.assembleInstruction[language];

  return (
    <section
      className={`glass-panel rounded-2xl border p-4 sm:p-5 ${
        isDisassemble ? 'border-amber-500/40' : 'border-cyan-500/40'
      }`}
      aria-labelledby="active-assembly-step-heading"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold ${
            isDisassemble
              ? 'border-amber-400/60 bg-amber-500/15 text-amber-200'
              : 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200'
          }`}
        >
          {isDisassemble ? (
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <ArrowDownLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>
            {isDisassemble
              ? language === 'bn'
                ? 'খোলার নির্দেশনা'
                : 'Disassemble Step'
              : language === 'bn'
              ? 'লাগানোর নির্দেশনা'
              : 'Assemble Step'}{' '}
            · {stepNumber}/{totalSteps}
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-2.5 py-1 font-mono text-xs font-semibold text-slate-200">
          <Wrench className="h-3.5 w-3.5 shrink-0 text-cyan-400" aria-hidden="true" />
          <span>{part.toolRequired}</span>
        </span>
      </div>

      <h3
        id="active-assembly-step-heading"
        className="mt-3 font-display text-lg font-bold text-slate-100"
      >
        {language === 'bn' ? part.nameBn : part.nameEn}
      </h3>
      <p className="font-mono text-xs font-semibold text-slate-400">{part.partNo}</p>

      <p className="mt-3 text-sm leading-relaxed text-slate-100 sm:text-[15px]">
        {instruction}
      </p>

      {part.safetyTip && (
        <div className="mt-3.5 flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-100">
          <ShieldAlert
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
            aria-hidden="true"
          />
          <div>
            <span className="font-bold text-amber-300">
              {language === 'bn' ? 'ফ্যাক্টরি টিপ: ' : 'Torque / Safety Tip: '}
            </span>
            {part.safetyTip[language]}
          </div>
        </div>
      )}
    </section>
  );
}
