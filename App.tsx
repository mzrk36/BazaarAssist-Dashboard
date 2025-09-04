
import React, { useState, useCallback, useMemo } from 'react';
import { FAQ, Conversation, Message, Role } from './types';
import { getChatResponseStream } from './services/geminiService';
import Dashboard from './components/Dashboard';
import ChatWidget from './components/ChatWidget';
import Icon from './components/Icon';

const App: React.FC = () => {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFaqsParsed = useCallback((parsedFaqs: FAQ[]) => {
    setFaqs(parsedFaqs);
  }, []);

  const createNewConversation = useCallback(() => {
    const newConversation: Conversation = {
      id: `conv-${Date.now()}`,
      messages: [],
      createdAt: new Date(),
    };
    setConversations(prev => [...prev, newConversation]);
    setActiveConversationId(newConversation.id);
    return newConversation.id;
  }, []);

  const activeConversation = useMemo(() => {
    return conversations.find(c => c.id === activeConversationId) || null;
  }, [conversations, activeConversationId]);

  const handleSendMessage = useCallback(async (messageContent: string) => {
    let currentConversationId = activeConversationId;
    if (!currentConversationId) {
      currentConversationId = createNewConversation();
    }
    
    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      role: Role.USER,
      content: messageContent,
      createdAt: new Date(),
    };

    setConversations(prev =>
      prev.map(c =>
        c.id === currentConversationId ? { ...c, messages: [...c.messages, userMessage] } : c
      )
    );

    setIsLoading(true);
    setError(null);
    
    const assistantMessageId = `msg-${Date.now()}-assistant`;
    
    try {
        const history = conversations.find(c => c.id === currentConversationId)?.messages || [];
        const stream = await getChatResponseStream(messageContent, history, faqs);
        
        let assistantContent = '';
        let messageAdded = false;

        for await (const chunk of stream) {
            assistantContent += chunk;
            if (!messageAdded) {
                const assistantMessage: Message = {
                    id: assistantMessageId,
                    role: Role.ASSISTANT,
                    content: assistantContent,
                    createdAt: new Date(),
                };
                 setConversations(prev =>
                    prev.map(c =>
                        c.id === currentConversationId
                        ? { ...c, messages: [...c.messages, assistantMessage] }
                        : c
                    )
                );
                messageAdded = true;
            } else {
                 setConversations(prev =>
                    prev.map(c => {
                        if (c.id === currentConversationId) {
                            const lastMessage = c.messages[c.messages.length - 1];
                            if (lastMessage && lastMessage.id === assistantMessageId) {
                                lastMessage.content = assistantContent;
                            }
                        }
                        return c;
                    })
                );
            }
        }
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred';
      setError(`Error fetching response from AI: ${errorMessage}`);
      console.error(e);
       const assistantMessage: Message = {
          id: assistantMessageId,
          role: Role.ASSISTANT,
          content: "Sorry, I couldn't get a response. Please check your API key and try again.",
          createdAt: new Date(),
      };
       setConversations(prev =>
          prev.map(c =>
              c.id === currentConversationId
              ? { ...c, messages: [...c.messages, assistantMessage] }
              : c
          )
      );
    } finally {
      setIsLoading(false);
    }
  }, [activeConversationId, createNewConversation, faqs, conversations]);

  if (!process.env.API_KEY) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-red-50 text-red-800 p-8">
        <div className="text-center">
            <h1 className="text-2xl font-bold mb-2">Configuration Error</h1>
            <p>The <code>API_KEY</code> environment variable is not set.</p>
            <p className="mt-4 text-sm bg-red-100 p-3 rounded-md">Please ensure you have a valid Gemini API key and it is correctly configured in your environment before running the application.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen w-screen bg-slate-100 flex flex-col font-sans">
      <header className="bg-white shadow-sm p-4 flex items-center space-x-3 z-10">
        <Icon name="logo" className="h-8 w-8 text-sky-600"/>
        <h1 className="text-2xl font-bold text-slate-800">BazaarAssist Dashboard</h1>
      </header>
      
      {error && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 m-4" role="alert">
          <p className="font-bold">Error</p>
          <p>{error}</p>
        </div>
      )}

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-5 xl:grid-cols-3 gap-6 p-6 overflow-hidden">
        <div className="lg:col-span-3 xl:col-span-2 h-full overflow-hidden">
          <Dashboard
            conversations={conversations}
            faqs={faqs}
            onFaqsParsed={handleFaqsParsed}
            onSelectConversation={setActiveConversationId}
            activeConversationId={activeConversationId}
          />
        </div>
        <div className="lg:col-span-2 xl:col-span-1 h-full overflow-hidden">
          <ChatWidget
            conversation={activeConversation}
            onSendMessage={handleSendMessage}
            onNewConversation={createNewConversation}
            isLoading={isLoading}
          />
        </div>
      </main>
    </div>
  );
};

export default App;
