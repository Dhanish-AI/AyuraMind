'use client';

import { ChatInterface } from '@/components/chat/ChatInterface';
import { useAuth } from '@/hooks/useAuth';

export default function ChatPage() {
  const { user } = useAuth();
  const userId = user?.id || 1;

  return <ChatInterface userId={userId} />;
}