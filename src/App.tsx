import { useState, useEffect } from 'react';
import { DocumentSidebar } from './components/DocumentSidebar';
import { ChatArena } from './components/ChatArena';
import { ControlCenter } from './components/ControlCenter';
import { INITIAL_DOCUMENTS, simulateResponse } from './mockData';
import type { Document, Message } from './mockData';

function App() {
  const [documents, setDocuments] = useState<Document[]>(INITIAL_DOCUMENTS);
  const [activeDocIds, setActiveDocIds] = useState<string[]>(INITIAL_DOCUMENTS.map(d => d.id));
  const [messages, setMessages] = useState<Message[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Model parameters
  const [currentModel, setCurrentModel] = useState('Gemini 1.5 Pro (Analytical)');
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(2048);
  const [systemInstruction, setSystemInstruction] = useState(
    "You are a helpful, precise, and friendly AI assistant. Answer the user's queries using only the provided active documents when possible. Maintain clear citations."
  );
  
  // Streaming state
  const [isStreaming, setIsStreaming] = useState(false);

  // Apply theme class to document element
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }
  }, [theme]);

  const toggleDocSelect = (id: string) => {
    setActiveDocIds((prev) =>
      prev.includes(id) ? prev.filter((dId) => dId !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (activeDocIds.length === documents.filter(d => d.status === 'ready').length) {
      setActiveDocIds([]);
    } else {
      setActiveDocIds(documents.filter(d => d.status === 'ready').map((d) => d.id));
    }
  };

  const handleAddDocument = (newDoc: Document) => {
    setDocuments((prev) => {
      const exists = prev.some((d) => d.id === newDoc.id);
      if (exists) {
        // Update document status
        const updated = prev.map((d) => d.id === newDoc.id ? newDoc : d);
        
        // If it transitioned to ready, auto-select it
        if (newDoc.status === 'ready') {
          setActiveDocIds((active) => [...new Set([...active, newDoc.id])]);
        }
        return updated;
      }
      return [newDoc, ...prev];
    });
  };

  const handleDeleteDocument = (id: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    setActiveDocIds((prev) => prev.filter((dId) => dId !== id));
  };

  const handleClearChat = () => {
    setMessages([]);
  };

  const handleSendMessage = (text: string) => {
    if (isStreaming) return;

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMessage: Message = {
      id: 'msg-user-' + Date.now(),
      sender: 'user',
      text,
      timestamp,
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsStreaming(true);

    const assistantMsgId = 'msg-assistant-' + Date.now();
    let responseText = '';

    // Initialize assistant streaming message
    setMessages((prev) => [
      ...prev,
      {
        id: assistantMsgId,
        sender: 'assistant',
        text: '',
        timestamp,
        isStreaming: true,
        modelUsed: currentModel,
      },
    ]);

    // Fire simulated LLM call
    simulateResponse(
      text,
      activeDocIds,
      (chunk) => {
        responseText += chunk;
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMsgId
              ? { ...msg, text: responseText }
              : msg
          )
        );
      },
      (citations) => {
        setIsStreaming(false);
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMsgId
              ? { ...msg, text: responseText, citations, isStreaming: false }
              : msg
          )
        );
      }
    );
  };

  return (
    <div className={`w-screen h-screen flex overflow-hidden transition-colors duration-300 ${
      theme === 'dark' ? 'bg-[#09090b]' : 'bg-slate-50'
    }`}>
      {/* Background ambient lighting blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-violet-600/10 rounded-full blur-[120px] pointer-events-none animate-pulse-glow" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-sky-500/10 rounded-full blur-[120px] pointer-events-none animate-pulse-glow [animation-delay:4s]" />

      {/* Sidebar: Document library */}
      <DocumentSidebar
        documents={documents}
        activeDocIds={activeDocIds}
        toggleDocSelect={toggleDocSelect}
        toggleSelectAll={toggleSelectAll}
        onAddDocument={handleAddDocument}
        onDeleteDocument={handleDeleteDocument}
        theme={theme}
        isOpen={isSidebarOpen}
      />

      {/* Main chat arena */}
      <ChatArena
        messages={messages}
        activeDocIds={activeDocIds}
        documents={documents}
        currentModel={currentModel}
        onSendMessage={handleSendMessage}
        onClearChat={handleClearChat}
        theme={theme}
        setTheme={setTheme}
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        toggleSettings={() => setIsSettingsOpen(!isSettingsOpen)}
        isSidebarOpen={isSidebarOpen}
        isStreaming={isStreaming}
      />

      {/* Settings control panel */}
      <ControlCenter
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        currentModel={currentModel}
        setCurrentModel={setCurrentModel}
        temperature={temperature}
        setTemperature={setTemperature}
        systemInstruction={systemInstruction}
        setSystemInstruction={setSystemInstruction}
        maxTokens={maxTokens}
        setMaxTokens={setMaxTokens}
        theme={theme}
      />
    </div>
  );
}

export default App;