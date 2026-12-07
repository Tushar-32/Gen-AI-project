import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageSquareCode, 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  RefreshCw
} from 'lucide-react';
import { defishieldApi } from '../services/api';
import { ChatMessage } from '../types';
import { FormattedMessage } from '../components/FormattedMessage';

export const AIAssistantPage: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'ai',
      text: "Greetings. I am Shield AI, your quantitative risk intelligence co-pilot. I analyze decentralized lending exposures, explain SHAP feature attributions, and calculate liquidation vulnerabilities. What position or protocol would you like to review?",
      timestamp: '11:00 AM',
      suggestedQuestions: [
        "Why is a Health Factor below 1.0 critical?",
        "Explain how SHAP measures debt-to-collateral risk.",
        "How do flash loans exploit oracle price deviations?",
        "What are the best hedges against liquidation cascades?"
      ]
    }
  ]);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (messageText?: string) => {
    const textToSend = messageText || input;
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!messageText) setInput('');
    setLoading(true);

    try {
      const res = await defishieldApi.sendChatMessage(textToSend);
      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: res.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedQuestions: res.suggested_questions
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.error(err);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: "I encountered an error connecting to the DeFiShield telemetry network. Please verify your session and try again.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col space-y-4 text-[#EFE5CF]">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#EFE5CF] tracking-tight flex items-center gap-2">
          <MessageSquareCode className="w-6 h-6 text-[#F68C1E]" /> Shield AI Risk Assistant
        </h1>
        <p className="text-xs sm:text-sm text-[#CFC4AE] mt-1">
          Conversational explainability co-pilot answering mathematical and financial queries grounded in actual ML models.
        </p>
      </div>

      {/* Main Chat Interface */}
      <div className="flex-1 flex flex-col rounded-2xl bg-[#15284E]/95 border border-[#F68C1E]/25 shadow-2xl overflow-hidden">
        {/* Chat Message Scrollport */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3.5 max-w-3xl ${
                msg.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 font-bold text-xs shadow-md ${
                  msg.sender === 'user'
                    ? 'bg-gradient-to-tr from-[#F68C1E] to-[#DE6B10] text-[#15284E]'
                    : 'bg-[#0F1E3D] border border-[#F68C1E]/40 text-[#EFE5CF]'
                }`}
              >
                {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div className="space-y-2 min-w-0">
                <div
                  className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-[#1E3769] text-[#EFE5CF] border border-[#F68C1E]/35'
                      : 'bg-[#0F1E3D]/95 text-[#EFE5CF] border border-[#F68C1E]/25'
                  }`}
                >
                  {msg.sender === 'ai' ? (
                    <FormattedMessage text={msg.text} />
                  ) : (
                    <span>{msg.text}</span>
                  )}
                </div>

                {/* Suggested prompt chips */}
                {msg.suggestedQuestions && msg.suggestedQuestions.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {msg.suggestedQuestions.map((q, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSend(q)}
                        className="text-[11px] px-3 py-1 rounded-full bg-[#0F1E3D] hover:bg-[#1E3769] text-[#F7EFE0] border border-[#F68C1E]/30 flex items-center gap-1.5 transition-colors text-left cursor-pointer"
                      >
                        <Sparkles className="w-3 h-3 text-[#EFE5CF] shrink-0" />
                        <span>{q}</span>
                      </button>
                    ))}
                  </div>
                )}

                <span className="block text-[10px] text-[#9E9480] font-mono px-1">
                  {msg.timestamp}
                </span>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-3 text-[#CFC4AE] text-xs font-mono">
              <RefreshCw className="w-4 h-4 animate-spin text-[#F68C1E]" />
              <span>Shield AI is evaluating quantitative telemetry...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-4 border-t border-[#F68C1E]/20 bg-[#0F1E3D]/80 backdrop-blur-md">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-3"
          >
            <input
              type="text"
              placeholder="Ask about liquidation triggers, SHAP weights, blockchain cryptography, or contract exploits..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 bg-[#15284E] border border-[#F68C1E]/30 rounded-xl px-4 py-3 text-xs sm:text-sm text-[#EFE5CF] placeholder-[#9E9480] focus:outline-none focus:border-[#F68C1E] font-sans"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#F68C1E] via-[#F68C1E] to-[#DE6B10] hover:from-[#F7EFE0] hover:to-[#F68C1E] text-[#15284E] font-extrabold text-xs sm:text-sm shadow-lg shadow-[#DE6B10]/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all cursor-pointer"
            >
              <span>Send</span>
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
