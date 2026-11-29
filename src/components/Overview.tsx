import React from 'react';
import { Github, Linkedin } from 'lucide-react';
import devpostIcon from '../../Devpost.png';
import CV_icon from '../../CV_icon.png';
import { useContent } from '../content/ContentContext';
import { Text, ItemControls, AddButton, UrlField, UploadButton, EditOnly } from '../edit/Editable';

const Overview: React.FC = () => {
  const { content, resolve, set } = useContent();
  const p = content.profile;

  return (
    <section id="overview" className="py-12 px-6 lg:px-12">
      <div className="max-w-4xl">
        <div className="mb-12">
          <Text path={['profile', 'name']} as="h1" className="text-5xl font-bold text-neutral-900 mb-6" />
          <div className="mb-8">
            <Text path={['profile', 'location']} as="p" className="text-lg text-neutral-600" />
          </div>

          <div className="prose prose-lg max-w-none">
            {p.paragraphs.map((_: string, i: number) => (
              <div key={i} className={i < p.paragraphs.length - 1 ? 'mb-6' : ''}>
                <Text path={['profile', 'paragraphs', i]} as="p" multiline className="text-neutral-700 leading-relaxed" />
                <ItemControls listPath={['profile', 'paragraphs']} index={i} label="paragraph" className="mt-1" />
              </div>
            ))}
            <AddButton listPath={['profile', 'paragraphs']} template="" label="Add paragraph" className="mt-4" />
          </div>
        </div>

        <div className="flex flex-wrap gap-4">
          {p.links.linkedin && (
            <a href={p.links.linkedin} className="flex items-center justify-center w-12 h-12 bg-blue-600/10 text-blue-600 rounded-full font-medium hover:bg-blue-600 hover:text-white transition-colors duration-200" title="LinkedIn">
              <Linkedin className="w-6 h-6" />
            </a>
          )}
          {p.links.github && (
            <a href={p.links.github} className="flex items-center justify-center w-12 h-12 bg-neutral-800/10 text-neutral-800 rounded-full font-medium hover:bg-neutral-800 hover:text-white transition-colors duration-200" title="GitHub">
              <Github className="w-6 h-6" />
            </a>
          )}
          {p.links.devpost && (
            <a href={p.links.devpost} className="flex items-center justify-center w-12 h-12 bg-orange-600/10 text-orange-600 rounded-full font-medium hover:bg-orange-600 hover:text-white transition-colors duration-200 group" title="DevPost">
              <img src={devpostIcon} alt="DevPost" className="w-10 h-10 group-hover:brightness-0 group-hover:invert transition-all duration-200" />
            </a>
          )}
          {p.cv && (
            <a href={resolve(p.cv)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center w-12 h-12 bg-yellow-600/10 text-yellow-600 rounded-full font-medium hover:bg-neutral-600 hover:text-white transition-colors duration-200 group" title="View CV">
              <img src={CV_icon} alt="CV" className="w-12 h-10 group-hover:brightness-0 group-hover:invert transition-all duration-200" />
            </a>
          )}
        </div>
        <EditOnly>
          <div className="mt-4 max-w-xl space-y-1">
            <UrlField path={['profile', 'links', 'linkedin']} label="LinkedIn" />
            <UrlField path={['profile', 'links', 'github']} label="GitHub" />
            <UrlField path={['profile', 'links', 'devpost']} label="Devpost" />
            <div className="pt-2">
              <UploadButton accept="application/pdf" label="Replace CV (PDF)" onUploaded={(url) => set(['profile', 'cv'], url)} />
            </div>
          </div>
        </EditOnly>
      </div>
    </section>
  );
};

export default Overview;
