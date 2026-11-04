import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import MessageBubble from './MessageBubble';
import { Send, MessageSquare, Shield, Smile } from 'lucide-react';
import Button from '../common/Button';

export default function ChatWindow({ roomId, currentRole = 'therapist', currentUserName = 'Therapist' }) {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    // Connect to /chat namespace
    const socket = io('http://localhost:5000/chat', {
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    socket.emit('join_room', {
      roomId,
      userRole: currentRole,
      userName: currentUserName,
    });

    socket.on('new_message', (msg) => {
      setMessages((prev) => [...prev, msg]);
      scrollToBottom();
    });

    socket.on('user_typing', ({ userRole, isTyping: typingStatus }) => {
      if (userRole !== currentRole) {
        setPartnerTyping(typingStatus);
      }
    });

    socket.on('messages_read', ({ messageIds }) => {
      setMessages((prev) =>
        prev.map((m) => (messageIds.includes(m.id) ? { ...m, status: 'read' } : m))
      );
    });

    return () => {
      socket.disconnect();
    };
  }, [roomId, currentRole, currentUserName]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleInputChange = (e) => {
    setInputText(e.target.value);

    // Emit typing indicator
    if (!isTyping && socketRef.current) {
      setIsTyping(true);
      socketRef.current.emit('typing_start', {
        roomId,
        userRole: currentRole,
        userName: currentUserName,
      });
    }

    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      if (socketRef.current) {
        socketRef.current.emit('typing_stop', {
          roomId,
          userRole: currentRole,
        });
      }
    }, 1500);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputText.trim() || !socketRef.current) return;

    socketRef.current.emit('send_message', {
      roomId,
      senderRole: currentRole,
      senderName: currentUserName,
      content: inputText.trim(),
    });

    setInputText('');
    setIsTyping(false);
    socketRef.current.emit('typing_stop', { roomId, userRole: currentRole });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 flex flex-col h-[520px] shadow-xs">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 rounded-t-2xl">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center font-bold text-xs">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-slate-800 text-xs">Live Encrypted Practice Chat</h4>
            <span className="text-[10px] text-emerald-600 flex items-center">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full inline-block mr-1"></span>
              Secure Socket Channel ({roomId})
            </span>
          </div>
        </div>
        <div className="text-[11px] text-slate-400 flex items-center">
          <Shield className="w-3.5 h-3.5 mr-1 text-teal-600" />
          <span>HIPAA & DPDP Protected</span>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 p-4 overflow-y-auto bg-slate-50/30">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
            <MessageSquare className="w-8 h-8 mb-2 text-slate-300" />
            <p className="text-xs font-medium text-slate-600">No messages exchanged yet.</p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Type a message below to begin real-time communication.
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              isMe={msg.senderRole === currentRole}
            />
          ))
        )}
        {partnerTyping && (
          <div className="text-[10px] text-teal-700 italic py-1 animate-pulse flex items-center">
            <span>Participant is typing...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input bar */}
      <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-100 flex items-center space-x-2 bg-white rounded-b-2xl">
        <input
          type="text"
          value={inputText}
          onChange={handleInputChange}
          placeholder="Type a confidential message..."
          className="flex-1 text-xs py-2.5 px-3.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
        />
        <Button size="sm" type="submit" disabled={!inputText.trim()} className="px-3.5">
          <Send className="w-3.5 h-3.5 mr-1" />
          Send
        </Button>
      </form>
    </div>
  );
}
