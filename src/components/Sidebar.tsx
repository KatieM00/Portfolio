import React from 'react';
import { User, Code, Briefcase, GraduationCap, FolderOpen, BookOpen, Heart, Mail } from 'lucide-react';
import { useContent } from '../content/ContentContext';
import { Text, UploadButton } from '../edit/Editable';

interface SidebarProps {
  activeSection: string;
  onSectionClick: (section: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeSection, onSectionClick }) => {
  const { content, resolve, set } = useContent();
  const sections = [
    { id: 'overview', icon: User },
    { id: 'skills', icon: Code },
    { id: 'work', icon: Briefcase },
    { id: 'education', icon: GraduationCap },
    { id: 'projects', icon: FolderOpen },
    { id: 'courses', icon: BookOpen },
    { id: 'volunteering', icon: Heart },
    { id: 'contact', icon: Mail },
  ];

  return (
    <div className="h-screen w-64 bg-white border-r border-border flex flex-col sticky top-0">
      <div className="p-6 border-b border-border">
        <div className="w-32 h-32 rounded-full mx-auto mb-4 flex items-center justify-center">
          <img
            src={resolve(content.profile.photo)}
            alt="Profile"
            className="w-32 h-32 rounded-full object-cover"
          />
        </div>
        <div className="flex justify-center mb-2">
          <UploadButton accept="image/png,image/jpeg,image/webp,image/gif" label="Replace photo" onUploaded={(url) => set(['profile', 'photo'], url)} />
        </div>
        <h2 className="text-lg font-semibold text-neutral-900 text-center">{content.profile.name}</h2>
      </div>

      <nav className="flex-1 p-4 overflow-y-auto">
        <ul className="space-y-1">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <li key={section.id}>
                <button
                  onClick={() => onSectionClick(section.id)}
                  className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors duration-200 text-left font-medium ${
                    activeSection === section.id
                      ? 'bg-brand-50 text-brand-700 border-l-4 border-brand-600'
                      : 'text-neutral-700 hover:bg-neutral-50 hover:text-neutral-900'
                  }`}
                >
                  <Icon className="w-5 h-5 mr-3 flex-shrink-0" />
                  {content.nav[section.id]}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-4 border-t border-border">
        <Text path={['footer']} as="p" className="text-xs text-neutral-500 text-center w-full" />
      </div>
    </div>
  );
};

export default Sidebar;
