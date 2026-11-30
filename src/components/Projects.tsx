import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, ChevronDown, Github, ExternalLink, Trash2, Plus, Youtube } from 'lucide-react';
import devpostIcon from '../../Devpost.png';
import { useContent } from '../content/ContentContext';
import { Text, ItemControls, AddButton, UrlField, UploadButton, EditOnly } from '../edit/Editable';
import SlideStrip from '../edit/SlideStrip';

interface MediaItem {
  type: 'image' | 'video' | 'pdf';
  src: string;
  alt?: string;
}

interface Project {
  id: string;
  title: string;
  media: MediaItem[];
  overview: string;
  tools: string;
  learned: string;
  github?: string;
  demo?: string;
  devpost?: string;
  noSocial?: boolean;
  documents?: { label: string; link: string }[];
}

const NEW_PROJECT = (): Project => ({
  id: `p${Date.now()}`,
  title: 'New project',
  media: [],
  overview: 'What the project is and why it matters.',
  tools: 'Tools and technologies used.',
  learned: 'What you learned.',
  github: '',
  demo: '',
  devpost: '',
});

const Projects: React.FC = () => {
  const { content, editing, resolve, update, set } = useContent();
  const projects: Project[] = content.projects;
  const [activeImageIndex, setActiveImageIndex] = useState<{ [key: string]: number }>({});
  const [expandedSections, setExpandedSections] = useState<{ [key: string]: boolean }>({});
  const [linkDraft, setLinkDraft] = useState<{ [key: string]: string }>({});

  const current = (p: Project) => Math.min(activeImageIndex[p.id] || 0, Math.max(0, p.media.length - 1));
  const go = (p: Project, d: number) =>
    setActiveImageIndex((prev) => ({ ...prev, [p.id]: (current(p) + d + p.media.length) % p.media.length }));

  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) => ({ ...prev, [sectionId]: !prev[sectionId] }));
  };

  const renderMediaItem = (mediaItem: MediaItem, title: string, index: number) => {
    const src = resolve(mediaItem.src);
    if (mediaItem.type === 'pdf') {
      return <iframe key={index} src={src} className="w-full h-full" title={mediaItem.alt || `${title} document ${index + 1}`} />;
    }
    if (mediaItem.type === 'video') {
      if (src.includes('vimeo.com')) {
        const videoId = src.split('/').pop();
        return (
          <iframe key={index} src={`https://player.vimeo.com/video/${videoId}`} className="w-full h-full" frameBorder="0"
            allow="autoplay; fullscreen; picture-in-picture" allowFullScreen title={mediaItem.alt || `${title} video ${index + 1}`} />
        );
      }
      if (src.includes('youtube.com') || src.includes('youtu.be')) {
        let videoId;
        if (src.includes('youtube.com/watch?v=')) videoId = src.split('v=')[1].split('&')[0];
        else if (src.includes('youtu.be/')) videoId = src.split('youtu.be/')[1].split('?')[0];
        return (
          <iframe key={index} src={`https://www.youtube.com/embed/${videoId}`} className="w-full h-full" frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen
            title={mediaItem.alt || `${title} video ${index + 1}`} />
        );
      }
      return (
        <video key={src} className="w-full h-full object-cover" controls preload="metadata" aria-label={mediaItem.alt || `${title} video ${index + 1}`}>
          <source src={src} type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      );
    }
    return <img key={index} src={src} alt={mediaItem.alt || `${title} screenshot ${index + 1}`} className="w-full h-full object-contain rounded-lg" />;
  };

  const addMedia = (pi: number, item: MediaItem) => {
    update(['projects', pi, 'media'], (m: MediaItem[]) => [...(m || []), item]);
    setActiveImageIndex((prev) => ({ ...prev, [projects[pi].id]: projects[pi].media.length }));
  };

  // Reorder a slide and keep the carousel showing the slide that was moved.
  const moveSlide = (pi: number, from: number, to: number) => {
    update(['projects', pi, 'media'], (m: MediaItem[]) => {
      const a = [...m];
      const [item] = a.splice(from, 1);
      a.splice(to, 0, item);
      return a;
    });
    setActiveImageIndex((prev) => ({ ...prev, [projects[pi].id]: to }));
  };
  const removeSlide = (pi: number, i: number) => {
    update(['projects', pi, 'media'], (m: MediaItem[]) => m.filter((_, k) => k !== i));
    setActiveImageIndex((prev) => ({ ...prev, [projects[pi].id]: Math.max(0, Math.min(i, projects[pi].media.length - 2)) }));
  };

  const accordion = (p: Project, pi: number, key: 'overview' | 'tools' | 'learned', label: string) => {
    const id = `${p.id}-${key}`;
    const open = expandedSections[id] || editing;
    if (!editing && !p[key]) return null;
    return (
      <div>
        <button onClick={() => toggleSection(id)}
          className="flex items-center justify-between w-full p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 border border-gray-200">
          <span className="font-semibold text-gray-800">{label}</span>
          {open ? <ChevronDown className="w-5 h-5 text-gray-600" /> : <ChevronRight className="w-5 h-5 text-gray-600" />}
        </button>
        {open && (
          <div className="p-4 text-gray-700 leading-relaxed border border-t-0 border-gray-200 rounded-b-lg bg-white">
            <Text path={['projects', pi, key]} as="div" multiline />
          </div>
        )}
      </div>
    );
  };

  return (
    <section id="projects" className="py-12 px-6 lg:px-12 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <Text path={['headings', 'projects']} as="h2" className="text-4xl font-bold text-gray-900 mb-12 block" />

        <AddButton listPath={['projects']} template={NEW_PROJECT} label="Add project at the top" atStart className="mb-8" />
        <div className="space-y-16">
          {projects.map((project, pi) => {
            const ci = current(project);
            const hasMedia = project.media.length > 0;
            const docsOpen = expandedSections[`${project.id}-documents`] || editing;

            return (
              <div key={project.id} className="bg-white rounded-xl shadow-lg overflow-hidden">
                <ItemControls listPath={['projects']} index={pi} label="project" className="justify-end px-8 pt-4" />
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8">
                  {/* Media Carousel */}
                  {(hasMedia || editing) && (
                    <div className="relative">
                      <div className="relative">
                        <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden border border-gray-200 flex items-center justify-center">
                          {hasMedia ? renderMediaItem(project.media[ci], project.title, ci) : <span className="text-gray-400 text-sm">No media yet. Add some below.</span>}
                        </div>
                        {project.media.length > 1 && (
                          <>
                            <button onClick={() => go(project, -1)} className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-opacity duration-200">
                              <ChevronLeft className="w-5 h-5" />
                            </button>
                            <button onClick={() => go(project, 1)} className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-opacity duration-200">
                              <ChevronRight className="w-5 h-5" />
                            </button>
                          </>
                        )}
                      </div>

                      <div className="flex justify-center mt-4 space-x-2">
                        {project.media.map((mediaItem, index) => (
                          <button key={index} onClick={() => setActiveImageIndex((prev) => ({ ...prev, [project.id]: index }))}
                            className={`w-3 h-3 rounded-full transition-colors duration-200 ${index === ci ? 'bg-blue-600' : 'bg-gray-300'}`}
                            title={mediaItem.type === 'video' ? 'Video' : mediaItem.type === 'pdf' ? 'PDF' : 'Image'} />
                        ))}
                      </div>

                      <EditOnly>
                        <div className="mt-4 p-3 rounded-lg border border-amber-300 bg-amber-50 space-y-3">
                          {hasMedia && (
                            <>
                              <SlideStrip
                                slides={project.media}
                                current={ci}
                                onSelect={(i) => setActiveImageIndex((prev) => ({ ...prev, [project.id]: i }))}
                                onMove={(from, to) => moveSlide(pi, from, to)}
                                onRemove={(i) => removeSlide(pi, i)}
                              />
                              <label className="flex flex-wrap items-center gap-2 text-xs text-amber-900">
                                <span className="font-semibold">Slide {ci + 1} description</span>
                                <input
                                  value={project.media[ci].alt || ''}
                                  onChange={(e) => set(['projects', pi, 'media', ci, 'alt'], e.target.value)}
                                  placeholder="Description (read out by screen readers, not shown on the page)"
                                  className="flex-1 min-w-[10rem] px-2 py-1 border border-amber-300 rounded bg-white"
                                />
                              </label>
                            </>
                          )}
                          <div className="flex flex-wrap items-center gap-2">
                            <UploadButton accept="image/png,image/jpeg,image/webp,image/gif" label="Add image"
                              onUploaded={(url, f) => addMedia(pi, { type: 'image', src: url, alt: f.name })} />
                            <UploadButton accept="video/mp4,video/webm" label="Add video"
                              onUploaded={(url, f) => addMedia(pi, { type: 'video', src: url, alt: f.name })} />
                            <UploadButton accept="application/pdf" label="Add PDF"
                              onUploaded={(url, f) => addMedia(pi, { type: 'pdf', src: url, alt: f.name })} />
                          </div>
                          <div className="flex items-center gap-2">
                            <Youtube className="w-4 h-4 text-amber-700 flex-shrink-0" />
                            <input
                              value={linkDraft[project.id] || ''}
                              onChange={(e) => setLinkDraft((d) => ({ ...d, [project.id]: e.target.value }))}
                              placeholder="YouTube or Vimeo link"
                              className="flex-1 min-w-0 px-2 py-1 text-xs border border-amber-300 rounded bg-white"
                            />
                            <button type="button"
                              disabled={!/^https:\/\/(www\.)?(youtube\.com|youtu\.be|vimeo\.com)\//.test(linkDraft[project.id] || '')}
                              onClick={() => { addMedia(pi, { type: 'video', src: (linkDraft[project.id] || '').trim(), alt: `${project.title} video` }); setLinkDraft((d) => ({ ...d, [project.id]: '' })); }}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-amber-500 text-white text-xs font-semibold disabled:opacity-40">
                              <Plus className="w-3 h-3" /> Add link
                            </button>
                          </div>
                        </div>
                      </EditOnly>
                    </div>
                  )}

                  {/* Project Details */}
                  <div className={`space-y-4 ${!hasMedia && !editing ? 'lg:col-span-2' : ''}`}>
                    <Text path={['projects', pi, 'title']} as="h3" className="text-2xl font-bold text-gray-900 mb-6 block w-full" />

                    {accordion(project, pi, 'overview', 'Overview')}
                    {accordion(project, pi, 'tools', 'Tools Used / How it was Built')}
                    {accordion(project, pi, 'learned', 'What I Learned')}

                    {/* Documents Section */}
                    {((project.documents && project.documents.length > 0) || editing) && (
                      <div>
                        <button onClick={() => toggleSection(`${project.id}-documents`)}
                          className="flex items-center justify-between w-full p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 border border-gray-200">
                          <span className="font-semibold text-gray-800">View Full Documents</span>
                          {docsOpen ? <ChevronDown className="w-5 h-5 text-gray-600" /> : <ChevronRight className="w-5 h-5 text-gray-600" />}
                        </button>
                        {docsOpen && (
                          <div className="p-4 text-gray-700 border border-t-0 border-gray-200 rounded-b-lg bg-white space-y-2">
                            {(project.documents || []).map((doc, idx) =>
                              editing ? (
                                <div key={idx} className="flex flex-wrap items-center gap-2">
                                  <Text path={['projects', pi, 'documents', idx, 'label']} className="text-sm" />
                                  <UrlField path={['projects', pi, 'documents', idx, 'link']} label="Link" />
                                  <UploadButton accept="application/pdf,image/png,image/jpeg,image/webp" label="Upload file"
                                    onUploaded={(url) => set(['projects', pi, 'documents', idx, 'link'], url)} />
                                  <ItemControls listPath={['projects', pi, 'documents']} index={idx} label="document" horizontal />
                                </div>
                              ) : (
                                <a key={idx} href={resolve(doc.link)} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline block">
                                  {doc.label}
                                </a>
                              ),
                            )}
                            <AddButton listPath={['projects', pi, 'documents']} template={{ label: 'New document', link: '' }} label="Add document" />
                          </div>
                        )}
                      </div>
                    )}

                    {/* Project Links */}
                    {!project.noSocial && (
                      <div className="flex gap-4 pt-6">
                        {project.github && (
                          <a href={project.github} className="flex items-center justify-center w-12 h-12 bg-gray-800 bg-opacity-10 text-gray-800 rounded-full font-medium hover:bg-gray-800 hover:text-white transition-colors duration-200" title="GitHub">
                            <Github className="w-6 h-6" />
                          </a>
                        )}
                        {project.demo && (
                          <a href={project.demo} className="flex items-center justify-center w-12 h-12 bg-blue-600 bg-opacity-10 text-blue-600 rounded-full font-medium hover:bg-blue-600 hover:text-white transition-colors duration-200" title="Live Demo">
                            <ExternalLink className="w-6 h-6" />
                          </a>
                        )}
                        {project.devpost && (
                          <a href={project.devpost} className="flex items-center justify-center w-12 h-12 bg-orange-600 bg-opacity-10 text-orange-600 rounded-full font-medium hover:bg-orange-600 hover:text-white transition-colors duration-200 group" title="DevPost">
                            <img src={devpostIcon} alt="DevPost" className="w-6 h-6 group-hover:brightness-0 group-hover:invert transition-all duration-200" />
                          </a>
                        )}
                      </div>
                    )}
                    <EditOnly>
                      <div className="p-3 rounded-lg border border-amber-300 bg-amber-50">
                        <UrlField path={['projects', pi, 'github']} label="GitHub" />
                        <UrlField path={['projects', pi, 'demo']} label="Live demo" />
                        <UrlField path={['projects', pi, 'devpost']} label="Devpost" />
                        <label className="flex items-center gap-2 text-xs text-amber-900 mt-2">
                          <input type="checkbox" checked={!project.noSocial} onChange={(e) => set(['projects', pi, 'noSocial'], !e.target.checked)} />
                          Show link buttons
                        </label>
                        {project.media.length > 0 && (
                          <button type="button" className="mt-2 inline-flex items-center gap-1 text-xs text-red-700 hover:underline"
                            onClick={() => { if (window.confirm('Remove all slides from this project?')) set(['projects', pi, 'media'], []); }}>
                            <Trash2 className="w-3 h-3" /> Remove all slides
                          </button>
                        )}
                      </div>
                    </EditOnly>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <AddButton listPath={['projects']} template={NEW_PROJECT} label="Add project at the bottom" className="mt-8" />
      </div>
    </section>
  );
};

export default Projects;
