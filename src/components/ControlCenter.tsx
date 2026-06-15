import React from 'react';
import { 
  X, 
  Sliders, 
  Sparkles, 
  Settings2, 
  FileCheck2, 
  RotateCcw
} from 'lucide-react';

interface ControlCenterProps {
  isOpen: boolean;
  onClose: () => void;
  currentModel: string;
  setCurrentModel: (model: string) => void;
  temperature: number;
  setTemperature: (temp: number) => void;
  systemInstruction: string;
  setSystemInstruction: (instr: string) => void;
  maxTokens: number;
  setMaxTokens: (tokens: number) => void;
  theme: 'dark' | 'light';
}

const MODELS = [
  { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash (Fast)', type: 'Google' },
  { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro (Analytical)', type: 'Google' },
  { id: 'claude-3.5-sonnet', name: 'Claude 3.5 Sonnet', type: 'Anthropic' },
  { id: 'gpt-4o', name: 'GPT-4o (Standard)', type: 'OpenAI' },
];

const PRESETS = [
  {
    name: 'Balanced Assistant',
    instruction: 'You are a helpful, precise, and friendly AI assistant. Answer the user\'s queries using only the provided active documents when possible. Maintain clear citations.',
    temp: 0.7,
    maxTokens: 2048
  },
  {
    name: 'Strict Academic',
    instruction: 'You are a professional researcher. Analyze the selected text rigorously. Provide extremely factual answers with strict citation mapping. If the answer is not in the text, clearly state so.',
    temp: 0.1,
    maxTokens: 4096
  },
  {
    name: 'Creative Summarizer',
    instruction: 'You are a creative writer and analyst. Summarize document contents with an engaging, narrative tone. Expand on connections between files and offer high-level synthesis.',
    temp: 1.0,
    maxTokens: 1024
  }
];

export const ControlCenter: React.FC<ControlCenterProps> = ({
  isOpen,
  onClose,
  currentModel,
  setCurrentModel,
  temperature,
  setTemperature,
  systemInstruction,
  setSystemInstruction,
  maxTokens,
  setMaxTokens,
  theme,
}) => {
  const isDark = theme === 'dark';

  if (!isOpen) return null;

  const handleApplyPreset = (preset: typeof PRESETS[0]) => {
    setSystemInstruction(preset.instruction);
    setTemperature(preset.temp);
    setMaxTokens(preset.maxTokens);
  };

  const handleReset = () => {
    setCurrentModel('Gemini 1.5 Pro (Analytical)');
    setTemperature(0.7);
    setSystemInstruction('You are a helpful, precise, and friendly AI assistant. Answer the user\'s queries using only the provided active documents when possible. Maintain clear citations.');
    setMaxTokens(2048);
  };

  return (
    <div className={`w-80 h-full flex flex-col shrink-0 transition-all duration-300 border-l ${
      isDark 
        ? 'glass-sidebar-dark text-slate-200 border-white/5' 
        : 'glass-sidebar-light text-slate-700 border-slate-200 shadow-lg'
    }`}>
      {/* Title */}
      <div className="p-5 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-sky-500/10 border border-sky-500/20">
            <Sliders className="w-5 h-5 text-sky-400" />
          </div>
          <div>
            <h2 className="font-semibold text-lg tracking-tight">Parameters</h2>
            <p className="text-xs opacity-60">Tune model behaviors</p>
          </div>
        </div>
        <button 
          onClick={onClose}
          className={`p-1.5 rounded-lg border transition-all ${
            isDark ? 'border-slate-800 hover:bg-slate-900 text-slate-400' : 'border-slate-200 hover:bg-slate-100 text-slate-600'
          }`}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Configurations scrollable content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {/* Model Selection */}
        <div className="space-y-2.5">
          <label className="text-xs font-bold uppercase tracking-wider opacity-60 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-violet-400" />
            Model Selection
          </label>
          <div className="relative">
            <select
              value={currentModel}
              onChange={(e) => setCurrentModel(e.target.value)}
              className={`w-full px-3 py-2 text-xs rounded-xl outline-none transition-all cursor-pointer appearance-none ${
                isDark 
                  ? 'glass-input-dark text-slate-200 focus:border-violet-500 focus:ring-1 focus:ring-violet-500' 
                  : 'glass-input-light text-slate-800 focus:border-violet-500 focus:ring-1 focus:ring-violet-500'
              }`}
            >
              {MODELS.map((model) => (
                <option key={model.id} value={model.name} className={isDark ? 'bg-slate-950 text-white' : 'bg-white text-slate-800'}>
                  {model.name}
                </option>
              ))}
            </select>
            <div className="absolute right-3 top-2.5 pointer-events-none opacity-50 text-[10px]">
              ▼
            </div>
          </div>
        </div>

        {/* Presets */}
        <div className="space-y-2.5">
          <label className="text-xs font-bold uppercase tracking-wider opacity-60 flex items-center gap-1.5">
            <Settings2 className="w-3.5 h-3.5 text-sky-400" />
            System Presets
          </label>
          <div className="grid grid-cols-1 gap-2">
            {PRESETS.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleApplyPreset(p)}
                className={`p-2.5 rounded-lg border text-left text-xs transition-all ${
                  isDark 
                    ? 'bg-slate-900/30 border-slate-850 hover:bg-slate-900/70 hover:border-slate-750' 
                    : 'bg-white border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                }`}
              >
                <div className="font-semibold text-xs text-violet-400">{p.name}</div>
                <div className="text-[10px] opacity-50 line-clamp-1 mt-0.5">{p.instruction}</div>
              </button>
            ))}
          </div>
        </div>

        {/* System Instructions */}
        <div className="space-y-2.5">
          <label className="text-xs font-bold uppercase tracking-wider opacity-60 flex items-center gap-1.5">
            <FileCheck2 className="w-3.5 h-3.5 text-emerald-400" />
            System Instructions
          </label>
          <textarea
            value={systemInstruction}
            onChange={(e) => setSystemInstruction(e.target.value)}
            rows={5}
            className={`w-full px-3 py-2 text-xs rounded-xl outline-none resize-none transition-all leading-normal ${
              isDark 
                ? 'glass-input-dark text-slate-200 focus:border-violet-500 focus:ring-1 focus:ring-violet-500' 
                : 'glass-input-light text-slate-800 focus:border-violet-500 focus:ring-1 focus:ring-violet-500'
            }`}
          />
        </div>

        {/* Temperature */}
        <div className="space-y-2.5">
          <div className="flex justify-between items-center text-xs">
            <label className="font-bold uppercase tracking-wider opacity-60 flex items-center gap-1.5">
              Temperature
            </label>
            <span className="font-mono font-bold text-violet-400">{temperature.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min="0.0"
            max="1.5"
            step="0.1"
            value={temperature}
            onChange={(e) => setTemperature(parseFloat(e.target.value))}
            className="w-full h-1 bg-violet-600/20 rounded-lg appearance-none cursor-pointer accent-violet-600"
          />
          <div className="flex justify-between items-center text-[9px] opacity-40 font-medium">
            <span>Precise (0.0)</span>
            <span>Creative (1.5)</span>
          </div>
        </div>

        {/* Max Tokens */}
        <div className="space-y-2.5">
          <div className="flex justify-between items-center text-xs">
            <label className="font-bold uppercase tracking-wider opacity-60">
              Max Response Size
            </label>
            <span className="font-mono font-bold text-sky-400">{maxTokens} tokens</span>
          </div>
          <input
            type="range"
            min="256"
            max="4096"
            step="256"
            value={maxTokens}
            onChange={(e) => setMaxTokens(parseInt(e.target.value))}
            className="w-full h-1 bg-sky-600/20 rounded-lg appearance-none cursor-pointer accent-sky-500"
          />
          <div className="flex justify-between items-center text-[9px] opacity-40 font-medium">
            <span>256</span>
            <span>4096</span>
          </div>
        </div>
      </div>

      {/* Reset Panel */}
      <div className={`p-4 border-t ${isDark ? 'border-white/5 bg-slate-950/40' : 'border-slate-200 bg-slate-50/50'}`}>
        <button
          onClick={handleReset}
          className={`w-full py-2 px-3 border rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
            isDark 
              ? 'border-slate-800 text-slate-350 hover:bg-slate-900 hover:text-white' 
              : 'border-slate-250 text-slate-650 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Parameters
        </button>
      </div>
    </div>
  );
};
export default ControlCenter;
