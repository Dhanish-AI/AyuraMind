'use client';

import { useState, useEffect, useCallback, createContext, useContext } from 'react';
import type { Conversation, ChatMessage } from '@/types';
import { api } from '@/lib/api';
import { useAuth } from './useAuth';

const CONVERSATIONS_KEY = 'ayuramind_conversations';

export function useConversationsBase() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  const { user } = useAuth();
  const userId = user?.id;

  // Load from backend on mount or when userId changes
  useEffect(() => {
    if (!userId) {
      setConversations([]);
      setIsLoaded(true);
      return;
    }

    const loadData = async () => {
      try {
        const data = await api.getHistory(userId);
        if (data && data.conversations) {
          const restored = data.conversations.map((c: any) => ({
            ...c,
            model: c.model || 'gemma2:2b',
            createdAt: new Date(c.updatedAt),
            updatedAt: new Date(c.updatedAt),
            messages: c.messages.map((m: any) => ({
              ...m,
              timestamp: new Date(m.timestamp),
            })),
          }));
          setConversations(restored);
        }
      } catch (err) {
        console.error('Failed to load history:', err);
      }
      setIsLoaded(true);
    };
    loadData();
  }, [userId]);

  const createConversation = useCallback(
    (model: string = 'gemma2:2b'): string => {
      const id = `conv_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const newConv: Conversation = {
        id,
        title: 'New Conversation',
        messages: [],
        model,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      setConversations((prev) => [newConv, ...prev]);
      setActiveId(id);
      return id;
    },
    []
  );

  const addMessage = useCallback(
    (conversationId: string, message: ChatMessage) => {
      setConversations((prev) =>
        prev.map((conv) => {
          if (conv.id !== conversationId) return conv;
          const updated = {
            ...conv,
            messages: [...conv.messages, message],
            updatedAt: new Date(),
          };
          // Auto-title from first user message
          if (
            conv.title === 'New Conversation' &&
            message.role === 'user'
          ) {
            updated.title =
              message.content.length > 40
                ? message.content.slice(0, 40) + '…'
                : message.content;
          }
          return updated;
        })
      );
    },
    []
  );

  const deleteConversation = useCallback(
    (id: string) => {
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeId === id) {
        setActiveId(null);
      }
    },
    [activeId]
  );

  const renameConversation = useCallback(
    async (id: string, title: string) => {
      // Optimistic update
      setConversations((prev) =>
        prev.map((c) => (c.id === id ? { ...c, title } : c))
      );
      
      if (userId) {
        try {
          await api.renameConversation(userId, id, title);
        } catch (error) {
          console.error('Failed to rename conversation:', error);
          // Optionally revert on failure, but for now just log it
        }
      }
    },
    [userId]
  );

  const activeConversation = conversations.find((c) => c.id === activeId) || null;

  const searchConversations = useCallback(
    (query: string): Conversation[] => {
      if (!query.trim()) return conversations;
      const q = query.toLowerCase();
      return conversations.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.messages.some((m) => m.content.toLowerCase().includes(q))
      );
    },
    [conversations]
  );

  return {
    conversations,
    activeId,
    activeConversation,
    isLoaded,
    setActiveId,
    createConversation,
    addMessage,
    deleteConversation,
    renameConversation,
    searchConversations,
  };
}

const ConversationsContext = createContext<ReturnType<typeof useConversationsBase> | null>(null);

export function ConversationsProvider({ children }: { children: React.ReactNode }) {
  const value = useConversationsBase();
  return <ConversationsContext.Provider value={value}>{children}</ConversationsContext.Provider>;
}

export function useConversations() {
  const context = useContext(ConversationsContext);
  if (!context) {
    throw new Error('useConversations must be used within a ConversationsProvider');
  }
  return context;
}
