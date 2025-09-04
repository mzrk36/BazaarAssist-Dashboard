
import React, { useState, useRef, useEffect } from 'react';
import { Conversation, Role } from '../types';
import Icon from './Icon';

interface ChatWidgetProps {
  conversation: Conversation | null;
  onSendMessage: (message: string) => void;
  onNewConversation: () => void;
  isLoading: boolean;
}

const ChatMessage: React.FC<{ role: Role; content: string }> = ({ role, content }) => {
  const isUser = role === Role.USER;
  return (
    <div className={`flex items-start gap-3 ${isUser ? 'justify-end' : ''}`}>
      {!isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-sky-500 text-white flex items-center justify-center">
          <Icon name="bot" className="w-5 h-5" />
        </div>
      )}
      <div className={`max-w-md p-3 rounded-xl whitespace-pre-wrap ${isUser ? 'bg-sky-500 text-white' : 'bg-slate-200 text-slate-800'}`}>
        {content}
      </div>
      {isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-700 text-white flex items-center justify-center">
            <Icon name="user" className="w-5 h-5"/>
        </div>
      )}
    </div>
  );
};


const ChatWidget: React.FC<ChatWidgetProps> = ({ conversation, onSendMessage, onNewConversation, isLoading }) => {
  const [inputMessage, setInputMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversation?.messages, isLoading]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputMessage.trim()) {
      onSendMessage(inputMessage.trim());
      setInputMessage('');
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-lg shadow-lg">
      <div className="flex items-center justify-between p-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-800">BazaarAssist Chat</h2>
          <p className="text-sm text-slate-500">Your AI-powered assistant</p>
        </div>
        <button onClick={onNewConversation} className="px-4 py-2 text-sm font-medium text-sky-600 bg-sky-100 rounded-md hover:bg-sky-200 transition-colors">
            New Chat
        </button>
      </div>

      <div className="flex-1 p-6 overflow-y-auto space-y-6">
        {conversation && conversation.messages.length > 0 ? (
          conversation.messages.map((msg) => (
            <ChatMessage key={msg.id} role={msg.role} content={msg.content} />
          ))
        ) : (
            <div className="text-center text-slate-400 pt-16">
                <Icon name="chat" className="h-12 w-12 mx-auto mb-2"/>
                <p>Ask a question to start a conversation.</p>
            </div>
        )}
        {isLoading && (
           <div className="flex items-start gap-3">
             <div className="flex-shrink-0 w-8 h-8 rounded-full bg-sky-500 text-white flex items-center justify-center">
                <Icon name="bot" className="w-5 h-5" />
             </div>
             <div className="max-w-md p-3 rounded-xl bg-slate-200 text-slate-800">
               <div className="flex items-center space-x-2">
                 <div className="w-2 h-2 bg-slate-500 rounded-full animate-pulse"></div>
                 <div className="w-2 h-2 bg-slate-500 rounded-full animate-pulse [animation-delay:0.2s]"></div>
                 <div className="w-2 h-2 bg-slate-500 rounded-full animate-pulse [animation-delay:0.4s]"></div>
               </div>
             </div>
           </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-slate-200">
        <form onSubmit={handleSendMessage} className="flex items-center space-x-3">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Ask anything... (English or Urdu)"
            className="flex-1 w-full px-4 py-2 bg-slate-100 border border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !inputMessage.trim()}
            className="flex-shrink-0 w-10 h-10 bg-sky-500 text-white rounded-full flex items-center justify-center hover:bg-sky-600 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
          >
            <Icon name="send" className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatWidget;
