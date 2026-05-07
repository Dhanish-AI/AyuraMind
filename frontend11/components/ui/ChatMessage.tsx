'use client';

import { useState } from 'react';
import { Bot, User, Copy, Check, AlertTriangle } from 'lucide-react';
import type { ChatMessage as ChatMessageType } from '@/types';

interface ChatMessageProps {
  message: ChatMessageType;
  userName?: string;
}

export function ChatMessage({ message, userName }: ChatMessageProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';

  const userInitials = userName
    ? userName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'U';

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatTime = (date: Date) => {
    const d = new Date(date);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className={`flex gap-3 animate-fade-in-up ${isUser ? 'justify-end' : 'justify-start'}`}>
      {/* Assistant avatar */}
      {!isUser && (
        <div
          className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-1"
          style={{ background: 'var(--gradient-primary)' }}
        >
          <Bot className="w-4 h-4 text-white" />
        </div>
      )}

      <div className={`max-w-[75%] group ${isUser ? 'order-1' : ''}`}>
        {/* Message bubble */}
        <div
          className="relative px-6 py-4 rounded-2xl text-[15px] leading-relaxed shadow-sm"
          style={
            isUser
              ? {
                  background: 'var(--gradient-primary)',
                  color: 'var(--chat-user-text)',
                  borderBottomRightRadius: '0.375rem',
                }
              : {
                  background: 'var(--chat-assistant-bg)',
                  color: 'var(--chat-assistant-text)',
                  border: '1px solid var(--chat-assistant-border)',
                  borderBottomLeftRadius: '0.375rem',
                }
          }
        >
          {/* Severity badge for assistant */}
          {!isUser && message.severity && (
            <div className="mb-2">
              <span
                className={`badge ${
                  message.severity === 'low'
                    ? 'badge-low'
                    : message.severity === 'medium'
                    ? 'badge-medium'
                    : 'badge-high'
                }`}
              >
                {message.severity === 'high' && <AlertTriangle className="w-3 h-3" />}
                {message.severity.charAt(0).toUpperCase() + message.severity.slice(1)} severity
              </span>
            </div>
          )}

          <div className="whitespace-pre-wrap break-words">{message.content}</div>

          {/* Timestamp + actions */}
          <div
            className={`flex items-center gap-4 mt-4 text-[13px] ${
              isUser ? 'justify-end' : 'justify-between'
            }`}
          >
            <span style={{ opacity: 0.65, fontWeight: 500 }}>{formatTime(message.timestamp)}</span>
            {!isUser && (
              <button
                onClick={copyToClipboard}
                className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-md hover:bg-black/5"
                title="Copy message"
                style={{ border: 'none', cursor: 'pointer', color: 'inherit' }}
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            )}
          </div>
        </div>

        {/* Doctor advisory banner */}
        {!isUser && message.doctorAdvised && (
          <div
            className="flex items-start gap-3 mt-3 px-4 py-3 rounded-xl text-[13px]"
            style={{
              background: 'var(--badge-high-bg)',
              color: 'var(--badge-high-text)',
              border: '1px solid var(--color-danger)',
              borderColor: 'rgba(239, 68, 68, 0.2)',
              boxShadow: '0 2px 8px rgba(239, 68, 68, 0.05)'
            }}
          >
            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span className="leading-relaxed">
              <strong>Professional consultation recommended.</strong> Please consult a healthcare provider for this concern.
            </span>
          </div>
        )}
      </div>

      {/* User avatar */}
      {isUser && (
        <div
          className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-1 order-2 text-xs font-bold"
          style={{
            background: 'var(--bg-tertiary)',
            color: 'var(--text-secondary)',
          }}
        >
          {userInitials}
        </div>
      )}
    </div>
  );
}