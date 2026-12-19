import { useMemo, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Download,
  Printer,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  QUIZ_PASS_SCORE,
  buildQrPatternMatrix,
  getMechanicRank,
} from '../../../data/database';
import { QUIZ_QUESTIONS } from '../../../data/quizQuestions';
import { useDatabase } from '../../../context/DatabaseContext';
import { apiClient } from '../../../lib/api';
import { Language } from '../../../types/stitchspy';

interface QuizAndCertificateProps {
  language: Language;
}

export function QuizAndCertificate({ language }: QuizAndCertificateProps) {
  const { state, cloudAvailable, saveQuizAttempt, setCertificateName } = useDatabase();
  const { progress } = state;

  const [qIndex, setQIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [answersList, setAnswersList] = useState<Array<{ questionId: string; selectedIndex: number }>>([]);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [nameInput, setNameInput] = useState(progress.certificateName ?? '');
  const certRef = useRef<HTMLDivElement>(null);

  const rank = getMechanicRank(progress.xp, progress.quizPassed);
  const currentQ = QUIZ_QUESTIONS[qIndex];
  const certId = progress.certificateId ?? 'STSP-L1-PENDING';
  const displayName =
    nameInput.trim() || progress.certificateName?.trim() || (language === 'bn' ? 'ফ্যাক্টরি মেকানিক' : 'Factory Mechanic');
  const certDateStr = (progress.certificateDate ?? new Date().toISOString()).slice(0, 10);
  const verifyUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?verify=${encodeURIComponent(certId)}`
      : `/?verify=${encodeURIComponent(certId)}`;

  const qrMatrix = useMemo(
    () => buildQrPatternMatrix(verifyUrl, 13),
    [verifyUrl]
  );

  const handleChooseOption = (idx: number) => {
    if (selectedIdx !== null) return;
    setSelectedIdx(idx);
    setAnswersList((prev) => [
      ...prev.filter((a) => a.questionId !== currentQ.id),
      { questionId: currentQ.id, selectedIndex: idx },
    ]);
    if (idx === currentQ.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNextQuestion = async () => {
    if (qIndex >= QUIZ_QUESTIONS.length - 1) {
      const finalScore = score;
      setFinished(true);
      let serverCertId: string | undefined;
      if (cloudAvailable) {
        try {
          const res = await apiClient.submitQuiz(displayName, answersList);
          serverCertId = res.certificate?.id;
        } catch {
          // Offline / unreachable fallback keeps local certificate working
        }
      }
      saveQuizAttempt(finalScore, QUIZ_QUESTIONS.length, nameInput, serverCertId);
      return;
    }
    setQIndex((prev) => prev + 1);
    setSelectedIdx(null);
  };

  const handleRestartQuiz = () => {
    setQIndex(0);
    setSelectedIdx(null);
    setAnswersList([]);
    setScore(0);
    setFinished(false);
  };

  const buildCertificateSvgMarkup = () => {
    const cell = 6;
    const qrOriginX = 560;
    const qrOriginY = 236;
    const qrRects = qrMatrix
      .flatMap((row, r) =>
        row.map((on, c) =>
          on
            ? `<rect x="${qrOriginX + c * cell}" y="${qrOriginY + r * cell}" width="${cell}" height="${cell}" fill="#0B0F19"/>`
            : ''
        )
      )
      .join('');

    const esc = (s: string) =>
      s
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    return `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="420" viewBox="0 0 720 420">
      <rect width="720" height="420" rx="20" fill="#0B0F19"/>
      <rect x="18" y="18" width="684" height="384" rx="14" fill="#0F172A" stroke="#06B6D4" stroke-width="2.5"/>
      <rect x="30" y="30" width="660" height="360" rx="10" fill="none" stroke="#F59E0B" stroke-width="1" stroke-dasharray="6 4"/>
      <text x="58" y="78" fill="#06B6D4" font-family="Barlow, sans-serif" font-size="14" font-weight="700" letter-spacing="2">STITCHSPY · VERIFIED CERTIFICATE</text>
      <text x="58" y="118" fill="#F8FAFC" font-family="Barlow, sans-serif" font-size="28" font-weight="700">Junior Mechanic (Level 1)</text>
      <text x="58" y="152" fill="#94A3B8" font-family="Barlow, sans-serif" font-size="14">Awarded to</text>
      <text x="58" y="196" fill="#FBBF24" font-family="Barlow, sans-serif" font-size="32" font-weight="700">${esc(displayName)}</text>
      <line x1="58" y1="212" x2="492" y2="212" stroke="#334155" stroke-width="1.5"/>
      <text x="58" y="248" fill="#CBD5E1" font-family="Barlow, sans-serif" font-size="14">Timing Measurement &amp; Control Board Diagnostics Quiz</text>
      <text x="58" y="284" fill="#67E8F9" font-family="JetBrains Mono, monospace" font-size="16" font-weight="700">SCORE: ${progress.quizBestScore} / ${QUIZ_QUESTIONS.length} · XP: ${progress.xp}</text>
      <text x="58" y="318" fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="13">ID: ${esc(certId)}</text>
      <text x="58" y="344" fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="13">DATE: ${esc(certDateStr)}</text>
      <rect x="548" y="224" width="102" height="102" rx="8" fill="#FFFFFF"/>
      ${qrRects}
      <text x="599" y="346" text-anchor="middle" fill="#64748B" font-family="JetBrains Mono, monospace" font-size="9">OFFLINE VERIFY</text>
    </svg>`;
  };

  const handleDownloadSvg = () => {
    const markup = buildCertificateSvgMarkup();
    const blob = new Blob([markup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${certId}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPng = () => {
    const markup = buildCertificateSvgMarkup();
    const img = new Image();
    const blob = new Blob([markup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1440;
      canvas.height = 840;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, 1440, 840);
        const pngUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = `${certId}.png`;
        a.click();
      }
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <div className="space-y-5">
      {/* Gamification XP & Rank Progress Bar */}
      <section
        className="glass-panel rounded-2xl p-5"
        aria-labelledby="rank-progress-heading"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-amber-400/50 bg-amber-500/15 text-amber-300">
              <Trophy className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="rank-progress-heading"
                className="text-base font-bold text-slate-100 sm:text-lg"
              >
                {rank.title[language]}
              </h2>
              <p className="text-xs text-slate-400">
                {language === 'bn'
                  ? 'হেল্পার → শিক্ষানবিশ → জুনিয়র মেকানিক লেভেল ১'
                  : 'Helper → Apprentice → Junior Mechanic Level 1'}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-cyan-500/40 bg-cyan-500/12 px-4 py-2 text-right">
            <div className="font-mono text-xl font-bold tabular-nums text-cyan-300" data-testid="mechanic-xp">
              {progress.xp} XP
            </div>
            <div className="text-[11px] text-slate-300">
              {rank.nextThresholdXp
                ? language === 'bn'
                  ? `পরবর্তী র‍্যাঙ্ক: ${rank.nextThresholdXp} XP`
                  : `Next rank: ${rank.nextThresholdXp} XP`
                : language === 'bn'
                ? 'সর্বোচ্চ লেভেল সম্পন্ন'
                : 'Level 1 Certified'}
            </div>
          </div>
        </div>

        {/* Visual Rank Track */}
        <div className="mt-4">
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 to-amber-400 transition-[width] duration-500"
              style={{ width: `${Math.max(6, rank.progressPct)}%` }}
            />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <div className="font-mono text-base font-bold text-slate-100">
                {progress.visitedMachines.length}
              </div>
              <div className="text-[11px] text-slate-400">
                {language === 'bn' ? 'টাইমিং ম্যাপ' : 'Timing Maps'}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <div className="font-mono text-base font-bold text-amber-300">
                {progress.unlockedErrors.length}
              </div>
              <div className="text-[11px] text-slate-400">
                {language === 'bn' ? 'এরর সমাধান' : 'Error Fixes'}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <div className="font-mono text-base font-bold text-cyan-300">
                {progress.completedAssemblies.length}
              </div>
              <div className="text-[11px] text-slate-400">
                {language === 'bn' ? 'অ্যাসেম্বলি সম্পন্ন' : 'Assemblies Done'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5-Question Interactive Bilingual Quiz */}
      <section className="glass-panel rounded-2xl p-5" aria-labelledby="mechanic-quiz-heading">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              id="mechanic-quiz-heading"
              className="flex items-center gap-2 text-lg font-bold text-slate-100"
            >
              <Sparkles className="h-5 w-5 text-amber-400" aria-hidden="true" />
              <span>
                {language === 'bn'
                  ? 'জুনিয়র মেকানিক কুইজ (৫টি প্রশ্ন)'
                  : 'Junior Mechanic Skill Quiz (5 Questions)'}
              </span>
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              {language === 'bn'
                ? '৪/৫ বা তার বেশি পেলে ভেরিফায়েড ডিজিটাল সার্টিফিকেট আনলক হবে।'
                : 'Score 4/5 or higher to unlock your Verified Junior Mechanic (Level 1) certificate.'}
            </p>
          </div>

          <span className="rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1 font-mono text-xs font-bold text-cyan-300">
            {finished
              ? `${score} / ${QUIZ_QUESTIONS.length}`
              : `${qIndex + 1} / ${QUIZ_QUESTIONS.length}`}
          </span>
        </div>

        {!finished ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-800 bg-slate-950/65 p-4">
              <div className="text-xs font-semibold text-amber-300">
                {currentQ.topic[language]}
              </div>
              <p className="mt-1.5 text-base font-semibold leading-relaxed text-slate-100">
                {currentQ.question[language]}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {currentQ.options.map((opt, idx) => {
                const chosen = selectedIdx === idx;
                const isRight = idx === currentQ.correctIndex;
                let cls =
                  'border-slate-700 bg-slate-900/65 text-slate-100 hover:border-cyan-500/60';
                if (selectedIdx !== null) {
                  if (isRight) {
                    cls = 'border-emerald-400 bg-emerald-500/18 text-emerald-100';
                  } else if (chosen) {
                    cls = 'border-red-400 bg-red-500/18 text-red-100';
                  } else {
                    cls = 'border-slate-800 bg-slate-950/50 text-slate-500';
                  }
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={selectedIdx !== null}
                    onClick={() => handleChooseOption(idx)}
                    className={`flex min-h-[54px] items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                  >
                    <span>{opt[language]}</span>
                    {selectedIdx !== null && isRight && (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
                    )}
                    {selectedIdx !== null && chosen && !isRight && (
                      <XCircle className="h-5 w-5 shrink-0 text-red-400" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>

            {selectedIdx !== null && (
              <div className="space-y-3">
                <div className="rounded-xl border border-cyan-500/35 bg-cyan-500/10 p-3.5 text-sm leading-relaxed text-cyan-100">
                  <strong className="mr-1.5 text-cyan-300">
                    {selectedIdx === currentQ.correctIndex
                      ? language === 'bn'
                        ? 'সঠিক!'
                        : 'Correct!'
                      : language === 'bn'
                      ? 'সঠিক উত্তর দেখুন:'
                      : 'Explanation:'}
                  </strong>
                  {currentQ.explanation[language]}
                </div>
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-cyan-400 px-5 text-sm font-bold text-slate-950 hover:bg-cyan-300 cursor-pointer sm:w-auto"
                >
                  {qIndex >= QUIZ_QUESTIONS.length - 1
                    ? language === 'bn'
                      ? 'ফলাফল দেখুন'
                      : 'See Result'
                    : language === 'bn'
                    ? 'পরবর্তী প্রশ্ন'
                    : 'Next Question'}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-slate-700 bg-slate-950/65 p-5 sm:flex-row sm:items-center">
            <div>
              <div
                className={`text-lg font-bold ${
                  score >= QUIZ_PASS_SCORE ? 'text-emerald-300' : 'text-amber-300'
                }`}
              >
                {score >= QUIZ_PASS_SCORE
                  ? language === 'bn'
                    ? `অভিনন্দন! আপনার স্কোর ${score}/${QUIZ_QUESTIONS.length} — সার্টিফিকেট আনলক হয়েছে!`
                    : `Passed! Score ${score}/${QUIZ_QUESTIONS.length} — Certificate unlocked!`
                  : language === 'bn'
                  ? `স্কোর ${score}/${QUIZ_QUESTIONS.length} — পাস করতে ৪/৫ প্রয়োজন।`
                  : `Score ${score}/${QUIZ_QUESTIONS.length} — 4/5 required to unlock certificate.`}
              </div>
              <p className="mt-1 text-xs text-slate-400">
                {language === 'bn'
                  ? `সেরা স্কোর: ${progress.quizBestScore}/${QUIZ_QUESTIONS.length}`
                  : `Best score: ${progress.quizBestScore}/${QUIZ_QUESTIONS.length}`}
              </p>
            </div>
            <button
              type="button"
              onClick={handleRestartQuiz}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-600 bg-slate-900 px-4 text-sm font-semibold text-slate-100 hover:border-cyan-400 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{language === 'bn' ? 'আবার কুইজ দিন' : 'Retake Quiz'}</span>
            </button>
          </div>
        )}
      </section>

      {/* Digital Verified Certificate (unlocked on >= 4/5) */}
      {progress.quizPassed && (
        <section
          ref={certRef}
          className="glass-panel rounded-2xl border border-amber-400/50 p-5 print:border-0 print:bg-white print:text-black"
          aria-labelledby="certificate-heading"
          data-testid="verified-certificate"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-amber-300">
              <Award className="h-6 w-6 shrink-0" aria-hidden="true" />
              <h2 id="certificate-heading" className="text-lg font-bold text-slate-100">
                {language === 'bn'
                  ? 'ভেরিফায়েড জুনিয়র মেকানিক সার্টিফিকেট (লেভেল ১)'
                  : 'Verified Junior Mechanic (Level 1) Certificate'}
              </h2>
            </div>

            <div className="flex flex-wrap gap-2 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-600 bg-slate-900 px-3 text-xs font-semibold text-slate-100 hover:border-cyan-400 cursor-pointer"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>{language === 'bn' ? 'প্রিন্ট / PDF' : 'Print / PDF'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadSvg}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-cyan-500/50 bg-cyan-500/15 px-3 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 cursor-pointer"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>SVG</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadPng}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-amber-400 px-3 text-xs font-bold text-slate-950 hover:bg-amber-300 cursor-pointer"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>PNG</span>
              </button>
            </div>
          </div>

          <div className="mb-4 max-w-sm print:hidden">
            <label
              htmlFor="certificate-mechanic-name"
              className="mb-1 block text-xs font-semibold text-slate-300"
            >
              {language === 'bn' ? 'সার্টিফিকেটে আপনার নাম:' : 'Mechanic Name on Certificate:'}
            </label>
            <input
              id="certificate-mechanic-name"
              type="text"
              value={nameInput}
              onChange={(e) => {
                setNameInput(e.target.value);
                setCertificateName(e.target.value);
              }}
              placeholder={language === 'bn' ? 'যেমন: মো. রহিম উদ্দিন' : 'e.g. Md. Rahim Uddin'}
              className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-950/85 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
            />
          </div>

          {/* Offline Certificate Card Preview */}
          <div className="relative overflow-hidden rounded-2xl border-2 border-cyan-400/70 bg-[#070B12] p-5 sm:p-7">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div>
                <div className="font-mono text-xs font-bold tracking-widest text-cyan-300">
                  {cloudAvailable
                    ? 'STITCHSPY · VERIFIED CERTIFICATE'
                    : language === 'bn'
                    ? 'লোকাল প্রিভিউ সার্টিফিকেট · LOCAL PREVIEW'
                    : 'LOCAL PREVIEW CERTIFICATE'}
                </div>
                {!cloudAvailable && (
                  <p className="mt-1 text-[11px] text-amber-300" data-testid="local-cert-note">
                    {language === 'bn'
                      ? 'অনলাইন QR ভেরিফিকেশনের জন্য Cloudflare Worker সংযুক্ত থাকতে হবে।'
                      : 'Connect Cloudflare Worker for online QR certificate verification.'}
                  </p>
                )}
                <div className="mt-2 font-display text-2xl font-bold text-slate-100 sm:text-3xl">
                  Junior Mechanic (Level 1)
                </div>
                <div className="mt-3 text-xs text-slate-400">
                  {language === 'bn' ? 'প্রদান করা হলো:' : 'Awarded to'}
                </div>
                <div className="mt-0.5 text-2xl font-bold text-amber-300">{displayName}</div>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-slate-300">
                  <span>
                    SCORE: <strong className="text-cyan-300">{progress.quizBestScore}/{QUIZ_QUESTIONS.length}</strong>
                  </span>
                  <span>
                    DATE: <strong>{certDateStr}</strong>
                  </span>
                  <span>
                    ID: <strong className="text-amber-300">{certId}</strong>
                  </span>
                </div>
              </div>

              {/* Deterministic Offline SVG QR Pattern */}
              <div className="flex flex-col items-center gap-1 rounded-xl bg-white p-2.5 self-start sm:self-end">
                <svg
                  width="91"
                  height="91"
                  viewBox="0 0 13 13"
                  role="img"
                  aria-label="Offline verification QR pattern"
                  data-testid="certificate-qr-svg"
                >
                  {qrMatrix.flatMap((row, r) =>
                    row.map((on, c) =>
                      on ? (
                        <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#0B0F19" />
                      ) : null
                    )
                  )}
                </svg>
                <span className="font-mono text-[9px] font-bold text-slate-700">
                  OFFLINE VERIFY
                </span>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
