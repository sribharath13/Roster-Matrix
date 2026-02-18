
import React, { useState, useCallback } from 'react';
import { 
  FileSpreadsheet, 
  Upload, 
  Download, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCcw,
  Info
} from 'lucide-react';
import * as rosterService from './services/rosterService';
import { RawRosterRow, RosterContext } from './types';
import { formatDateColumn, getMonthIndex } from './constants';

const App: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [year, setYear] = useState<number>(2026);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [context, setContext] = useState<RosterContext | null>(null);
  const [rawRows, setRawRows] = useState<RawRosterRow[]>([]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError(null);
      setContext(null);
      try {
        const rows = await rosterService.parseExcelFile(selectedFile);
        setRawRows(rows);
      } catch (err) {
        setError("Failed to read the Excel file. Please ensure it's a valid .xlsx or .xls file.");
      }
    }
  };

  const handleProcess = useCallback(() => {
    if (rawRows.length === 0) return;
    setIsProcessing(true);
    setError(null);

    try {
      // Simulate slight delay for professional feel
      setTimeout(() => {
        const result = rosterService.processRosterData(rawRows, year);
        setContext(result);
        setIsProcessing(false);
      }, 600);
    } catch (err: any) {
      setError(err.message || "An error occurred during processing.");
      setIsProcessing(false);
    }
  }, [rawRows, year]);

  const handleDownload = () => {
    if (context) {
      rosterService.exportToMatrix(context);
    }
  };

  const handleReset = () => {
    setFile(null);
    setRawRows([]);
    setContext(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <FileSpreadsheet className="text-white w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">RosterMatrix <span className="text-indigo-600">Pro</span></h1>
          </div>
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium text-slate-500">Year Context:</label>
            <input 
              type="number" 
              value={year} 
              onChange={(e) => setYear(parseInt(e.target.value) || 2026)}
              className="w-24 px-3 py-1 border border-slate-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none text-sm"
            />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Upload & Controls */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Upload className="w-5 h-5 text-indigo-600" />
                Step 1: Upload File
              </h2>
              
              {!file ? (
                <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 transition-colors hover:border-indigo-400 hover:bg-indigo-50/30 group">
                  <input 
                    type="file" 
                    id="file-upload" 
                    accept=".xlsx, .xls" 
                    className="hidden" 
                    onChange={handleFileChange}
                  />
                  <label htmlFor="file-upload" className="flex flex-col items-center cursor-pointer">
                    <Upload className="w-10 h-10 text-slate-300 group-hover:text-indigo-500 mb-4 transition-colors" />
                    <span className="text-sm font-medium text-slate-600">Select Excel Roster</span>
                    <span className="text-xs text-slate-400 mt-1">.xlsx or .xls files only</span>
                  </label>
                </div>
              ) : (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="bg-emerald-100 p-2 rounded-lg">
                        <FileSpreadsheet className="text-emerald-600 w-5 h-5" />
                      </div>
                      <div className="overflow-hidden">
                        <p className="text-sm font-semibold text-slate-700 truncate max-w-[150px]">{file.name}</p>
                        <p className="text-xs text-slate-500">{(file.size / 1024).toFixed(1)} KB</p>
                      </div>
                    </div>
                    <button 
                      onClick={handleReset}
                      className="text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <RefreshCcw className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              <div className="mt-6 space-y-3">
                <button
                  disabled={!file || isProcessing || context !== null}
                  onClick={handleProcess}
                  className={`w-full py-3 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${
                    !file || isProcessing || context !== null
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200 active:scale-95'
                  }`}
                >
                  {isProcessing ? (
                    <><RefreshCcw className="w-4 h-4 animate-spin" /> Processing...</>
                  ) : context ? (
                    <><CheckCircle2 className="w-4 h-4" /> Processed</>
                  ) : (
                    "Convert to Matrix"
                  )}
                </button>

                {context && (
                  <button
                    onClick={handleDownload}
                    className="w-full py-3 px-4 bg-emerald-600 text-white rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-emerald-700 shadow-lg shadow-emerald-100 transition-all active:scale-95"
                  >
                    <Download className="w-4 h-4" />
                    Download Matrix (.xlsx)
                  </button>
                )}
              </div>
            </div>

            {/* Help / Instructions Card */}
            <div className="bg-indigo-50/50 p-6 rounded-2xl border border-indigo-100">
              <h3 className="text-sm font-bold text-indigo-900 mb-3 flex items-center gap-2">
                <Info className="w-4 h-4" />
                Expected Format
              </h3>
              <ul className="text-xs text-indigo-800 space-y-2 list-disc list-inside opacity-80">
                <li>Headers: Name1, Email1, Select Month, Dates</li>
                <li>Dates Format: <code>1 - AM;1 - PM;2 - AM</code></li>
                <li>One month per file conversion</li>
                <li>AM and PM on same day = "AM/PM"</li>
              </ul>
            </div>
          </div>

          {/* Right Column: Preview / Result Area */}
          <div className="lg:col-span-2 space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 p-4 rounded-xl flex items-start gap-3 text-red-700 animate-in fade-in slide-in-from-top-2 duration-300">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p className="text-sm font-medium">{error}</p>
              </div>
            )}

            {!context ? (
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm h-full flex flex-col min-h-[400px]">
                <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                  <h3 className="font-semibold text-slate-700">Data Preview</h3>
                  <span className="text-xs font-medium text-slate-400">{rawRows.length} rows detected</span>
                </div>
                {rawRows.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 text-slate-500 font-medium">
                        <tr>
                          <th className="px-4 py-3 border-b">Name</th>
                          <th className="px-4 py-3 border-b">Email</th>
                          <th className="px-4 py-3 border-b">Month</th>
                          <th className="px-4 py-3 border-b">Dates (Raw)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {rawRows.slice(0, 8).map((row, i) => (
                          <tr key={i} className="hover:bg-slate-50 transition-colors">
                            <td className="px-4 py-3 font-medium text-slate-700">{row.Name1 || "-"}</td>
                            <td className="px-4 py-3 text-slate-500">{row.Email1 || "-"}</td>
                            <td className="px-4 py-3 text-slate-500">{row["Select Month"] || "-"}</td>
                            <td className="px-4 py-3 text-slate-400 text-xs truncate max-w-[200px]">{row.Dates || "-"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {rawRows.length > 8 && (
                      <div className="p-4 text-center text-xs text-slate-400 italic">
                        + {rawRows.length - 8} more rows hidden in preview
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center p-12 text-slate-400">
                    <FileSpreadsheet className="w-12 h-12 mb-4 opacity-20" />
                    <p className="text-sm">No data to display. Upload an Excel file to see preview.</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm h-full flex flex-col">
                <div className="p-4 border-b border-slate-100 bg-emerald-50/50 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <h3 className="font-semibold text-slate-700">Matrix Output: {context.monthName} {context.year}</h3>
                  </div>
                  <span className="text-xs font-medium text-slate-400">{context.staff.length} staff processed</span>
                </div>
                <div className="overflow-auto max-h-[600px]">
                  <table className="w-full text-left text-[11px] border-collapse">
                    <thead className="bg-slate-50 sticky top-0 z-20">
                      <tr>
                        <th className="px-3 py-2 border-b border-r sticky left-0 z-30 bg-slate-50 whitespace-nowrap">Name</th>
                        <th className="px-3 py-2 border-b border-r whitespace-nowrap">Email</th>
                        {Array.from({ length: context.daysInMonth }).map((_, i) => (
                          <th key={i} className="px-2 py-2 border-b border-r text-center whitespace-nowrap min-w-[70px]">
                            {formatDateColumn(context.year, getMonthIndex(context.monthName), i + 1)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {context.staff.map((person, i) => (
                        <tr key={i} className="hover:bg-slate-50 transition-colors">
                          <td className="px-3 py-2 border-r sticky left-0 z-10 bg-white font-semibold text-slate-700 whitespace-nowrap shadow-[2px_0_5px_rgba(0,0,0,0.02)]">
                            {person.name}
                          </td>
                          <td className="px-3 py-2 border-r text-slate-500 truncate max-w-[150px]">{person.email}</td>
                          {Array.from({ length: context.daysInMonth }).map((_, idx) => {
                            const day = idx + 1;
                            const shift = person.shifts[day];
                            return (
                              <td key={idx} className={`px-2 py-2 border-r text-center font-bold ${
                                shift === 'AM/PM' ? 'text-indigo-600 bg-indigo-50' : 
                                shift === 'AM' ? 'text-amber-600 bg-amber-50' : 
                                shift === 'PM' ? 'text-blue-600 bg-blue-50' : 
                                'text-slate-200'
                              }`}>
                                {shift || "-"}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 text-center">
        <p className="text-xs text-slate-400">
          Built for seamless staff management. Client-side processing ensures your data never leaves your browser.
        </p>
      </footer>
    </div>
  );
};

export default App;
