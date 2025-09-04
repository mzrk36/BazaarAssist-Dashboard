
import React from 'react';
import { Conversation, FAQ } from '../types';
import StatCard from './StatCard';
import FaqUploader from './FaqUploader';

interface DashboardProps {
  conversations: Conversation[];
  faqs: FAQ[];
  onFaqsParsed: (faqs: FAQ[]) => void;
  onSelectConversation: (id: string) => void;
  activeConversationId: string | null;
}

const Dashboard: React.FC<DashboardProps> = ({ conversations, faqs, onFaqsParsed, onSelectConversation, activeConversationId }) => {
  const latestConversations = conversations.slice(-5).reverse();

  return (
    <div className="p-6 space-y-6 h-full flex flex-col">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard icon="chat" title="Total Conversations" value={conversations.length} />
        <StatCard icon="docs" title="FAQs Loaded" value={faqs.length} />
        <StatCard icon="users" title="Active Chats" value={conversations.filter(c => c.messages.length > 0).length} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-grow">
        <div className="bg-white p-5 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Recent Conversations</h3>
            {latestConversations.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-4">No conversations started yet.</p>
            ) : (
                <ul className="space-y-2">
                    {latestConversations.map(convo => (
                        <li key={convo.id}>
                            <button 
                                onClick={() => onSelectConversation(convo.id)}
                                className={`w-full text-left p-3 rounded-md transition-colors ${activeConversationId === convo.id ? 'bg-sky-100' : 'hover:bg-slate-50'}`}
                            >
                                <p className="font-semibold text-sm text-slate-800 truncate">
                                    {convo.messages[0]?.content || "Empty conversation"}
                                </p>
                                <p className="text-xs text-slate-500">
                                    {convo.messages.length} messages - {new Date(convo.createdAt).toLocaleTimeString()}
                                </p>
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>

        <FaqUploader faqs={faqs} onFaqsParsed={onFaqsParsed} />
      </div>
    </div>
  );
};

export default Dashboard;
