'use client';

import { ChatInterface } from '@/components/chat/ChatInterface';

export default function ChatPage() {
  // For now, hardcoded user ID. Will be replaced with auth later
  const userId = 1;
  
  return <ChatInterface userId={userId} />;
}