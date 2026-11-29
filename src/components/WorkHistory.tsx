import React from 'react';
import { Calendar, MapPin, Building2 } from 'lucide-react';
import { useContent } from '../content/ContentContext';
import { Text, Tags, ItemControls, AddButton } from '../edit/Editable';

const NEW_JOB = { company: 'Company', position: 'Job title', duration: 'Start - End', location: 'Location', description: 'What you did and achieved.', skills: [] };

const WorkHistory: React.FC = () => {
  const { content } = useContent();

  return (
    <section id="work" className="py-12 px-6 lg:px-12 section-divider">
      <div className="max-w-4xl">
        <Text path={['headings', 'work']} as="h2" className="text-4xl font-bold text-neutral-900 mb-12 block" />

        <div className="space-y-8">
          <AddButton listPath={['work']} template={NEW_JOB} label="Add job at the top" atStart />
          {content.work.map((_: unknown, index: number) => (
            <div key={index} className="card">
              <ItemControls listPath={['work']} index={index} label="job" className="justify-end mb-2" />
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-brand-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-6 h-6 text-brand-600" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3 gap-2">
                    <div className="min-w-0">
                      <Text path={['work', index, 'position']} as="h3" className="text-xl font-semibold text-neutral-900 block" />
                      <Text path={['work', index, 'company']} as="h4" className="text-lg font-medium text-brand-600 block" />
                    </div>
                    <div className="flex items-center text-neutral-600 text-sm mt-2 sm:mt-0">
                      <Calendar className="w-4 h-4 mr-1 flex-shrink-0" />
                      <Text path={['work', index, 'duration']} />
                    </div>
                  </div>

                  <div className="flex items-center text-neutral-600 mb-4">
                    <MapPin className="w-4 h-4 mr-1 flex-shrink-0" />
                    <Text path={['work', index, 'location']} />
                  </div>

                  <div className="mb-6">
                    <Text path={['work', index, 'description']} as="p" multiline className="text-neutral-700 leading-relaxed whitespace-pre-line" />
                  </div>

                  <Tags path={['work', index, 'skills']} tagClassName="px-3 py-1 bg-neutral-100 text-neutral-700 rounded-md text-sm font-medium border border-border" />
                </div>
              </div>
            </div>
          ))}
          <AddButton listPath={['work']} template={NEW_JOB} label="Add job at the bottom" />
        </div>
      </div>
    </section>
  );
};

export default WorkHistory;
