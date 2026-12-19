import { ChangeEvent, FormEvent, useState } from 'react';
import {
  Check,
  Database,
  Download,
  PlusCircle,
  RotateCcw,
  ShieldAlert,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useDatabase } from '../../../context/DatabaseContext';
import { CloudAdminSyncBar } from './CloudAdminSyncBar';
import { apiClient, getAdminToken } from '../../../lib/api';
import { MachineTemplateKind, ModelRequestItem } from '../../../types/database';
import { Language } from '../../../types/stitchspy';

interface AdminPanelProps {
  language: Language;
}

export function AdminPanel({ language }: AdminPanelProps) {
  const {
    state,
    machines,
    brands,
    cloudAvailable,
    refreshFromCloud,
    publishNewMachine,
    publishNewError,
    setRequestStatus,
    exportJson,
    importJson,
    resetDemoData,
  } = useDatabase();

  const [adminOpen, setAdminOpen] = useState(false);
  const [formTab, setFormTab] = useState<'machine' | 'error' | 'catalog'>('machine');
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Machine form state
  const [mBrand, setMBrand] = useState('');
  const [mModel, setMModel] = useState('');
  const [mTemplate, setMTemplate] = useState<MachineTemplateKind>('lockstitch');
  const [mNeedle, setMNeedle] = useState('DB×1 (#11–#18)');
  const [mSpeed, setMSpeed] = useState('5000');
  const [mMeasure, setMMeasure] = useState('0.05–0.10 mm');
  const [mTolerance, setMTolerance] = useState('±0.02 mm');
  const [mEffectBn, setMEffectBn] = useState('স্কিপ স্টিচ ও সুতা কাটার ঝুঁকি');
  const [mEffectEn, setMEffectEn] = useState('Skip stitch & thread break risk');

  // Error form state
  const [eBrandId, setEBrandId] = useState<string>(brands[0]?.id ?? 'ho-hsing');
  const [eNewBrandName, setENewBrandName] = useState('');
  const [eNewBrandModel, setENewBrandModel] = useState('');
  const [eCode, setECode] = useState('');
  const [eSeverity, setESeverity] = useState<'warning' | 'critical'>('warning');
  const [eTitleBn, setETitleBn] = useState('');
  const [eTitleEn, setETitleEn] = useState('');
  const [eRootBn, setERootBn] = useState('');
  const [eRootEn, setERootEn] = useState('');
  const [eSafetyBn] = useState('পাওয়ার প্লাগ খুলে ২ মিনিট অপেক্ষা করুন।');
  const [eSafetyEn] = useState('Unplug power and wait 2 minutes.');
  const [eFixBn, setEFixBn] = useState('');
  const [eFixEn, setEFixEn] = useState('');
  const [eResetBn] = useState('SET বাটন ৩ সেকেন্ড চেপে রিস্টার্ট করুন।');
  const [eResetEn] = useState('Hold SET for 3 seconds and reboot.');

  // Catalog part form state (Cloud D1 publish)
  const [cMachineId, setCMachineId] = useState<string>(machines[0]?.id ?? 'juki-ddl-8700');
  const [cAssembly, setCAssembly] = useState<'needle_bar' | 'hook_looper' | 'feed_dog'>('hook_looper');
  const [cPartNo, setCPartNo] = useState('');
  const [cNameBn, setCNameBn] = useState('');
  const [cNameEn, setCNameEn] = useState('');
  const [cQty, setCQty] = useState('1');
  const [cTool, setCTool] = useState('2.5 mm Hex Key');

  const flash = (msg: string) => {
    setStatusBanner(msg);
    window.setTimeout(() => setStatusBanner(null), 4000);
  };

  const handlePublishMachine = async (e: FormEvent) => {
    e.preventDefault();
    if (!mBrand.trim() || !mModel.trim()) return;
    publishNewMachine({
      brand: mBrand,
      model: mModel,
      template: mTemplate,
      needleSystem: mNeedle,
      maxSpeedRpm: Number(mSpeed) || 5000,
      primaryMeasurementMm: mMeasure,
      tolerance: mTolerance,
      wrongTimingEffectBn: mEffectBn,
      wrongTimingEffectEn: mEffectEn,
    });
    let cloudNote = '';
    if (getAdminToken()) {
      try {
        const res = await apiClient.publishAdminMachine({
          brand: mBrand.trim().toUpperCase(),
          model_no: mModel.trim().toUpperCase(),
          category:
            mTemplate === 'overlock'
              ? 'Overlock'
              : mTemplate === 'flatlock'
              ? 'Flatlock'
              : 'Plain',
          mechanism_template: mTemplate,
          verification_status: 'needs_manual_check',
          is_published: true,
        });
        await refreshFromCloud();
        cloudNote = ` (D1 v${res.version})`;
      } catch {
        cloudNote = ' (local only)';
      }
    }
    flash(
      language === 'bn'
        ? `${mBrand.toUpperCase()} ${mModel.toUpperCase()} লাইভ প্রকাশ হয়েছে${cloudNote} — Module 1-এ এখনই দেখুন!`
        : `${mBrand.toUpperCase()} ${mModel.toUpperCase()} published live${cloudNote} to Module 1!`
    );
    setMBrand('');
    setMModel('');
  };

  const handlePublishError = async (e: FormEvent) => {
    e.preventDefault();
    if (!eCode.trim() || !eRootBn.trim()) return;
    publishNewError({
      brandId: eBrandId,
      newBrandName: eBrandId === '__new__' ? eNewBrandName : undefined,
      newBrandModel: eBrandId === '__new__' ? eNewBrandModel : undefined,
      code: eCode,
      severity: eSeverity,
      titleBn: eTitleBn,
      titleEn: eTitleEn,
      rootCauseBn: eRootBn,
      rootCauseEn: eRootEn,
      safetyWarningBn: eSafetyBn,
      safetyWarningEn: eSafetyEn,
      fixStepBn: eFixBn || eRootBn,
      fixStepEn: eFixEn || eRootEn || eRootBn,
      resetSequenceBn: eResetBn,
      resetSequenceEn: eResetEn,
    });
    let cloudNote = '';
    if (getAdminToken()) {
      try {
        let targetBoardId = eBrandId;
        if (eBrandId === '__new__' && eNewBrandName.trim()) {
          const bRes = await apiClient.publishAdminBoard({
            brand: eNewBrandName.trim(),
            board_model: eNewBrandModel.trim() || 'Control Box',
            is_published: true,
          });
          targetBoardId = bRes.id;
        }
        const res = await apiClient.publishAdminError({
          board_id: targetBoardId,
          error_code: eCode.trim().toUpperCase(),
          severity: eSeverity,
          title_bn: eTitleBn.trim() || `${eCode} এরর`,
          title_en: eTitleEn.trim() || `${eCode} Fault`,
          cause_bn: eRootBn.trim(),
          cause_en: eRootEn.trim() || eRootBn.trim(),
          safety_warning_bn: eSafetyBn,
          safety_warning_en: eSafetyEn,
          solution_steps_json: JSON.stringify([eFixBn || eRootBn]),
          probe_points_json: '{}',
          components_json: '{}',
          fix_animation_key: 'pcb-igbt',
          reset_procedure_bn: eResetBn,
          reset_procedure_en: eResetEn,
          verification_status: 'needs_manual_check',
          is_published: true,
        });
        await refreshFromCloud();
        cloudNote = ` (D1 v${res.version})`;
      } catch {
        cloudNote = ' (local only)';
      }
    }
    flash(
      language === 'bn'
        ? `${eCode.toUpperCase()} লাইভ প্রকাশ হয়েছে${cloudNote} — Module 2-এ এখনই খুঁজুন!`
        : `${eCode.toUpperCase()} published live${cloudNote} to Module 2!`
    );
    setECode('');
    setETitleBn('');
    setETitleEn('');
    setERootBn('');
    setERootEn('');
    setEFixBn('');
    setEFixEn('');
    setENewBrandName('');
    setENewBrandModel('');
  };

  const handlePublishCatalogPart = async (e: FormEvent) => {
    e.preventDefault();
    if (!cPartNo.trim() || !cNameEn.trim()) return;
    if (!getAdminToken()) {
      flash(
        language === 'bn'
          ? 'ক্যাটালগ পার্টস D1-এ সেভ করতে উপরে Cloudflare Admin লগইন করুন।'
          : 'Sign in to Cloudflare Admin above to publish catalog parts to D1.'
      );
      return;
    }
    try {
      const res = await apiClient.publishAdminCatalogPart({
        machine_id: cMachineId,
        assembly_type: cAssembly,
        part_no: cPartNo.trim(),
        part_name_bn: cNameBn.trim() || cNameEn.trim(),
        part_name_en: cNameEn.trim(),
        qty: Math.max(1, Number(cQty) || 1),
        function_bn: cNameBn.trim() || cNameEn.trim(),
        function_en: cNameEn.trim(),
        step_order: 10,
        tools_needed: cTool.trim() || 'Screwdriver',
        torque_tip_bn: '',
        torque_tip_en: '',
        animation_key: cAssembly,
      });
      await refreshFromCloud();
      flash(
        language === 'bn'
          ? `পার্টস ${cPartNo} D1-এ প্রকাশ হয়েছে (v${res.version})!`
          : `Catalog part ${cPartNo} published to D1 (v${res.version})!`
      );
      setCPartNo('');
      setCNameBn('');
      setCNameEn('');
    } catch {
      flash(language === 'bn' ? 'পার্টস প্রকাশ ব্যর্থ হয়েছে।' : 'Catalog publish failed.');
    }
  };

  const handlePrefillFromRequest = (req: ModelRequestItem) => {
    if (req.kind === 'machine') {
      setFormTab('machine');
      const parts = req.brandOrModel.trim().split(/\s+/);
      setMBrand(parts[0] ?? req.brandOrModel);
      setMModel(parts.slice(1).join(' ') || 'CUSTOM-1');
    } else {
      setFormTab('error');
      const parts = req.brandOrModel.trim().split(/\s+/);
      if (parts.length >= 2) {
        setEBrandId('__new__');
        setENewBrandName(parts[0]);
        setECode(parts.slice(1).join('-').toUpperCase());
      } else {
        setECode(req.brandOrModel.toUpperCase());
      }
      setETitleEn(req.title);
      setETitleBn(req.title);
      setERootBn(req.notes || `${req.brandOrModel} এরর তদন্ত প্রয়োজন।`);
      setERootEn(req.notes || `Inspect ${req.brandOrModel} fault circuit.`);
    }
  };

  const handleExportJson = async () => {
    let content = exportJson();
    if (getAdminToken()) {
      try {
        const cloudExport = await apiClient.exportAdminSeed();
        content = JSON.stringify(cloudExport, null, 2);
      } catch {
        // Fallback to local export JSON
      }
    }
    const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stitchspy-seed-v${state.version}.json`;
    a.click();
    URL.revokeObjectURL(url);
    flash(language === 'bn' ? 'Seed JSON ডাউনলোড হয়েছে!' : 'Seed JSON exported!');
  };

  const handleImportFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result !== 'string') return;
      if (getAdminToken()) {
        try {
          const parsed = JSON.parse(reader.result) as Record<string, unknown>;
          if (Array.isArray(parsed.machines) || Array.isArray(parsed.catalog)) {
            const cRes = await apiClient.importAdminSeed(parsed);
            await refreshFromCloud();
            flash(`Cloud D1 seed imported (v${cRes.version})!`);
            return;
          }
        } catch {
          // Fall through to local seed import
        }
      }
      const res = importJson(reader.result);
      if (res.ok) {
        flash(
          language === 'bn'
            ? `সফলভাবে ${res.importedCount}টি রেকর্ড ইমপোর্ট হয়েছে!`
            : `Imported ${res.importedCount} record(s) cleanly!`
        );
      } else {
        flash(res.error);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <section
      className="glass-panel rounded-2xl border border-slate-700/90 p-5"
      aria-labelledby="admin-mode-heading"
    >
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-400/45 bg-amber-500/15 text-amber-300">
            <Database className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 id="admin-mode-heading" className="text-lg font-bold text-slate-100">
              {language === 'bn'
                ? 'লাইভ অ্যাডমিন অটো-আপডেট প্যানেল (Admin Mode)'
                : 'Live Admin Auto-Update Panel'}
            </h2>
            <p className="text-xs text-slate-400">
              {language === 'bn'
                ? 'ভবিষ্যতের Cloudflare D1 Admin Panel-এর লোকাল সিমুলেশন — কোনো পাসওয়ার্ড বা API Key ছাড়াই সাথে সাথে টেস্ট করুন।'
                : 'Local simulation of the future Cloudflare D1 Admin Panel — no passwords or API keys needed.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setAdminOpen((o) => !o)}
          aria-pressed={adminOpen}
          className={`inline-flex min-h-[48px] shrink-0 items-center justify-center rounded-xl border px-4 text-xs font-bold transition-colors cursor-pointer sm:text-sm ${
            adminOpen
              ? 'border-amber-400 bg-amber-400 text-slate-950'
              : 'border-amber-500/50 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
          }`}
        >
          {adminOpen
            ? language === 'bn'
              ? 'Admin Mode চালু (বন্ধ করুন)'
              : 'Admin Mode ON'
            : language === 'bn'
            ? 'Admin Mode চালু করুন'
            : 'Enable Admin Mode'}
        </button>
      </div>

      {statusBanner && (
        <div className="mt-4 rounded-xl border border-emerald-400/50 bg-emerald-500/15 px-4 py-3 text-sm font-semibold text-emerald-200">
          {statusBanner}
        </div>
      )}

      {adminOpen && (
        <div className="mt-5 space-y-6 border-t border-slate-800/80 pt-5">
          {!cloudAvailable && (
            <div
              data-testid="admin-local-preview-banner"
              className="rounded-xl border border-amber-500/40 bg-amber-950/25 px-4 py-2.5 text-xs font-medium text-amber-200"
            >
              {language === 'bn'
                ? 'লোকাল প্রিভিউ মোড: Cloudflare Worker সংযুক্ত না থাকায় পরিবর্তনগুলো শুধু এই ব্রাউজারে সেভ হবে।'
                : 'Local Preview Mode: Cloudflare Worker is offline, so changes save locally in this browser.'}
            </div>
          )}
          <CloudAdminSyncBar language={language} />
          {/* Backup / Import / Safe Reset Bar */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-cyan-500/50 bg-cyan-500/12 px-3.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20 cursor-pointer"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Export Seed JSON</span>
            </button>

            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-slate-600 bg-slate-900 px-3.5 text-xs font-semibold text-slate-200 hover:border-cyan-400">
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>Import JSON</span>
              <input type="file" accept=".json,application/json" onChange={handleImportFile} className="sr-only" />
            </label>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 text-xs font-semibold text-red-200 hover:bg-red-500/20 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Reset Demo Data</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/60 bg-red-950/70 px-3 py-1.5 text-xs">
                <ShieldAlert className="h-4 w-4 text-red-400" aria-hidden="true" />
                <span className="text-red-100">Confirm reset?</span>
                <button
                  type="button"
                  onClick={() => {
                    resetDemoData();
                    setConfirmReset(false);
                    flash(
                      language === 'bn'
                        ? 'ডেমো ডেটাবেজ রিসেট হয়েছে (v1.0)!'
                        : 'Demo database reset to starter v1.0.'
                    );
                  }}
                  className="rounded-lg bg-red-500 px-2.5 py-1 font-bold text-white cursor-pointer"
                >
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg bg-slate-800 px-2.5 py-1 text-slate-200 cursor-pointer"
                >
                  No
                </button>
              </div>
            )}
          </div>

          {/* Publish Forms Tabs */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-2 sm:max-w-xl sm:grid-cols-3">
              <button
                type="button"
                onClick={() => setFormTab('machine')}
                aria-pressed={formTab === 'machine'}
                className={`min-h-[48px] rounded-xl border px-3 text-xs font-bold cursor-pointer sm:text-sm ${
                  formTab === 'machine'
                    ? 'border-cyan-400 bg-cyan-500/20 text-cyan-100'
                    : 'border-slate-800 bg-slate-900/60 text-slate-300'
                }`}
              >
                {language === 'bn' ? '+ নতুন মেশিন মডেল' : '+ Add Machine Model'}
              </button>
              <button
                type="button"
                onClick={() => setFormTab('error')}
                aria-pressed={formTab === 'error'}
                className={`min-h-[48px] rounded-xl border px-3 text-xs font-bold cursor-pointer sm:text-sm ${
                  formTab === 'error'
                    ? 'border-amber-400 bg-amber-500/20 text-amber-100'
                    : 'border-slate-800 bg-slate-900/60 text-slate-300'
                }`}
              >
                {language === 'bn' ? '+ নতুন এরর কোড' : '+ Add Error Code'}
              </button>
              <button
                type="button"
                onClick={() => setFormTab('catalog')}
                aria-pressed={formTab === 'catalog'}
                className={`min-h-[48px] rounded-xl border px-3 text-xs font-bold cursor-pointer sm:text-sm ${
                  formTab === 'catalog'
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                    : 'border-slate-800 bg-slate-900/60 text-slate-300'
                }`}
              >
                {language === 'bn' ? '+ ক্যাটালগ পার্টস' : '+ Add Catalog Part'}
              </button>
            </div>

            {formTab === 'machine' ? (
              <form
                onSubmit={handlePublishMachine}
                className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 sm:grid-cols-2"
              >
                <div>
                  <label htmlFor="adm-m-brand" className="mb-1 block text-xs text-slate-300">
                    Brand *
                  </label>
                  <input
                    id="adm-m-brand"
                    required
                    value={mBrand}
                    onChange={(e) => setMBrand(e.target.value)}
                    placeholder="SIRUBA / SINGER / ZOJE"
                    className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="adm-m-model" className="mb-1 block text-xs text-slate-300">
                    Model *
                  </label>
                  <input
                    id="adm-m-model"
                    required
                    value={mModel}
                    onChange={(e) => setMModel(e.target.value)}
                    placeholder="F007K / GC6150M"
                    className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="adm-m-template" className="mb-1 block text-xs text-slate-300">
                    Mechanism Template
                  </label>
                  <select
                    id="adm-m-template"
                    value={mTemplate}
                    onChange={(e) => setMTemplate(e.target.value as MachineTemplateKind)}
                    className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="lockstitch">Plain / Lockstitch</option>
                    <option value="overlock">Overlock</option>
                    <option value="flatlock">Flatlock (uses Overlock kinematics)</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="adm-m-needle" className="mb-1 block text-xs text-slate-300">
                      Needle
                    </label>
                    <input
                      id="adm-m-needle"
                      value={mNeedle}
                      onChange={(e) => setMNeedle(e.target.value)}
                      className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-xs text-slate-100 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="adm-m-rpm" className="mb-1 block text-xs text-slate-300">
                      Max RPM
                    </label>
                    <input
                      id="adm-m-rpm"
                      type="number"
                      value={mSpeed}
                      onChange={(e) => setMSpeed(e.target.value)}
                      className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-xs text-slate-100 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="adm-m-mm" className="mb-1 block text-xs text-slate-300">
                    Primary Timing Measurement (mm)
                  </label>
                  <input
                    id="adm-m-mm"
                    value={mMeasure}
                    onChange={(e) => setMMeasure(e.target.value)}
                    className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="adm-m-tol" className="mb-1 block text-xs text-slate-300">
                    Tolerance
                  </label>
                  <input
                    id="adm-m-tol"
                    value={mTolerance}
                    onChange={(e) => setMTolerance(e.target.value)}
                    className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="adm-m-effbn" className="mb-1 block text-xs text-slate-300">
                    Wrong-Timing Effect (BN)
                  </label>
                  <input
                    id="adm-m-effbn"
                    value={mEffectBn}
                    onChange={(e) => setMEffectBn(e.target.value)}
                    className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="adm-m-effen" className="mb-1 block text-xs text-slate-300">
                    Wrong-Timing Effect (EN)
                  </label>
                  <input
                    id="adm-m-effen"
                    value={mEffectEn}
                    onChange={(e) => setMEffectEn(e.target.value)}
                    className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-cyan-400 px-5 text-sm font-bold text-slate-950 hover:bg-cyan-300 cursor-pointer"
                  >
                    <PlusCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Publish Live</span>
                  </button>
                </div>
              </form>
            ) : formTab === 'catalog' ? (
              <form
                onSubmit={handlePublishCatalogPart}
                className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 sm:grid-cols-2"
              >
                <div>
                  <label htmlFor="adm-c-machine" className="mb-1 block text-xs text-slate-300">
                    Machine
                  </label>
                  <select
                    id="adm-c-machine"
                    value={cMachineId}
                    onChange={(e) => setCMachineId(e.target.value)}
                    className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-emerald-400 focus:outline-none"
                  >
                    {machines.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.fullName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="adm-c-asm" className="mb-1 block text-xs text-slate-300">
                    Sub-Assembly
                  </label>
                  <select
                    id="adm-c-asm"
                    value={cAssembly}
                    onChange={(e) =>
                      setCAssembly(e.target.value as 'needle_bar' | 'hook_looper' | 'feed_dog')
                    }
                    className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-emerald-400 focus:outline-none"
                  >
                    <option value="needle_bar">Needle Bar Mechanism</option>
                    <option value="hook_looper">Rotary Hook / Looper</option>
                    <option value="feed_dog">Feed Dog Mechanism</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="adm-c-partno" className="mb-1 block text-xs text-slate-300">
                    Part No. *
                  </label>
                  <input
                    id="adm-c-partno"
                    required
                    value={cPartNo}
                    onChange={(e) => setCPartNo(e.target.value)}
                    placeholder="e.g. 110-15609"
                    className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3 font-mono text-sm text-slate-100 focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="adm-c-qty" className="mb-1 block text-xs text-slate-300">
                      Qty
                    </label>
                    <input
                      id="adm-c-qty"
                      type="number"
                      min={1}
                      value={cQty}
                      onChange={(e) => setCQty(e.target.value)}
                      className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-emerald-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="adm-c-tool" className="mb-1 block text-xs text-slate-300">
                      Tool
                    </label>
                    <input
                      id="adm-c-tool"
                      value={cTool}
                      onChange={(e) => setCTool(e.target.value)}
                      className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-xs text-slate-100 focus:border-emerald-400 focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="adm-c-namebn" className="mb-1 block text-xs text-slate-300">
                    Part Name (BN)
                  </label>
                  <input
                    id="adm-c-namebn"
                    value={cNameBn}
                    onChange={(e) => setCNameBn(e.target.value)}
                    placeholder="হুক সেট স্ক্রু"
                    className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="adm-c-nameen" className="mb-1 block text-xs text-slate-300">
                    Part Name (EN) *
                  </label>
                  <input
                    id="adm-c-nameen"
                    required
                    value={cNameEn}
                    onChange={(e) => setCNameEn(e.target.value)}
                    placeholder="Hook Set Screw"
                    className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 text-sm font-bold text-slate-950 hover:bg-emerald-300 cursor-pointer"
                  >
                    <PlusCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Publish Part to D1</span>
                  </button>
                </div>
              </form>
            ) : (
              <form
                onSubmit={handlePublishError}
                className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 sm:grid-cols-2"
              >
                <div>
                  <label htmlFor="adm-e-brand" className="mb-1 block text-xs text-slate-300">
                    Control Box Brand
                  </label>
                  <select
                    id="adm-e-brand"
                    value={eBrandId}
                    onChange={(e) => setEBrandId(e.target.value)}
                    className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-amber-400 focus:outline-none"
                  >
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.modelLabel})
                      </option>
                    ))}
                    <option value="__new__">+ New Board Brand...</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="adm-e-code" className="mb-1 block text-xs text-slate-300">
                    Error Code *
                  </label>
                  <input
                    id="adm-e-code"
                    required
                    value={eCode}
                    onChange={(e) => setECode(e.target.value.toUpperCase())}
                    placeholder="E-28 / Err-14"
                    className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3 font-mono text-sm text-slate-100 focus:border-amber-400 focus:outline-none"
                  />
                </div>
                {eBrandId === '__new__' && (
                  <>
                    <div>
                      <label htmlFor="adm-e-newb" className="mb-1 block text-xs text-slate-300">
                        New Brand Name *
                      </label>
                      <input
                        id="adm-e-newb"
                        required
                        value={eNewBrandName}
                        onChange={(e) => setENewBrandName(e.target.value)}
                        placeholder="e.g. Zoje"
                        className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="adm-e-newm" className="mb-1 block text-xs text-slate-300">
                        Board Model Label
                      </label>
                      <input
                        id="adm-e-newm"
                        value={eNewBrandModel}
                        onChange={(e) => setENewBrandModel(e.target.value)}
                        placeholder="e.g. ZJ-A6000"
                        className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                  </>
                )}
                <div>
                  <label htmlFor="adm-e-titlebn" className="mb-1 block text-xs text-slate-300">
                    Title (Bangla)
                  </label>
                  <input
                    id="adm-e-titlebn"
                    value={eTitleBn}
                    onChange={(e) => setETitleBn(e.target.value)}
                    placeholder="থ্রেড ওয়াইপার এরর"
                    className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="adm-e-titleen" className="mb-1 block text-xs text-slate-300">
                    Title (English)
                  </label>
                  <input
                    id="adm-e-titleen"
                    value={eTitleEn}
                    onChange={(e) => setETitleEn(e.target.value)}
                    placeholder="Thread Wiper Fault"
                    className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="adm-e-rootbn" className="mb-1 block text-xs text-slate-300">
                    1-Sentence Root Cause (BN) *
                  </label>
                  <input
                    id="adm-e-rootbn"
                    required
                    value={eRootBn}
                    onChange={(e) => setERootBn(e.target.value)}
                    placeholder="সেন্সর জ্যাম থাকায় এরর উঠেছে।"
                    className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="adm-e-rooten" className="mb-1 block text-xs text-slate-300">
                    1-Sentence Root Cause (EN)
                  </label>
                  <input
                    id="adm-e-rooten"
                    value={eRootEn}
                    onChange={(e) => setERootEn(e.target.value)}
                    placeholder="Sensor obstruction triggered the error."
                    className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="adm-e-fixbn" className="mb-1 block text-xs text-slate-300">
                    Fix Step (BN)
                  </label>
                  <input
                    id="adm-e-fixbn"
                    value={eFixBn}
                    onChange={(e) => setEFixBn(e.target.value)}
                    placeholder="কানেক্টর খুলে পরিষ্কার করুন।"
                    className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="adm-e-sev" className="mb-1 block text-xs text-slate-300">
                    Severity
                  </label>
                  <select
                    id="adm-e-sev"
                    value={eSeverity}
                    onChange={(e) => setESeverity(e.target.value as 'warning' | 'critical')}
                    className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-slate-100 focus:border-amber-400 focus:outline-none"
                  >
                    <option value="warning">Warning (Amber)</option>
                    <option value="critical">Critical (Red)</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 text-sm font-bold text-slate-950 hover:bg-amber-300 cursor-pointer"
                  >
                    <PlusCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Publish Live</span>
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Live Missing Demand Log & Submitted Requests */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Demand Log */}
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <h3 className="text-sm font-bold text-slate-100">
                {language === 'bn'
                  ? 'লাইভ মিসিং ডিমান্ড লগ (অমিল খোঁজ)'
                  : 'Live Missing Demand Log'}
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                {language === 'bn'
                  ? 'Module 1 ও 2-এ যেসব সার্চ মেলেনি'
                  : 'Top unmatched searches from Modules 1 & 2'}
              </p>
              <div className="mt-3 space-y-1.5">
                {state.demandLog.length === 0 ? (
                  <p className="py-4 text-xs text-slate-500">
                    {language === 'bn' ? 'এখনো কোনো অমিল খোঁজ নেই।' : 'No unmatched queries yet.'}
                  </p>
                ) : (
                  state.demandLog.slice(0, 8).map((entry) => (
                    <div
                      key={`${entry.source}-${entry.query}`}
                      className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2 text-xs"
                    >
                      <div>
                        <span className="font-mono font-bold text-slate-100">{entry.query}</span>
                        <span className="ml-2 text-slate-400">({entry.source})</span>
                      </div>
                      <span className="font-mono font-bold text-amber-300">×{entry.count}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Submitted Requests Queue */}
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <h3 className="text-sm font-bold text-slate-100">
                {language === 'bn'
                  ? `রিকোয়েস্ট তালিকা (${state.requests.length})`
                  : `Submitted Requests (${state.requests.length})`}
              </h3>
              <div className="mt-3 space-y-2.5">
                {state.requests.length === 0 ? (
                  <p className="py-4 text-xs text-slate-500">
                    {language === 'bn' ? 'কোনো পেন্ডিং রিকোয়েস্ট নেই।' : 'No requests submitted yet.'}
                  </p>
                ) : (
                  state.requests.map((req) => (
                    <div
                      key={req.id}
                      className="rounded-xl border border-slate-800 bg-slate-900/75 p-3 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5">
                          {req.photoThumbDataUrl && (
                            <img
                              src={req.photoThumbDataUrl}
                              alt={req.brandOrModel}
                              className="h-10 w-10 shrink-0 rounded-lg object-cover"
                            />
                          )}
                          <div>
                            <div className="font-bold text-slate-100">
                              {req.brandOrModel}{' '}
                              <span className="font-normal text-cyan-300">({req.kind})</span>
                            </div>
                            <div className="text-slate-300">{req.title}</div>
                            {req.notes && <div className="mt-0.5 text-slate-400">{req.notes}</div>}
                          </div>
                        </div>
                        <span
                          className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                            req.status === 'published'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : req.status === 'dismissed'
                              ? 'bg-slate-800 text-slate-400'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {req.status}
                        </span>
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => handlePrefillFromRequest(req)}
                          className="rounded-lg border border-cyan-500/50 bg-cyan-500/12 px-2.5 py-1.5 font-semibold text-cyan-200 cursor-pointer"
                        >
                          Pre-fill Form
                        </button>
                        <button
                          type="button"
                          onClick={() => setRequestStatus(req.id, 'published')}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/50 bg-emerald-500/12 px-2.5 py-1.5 font-semibold text-emerald-200 cursor-pointer"
                        >
                          <Check className="h-3 w-3" aria-hidden="true" />
                          <span>Mark Published</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setRequestStatus(req.id, 'dismissed')}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-slate-300 cursor-pointer"
                        >
                          {req.status === 'dismissed' ? (
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                          ) : (
                            <X className="h-3 w-3" aria-hidden="true" />
                          )}
                          <span>Dismiss</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
