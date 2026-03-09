"use client"

import { useState, useEffect, useRef } from "react"
import {
    fetchConversations,
    fetchMessages,
    sendMessage,
    Conversation,
    ConversationMessage
} from "@/lib/services"
import { Send, MessageSquare, Clock } from "lucide-react"

export default function MessagingPage() {
    const [conversations, setConversations] = useState<Conversation[]>([])
    const [activeConv, setActiveConv] = useState<Conversation | null>(null)
    const [messages, setMessages] = useState<ConversationMessage[]>([])
    const [text, setText] = useState("")
    const [sending, setSending] = useState(false)
    const [loading, setLoading] = useState(true)
    const bottomRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        fetchConversations().then(c => {
            setConversations(c)
            if (c.length > 0) loadMessages(c[0])
            setLoading(false)
        })
    }, [])

    async function loadMessages(conv: Conversation) {
        setActiveConv(conv)
        setMessages([])
        const msgs = await fetchMessages(conv.id)
        setMessages(msgs)
        setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
    }

    async function handleSend() {
        if (!text.trim() || !activeConv) return
        setSending(true)
        try {
            const msg = await sendMessage(activeConv.id, text.trim())
            setMessages(prev => [...prev, msg])
            setText("")
            setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
        } catch (e) {
            console.error("Send failed", e)
        } finally {
            setSending(false)
        }
    }

    return (
        <div className="flex h-[calc(100vh-120px)] max-w-6xl mx-auto bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
            {/* Sidebar */}
            <div className="w-80 border-r border-gray-100 flex flex-col flex-shrink-0">
                <div className="p-6 border-b border-gray-100">
                    <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                        <MessageSquare className="text-indigo-600" size={22} />
                        Messages
                    </h1>
                    <p className="text-xs text-gray-400 mt-1">Communicate with your child's teachers.</p>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {loading ? (
                        <p className="p-6 text-gray-400 text-sm animate-pulse">Loading conversations...</p>
                    ) : conversations.length === 0 ? (
                        <div className="p-6 text-center text-gray-400 text-sm">
                            <p className="text-3xl mb-3">💬</p>
                            <p>No conversations yet.</p>
                        </div>
                    ) : (
                        conversations.map(conv => (
                            <button
                                key={conv.id}
                                onClick={() => loadMessages(conv)}
                                className={`w-full text-left p-5 border-b border-gray-50 transition-all ${activeConv?.id === conv.id
                                    ? 'bg-indigo-50 border-l-4 border-l-indigo-600'
                                    : 'hover:bg-gray-50 border-l-4 border-l-transparent'
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm flex-shrink-0">
                                        {conv.other_participant?.name?.charAt(0) ?? 'T'}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-bold text-gray-900 text-sm truncate">
                                            {conv.other_participant?.name ?? 'Teacher'}
                                        </p>
                                        <p className="text-xs text-gray-400 truncate">
                                            {conv.last_message?.text ?? 'No messages yet'}
                                        </p>
                                    </div>
                                </div>
                            </button>
                        ))
                    )}
                </div>
            </div>

            {/* Chat Panel */}
            {activeConv ? (
                <div className="flex-1 flex flex-col">
                    {/* Chat Header */}
                    <div className="p-5 border-b border-gray-100 bg-gray-50 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold">
                            {activeConv.other_participant?.name?.charAt(0) ?? 'T'}
                        </div>
                        <div>
                            <p className="font-bold text-gray-900">{activeConv.other_participant?.name}</p>
                            <p className="text-xs text-gray-400 capitalize">{activeConv.other_participant?.role?.toLowerCase()}</p>
                        </div>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-4">
                        {messages.map(msg => {
                            const isMe = msg.sender_role === 'PARENT'
                            return (
                                <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[70%] rounded-3xl px-5 py-3 shadow-sm ${isMe
                                        ? 'bg-indigo-600 text-white rounded-br-sm'
                                        : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                                        }`}>
                                        <p className="text-sm leading-relaxed">{msg.text}</p>
                                        <p className={`text-[10px] mt-1 flex items-center gap-1 ${isMe ? 'text-indigo-200 justify-end' : 'text-gray-400'}`}>
                                            <Clock size={9} />
                                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                </div>
                            )
                        })}
                        <div ref={bottomRef} />
                    </div>

                    {/* Input */}
                    <div className="p-4 border-t border-gray-100 bg-white">
                        <div className="flex items-center gap-3 bg-gray-50 rounded-2xl px-4 py-2">
                            <input
                                type="text"
                                className="flex-1 bg-transparent outline-none text-sm text-gray-800 placeholder-gray-400"
                                placeholder="Type a message..."
                                value={text}
                                onChange={e => setText(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
                            />
                            <button
                                onClick={handleSend}
                                disabled={sending || !text.trim()}
                                className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 disabled:opacity-40 transition-all flex-shrink-0"
                            >
                                <Send size={16} />
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="flex-1 flex items-center justify-center text-gray-300">
                    <div className="text-center">
                        <MessageSquare size={64} className="mx-auto mb-4 opacity-30" />
                        <p className="font-medium text-gray-400">Select a conversation to start</p>
                    </div>
                </div>
            )}
        </div>
    )
}
