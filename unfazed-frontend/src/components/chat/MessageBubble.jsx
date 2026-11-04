import React from 'react';
import { Check, CheckCheck } from 'lucide-react';

export default function MessageBubble({ message, isMe }) {
  const timeFormatted = message.timestamp
    ? new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';

  return (
    <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} mb-3`}>
      <div className="flex items-center space-x-1 mb-1 text-[10px] text-slate-400">
        <span>{message.senderName || (isMe ? 'You' : 'Participant')}</span>
        <span>•</span>
        <span>{timeFormatted}</span>
      </div>

      <div
        className={`max-w-xs sm:max-w-md px-4 py-2.5 rounded-2xl text-xs leading-relaxed shadow-2xs ${
          isMe
            ? 'bg-teal-700 text-white rounded-br-xs'
            : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-xs'
        }`}
      >
        <p className="whitespace-pre-wrap">{message.content}</p>

        <div className={`flex justify-end items-center mt-1 text-[10px] ${isMe ? 'text-teal-200' : 'text-slate-400'}`}>
          {isMe && (
            <span>
              {message.status === 'read' ? (
                <CheckCheck className="w-3.5 h-3.5 text-emerald-300 inline" />
              ) : (
                <Check className="w-3.5 h-3.5 inline" />
              )}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
