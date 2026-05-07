'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Loader2, Bot, Sparkles, ArrowDown, Stethoscope, Brain, Pill, Moon as MoonIcon, Plus, Mic, ArrowUp } from 'lucide-react';
import { api } from '@/lib/api';
import { ModelSelector } from '../ui/ModelSelector';
import { ChatMessage } from '../ui/ChatMessage';
import { useAuth } from '@/hooks/useAuth';
import { useConversations } from '@/hooks/useConversations';
import type { ChatMessage as ChatMessageType } from '@/types';

const QUICK_PROMPTS = [
  { icon: Stethoscope, text: 'I have a headache', color: 'var(--color-danger)' },
  { icon: Brain, text: 'Feeling stressed and anxious', color: 'var(--color-warning)' },
  { icon: Pill, text: 'Digestion issues lately', color: 'var(--color-info)' },
  { icon: MoonIcon, text: 'Trouble sleeping at night', color: 'var(--color-accent-500)' },
];

export function ChatInterface({ userId }: { userId: number }) {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState('gemma2:2b');
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { user } = useAuth();
  const { activeConversation, activeId, createConversation, addMessage } = useConversations();

  const messages = activeConversation?.messages || [];

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages.length, scrollToBottom]);

  // Scroll listener for "scroll to bottom" button
  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;
    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      setShowScrollBtn(scrollHeight - scrollTop - clientHeight > 100);
    };
    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 140)}px`;
    }
  };

  const sendMessage = async (messageText?: string) => {
    const text = messageText || input.trim();
    if (!text || isLoading) return;

    // Ensure we have an active conversation
    let convId = activeId;
    if (!convId) {
      convId = createConversation(selectedModel);
    }

    const userMessage: ChatMessageType = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date(),
    };

    addMessage(convId, userMessage);
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    setIsLoading(true);

    try {
      const history = [...messages, userMessage].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      let title = activeConversation?.title || 'New Conversation';
      if (title === 'New Conversation' && messages.length === 0) {
        title = text.length > 40 ? text.slice(0, 40) + '…' : text;
      }

      const response = await api.chat(userId, convId, text, selectedModel, history, title);

      const assistantMessage: ChatMessageType = {
        id: `msg_${Date.now() + 1}`,
        role: 'assistant',
        content: response.response,
        timestamp: new Date(),
        severity: response.severity,
        doctorAdvised: response.doctor_advised,
      };

      addMessage(convId, assistantMessage);
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage: ChatMessageType = {
        id: `msg_${Date.now() + 1}`,
        role: 'assistant',
        content: 'I apologize, but I encountered an error processing your request. Please try again.',
        timestamp: new Date(),
      };
      addMessage(convId, errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex flex-col h-full w-full relative">
      {/* Messages Area */}
      <div
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto scroll-smooth"
      >
        {/* Model Selector Pinned Top Right */}
        <div className="sticky top-0 z-10 p-4 flex justify-end w-full backdrop-blur-md" style={{ background: 'color-mix(in srgb, var(--bg-secondary) 80%, transparent)' }}>
          <ModelSelector selectedModel={selectedModel} onModelChange={setSelectedModel} />
        </div>
        <div className="max-w-4xl mx-auto w-full px-4 lg:px-8 py-6 space-y-6 min-h-full flex flex-col justify-center">
          {messages.length === 0 ? (
            /* ——— Empty state ——— */
            <div className="flex flex-col items-center justify-center min-h-[400px] text-center px-4">
              <div
                className="w-20 h-20 rounded-2xl flex items-center justify-center mb-6"
                style={{ background: 'var(--gradient-accent)' }}
              >
                <Bot className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-4xl font-bold mb-4 tracking-tight" style={{ color: 'var(--text-primary)' }}>
                Welcome to AyuraMind
              </h3>
              <p className="max-w-xl mb-12 text-lg leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Describe your symptoms or ask any health-related question. I&apos;ll provide
                personalized guidance combining modern medicine and traditional Ayurvedic wisdom.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-xl">
                {QUICK_PROMPTS.map((prompt) => {
                  const Icon = prompt.icon;
                  return (
                    <button
                      key={prompt.text}
                      onClick={() => sendMessage(prompt.text)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl text-left text-sm transition-all card-hover"
                      style={{
                        background: 'var(--bg-tertiary)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border-primary)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = 'var(--border-focus)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = 'var(--border-primary)';
                      }}
                    >
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ background: `color-mix(in srgb, ${prompt.color} 15%, transparent)` }}
                      >
                        <Icon className="w-4 h-4" style={{ color: prompt.color }} />
                      </div>
                      <span>{prompt.text}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            /* ——— Messages ——— */
            <div className="space-y-6 pb-8">
              {messages.map((message) => (
                <ChatMessage key={message.id} message={message} userName={user?.name} />
              ))}
            </div>
          )}

          {/* Typing indicator */}
          {isLoading && (
            <div className="flex gap-3 animate-fade-in-up">
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: 'var(--gradient-primary)' }}
              >
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div
                className="px-4 py-3 rounded-2xl"
                style={{
                  background: 'var(--chat-assistant-bg)',
                  border: '1px solid var(--chat-assistant-border)',
                  borderBottomLeftRadius: '0.375rem',
                }}
              >
                <div className="flex items-center gap-2">
                  <div className="flex gap-1">
                    <div
                      className="w-2 h-2 rounded-full animate-bounce-dot"
                      style={{ background: 'var(--text-tertiary)', animationDelay: '0ms' }}
                    />
                    <div
                      className="w-2 h-2 rounded-full animate-bounce-dot"
                      style={{ background: 'var(--text-tertiary)', animationDelay: '0.16s' }}
                    />
                    <div
                      className="w-2 h-2 rounded-full animate-bounce-dot"
                      style={{ background: 'var(--text-tertiary)', animationDelay: '0.32s' }}
                    />
                  </div>
                  <span className="text-xs ml-1" style={{ color: 'var(--text-tertiary)' }}>
                    AyuraMind is thinking...
                  </span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Scroll to bottom FAB */}
        {showScrollBtn && (
          <button
            onClick={() => scrollToBottom()}
            className="absolute bottom-4 right-4 w-9 h-9 rounded-full flex items-center justify-center shadow-lg animate-scale-in"
            style={{
              background: 'var(--card-bg)',
              border: '1px solid var(--border-primary)',
              color: 'var(--text-secondary)',
            }}
          >
            <ArrowDown className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Input Area */}
      <div className="px-4 pb-4 md:pb-8 pt-4 w-full" style={{ background: 'linear-gradient(to top, var(--bg-secondary) 80%, transparent)' }}>
        <div
          className="max-w-3xl mx-auto rounded-[32px] p-2 pr-3 flex items-end gap-2 shadow-sm transition-all focus-within:ring-2 focus-within:ring-[var(--border-focus)] focus-within:ring-offset-2 focus-within:ring-offset-[var(--bg-secondary)]"
          style={{
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border-primary)',
          }}
        >
          {/* Action / Attachment Button */}
          <button
            className="p-3 mb-0.5 rounded-full flex-shrink-0 transition-colors"
            style={{ color: 'var(--text-secondary)' }}
            disabled={isLoading}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}
            title="Attach file (coming soon)"
          >
            <Plus className="w-5 h-5" />
          </button>

          {/* Textarea */}
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              adjustTextareaHeight();
            }}
            onKeyDown={handleKeyDown}
            placeholder="Message AyuraMind..."
            className="flex-1 bg-transparent resize-none outline-none py-3.5 px-1 text-base"
            rows={1}
            disabled={isLoading}
            style={{
              minHeight: '2.75rem',
              maxHeight: '12rem',
              color: 'var(--text-primary)',
            }}
          />

          {/* Right side actions */}
          <div className="flex items-center gap-2 mb-1.5 flex-shrink-0">
            <button
              className="p-2 mr-1 rounded-full flex-shrink-0 transition-colors"
              style={{ color: 'var(--text-secondary)' }}
              disabled={isLoading}
              onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}
              title="Voice typing (coming soon)"
            >
              <Mic className="w-5 h-5" />
            </button>

            <button
              id="chat-send-button"
              onClick={() => sendMessage()}
              disabled={isLoading || !input.trim()}
              className="rounded-full flex items-center justify-center flex-shrink-0 transition-transform hover:scale-105 active:scale-95 disabled:hover:scale-100"
              style={{
                width: '2.25rem',
                height: '2.25rem',
                background: input.trim() ? 'var(--text-primary)' : 'var(--bg-tertiary)',
                color: input.trim() ? 'var(--bg-primary)' : 'var(--text-tertiary)',
                opacity: input.trim() ? 1 : 0.7,
                cursor: input.trim() ? 'pointer' : 'default',
              }}
              title="Send message (Enter)"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ArrowUp className="w-5 h-5" strokeWidth={2.5} />
              )}
            </button>
          </div>
        </div>
        <p className="text-xs text-center mt-4" style={{ color: 'var(--text-tertiary)' }}>
          <Sparkles className="w-3 h-3 inline mr-1" style={{ verticalAlign: '-1px' }} />
          This assistant provides informational guidance only. Always consult a healthcare professional.
        </p>
      </div>
    </div>
  );
}