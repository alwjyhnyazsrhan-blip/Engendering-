import React, { useMemo, useState } from 'react';
import { Download, Printer, UserCheck, X } from 'lucide-react';
import {
  DEFAULT_DESIGN_PARAMS,
  DEFAULT_META,
  DesignParams,
  ProjectMeta,
} from './data/projectData';
import { runEngineeringCalculations } from './utils/structuralCalculations';
import { FullReportView } from './components/FullReportView';
import { StructuralDesignPanel } from './components/StructuralDesignPanel';
import { CostAlternativesPanel } from './components/CostAlternativesPanel';
import { DrawingsDataPanel } from './components/DrawingsDataPanel';
import { exportReportToDocx } from './utils/exportDocx';

type ActiveTab = 'report' | 'structural' | 'economics' | 'drawings';

const REPORT_OUTLINE = [
  { id: 'sec-cover', labelEn: 'Cover & Title Pages', labelAr: 'صفحة الغلاف والعنوان' },
  { id: 'sec-abstract', labelEn: 'Abstract (i)', labelAr: 'الملخص (i)' },
  { id: 'sec-ack', labelEn: 'Acknowledgement (ii)', labelAr: 'الشكر والتقدير (ii)' },
  { id: 'sec-statement', labelEn: 'Statement (iii)', labelAr: 'إقرار الأصالة (iii)' },
  { id: 'sec-toc', labelEn: 'TOC, Figures & Tables (iv–vi)', labelAr: 'الفهارس والجداول (iv–vi)' },
  { id: 'sec-ch1', labelEn: 'Ch 1: Introduction', labelAr: 'الفصل 1: المقدمة' },
  { id: 'sec-ch2', labelEn: 'Ch 2: Literature Review', labelAr: 'الفصل 2: الدراسات السابقة' },
  { id: 'sec-ch3', labelEn: 'Ch 3: Methodology', labelAr: 'الفصل 3: المنهجية' },
  { id: 'sec-ch4a', labelEn: 'Ch 4: Alternatives & Iterations', labelAr: 'الفصل 4: البدائل والتكرار' },
  { id: 'sec-ch4b', labelEn: 'Ch 4: Impact, Safety & Welfare', labelAr: 'الفصل 4: الأثر والسلامة' },
  { id: 'sec-ch4c', labelEn: 'Ch 4: 30-Yr Economic Analysis', labelAr: 'الفصل 4: التحليل الاقتصادي' },
  { id: 'sec-ch5', labelEn: 'Ch 5: Conclusions & Future Work', labelAr: 'الفصل 5: الخاتمة والتوصيات' },
  { id: 'sec-refs', labelEn: 'References (APA)', labelAr: 'المراجع العلمية' },
  { id: 'sec-appa', labelEn: 'Appendix A: Calculations', labelAr: 'ملحق أ: الحسابات الإنشائية' },
  { id: 'sec-appb', labelEn: 'Appendix B: Schedules', labelAr: 'ملحق ب: الجداول المعمارية' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('report');
  const [isArabic, setIsArabic] = useState<boolean>(true);
  const [meta, setMeta] = useState<ProjectMeta>(DEFAULT_META);
  const [params, setParams] = useState<DesignParams>(DEFAULT_DESIGN_PARAMS);
  const [teamModalOpen, setTeamModalOpen] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const calc = useMemo(() => runEngineeringCalculations(params), [params]);

  const handleExportDocx = async () => {
    setIsExporting(true);
    try {
      await exportReportToDocx(meta, params, calc);
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrintPdf = () => {
    setActiveTab('report');
    setTimeout(() => {
      window.print();
    }, 120);
  };

  const scrollToSection = (id: string) => {
    setActiveTab('report');
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const updateMember = (idx: number, field: 'name' | 'id', value: string) => {
    setMeta((prev) => ({
      ...prev,
      teamMembers: prev.teamMembers.map((m, i) => (i === idx ? { ...m, [field]: value } : m)),
    }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#1C1917]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-stone-200 px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => setActiveTab('report')}
          className="font-display text-xl font-bold tracking-tight text-stone-900 whitespace-nowrap shrink-0 cursor-pointer"
        >
          CIVE 498 · Tabuk Plot 1020
        </button>

        {/* Zone 2: 4 concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {[
            { id: 'report' as const, en: 'Full Report', ar: 'التقرير الكامل' },
            { id: 'structural' as const, en: 'Structural Design', ar: 'التصميم الإنشائي' },
            { id: 'economics' as const, en: 'Cost & Alternatives', ar: 'البدائل والتكلفة' },
            { id: 'drawings' as const, en: 'Drawings & Data', ar: 'المخططات والبيانات' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                activeTab === item.id
                  ? 'text-[#1E3A8A] border-[#1E3A8A] font-semibold'
                  : 'text-stone-600 border-transparent hover:text-stone-900'
              }`}
            >
              {isArabic ? item.ar : item.en}
            </button>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={handleExportDocx}
            disabled={isExporting}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1E3A8A] rounded-md hover:bg-[#172E6E] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            <Download className="w-3.5 h-3.5" />
            {isExporting
              ? isArabic
                ? 'جاري التجهيز...'
                : 'Generating...'
              : isArabic
              ? 'تحميل التقرير Word (.docx)'
              : 'Export Report (.docx)'}
          </button>
        </div>
      </header>

      {/* Mobile Tab Strip */}
      <div className="no-print md:hidden flex items-center gap-2 overflow-x-auto bg-white border-b border-stone-200 px-4 py-2">
        {[
          { id: 'report' as const, en: 'Full Report', ar: 'التقرير الكامل' },
          { id: 'structural' as const, en: 'Structural', ar: 'الإنشائي' },
          { id: 'economics' as const, en: 'Economics', ar: 'التكلفة' },
          { id: 'drawings' as const, en: 'Drawings', ar: 'المخططات' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveTab(item.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
              activeTab === item.id ? 'bg-[#1E3A8A] text-white' : 'text-stone-600 bg-stone-100'
            }`}
          >
            {isArabic ? item.ar : item.en}
          </button>
        ))}
      </div>

      {/* Workspace Utility Sub-bar (below top bar) */}
      <div
        className="no-print bg-[#F2EFE9] border-b border-stone-200 px-6 py-2.5 flex flex-wrap items-center justify-between gap-4"
        dir={isArabic ? 'rtl' : 'ltr'}
      >
        <div className="text-xs text-stone-600 flex flex-wrap items-center gap-2">
          <span>
            {isArabic ? 'جامعة فهد بن سلطان · كلية الهندسة المدنية' : 'Fahad Bin Sultan University · Dept. of Civil Engineering'}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {isArabic ? 'حي المصيف ١، تبوك · ١١٦٨.٢٥ م²' : 'Al-Maseef 1, Tabuk · 1,168.25 m²'}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">SBC 301 / SBC 304</span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setTeamModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-800 bg-white border border-stone-300 rounded-md hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <UserCheck className="w-3.5 h-3.5" />
            {isArabic ? 'تعديل أسماء الطلاب والمشرف' : 'Edit Team & Advisor'}
          </button>

          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-800 bg-white border border-stone-300 rounded-md hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            {isArabic ? 'طباعة / حفظ PDF' : 'Print / Save PDF'}
          </button>

          <div className="inline-flex items-center p-0.5 bg-stone-200 rounded-md">
            <button
              type="button"
              onClick={() => setIsArabic(true)}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                isArabic ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600'
              }`}
            >
              عربي
            </button>
            <button
              type="button"
              onClick={() => setIsArabic(false)}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                !isArabic ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600'
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Stage */}
      <main className="flex-1">
        {activeTab === 'report' && (
          <div className="max-w-[1320px] mx-auto px-6 py-8 flex gap-8 items-start">
            {/* Sticky Left Chapter Outline Rail */}
            <aside
              className="no-print hidden xl:block w-64 shrink-0 sticky top-24 bg-white border border-stone-200 rounded-lg p-4"
              dir={isArabic ? 'rtl' : 'ltr'}
            >
              <div className="text-xs font-semibold text-stone-900 pb-2.5 mb-2.5 border-b border-stone-200">
                {isArabic ? 'هيكل التقرير الأكاديمي (Times New Roman 12)' : 'Report Outline (Times New Roman 12)'}
              </div>
              <nav className="space-y-1">
                {REPORT_OUTLINE.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => scrollToSection(sec.id)}
                    className="w-full text-start px-2.5 py-1.5 text-xs text-stone-600 hover:text-[#1E3A8A] hover:bg-stone-50 rounded transition-colors block truncate cursor-pointer"
                  >
                    {isArabic ? sec.labelAr : sec.labelEn}
                  </button>
                ))}
              </nav>
            </aside>

            {/* Paginated Times New Roman 12pt Academic Report */}
            <div className="flex-1 min-w-0">
              <FullReportView meta={meta} params={params} calc={calc} />
            </div>
          </div>
        )}

        {activeTab === 'structural' && (
          <StructuralDesignPanel
            params={params}
            onChange={setParams}
            calc={calc}
            isArabic={isArabic}
          />
        )}

        {activeTab === 'economics' && (
          <CostAlternativesPanel calc={calc} isArabic={isArabic} />
        )}

        {activeTab === 'drawings' && <DrawingsDataPanel isArabic={isArabic} />}
      </main>

      {/* Edit Team & Cover Page Metadata Modal */}
      {teamModalOpen && (
        <div
          className="no-print fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-white border border-stone-200 rounded-lg shadow-lg max-w-xl w-full p-6 space-y-5"
            dir={isArabic ? 'rtl' : 'ltr'}
          >
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h3 className="text-base font-semibold text-stone-900">
                {isArabic ? 'بيانات الغلاف وفريق المشروع (جامعة فهد بن سلطان)' : 'Cover Page & Team Information (FBSU)'}
              </h3>
              <button
                type="button"
                onClick={() => setTeamModalOpen(false)}
                className="p-1 text-stone-500 hover:text-stone-900 rounded cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-medium text-stone-700 mb-1">
                  {isArabic ? 'عنوان مشروع التخرج (بالإنجليزية كما في التقرير)' : 'Project Title'}
                </label>
                <textarea
                  rows={2}
                  value={meta.projectTitle}
                  onChange={(e) => setMeta((p) => ({ ...p, projectTitle: e.target.value }))}
                  className="w-full px-3 py-2 border border-stone-300 rounded-md text-xs"
                  dir="ltr"
                />
              </div>

              <div className="space-y-2">
                <div className="font-medium text-stone-700">
                  {isArabic ? 'أعضاء الفريق (1 إلى 3 طلاب)' : 'Team Members (Students 1–3)'}
                </div>
                {meta.teamMembers.map((m, idx) => (
                  <div key={idx} className="grid grid-cols-3 gap-2" dir="ltr">
                    <input
                      type="text"
                      placeholder={`Student ${idx + 1} Name`}
                      value={m.name}
                      onChange={(e) => updateMember(idx, 'name', e.target.value)}
                      className="col-span-2 px-2.5 py-2 border border-stone-300 rounded-md text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Student ID"
                      value={m.id}
                      onChange={(e) => updateMember(idx, 'id', e.target.value)}
                      className="px-2.5 py-2 border border-stone-300 rounded-md text-xs font-mono-tabular"
                    />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3" dir="ltr">
                <div>
                  <label className="block font-medium text-stone-700 mb-1">Project Advisor (Dr./Prof.)</label>
                  <input
                    type="text"
                    value={meta.advisor}
                    onChange={(e) => setMeta((p) => ({ ...p, advisor: e.target.value }))}
                    className="w-full px-2.5 py-2 border border-stone-300 rounded-md text-xs"
                  />
                </div>
                <div>
                  <label className="block font-medium text-stone-700 mb-1">Submission Date</label>
                  <input
                    type="text"
                    value={meta.submissionDate}
                    onChange={(e) => setMeta((p) => ({ ...p, submissionDate: e.target.value }))}
                    className="w-full px-2.5 py-2 border border-stone-300 rounded-md text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3" dir="ltr">
                <div>
                  <label className="block font-medium text-stone-700 mb-1">Semester</label>
                  <input
                    type="text"
                    value={meta.semester}
                    onChange={(e) => setMeta((p) => ({ ...p, semester: e.target.value }))}
                    className="w-full px-2.5 py-2 border border-stone-300 rounded-md text-xs"
                  />
                </div>
                <div>
                  <label className="block font-medium text-stone-700 mb-1">Year</label>
                  <input
                    type="text"
                    value={meta.year}
                    onChange={(e) => setMeta((p) => ({ ...p, year: e.target.value }))}
                    className="w-full px-2.5 py-2 border border-stone-300 rounded-md text-xs font-mono-tabular"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-stone-200">
              <button
                type="button"
                onClick={() => setTeamModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#1E3A8A] rounded-md hover:bg-[#172E6E] cursor-pointer"
              >
                {isArabic ? 'حفظ وتحديث التقرير' : 'Save & Apply'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
