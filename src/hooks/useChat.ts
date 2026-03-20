import { useState, useCallback } from 'react'
import type { ChatMessage } from '@shared/types'

export function useLocalChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([])

  const sendMessage = useCallback((sender: string, message: string) => {
    setMessages(prev => [...prev, { sender, message, timestamp: Date.now() }])
  }, [])

  const clearMessages = useCallback(() => {
    setMessages([])
  }, [])

  return { messages, sendMessage, clearMessages }
}
