import React, { useState, useRef } from 'react';
import { 
  FolderOpen, 
  Upload, 
  Link2, 
  FileText, 
  Trash2, 
  CheckSquare, 
  Square, 
  FileSpreadsheet, 
  File, 
  RefreshCw, 
  AlertCircle 
} from 'lucide-react';
import type { Document } from '../mockData';

interface DocumentSidebarProps {
  documents: Document[];
  activeDocIds: string[];
  toggleDocSelect: (id: string) => void;
  toggleSelectAll: () => void;
  onAddDocument: (doc: Document) => void;
  onDeleteDocument: (id: string) => void;
  theme: 'dark' | 'light';
  isOpen: boolean;
}

export const DocumentSidebar: React.FC<DocumentSidebarProps> = ({
  documents,
  activeDocIds,
  toggleDocSelect,
  toggleSelectAll,
  onAddDocument,
  onDeleteDocument,
  theme,
  isOpen
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isDark = theme === 'dark';

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Simulates uploading and parsing a file
  const processNewFile = (name: string, sizeBytes: number) => {
    const sizeStr = sizeBytes > 1024 * 1024 
      ? (sizeBytes / (1024 * 1024)).toFixed(1) + ' MB'
      : (sizeBytes / 1024).toFixed(0) + ' KB';
    
    const extension = name.split('.').pop()?.toLowerCase();
    let type: Document['type'] = 'txt';
    if (extension === 'pdf') type = 'pdf';
    else if (['doc', 'docx'].includes(extension || '')) type = 'doc';
    else if (['csv', 'xls', 'xlsx'].includes(extension || '')) type = 'csv';

    const newId = 'doc-' + Date.now();
    const newDoc: Document = {
      id: newId,
      name,
      size: sizeStr,
      type,
      status: 'parsing',
      pagesCount: type === 'pdf' ? Math.floor(Math.random() * 10) + 1 : undefined,
      uploadedAt: 'Just now',
    };

    onAddDocument(newDoc);

    // Simulate completion of parsing
    setTimeout(() => {
      onAddDocument({
        ...newDoc,
        status: 'ready'
      });
    }, 3000);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      processNewFile(file.name, file.size);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      processNewFile(file.name, file.size);
    }
  };

  const handleAddUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;

    const cleanUrl = urlInput.trim();
    const name = cleanUrl.replace(/https?:\/\/(www\.)?/, '').slice(0, 30) + (cleanUrl.length > 30 ? '...' : '');
    
    const newId = 'doc-' + Date.now();
    const newDoc: Document = {
      id: newId,
      name,
      size: '15 KB',
      type: 'link',
      status: 'parsing',
      uploadedAt: 'Just now',
      sourceUrl: cleanUrl,
    };

    onAddDocument(newDoc);
    setUrlInput('');
    setShowUrlInput(false);

    // Simulate link crawler
    setTimeout(() => {
      onAddDocument({
        ...newDoc,
        status: Math.random() > 0.08 ? 'ready' : 'error' // 8% chance of simulation fail
      });
    }, 2500);
  };

  const getDocIcon = (type: Document['type']) => {
    switch (type) {
      case 'pdf':
        return <FileText className="w-4 h-4 text-red-500" />;
      case 'doc':
        return <File className="w-4 h-4 text-blue-500" />;
      case 'csv':
        return <FileSpreadsheet className="w-4 h-4 text-emerald-500" />;
      case 'link':
        return <Link2 className="w-4 h-4 text-amber-500" />;
      default:
        return <FileText className="w-4 h-4 text-slate-400" />;
    }
  };

  const allSelected = documents.length > 0 && activeDocIds.length === documents.length;
  const totalSizeMB = documents.reduce((acc, doc) => {
    const num = parseFloat(doc.size);
    return acc + (doc.size.includes('KB') ? num / 1024 : num);
  }, 0);
  const sizePercentage = Math.min((totalSizeMB / 25) * 100, 100); // 25MB simulated capacity limit

  if (!isOpen) return null;

  return (
    <div className={`w-80 h-full flex flex-col shrink-0 transition-all duration-300 ${
      isDark ? 'glass-sidebar-dark text-slate-200' : 'glass-sidebar-light text-slate-700'
    }`}>
      {/* Sidebar Header */}
      <div className="p-5 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-violet-600/10 border border-violet-500/20">
            <FolderOpen className="w-5 h-5 text-violet-400" />
          </div>
          <div>
            <h2 className="font-semibold text-lg tracking-tight">Source Hub</h2>
            <p className="text-xs opacity-60">Manage your documents</p>
          </div>
        </div>
      </div>

      {/* Upload & Url Area */}
      <div className="p-4 flex flex-col gap-3">
        {/* File drop zone */}
        <div 
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all duration-200 group ${
            dragActive 
              ? 'border-violet-500 bg-violet-500/10' 
              : isDark 
                ? 'border-slate-800 bg-slate-900/40 hover:border-slate-700 hover:bg-slate-900/70' 
                : 'border-slate-200 bg-slate-50 hover:border-slate-300 hover:bg-slate-100/60'
          }`}
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
            accept=".pdf,.doc,.docx,.txt,.csv"
          />
          <Upload className={`w-8 h-8 mx-auto mb-2 transition-transform duration-300 group-hover:-translate-y-1 ${
            dragActive ? 'text-violet-400' : 'text-slate-400'
          }`} />
          <p className="text-sm font-medium">Drag & drop files here</p>
          <p className="text-xs opacity-50 mt-1">Supports PDF, DOCX, TXT, CSV up to 10MB</p>
        </div>

        {/* Add Link Section */}
        {showUrlInput ? (
          <form onSubmit={handleAddUrl} className="flex gap-2">
            <input
              type="url"
              placeholder="https://example.com/article"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              className={`flex-1 px-3 py-1.5 text-xs rounded-lg outline-none transition-all ${
                isDark 
                  ? 'glass-input-dark text-slate-100 focus:border-violet-500 focus:ring-1 focus:ring-violet-500' 
                  : 'glass-input-light text-slate-800 focus:border-violet-500 focus:ring-1 focus:ring-violet-500'
              }`}
              required
            />
            <button 
              type="submit" 
              className="px-3 py-1.5 text-xs font-semibold text-white bg-violet-600 rounded-lg hover:bg-violet-500 transition-colors"
            >
              Add
            </button>
            <button 
              type="button" 
              onClick={() => setShowUrlInput(false)}
              className={`px-2 py-1.5 text-xs rounded-lg transition-colors ${
                isDark ? 'bg-slate-800 hover:bg-slate-700' : 'bg-slate-200 hover:bg-slate-300'
              }`}
            >
              Cancel
            </button>
          </form>
        ) : (
          <button
            onClick={() => setShowUrlInput(true)}
            className={`w-full py-2 px-3 border border-dashed rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-all ${
              isDark 
                ? 'border-slate-800 text-slate-300 hover:bg-slate-900/50 hover:text-white' 
                : 'border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Link2 className="w-3.5 h-3.5" />
            Connect Web Page / URL
          </button>
        )}
      </div>

      {/* Controls: Select All / Deselect All */}
      <div className="px-4 py-2 border-t border-b border-white/5 flex items-center justify-between text-xs opacity-80">
        <button 
          onClick={toggleSelectAll} 
          className="flex items-center gap-1.5 hover:text-violet-400 font-medium transition-colors"
        >
          {allSelected ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
          {allSelected ? 'Deselect All' : 'Select All'}
        </button>
        <span>
          {activeDocIds.length} of {documents.length} Active
        </span>
      </div>

      {/* Document Library List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
        {documents.length === 0 ? (
          <div className="h-40 flex flex-col items-center justify-center text-center opacity-40">
            <File className="w-8 h-8 mb-2" />
            <p className="text-xs">No documents uploaded yet</p>
          </div>
        ) : (
          documents.map((doc) => {
            const isActive = activeDocIds.includes(doc.id);
            const isParsing = doc.status === 'parsing';
            const isError = doc.status === 'error';

            return (
              <div 
                key={doc.id}
                onClick={() => doc.status === 'ready' && toggleDocSelect(doc.id)}
                className={`group flex items-start gap-3 p-3 rounded-xl border text-left cursor-pointer transition-all duration-200 ${
                  isParsing ? 'opacity-70 pointer-events-none' : ''
                } ${
                  isActive 
                    ? isDark 
                      ? 'bg-violet-950/20 border-violet-500/40 neon-glow-violet' 
                      : 'bg-violet-50/50 border-violet-500/30'
                    : isDark 
                      ? 'bg-slate-900/30 border-slate-800/80 hover:bg-slate-900/60 hover:border-slate-700' 
                      : 'bg-white border-slate-200/80 hover:bg-slate-50 hover:border-slate-300'
                }`}
              >
                {/* Select Checkbox / State indicator */}
                <div className="mt-0.5" onClick={(e) => e.stopPropagation()}>
                  {isParsing ? (
                    <RefreshCw className="w-4 h-4 text-violet-400 animate-spin" />
                  ) : isError ? (
                    <AlertCircle className="w-4 h-4 text-rose-500" />
                  ) : (
                    <button
                      onClick={() => toggleDocSelect(doc.id)}
                      className={`rounded transition-colors ${
                        isActive ? 'text-violet-500' : 'text-slate-400 hover:text-slate-500'
                      }`}
                    >
                      {isActive ? (
                        <CheckSquare className="w-4.5 h-4.5 fill-violet-500/10" />
                      ) : (
                        <Square className="w-4.5 h-4.5" />
                      )}
                    </button>
                  )}
                </div>

                {/* File Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    {getDocIcon(doc.type)}
                    <span className="font-semibold text-xs truncate block" title={doc.name}>
                      {doc.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-[10px] opacity-50">
                    <span>{doc.size}</span>
                    {doc.pagesCount && (
                      <>
                        <span>•</span>
                        <span>{doc.pagesCount} pages</span>
                      </>
                    )}
                    <span>•</span>
                    <span>{doc.uploadedAt}</span>
                  </div>
                </div>

                {/* Actions: Delete */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteDocument(doc.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-500/10 text-slate-400 hover:text-red-500 transition-all"
                  title="Remove document"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Bottom stats / indicator */}
      <div className={`p-4 border-t ${isDark ? 'border-white/5 bg-slate-950/40' : 'border-slate-200/50 bg-slate-50/50'}`}>
        <div className="flex justify-between items-center text-[10px] font-semibold opacity-70 mb-1.5">
          <span>WORKSPACE STORAGE</span>
          <span>{totalSizeMB.toFixed(2)} MB / 25 MB</span>
        </div>
        <div className={`w-full h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-slate-900' : 'bg-slate-200'}`}>
          <div 
            className={`h-full rounded-full transition-all duration-500 ${
              sizePercentage > 80 
                ? 'bg-rose-500' 
                : sizePercentage > 50 
                  ? 'bg-amber-500' 
                  : 'bg-violet-500'
            }`} 
            style={{ width: `${sizePercentage}%` }} 
          />
        </div>
      </div>
    </div>
  );
};
export default DocumentSidebar;
