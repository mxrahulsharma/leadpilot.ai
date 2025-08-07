'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

const FAKE_MESSAGES = [
  'Hi {name}, I came across your profile and was impressed by your experience. I would love to connect and discuss potential opportunities!',
  'Hello {name}, your background in {headline} caught my eye. Let’s connect and explore how we can collaborate!',
  'Hey {name}, I’m reaching out because your skills in {skills} are exactly what we’re looking for. Would you be open to a quick chat?'
];

export default function EmailPage() {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [showSent, setShowSent] = useState(false);
  // For demo, fake user data
  const user = id === '1' ? {
    name: 'Alice Smith',
    headline: 'React Developer',
    skills: 'React, TypeScript, JavaScript'
  } : id === '2' ? {
    name: 'Bob Johnson',
    headline: 'Data Scientist',
    skills: 'Python, SQL, Machine Learning'
  } : {
    name: 'Carol Lee',
    headline: 'Marketing Manager',
    skills: 'Marketing, SEO, Brand Strategy'
  };

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      // Pick a random message and fill in user data
      const template = FAKE_MESSAGES[Math.floor(Math.random() * FAKE_MESSAGES.length)];
      setMessage(
        template
          .replace('{name}', user.name)
          .replace('{headline}', user.headline)
          .replace('{skills}', user.skills)
      );
      setLoading(false);
    }, 3000);
  }, [id]);

  return (
    <div className="h-screen w-full flex flex-col bg-gray-100 relative">
      {loading && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/10 backdrop-blur-sm">
          <div className="flex items-center gap-4">
            <span className="block w-6 h-6 bg-linkedin-blue rounded-full animate-bounce [animation-delay:0ms] shadow-lg"></span>
            <span className="block w-6 h-6 bg-linkedin-blue rounded-full animate-bounce [animation-delay:200ms] shadow-lg"></span>
            <span className="block w-6 h-6 bg-linkedin-blue rounded-full animate-bounce [animation-delay:400ms] shadow-lg"></span>
          </div>
          <span className="ml-6 text-lg text-linkedin-blue font-semibold">AI is crafting your LinkedIn message...</span>
        </div>
      )}
      <div className={loading ? 'pointer-events-none filter blur-sm select-none flex-1 flex flex-col items-center justify-center' : 'flex-1 flex flex-col items-center justify-center'}>
        <div className="w-full max-w-xl mx-auto flex flex-col justify-center items-center h-[70vh]">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">Personalized LinkedIn Message</h2>
            <p className="text-gray-500 mb-4">Review and send or rewrite with AI</p>
            <textarea
              className="w-full min-h-[120px] rounded-lg border border-gray-300 p-4 text-gray-800 shadow-md bg-white mb-4"
              value={message}
              onChange={e => setMessage(e.target.value)}
              disabled={loading}
            />
            <div className="flex gap-4 justify-center">
              <button
                className="bg-linkedin-blue hover:bg-linkedin-dark text-white px-6 py-2 rounded-lg font-semibold shadow-md disabled:opacity-50"
                disabled={loading}
                onClick={() => setShowSent(true)}
              >
                Send
              </button>
              <button
                className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-6 py-2 rounded-lg font-semibold shadow-md disabled:opacity-50"
                disabled={loading}
                onClick={() => {
                  // Regenerate message
                  setLoading(true);
                  setTimeout(() => {
                    const template = FAKE_MESSAGES[Math.floor(Math.random() * FAKE_MESSAGES.length)];
                    setMessage(
                      template
                        .replace('{name}', user.name)
                        .replace('{headline}', user.headline)
                        .replace('{skills}', user.skills)
                    );
                    setLoading(false);
                  }, 2000);
                }}
              >
                Rewrite with AI
              </button>
            </div>
          </div>
        </div>
      </div>
      {showSent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
          <div className="bg-white rounded-xl shadow-2xl px-8 py-6 text-center">
            <h3 className="text-xl font-bold text-linkedin-blue mb-2">Message Sent!</h3>
            <p className="text-gray-700 mb-4">Your LinkedIn message has been sent to {user.name}.</p>
            <button
              className="bg-linkedin-blue hover:bg-linkedin-dark text-white px-6 py-2 rounded-lg font-semibold shadow-md"
              onClick={() => setShowSent(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

