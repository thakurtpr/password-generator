import React, { useState, useEffect, useCallback, useRef } from 'react';
import { PasswordConfig, GeneratorMode, PasswordHistoryItem, AiState } from './types';
import { generateLocalPassword, calculateStrength } from './utils/passwordUtils';
import { generateThematicPassword } from './services/geminiService';
import Toggle from './components/Toggle';
import PasswordStrengthMeter from './components/PasswordStrengthMeter';
import HistoryPanel from './components/HistoryPanel';

const App: React.FC = () => {
  const [password, setPassword] = useState('');
  const [config, setConfig] = useState<PasswordConfig>({
    length: 16, // Default strong length
    includeUppercase: true,
    includeLowercase: true,
    includeNumbers: true,
    includeSymbols: true,
  });
  
  const [mode, setMode] = useState<GeneratorMode>(GeneratorMode.STANDARD);
  const [aiTopic, setAiTopic] = useState('');
  const [aiState, setAiState] = useState<AiState>(AiState.IDLE);
  const [aiExplanation, setAiExplanation] = useState('');
  
  const [history, setHistory] = useState<PasswordHistoryItem[]>([]);
  const [copied, setCopied] = useState(false);

  // Strength calculation
  const strengthScore = calculateStrength(password);

  const generate = useCallback(async () => {
    if (mode === GeneratorMode.STANDARD) {
      // Ensure at least one option is selected
      if (!config.includeLowercase && !config.includeUppercase && !config.includeNumbers && !config.includeSymbols) {
        setPassword('');
        return;
      }
      const newPass = generateLocalPassword(
        config.length,
        config.includeUppercase,
        config.includeLowercase,
        config.includeNumbers,
        config.includeSymbols
      );
      setPassword(newPass);
      addToHistory(newPass, 'Local');
      setAiExplanation('');
    } else {
      // AI Mode
      if (!aiTopic.trim()) return;
      
      setAiState(AiState.LOADING);
      try {
        const result = await generateThematicPassword(aiTopic, config.length);
        setPassword(result.password);
        setAiExplanation(result.explanation);
        addToHistory(result.password, 'AI');
        setAiState(AiState.SUCCESS);
      } catch (error) {
        setAiState(AiState.ERROR);
        // Fallback for better UX
        const fallback = generateLocalPassword(config.length, true, true, true, true);
        setPassword(fallback);
        setAiExplanation("AI service unavailable. Generated robust local password instead.");
      }
    }
  }, [mode, config, aiTopic]);

  const addToHistory = (pass: string, source: 'Local' | 'AI') => {
    if (!pass) return;
    const newItem: PasswordHistoryItem = {
      id: crypto.randomUUID(),
      value: pass,
      timestamp: Date.now(),
      source,
      strengthScore: calculateStrength(pass),
    };
    setHistory(prev => [newItem, ...prev].slice(0, 10)); // Keep last 10
  };

  const copyToClipboard = () => {
    if (!password) return;
    navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Initial generation on mount (Standard mode)
  useEffect(() => {
    if (mode === GeneratorMode.STANDARD && !password) {
      generate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-brand-dark to-slate-900 text-white font-sans selection:bg-brand-accent selection:text-brand-dark">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-brand-accent/10 text-brand-accent mb-4 ring-1 ring-brand-accent/20 shadow-[0_0_15px_rgba(56,189,248,0.3)]">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white">FortressKey</h1>
            <p className="text-gray-400 mt-2 text-sm">Next-Gen Password Intelligence</p>
        </div>

        {/* Main Card */}
        <div className="bg-gray-800/50 backdrop-blur-xl border border-gray-700/50 rounded-2xl shadow-2xl p-6 relative overflow-hidden">
          
          {/* Mode Switcher */}
          <div className="flex p-1 bg-gray-900/80 rounded-lg mb-6 relative z-10">
            <button
              onClick={() => setMode(GeneratorMode.STANDARD)}
              className={`flex-1 py-2 text-xs font-semibold rounded-md transition-all ${
                mode === GeneratorMode.STANDARD 
                  ? 'bg-gray-700 text-white shadow-sm' 
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              STANDARD
            </button>
            <button
              onClick={() => setMode(GeneratorMode.AI_THEMATIC)}
              className={`flex-1 py-2 text-xs font-semibold rounded-md transition-all flex items-center justify-center gap-1 ${
                mode === GeneratorMode.AI_THEMATIC
                  ? 'bg-indigo-600 text-white shadow-sm' 
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <span>AI MNEMONIC</span>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                 <path fillRule="evenodd" d="M12.316 3.051a1 1 0 01.633 1.265l-4 12a1 1 0 11-1.898-.632l4-12a1 1 0 011.265-.633zM5.707 6.293a1 1 0 010 1.414L3.414 10l2.293 2.293a1 1 0 11-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0zm8.586 0a1 1 0 011.414 0l3 3a1 1 0 010 1.414l-3 3a1 1 0 11-1.414-1.414L16.586 10l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>

          {/* Password Display */}
          <div className="relative group mb-6">
             <div className="absolute -inset-0.5 bg-gradient-to-r from-brand-accent to-indigo-600 rounded-xl opacity-20 blur transition duration-500 group-hover:opacity-40"></div>
             <div className="relative flex items-center justify-between bg-gray-900 rounded-xl p-4 min-h-[4rem]">
                <div className="flex-1 overflow-hidden mr-4">
                  {aiState === AiState.LOADING ? (
                    <div className="flex space-x-2 animate-pulse">
                      <div className="h-3 w-3 bg-gray-600 rounded-full"></div>
                      <div className="h-3 w-3 bg-gray-600 rounded-full animation-delay-200"></div>
                      <div className="h-3 w-3 bg-gray-600 rounded-full animation-delay-400"></div>
                    </div>
                  ) : (
                    <div className="flex flex-col">
                        <code className="font-mono text-xl sm:text-2xl text-white tracking-wide break-all selection:bg-brand-accent selection:text-black">
                        {password || '...'}
                        </code>
                        {mode === GeneratorMode.AI_THEMATIC && aiExplanation && (
                            <span className="text-xs text-indigo-300 mt-1 italic font-light">{aiExplanation}</span>
                        )}
                    </div>
                  )}
                </div>
                
                <div className="flex items-center gap-2">
                   <button 
                      onClick={generate}
                      disabled={aiState === AiState.LOADING}
                      className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
                      title="Regenerate"
                   >
                     <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 ${aiState === AiState.LOADING ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                     </svg>
                   </button>
                   <button 
                      onClick={copyToClipboard}
                      className={`p-2 rounded-lg transition-all duration-200 ${
                        copied ? 'bg-brand-success text-brand-dark' : 'bg-gray-800 text-brand-accent hover:bg-gray-700'
                      }`}
                      title="Copy to Clipboard"
                   >
                     {copied ? (
                       <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                         <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                       </svg>
                     ) : (
                       <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                       </svg>
                     )}
                   </button>
                </div>
             </div>
          </div>

          <PasswordStrengthMeter score={strengthScore} />

          {/* Controls */}
          <div className="mt-8 space-y-6">
            
            {/* Length Slider */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-medium text-gray-300">Length</label>
                <span className="text-brand-accent font-mono font-bold text-lg">{config.length}</span>
              </div>
              <div className="relative flex items-center">
                 <input 
                    type="range" 
                    min="8" 
                    max="20" 
                    value={config.length}
                    onChange={(e) => setConfig({ ...config, length: Number(e.target.value) })}
                    className="w-full z-20 focus:outline-none focus:ring-0"
                 />
                 <div className="absolute left-0 right-0 h-1 bg-gray-700 rounded z-10"></div>
                 <div 
                    className="absolute left-0 h-1 bg-brand-accent rounded z-10" 
                    style={{ width: `${((config.length - 8) / 12) * 100}%` }}
                 ></div>
              </div>
            </div>

            {/* Standard Mode Toggles */}
            {mode === GeneratorMode.STANDARD && (
                <div className="grid grid-cols-1 gap-1 animate-in slide-in-from-bottom-2 fade-in duration-300">
                    <Toggle 
                        label="Uppercase (A-Z)" 
                        checked={config.includeUppercase} 
                        onChange={(v) => setConfig({...config, includeUppercase: v})} 
                    />
                    <Toggle 
                        label="Lowercase (a-z)" 
                        checked={config.includeLowercase} 
                        onChange={(v) => setConfig({...config, includeLowercase: v})} 
                    />
                    <Toggle 
                        label="Numbers (0-9)" 
                        checked={config.includeNumbers} 
                        onChange={(v) => setConfig({...config, includeNumbers: v})} 
                    />
                    <Toggle 
                        label="Symbols (!@#)" 
                        checked={config.includeSymbols} 
                        onChange={(v) => setConfig({...config, includeSymbols: v})} 
                    />
                </div>
            )}

            {/* AI Mode Input */}
            {mode === GeneratorMode.AI_THEMATIC && (
                <div className="animate-in slide-in-from-bottom-2 fade-in duration-300">
                   <label className="block text-sm font-medium text-gray-300 mb-2">Prompt / Theme</label>
                   <div className="flex gap-2">
                        <input 
                            type="text" 
                            value={aiTopic}
                            onChange={(e) => setAiTopic(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && generate()}
                            placeholder="e.g. 'Space Travel' or 'Coffee'"
                            className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-sm text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all placeholder-gray-600"
                        />
                   </div>
                   <p className="text-xs text-gray-500 mt-2">
                      Gemini will generate a strong password based on this concept.
                   </p>
                </div>
            )}

            {/* Main Action Button */}
            <button
                onClick={generate}
                disabled={mode === GeneratorMode.AI_THEMATIC && (!aiTopic.trim() || aiState === AiState.LOADING)}
                className={`w-full py-3.5 rounded-xl font-bold uppercase tracking-widest text-sm transition-all shadow-lg hover:shadow-brand-accent/20 active:scale-[0.98]
                    ${mode === GeneratorMode.AI_THEMATIC 
                        ? 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white disabled:opacity-50 disabled:cursor-not-allowed'
                        : 'bg-brand-accent hover:bg-sky-300 text-brand-dark'
                    }
                `}
            >
                {mode === GeneratorMode.STANDARD 
                    ? 'Generate Strong Password' 
                    : (aiState === AiState.LOADING ? 'Thinking...' : 'Generate with AI')
                }
            </button>
          </div>

          <HistoryPanel history={history} onSelect={setPassword} onClear={() => setHistory([])} />

        </div>
        
        <p className="text-center text-xs text-gray-600 mt-6 max-w-xs mx-auto">
            {mode === GeneratorMode.STANDARD 
                ? "Passwords are generated locally on your device using cryptographically secure randomization."
                : "AI passwords are generated via Google Gemini. Use standard mode for critical banking/root passwords."
            }
        </p>

      </div>
    </div>
  );
};

export default App;
