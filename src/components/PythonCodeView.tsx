import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, Play } from 'lucide-react';
import { fetchPythonSource, fetchRound, getBundledPythonSource } from '../utils/gameEngine.ts';

export const PythonCodeView: React.FC = () => {
  const [source, setSource] = useState<string>(() => getBundledPythonSource());
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [sampleOutput, setSampleOutput] = useState<string>('');
  const [runningSample, setRunningSample] = useState(false);

  useEffect(() => {
    let active = true;
    fetchPythonSource()
      .then((text) => {
        if (!active) return;
        setSource(text);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleCopy = async () => {
    if (!source) return;
    try {
      await navigator.clipboard.writeText(source);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleDownload = () => {
    const content = source || getBundledPythonSource();
    const blob = new Blob([content], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'english_game.py';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleRunSample = async () => {
    setRunningSample(true);
    try {
      const questions = await fetchRound('animals', 'mix', 2);
      setSampleOutput(JSON.stringify({ questions }, null, 2));
    } catch {
      setSampleOutput('Could not run sample round.');
    } finally {
      setRunningSample(false);
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-6 py-10">
      <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-8 md:flex-row md:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 md:text-4xl text-balance">
            Simple Python Game Source
          </h1>
          <p className="mt-2 max-w-2xl text-base text-slate-600">
            This game is powered by <code className="font-mono text-sm text-slate-900">english_game.py</code>{' '}
            using only the Python standard library (<code className="font-mono text-sm">random</code>,{' '}
            <code className="font-mono text-sm">json</code>, <code className="font-mono text-sm">sys</code>).
            Download it to play in any Python terminal!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? 'Copied' : 'Copy Code'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700 whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" />
            <span>Download .py File</span>
          </button>
        </div>
      </div>

      {/* How to Run + Live Python Output Check */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <h2 className="font-display text-xl font-semibold text-slate-900">
            Play in Your Terminal
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            No extra packages or <code className="font-mono">pip install</code> needed. Open a
            terminal in the folder with <code className="font-mono">english_game.py</code> and run:
          </p>
          <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-900 px-4 py-3 font-mono text-sm text-slate-100">
            python3 english_game.py
          </pre>

          <div className="mt-6 border-t border-slate-200 pt-6">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Test Live Python Output
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Run <code className="font-mono text-xs">python3 english_game.py --round --topic animals --mode mix --count 2</code>
            </p>
            <button
              type="button"
              onClick={handleRunSample}
              disabled={runningSample}
              className="mt-4 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:border-sky-300 hover:bg-sky-50 whitespace-nowrap shrink-0"
            >
              <Play className="h-4 w-4 text-sky-600" />
              <span>{runningSample ? 'Running Python...' : 'Run Python Test'}</span>
            </button>

            {sampleOutput && (
              <pre className="mt-4 max-h-64 overflow-auto rounded-xl bg-slate-900 p-4 font-mono text-xs leading-relaxed text-emerald-300">
                {sampleOutput}
              </pre>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-900 p-6 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 text-xs font-mono text-slate-400">
            <span>english_game.py</span>
            <span>Python 3 Standard Library</span>
          </div>
          {loading ? (
            <p className="py-8 font-mono text-sm text-slate-400">Loading Python source...</p>
          ) : (
            <pre className="mt-4 max-h-[540px] overflow-auto font-mono text-xs leading-relaxed text-slate-100">
              {source}
            </pre>
          )}
        </div>
      </div>
    </section>
  );
};
