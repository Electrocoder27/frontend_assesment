import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Sparkles, 
  Trash2, 
  Moon, 
  Sun, 
  Settings, 
  Menu, 
  Copy, 
  Check, 
  ThumbsUp, 
  ThumbsDown, 
  X, 
  MessageSquareOff
} from 'lucide-react';
import type { Message, Citation, Document } from '../mockData';

interface ChatArenaProps {
  messages: Message[];
  activeDocIds: string[];
  documents: Document[];
  currentModel: string;
  onSendMessage: (text: string) => void;
  onClearChat: () => void;
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
  toggleSidebar: () => void;
  toggleSettings: () => void;
  isSidebarOpen: boolean;
  isStreaming: boolean;
}

export const ChatArena: React.FC<ChatArenaProps> = ({
  messages,
  activeDocIds,
  documents,
  currentModel,
  onSendMessage,
  onClearChat,
  theme,
  setTheme,
  toggleSidebar,
  toggleSettings,
  isSidebarOpen,
  isStreaming,
}) => {
  const [inputText, setInputText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [likedIds, setLikedIds] = useState<Record<string, 'like' | 'dislike'>>({});
  const [activeCitationPopup, setActiveCitationPopup] = useState<{ citation: Citation; x: number; y: number } | null>(null);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const citationRef = useRef<HTMLDivElement>(null);

  const isDark = theme === 'dark';

  const activeDocs = documents.filter((d) => activeDocIds.includes(d.id));

  // Auto scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [inputText]);

  // Handle outside click for citation popover
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (activeCitationPopup && citationRef.current && !citationRef.current.contains(event.target as Node)) {
        setActiveCitationPopup(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [activeCitationPopup]);

  const handleSend = () => {
    if (!inputText.trim() || isStreaming) return;
    onSendMessage(inputText);
    setInputText('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleLike = (id: string, type: 'like' | 'dislike') => {
    setLikedIds(prev => ({
      ...prev,
      [id]: prev[id] === type ? undefined : type as any
    }));
  };

  const selectSuggestion = (text: string) => {
    if (isStreaming) return;
    onSendMessage(text);
  };

  // Simple parser to extract citation links and render markdown styles
  const renderMessageText = (text: string, citations: Citation[] = []) => {
    // 1. Process code blocks
    const parts = text.split(/(```[\s\S]*?```)/g);
    
    return parts.map((part, index) => {
      if (part.startsWith('```')) {
        // Extract language and code
        const match = part.match(/```(\w*)\n([\s\S]*?)```/);
        const lang = match ? match[1] : '';
        const code = match ? match[2] : part.slice(3, -3);
        
        return (
          <div key={index} className="my-3 font-mono text-xs overflow-hidden rounded-lg border border-white/5">
            {lang && (
              <div className="bg-slate-900 px-4 py-1.5 text-[10px] text-slate-400 font-semibold uppercase flex justify-between items-center border-b border-white/5">
                <span>{lang}</span>
                <button 
                  onClick={() => handleCopy(`code-${index}`, code)}
                  className="hover:text-white transition-colors flex items-center gap-1"
                >
                  {copiedId === `code-${index}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  {copiedId === `code-${index}` ? 'Copied' : 'Copy'}
                </button>
              </div>
            )}
            <pre className="m-0 p-4 overflow-x-auto bg-black/45 leading-relaxed text-slate-200">
              <code>{code}</code>
            </pre>
          </div>
        );
      }

      // 2. Render bullet points, bolding and citations inline
      const lines = part.split('\n');
      return lines.map((line, lineIdx) => {
        // Check if list item
        const isListItem = line.trim().startsWith('* ') || line.trim().startsWith('- ');
        if (isListItem) {
          line = line.trim().substring(2);
        }

        // Process bolding **text**
        const boldParts = line.split(/(\*\*.*?\*\*)/g);
        let parsedLine: React.ReactNode[] = boldParts.map((bPart, bIdx) => {
          if (bPart.startsWith('**') && bPart.endsWith('**')) {
            return <strong key={bIdx} className="font-bold text-violet-400 dark:text-violet-300">{bPart.slice(2, -2)}</strong>;
          }
          
          // Process inline citations [Doc X, p. Y] or [Doc X]
          const citationParts = bPart.split(/(\[Doc \d+(?:,\s*p\.\s*\d+)?\])/g);
          return citationParts.map((cPart, cIdx) => {
            if (cPart.startsWith('[Doc') && cPart.endsWith(']')) {
              // Find matching citation
              const docNum = cPart.match(/\d+/)?.[0];
              const docId = `doc-${docNum}`;
              const citation = citations.find(c => c.documentId === docId);

              if (citation) {
                return (
                  <span 
                    key={cIdx} 
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      setActiveCitationPopup({
                        citation,
                        x: rect.left + window.scrollX,
                        y: rect.top + window.scrollY - 10
                      });
                    }}
                    className="inline-flex items-center mx-0.5 px-1.5 py-0.5 text-[10px] font-bold bg-violet-500/20 text-violet-400 border border-violet-500/35 rounded cursor-pointer hover:bg-violet-500/35 hover:scale-105 transition-all select-none"
                    title="View source excerpt"
                  >
                    {cPart}
                  </span>
                );
              }
            }
            return cPart;
          });
        });

        if (isListItem) {
          return (
            <li key={lineIdx} className="ml-5 list-disc leading-relaxed text-sm mb-1.5">
              <span>{parsedLine}</span>
            </li>
          );
        }

        return (
          <p key={lineIdx} className="leading-relaxed text-sm min-h-[1.25rem] mb-2">
            {parsedLine}
          </p>
        );
      });
    });
  };

  const suggestions = [
    {
      title: "Finance & Revenue",
      desc: "Summarize Q2 revenue, profit metrics and operating margins.",
      prompt: "Analyze revenue & profit growth in Q2",
      icon: "📈"
    },
    {
      title: "API Authentication",
      desc: "Extract auth tokens, endpoint URLs and rate limit details.",
      prompt: "Show auth headers & endpoints from the API spec",
      icon: "🔑"
    },
    {
      title: "Product Specs",
      desc: "What are the core MVP features and target launch timeline?",
      prompt: "What are the core MVP features and launch timeline?",
      icon: "🚀"
    },
    {
      title: "User Feedback",
      desc: "Highlight key customer complaints and satisfaction scores.",
      prompt: "Summarize main customer feedback complaints",
      icon: "💬"
    }
  ];

  return (
    <div className={`flex-1 h-full flex flex-col relative overflow-hidden transition-colors duration-300 ${
      isDark ? 'bg-[#0b0c10] text-slate-100' : 'bg-slate-50 text-slate-800'
    }`}>
      {/* Header Panel */}
      <header className={`px-6 py-4 flex items-center justify-between border-b ${
        isDark ? 'border-white/5 bg-slate-950/20 backdrop-blur-md' : 'border-slate-200 bg-white shadow-sm'
      }`}>
        <div className="flex items-center gap-3">
          {!isSidebarOpen && (
            <button
              onClick={toggleSidebar}
              className={`p-2 rounded-lg border transition-all ${
                isDark ? 'border-slate-800 hover:bg-slate-900 text-slate-300' : 'border-slate-200 hover:bg-slate-100 text-slate-600'
              }`}
              title="Expand sidebar"
            >
              <Menu className="w-4 h-4" />
            </button>
          )}
          <div>
            <h1 className="font-bold text-base tracking-tight flex items-center gap-2">
              Multi-Source Assistant
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                isDark ? 'bg-violet-500/10 text-violet-400 border border-violet-500/20' : 'bg-violet-100 text-violet-700'
              }`}>
                PROTOTYPE
              </span>
            </h1>
            
            {/* Active documents pills */}
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-[10px] opacity-50">Querying:</span>
              {activeDocs.length === 0 ? (
                <span className="text-[10px] text-amber-500 font-semibold animate-pulse">No documents active</span>
              ) : (
                <div className="flex gap-1 overflow-x-auto max-w-[280px] sm:max-w-[450px] no-scrollbar">
                  {activeDocs.slice(0, 3).map(doc => (
                    <span key={doc.id} className={`text-[9px] font-medium px-1.5 py-0.2 rounded border ${
                      isDark ? 'bg-slate-900 border-slate-800 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-600'
                    } truncate max-w-[120px]`}>
                      {doc.name}
                    </span>
                  ))}
                  {activeDocs.length > 3 && (
                    <span className={`text-[9px] font-medium px-1.5 py-0.2 rounded border ${
                      isDark ? 'bg-slate-900 border-slate-850 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-600'
                    }`}>
                      +{activeDocs.length - 3} more
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Global Controls */}
        <div className="flex items-center gap-2">
          {/* Active Model Indicator */}
          <div className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold ${
            isDark ? 'bg-slate-900/40 border-slate-800 text-violet-400' : 'bg-slate-50 border-slate-200 text-violet-700'
          }`}>
            <Sparkles className="w-3.5 h-3.5" />
            <span>{currentModel}</span>
          </div>

          {/* Theme Switcher */}
          <button
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
            className={`p-2 rounded-lg border transition-all ${
              isDark ? 'border-slate-800 hover:bg-slate-900 text-amber-400' : 'border-slate-200 hover:bg-slate-100 text-slate-600'
            }`}
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Clear Conversations */}
          <button
            onClick={onClearChat}
            className={`p-2 rounded-lg border transition-all ${
              isDark ? 'border-slate-800 hover:bg-red-950/20 hover:border-red-900/30 text-slate-400 hover:text-red-400' : 'border-slate-200 hover:bg-red-50 text-slate-600 hover:text-red-600'
            }`}
            title="Clear Chat History"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          {/* Settings Trigger */}
          <button
            onClick={toggleSettings}
            className={`p-2 rounded-lg border transition-all ${
              isDark ? 'border-slate-800 hover:bg-slate-900 text-slate-300' : 'border-slate-200 hover:bg-slate-100 text-slate-600'
            }`}
            title="Configure model parameters"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Messages scroll container */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.length === 0 ? (
          /* Empty landing state */
          <div className="max-w-3xl mx-auto h-full flex flex-col justify-center items-center py-10 px-4 animate-fade-in-up">
            <div className="relative mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-violet-600 to-sky-400 p-[1.5px] shadow-lg">
                <div className={`w-full h-full rounded-2xl flex items-center justify-center ${
                  isDark ? 'bg-slate-950' : 'bg-white'
                }`}>
                  <Sparkles className="w-8 h-8 text-transparent bg-clip-text bg-gradient-to-tr from-violet-400 to-sky-400" />
                </div>
              </div>
              <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-950 flex items-center justify-center text-[10px] text-white font-bold">
                ✓
              </div>
            </div>

            <h2 className="text-3xl font-extrabold text-center tracking-tight mb-2">
              How can I assist you <span className="gradient-text-neon font-display">today?</span>
            </h2>
            <p className="text-sm opacity-60 text-center max-w-lg mb-10 leading-relaxed">
              Upload spreadsheets, docs, PDFs or URL links in the left sidebar, select active sources, and ask complex cross-document questions.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
              {suggestions.map((sug, idx) => (
                <button
                  key={idx}
                  onClick={() => selectSuggestion(sug.prompt)}
                  className={`p-4 rounded-xl border text-left transition-all duration-200 group relative hover:-translate-y-0.5 ${
                    isDark 
                      ? 'bg-slate-900/30 border-slate-800/80 hover:bg-slate-900/60 hover:border-slate-700 hover:shadow-lg' 
                      : 'bg-white border-slate-200 hover:bg-slate-50 hover:border-slate-350 hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-xl mt-0.5">{sug.icon}</span>
                    <div>
                      <h3 className="font-bold text-xs group-hover:text-violet-400 transition-colors">
                        {sug.title}
                      </h3>
                      <p className="text-[11px] opacity-50 mt-1 leading-normal">
                        {sug.desc}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Conversation feed */
          <div className="max-w-4xl mx-auto space-y-6">
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              
              return (
                <div 
                  key={msg.id}
                  className={`flex gap-4 animate-fade-in-up ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {/* Assistant Icon */}
                  {!isUser && (
                    <div className="shrink-0 w-8 h-8 rounded-lg bg-gradient-to-tr from-violet-600 to-sky-400 p-[1px] shadow-sm">
                      <div className={`w-full h-full rounded-lg flex items-center justify-center ${
                        isDark ? 'bg-slate-950' : 'bg-white'
                      }`}>
                        <Sparkles className="w-4 h-4 text-violet-400" />
                      </div>
                    </div>
                  )}

                  {/* Message Bubble Container */}
                  <div className={`max-w-[85%] flex flex-col group ${isUser ? 'items-end' : 'items-start'}`}>
                    <div className={`px-4.5 py-3 rounded-2xl ${
                      isUser 
                        ? 'bg-gradient-to-tr from-violet-600 to-indigo-600 text-white shadow-md rounded-tr-sm' 
                        : isDark
                          ? 'glass-card-dark rounded-tl-sm text-slate-200'
                          : 'glass-card-light rounded-tl-sm text-slate-800'
                    }`}>
                      {/* Message Content */}
                      <div className="space-y-1">
                        {isUser ? (
                          <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                        ) : (
                          renderMessageText(msg.text, msg.citations)
                        )}
                      </div>
                    </div>

                    {/* Meta info & actions */}
                    <div className="flex items-center gap-3 mt-1.5 px-1 text-[10px] opacity-40 group-hover:opacity-80 transition-opacity">
                      <span>{msg.timestamp}</span>
                      {!isUser && msg.modelUsed && (
                        <>
                          <span>•</span>
                          <span>via {msg.modelUsed}</span>
                        </>
                      )}
                      
                      {/* Action buttons (Assistant only) */}
                      {!isUser && !msg.isStreaming && (
                        <div className="flex items-center gap-2 ml-2">
                          <button
                            onClick={() => handleCopy(msg.id, msg.text)}
                            className="hover:text-violet-400 transition-colors"
                            title="Copy message content"
                          >
                            {copiedId === msg.id ? (
                              <span className="text-emerald-400 font-semibold flex items-center gap-0.5">
                                <Check className="w-3 h-3" /> Copied
                              </span>
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                          <span>•</span>
                          <button
                            onClick={() => handleLike(msg.id, 'like')}
                            className={`transition-colors ${
                              likedIds[msg.id] === 'like' ? 'text-emerald-400 opacity-100 font-bold scale-110' : 'hover:text-emerald-400'
                            }`}
                            title="Helpful response"
                          >
                            <ThumbsUp className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleLike(msg.id, 'dislike')}
                            className={`transition-colors ${
                              likedIds[msg.id] === 'dislike' ? 'text-rose-400 opacity-100 font-bold scale-110' : 'hover:text-rose-400'
                            }`}
                            title="Unhelpful response"
                          >
                            <ThumbsDown className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Dynamic streaming indicator */}
            {isStreaming && (
              <div className="flex gap-4 justify-start">
                <div className="shrink-0 w-8 h-8 rounded-lg bg-gradient-to-tr from-violet-600 to-sky-400 p-[1px] animate-pulse">
                  <div className={`w-full h-full rounded-lg flex items-center justify-center ${
                    isDark ? 'bg-slate-950' : 'bg-white'
                  }`}>
                    <Sparkles className="w-4 h-4 text-violet-400" />
                  </div>
                </div>
                <div className={`max-w-[85%] px-4.5 py-3.5 rounded-2xl rounded-tl-sm ${
                  isDark ? 'glass-card-dark' : 'glass-card-light'
                }`}>
                  <div className="flex gap-1.5 items-center py-1.5 px-1">
                    <span className="w-2 h-2 rounded-full bg-violet-400 animate-bounce [animation-delay:-0.3s]"></span>
                    <span className="w-2 h-2 rounded-full bg-violet-400 animate-bounce [animation-delay:-0.15s]"></span>
                    <span className="w-2 h-2 rounded-full bg-violet-400 animate-bounce"></span>
                  </div>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>
        )}
      </div>

      {/* Floating Citation Popover Overlay */}
      {activeCitationPopup && (
        <div 
          ref={citationRef}
          className={`absolute z-50 w-72 p-4 rounded-xl border shadow-xl animate-fade-in-up transition-colors duration-200 ${
            isDark 
              ? 'bg-slate-900/95 border-slate-700/80 text-slate-100 backdrop-blur-lg' 
              : 'bg-white/95 border-slate-200/90 text-slate-800 backdrop-blur-lg shadow-2xl'
          }`}
          style={{
            left: `${Math.min(activeCitationPopup.x, window.innerWidth - 300)}px`,
            top: `${Math.max(activeCitationPopup.y - 120, 20)}px`
          }}
        >
          <div className="flex justify-between items-start mb-2 border-b border-white/5 pb-1.5">
            <span className="text-[10px] font-bold text-violet-400 truncate max-w-[80%] uppercase tracking-wide">
              {activeCitationPopup.citation.documentName}
            </span>
            <button 
              onClick={() => setActiveCitationPopup(null)}
              className="p-0.5 rounded hover:bg-white/10 opacity-60 hover:opacity-100 transition-all"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-xs italic leading-relaxed opacity-90 select-text">
            "{activeCitationPopup.citation.snippet}"
          </p>
          {activeCitationPopup.citation.page && (
            <div className="flex justify-between items-center mt-3 text-[9px] opacity-40 font-semibold">
              <span>PAGE {activeCitationPopup.citation.page}</span>
              <span className="flex items-center gap-0.5">Verified source <Check className="w-3 h-3 text-emerald-400" /></span>
            </div>
          )}
        </div>
      )}

      {/* Bottom Input Area */}
      <footer className={`p-4 border-t ${
        isDark ? 'border-white/5 bg-slate-950/20' : 'border-slate-200 bg-white shadow-inner'
      }`}>
        <div className="max-w-4xl mx-auto flex flex-col gap-2">
          {/* Active indicator warnings */}
          {activeDocIds.length === 0 && (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded bg-amber-500/10 border border-amber-500/25 text-amber-500 text-[10px] font-semibold animate-pulse">
              <MessageSquareOff className="w-3.5 h-3.5" />
              <span>Warning: No document sources selected. Responses will rely on general knowledge base.</span>
            </div>
          )}

          {/* Form input controls */}
          <div className={`relative rounded-2xl border transition-all ${
            isDark 
              ? 'glass-card-dark focus-within:border-violet-500 focus-within:ring-1 focus-within:ring-violet-500' 
              : 'glass-card-light shadow-sm focus-within:border-violet-500 focus-within:ring-1 focus-within:ring-violet-500'
          }`}>
            <textarea
              ref={textareaRef}
              rows={1}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question about the active documents... (e.g., 'What is Q2 revenue?')"
              className="w-full pl-4 pr-12 py-3 bg-transparent resize-none outline-none text-sm leading-relaxed max-h-[180px] min-h-[44px] block"
              disabled={isStreaming}
            />

            {/* Submit button */}
            <div className="absolute right-2 bottom-1.5">
              <button
                onClick={handleSend}
                disabled={!inputText.trim() || isStreaming}
                className={`p-2 rounded-xl transition-all duration-200 flex items-center justify-center ${
                  inputText.trim() && !isStreaming
                    ? 'bg-violet-600 hover:bg-violet-500 text-white shadow-md'
                    : 'bg-slate-400/10 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          <div className="flex justify-between items-center text-[10px] opacity-40 px-1 font-medium">
            <span>Press Enter to send, Shift+Enter for new line</span>
            <span>Simulated Context Engine v1.0</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
export default ChatArena;
