import { FileText, Download, CheckCircle, ExternalLink } from 'lucide-react';

const PDF_URL = '/CIVE498_Graduation_Project_Report_Tabuk_Plot1020.pdf';
const DOCX_URL = '/CIVE498_Graduation_Project_Report_Tabuk_Plot1020.docx';

export default function App() {
  return (
    <main className="min-h-screen bg-[#F8F7F4] text-[#1C1917] p-4 sm:p-8" dir="rtl">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header & Download Card */}
        <header className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-stone-100 pb-5">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <CheckCircle className="w-3.5 h-3.5" />
                تم التصدير بنجاح · مطابق لقالب الجامعة 100%
              </span>
              <h1 className="mt-2.5 font-display text-xl sm:text-2xl font-bold text-stone-900 leading-tight">
                تقرير مشروع التخرج (CIVE 498) — القطعة ١٠٢٠ حي المصيف ١، تبوك
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-stone-500">
                جامعة فهد بن سلطان · كلية الهندسة · قسم الهندسة المدنية · الكود السعودي (SBC 301 / 304 / 602)
              </p>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
              {/* Primary PDF Download */}
              <a
                href={PDF_URL}
                download="CIVE498_Graduation_Project_Report_Tabuk_Plot1020.pdf"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#DC2626] rounded-lg hover:bg-[#B91C1C] transition-colors shadow-sm"
              >
                <Download className="w-4 h-4" />
                تحميل التقرير الكامل (PDF)
              </a>

              {/* Secondary Word DOCX Download */}
              <a
                href={DOCX_URL}
                download="CIVE498_Graduation_Project_Report_Tabuk_Plot1020.docx"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#1E3A8A] bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
              >
                <FileText className="w-4 h-4" />
                تحميل نسخة Word (.docx)
              </a>
            </div>
          </div>

          {/* Quick Specifications */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-stone-600 bg-stone-50 p-4 rounded-lg border border-stone-100">
            <div>
              <span className="block text-stone-400">عدد الصفحات</span>
              <strong className="text-stone-800 font-semibold">24 صفحة كاملة</strong>
            </div>
            <div>
              <span className="block text-stone-400">التصميم الزلزالي</span>
              <strong className="text-stone-800 font-semibold">V = 652.2 kN (SDC C)</strong>
            </div>
            <div>
              <span className="block text-stone-400">التكلفة التقديرية</span>
              <strong className="text-stone-800 font-semibold">1,661,489 ريال (CAPEX)</strong>
            </div>
            <div>
              <span className="block text-stone-400">وفر دورة الحياة (30 سنة)</span>
              <strong className="text-emerald-700 font-semibold">165,853 ريال وفر صافٍ</strong>
            </div>
          </div>
        </header>

        {/* Live PDF Viewer Embed */}
        <section className="bg-white border border-stone-200 rounded-xl overflow-hidden shadow-sm">
          <div className="px-6 py-3.5 bg-stone-50 border-b border-stone-200 flex items-center justify-between text-xs text-stone-600">
            <span className="font-semibold flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#DC2626]" />
              معاينة المستند الكامل المخرَج بصيغة PDF (24 صفحة متوافقة)
            </span>
            <a
              href={PDF_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-blue-600 hover:underline"
            >
              فتح في نافذة جديدة
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
          <iframe
            src={`${PDF_URL}#toolbar=1&navpanes=1`}
            title="Graduation Project Report PDF Preview"
            className="w-full h-[800px] border-none bg-stone-100"
          />
        </section>
      </div>
    </main>
  );
}

