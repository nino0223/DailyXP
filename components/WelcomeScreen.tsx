import React, { useState } from 'react';
import AppIcon from './icons/AppIcon';
import UserIcon from './icons/UserIcon';
import AvatarEditorModal from './AvatarEditorModal';

interface WelcomeScreenProps {
  onSave: (name: string, avatar: string | null) => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onSave }) => {
  const [name, setName] = useState('');
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [finalAvatar, setFinalAvatar] = useState<string | null>(null);
  const [error, setError] = useState('');
  
  const [editorImage, setEditorImage] = useState<string | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setError('Image size should be less than 5MB.');
        return;
      }
      setError('');
      const reader = new FileReader();
      reader.onload = () => {
        setEditorImage(reader.result as string);
        setIsEditorOpen(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAvatarSave = (croppedImage: string) => {
    setAvatarPreview(croppedImage);
    setFinalAvatar(croppedImage);
    setIsEditorOpen(false);
    setEditorImage(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSave(name, finalAvatar);
    } else {
      setError('Please enter your name.');
    }
  };

  return (
    <>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col justify-center items-center p-4 font-sans">
        <div className="w-full max-w-sm mx-auto text-center">
          <AppIcon className="h-16 w-16 text-indigo-500 mx-auto mb-4" />
          <h1 className="text-4xl font-bold text-slate-800 dark:text-slate-100 mb-2">Welcome to DailyXP</h1>
          <p className="text-slate-600 dark:text-slate-400 mb-8">Let's get you set up. What should we call you?</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="relative w-32 h-32 mx-auto">
              <label htmlFor="avatar-upload" className="cursor-pointer group">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Avatar Preview" className="w-32 h-32 rounded-full object-cover shadow-md" />
                ) : (
                  <div className="w-32 h-32 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-400 dark:text-slate-500 shadow-md">
                    <UserIcon className="w-20 h-20" />
                  </div>
                )}
                <div className="absolute inset-0 rounded-full bg-black bg-opacity-0 group-hover:bg-opacity-50 flex items-center justify-center text-white text-xs font-bold transition-opacity">
                  Upload
                </div>
              </label>
              <input
                id="avatar-upload"
                type="file"
                accept="image/png, image/jpeg, image/webp"
                className="hidden"
                onChange={handleAvatarChange}
                // Reset input to allow re-uploading the same file
                onClick={(e) => (e.currentTarget.value = '')}
              />
            </div>

            <div>
              <label htmlFor="name" className="sr-only">Your Name</label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200 text-center text-lg"
                placeholder="Enter your name"
                required
              />
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <button
              type="submit"
              className="w-full px-4 py-3 text-lg font-bold text-white bg-violet-600 rounded-lg shadow-md hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500 transition-all disabled:opacity-50"
              disabled={!name.trim()}
            >
              Get Started
            </button>
          </form>
        </div>
      </div>
      {isEditorOpen && editorImage && (
        <AvatarEditorModal 
          imageSrc={editorImage}
          onSave={handleAvatarSave}
          onClose={() => setIsEditorOpen(false)}
        />
      )}
    </>
  );
};

export default WelcomeScreen;
