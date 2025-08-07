'use client';

import { useState } from 'react';
import { Mail, Bell, PhoneCall, MoreVertical } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Profile {
  id: string;
  firstName: string;
  lastName: string;
  headline: string;
  summary: string;
  location: string;
  experience: number;
  education: string[];
  skills: string[];
  currentRole: string;
  company: string;
  industry: string;
}

export default function ProfileCard({ profile }: { profile: Profile }) {
  const [showMenu, setShowMenu] = useState(false);
  const router = useRouter();

  const handleAction = (type: string) => {
    setShowMenu(false);
    if (type === 'Email') {
      router.push(`/email/${profile.id}`);
      return;
    }
    alert(`${type} sent to ${profile.firstName} ${profile.lastName}`);
  };

  return (
    <div className="relative bg-white p-6 rounded-xl border shadow-sm">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-lg font-bold">
            {profile.firstName} {profile.lastName}
          </h2>
          <p className="text-sm text-gray-600">{profile.headline}</p>
          <p className="text-sm text-gray-500">{profile.location}</p>
        </div>

        <div className="relative">
          <button
            onClick={() => setShowMenu(prev => !prev)}
            className="text-gray-500 hover:text-gray-700"
          >
            <MoreVertical className="w-5 h-5" />
          </button>

          {showMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-white border rounded-lg shadow z-10">
              <button
                className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 w-full text-left text-sm"
                onClick={() => handleAction('Notification')}
              >
                <Bell className="w-4 h-4" />
                Send Notification
              </button>
              <button
                className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 w-full text-left text-sm"
                onClick={() => handleAction('Call Booking')}
              >
                <PhoneCall className="w-4 h-4" />
                Book a Call
              </button>
              <button
                className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 w-full text-left text-sm"
                onClick={() => handleAction('Email')}
              >
                <Mail className="w-4 h-4" />
                Send Email
              </button>
            </div>
          )}
        </div>
      </div>

      <p className="mt-2 text-sm text-gray-700">{profile.summary}</p>

      <div className="flex flex-wrap gap-1 mt-4">
        {profile.skills.map(skill => (
          <span
            key={skill}
            className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs"
          >
            {skill}
          </span>
        ))}
      </div>
    </div>
  );
}
