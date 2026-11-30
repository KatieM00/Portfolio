import React from 'react';
import { GraduationCap, Award, Calendar, MapPin } from 'lucide-react';
import { useContent } from '../content/ContentContext';
import { Text, Tags, ItemControls, AddButton } from '../edit/Editable';
import Documents from '../edit/Documents';

const NEW_EDU = { institution: 'Institution', degree: 'Qualification', duration: 'Start - End', location: 'Location', description: 'What you studied and achieved.', coursework: [], skills: [], type: 'degree' };

const Education: React.FC = () => {
  const { content, editing } = useContent();

  return (
    <section id="education" className="py-12 px-6 lg:px-12 bg-neutral-50 section-divider">
      <div className="max-w-4xl">
        <Text path={['headings', 'education']} as="h2" className="text-4xl font-bold text-neutral-900 mb-12 block" />

        <div className="space-y-8">
          <AddButton listPath={['education']} template={NEW_EDU} label="Add qualification at the top" atStart />
          {content.education.map((edu: { type: string; coursework: string[]; skills: string[] }, index: number) => (
            <div key={index} className="card">
              <ItemControls listPath={['education']} index={index} label="qualification" className="justify-end mb-2" />
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-brand-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  {edu.type === 'certification' ? <Award className="w-6 h-6 text-brand-600" /> : <GraduationCap className="w-6 h-6 text-brand-600" />}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3 gap-2">
                    <div className="min-w-0">
                      <Text path={['education', index, 'degree']} as="h3" className="text-xl font-semibold text-neutral-900 block" />
                      <Text path={['education', index, 'institution']} as="h4" className="text-lg font-medium text-brand-600 block" />
                    </div>
                    <div className="flex items-center text-neutral-600 text-sm mt-2 sm:mt-0">
                      <Calendar className="w-4 h-4 mr-1 flex-shrink-0" />
                      <Text path={['education', index, 'duration']} />
                    </div>
                  </div>

                  <div className="flex items-center text-neutral-600 mb-4">
                    <MapPin className="w-4 h-4 mr-1 flex-shrink-0" />
                    <Text path={['education', index, 'location']} />
                  </div>

                  <div className="mb-6">
                    <Text path={['education', index, 'description']} as="p" multiline className="text-neutral-700 leading-relaxed" />
                  </div>

                  {(edu.coursework.length > 0 || editing) && (
                    <div className="mb-6">
                      <h5 className="font-medium text-neutral-800 mb-3">Key Coursework:</h5>
                      <Tags path={['education', index, 'coursework']} tagClassName="px-3 py-1 bg-brand-50 text-brand-700 rounded-md text-sm font-medium border border-brand-200" />
                    </div>
                  )}

                  {(edu.skills.length > 0 || editing) && (
                    <div>
                      <h5 className="font-medium text-neutral-800 mb-3">Skills:</h5>
                      <Tags path={['education', index, 'skills']} tagClassName="px-3 py-1 bg-blue-50 text-blue-700 rounded-md text-sm font-medium border border-blue-200" />
                    </div>
                  )}
                  <Documents path={['education', index, 'documents']} />
                </div>
              </div>
            </div>
          ))}
          <AddButton listPath={['education']} template={NEW_EDU} label="Add qualification at the bottom" />
        </div>
      </div>
    </section>
  );
};

export default Education;
