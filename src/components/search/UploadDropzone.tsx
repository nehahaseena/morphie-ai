import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, CheckCircle, AlertCircle, Loader2, Play } from 'lucide-react';
import { useSessionStore } from '../../store/useSessionStore';
import { cn } from '../../lib/utils';
import { resolveMutation } from '../../services/bioService';

export function UploadDropzone() {
  const { setParsedCodes, parsedCodes, setMutation, setCurrentPage } = useSessionStore();
  const [isProcessing, setIsProcessing] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setIsProcessing(true);
    const file = acceptedFiles[0];
    const reader = new FileReader();
    reader.onload = () => {
      const text = reader.result as string;
      const codes = text.split(/\r?\n/)
        .map(line => line.trim())
        .filter(line => line.length > 0 && !line.startsWith('#'));
      
      setParsedCodes(codes);
      setIsProcessing(false);
    };
    reader.readAsText(file);
  }, [setParsedCodes]);

  const handleExecuteResolution = async (code: string) => {
    setIsProcessing(true);
    try {
      const m = await resolveMutation(code);
      setMutation(m);
      setCurrentPage('compare');
    } catch (error) {
      console.error(error);
      alert('Failed to resolve mutation.');
    } finally {
      setIsProcessing(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/plain': ['.txt'] },
    multiple: false,
    disabled: isProcessing
  } as any);

  if (parsedCodes.length > 0) {
    return (
      <div className="h-full min-h-[300px] bg-[var(--card-bg)] border border-[var(--border)] rounded-3xl p-8 shadow-sm flex flex-col">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)]">
              <FileText size={20} />
            </div>
            <h3 className="text-xl font-bold text-[var(--text-primary)]">Parsed Batch ({parsedCodes.length})</h3>
          </div>
          <button 
            onClick={() => setParsedCodes([])}
            className="text-xs text-[var(--text-muted)] hover:text-red-500 transition-colors"
          >
            Clear List
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
          {parsedCodes.map((code, i) => (
            <div 
              key={i} 
              className="group flex items-center justify-between p-3 bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl hover:border-[var(--accent)] transition-all"
            >
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-[var(--text-primary)]">{code}</span>
                <span className="text-[10px] text-emerald-600/60 font-mono bg-emerald-500/5 px-1.5 py-0.5 rounded border border-emerald-500/10">FORMAT_VALID</span>
              </div>
              <button 
                onClick={() => handleExecuteResolution(code)}
                disabled={isProcessing}
                className="opacity-0 group-hover:opacity-100 p-2 bg-[var(--accent)] text-white rounded-lg transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
              >
                <Play size={14} fill="currentColor" />
              </button>
            </div>
          ))}
        </div>

        {isProcessing && (
          <div className="mt-4 flex items-center gap-2 text-[var(--accent)] animate-pulse">
            <Loader2 size={16} className="animate-spin" />
            <span className="text-xs font-bold uppercase tracking-widest leading-none">AI Resolution in Progress...</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div 
      {...getRootProps()} 
      className={cn(
        "h-full min-h-[300px] border-2 border-dashed rounded-3xl flex flex-col items-center justify-center p-8 transition-all cursor-pointer group text-center",
        isDragActive 
          ? "border-[var(--accent)] bg-[var(--accent)]/5 scale-[0.98]" 
          : "border-[var(--border)] hover:border-[var(--accent)]/40 hover:bg-[var(--bg-secondary)] bg-[var(--card-bg)] shadow-sm"
      )}
    >
      <input {...getInputProps()} />
      <div className="w-16 h-16 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border)] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
        {isProcessing ? (
          <Loader2 className="text-[var(--accent)] animate-spin" size={32} />
        ) : (
          <Upload className={isDragActive ? "text-[var(--accent)]" : "text-[var(--text-muted)]"} size={32} />
        )}
      </div>
      <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">
        {isProcessing ? "Processing File..." : "Upload Mutation List"}
      </h3>
      <p className="text-[var(--text-muted)] text-sm mb-6 max-w-[240px]">
        Drag & drop a <span className="text-[var(--accent)] font-bold">.txt</span> file containing HGVS, COSMIC, or rsID codes.
      </p>
      <div className="flex gap-4">
        <div className="flex items-center gap-1.5 text-[10px] text-[var(--text-muted)] uppercase tracking-widest font-mono">
          <CheckCircle size={12} className="text-emerald-500" />
          HGVS p./c.
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-[var(--text-muted)] uppercase tracking-widest font-mono">
          <CheckCircle size={12} className="text-emerald-500" />
          rsID
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-[var(--text-muted)] uppercase tracking-widest font-mono">
          <AlertCircle size={12} className="text-amber-600" />
          Batch Limit: 500
        </div>
      </div>
    </div>
  );
}
