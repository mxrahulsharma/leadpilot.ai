'use client';
import { useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ChatPage() {
  const [messages, setMessages] = useState([
    { type: 'assistant', content: 'Hi! I am LeadPilot.ai. What kind of leads are you looking for today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showDots, setShowDots] = useState(false);
  const router = useRouter();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const handleSend = async () => {
    if (!input.trim()) return;
    setMessages((prev) => [...prev, { type: 'user', content: input }]);
    setLoading(true);
    setShowDots(true);
    setTimeout(() => {
      setShowDots(false);
      router.push(`/search?q=${encodeURIComponent(input)}`);
    }, 3000);
  };

  return (
    <div className="h-screen w-full flex flex-col bg-gray-100 relative">
      {/* Blur and overlay when thinking */}
      {showDots && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/10 backdrop-blur-sm">
          <div className="flex items-center gap-4">
            <span className="block w-6 h-6 bg-linkedin-blue rounded-full animate-bounce [animation-delay:0ms] shadow-lg"></span>
            <span className="block w-6 h-6 bg-linkedin-blue rounded-full animate-bounce [animation-delay:200ms] shadow-lg"></span>
            <span className="block w-6 h-6 bg-linkedin-blue rounded-full animate-bounce [animation-delay:400ms] shadow-lg"></span>
          </div>
        </div>
      )}
      <div className={showDots ? 'pointer-events-none filter blur-sm select-none flex-1 flex flex-col items-center justify-center' : 'flex-1 flex flex-col items-center justify-center'}>
        <div className="w-full max-w-xl mx-auto flex flex-col justify-center items-center h-[70vh]">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">Describe who do you want to reach out today...</h2>
            <p className="text-gray-500">For example: "Find React developers in San Francisco"</p>
          </div>
          <div className="w-full flex-1 overflow-y-auto pb-4">
            <div className="flex flex-col gap-4">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[70%] px-5 py-3 rounded-2xl shadow-lg ${msg.type === 'user' ? 'bg-linkedin-blue text-white' : 'bg-white text-gray-900'}`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          </div>
          <form
            className="flex items-center gap-2 bg-white shadow-2xl rounded-xl w-full p-4 mt-4"
            onSubmit={e => {
              e.preventDefault();
              if (!loading) handleSend();
            }}
          >
            <input
              type="text"
              className="flex-1 px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-linkedin-blue bg-white shadow-sm"
              placeholder="Type your request (e.g. Find React developers in SF)"
              value={input}
              onChange={e => setInput(e.target.value)}
              disabled={loading}
              autoFocus
            />
            <button
              type="submit"
              className="bg-linkedin-blue hover:bg-linkedin-dark text-white px-5 py-3 rounded-lg transition-colors duration-200 disabled:opacity-50 shadow-md"
              disabled={loading || !input.trim()}
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
