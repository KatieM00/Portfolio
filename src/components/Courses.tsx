import React from 'react';
import { BookOpen, Calendar, MapPin } from 'lucide-react';
import { useContent } from '../content/ContentContext';
import { Text, Tags, ItemControls, AddButton } from '../edit/Editable';
import Documents from '../edit/Documents';

const NEW_COURSE = { title: 'Course title', institution: 'Provider', duration: 'Year', location: 'Online', description: 'What the course covered.', skills: [] };

const Courses: React.FC = () => {
  const { content } = useContent();

  return (
    <section id="courses" className="py-12 px-6 lg:px-12 bg-neutral-50 section-divider">
      <div className="max-w-4xl">
        <Text path={['headings', 'courses']} as="h2" className="text-4xl font-bold text-neutral-900 mb-12 block" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {content.courses.map((_: unknown, index: number) => (
            <div key={index} className="card">
              <ItemControls listPath={['courses']} index={index} label="course" className="justify-end mb-2" />
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0 border border-blue-200">
                  <BookOpen className="w-5 h-5 text-blue-600" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-2 gap-2">
                    <div className="flex-1 min-w-0">
                      <Text path={['courses', index, 'title']} as="h3" className="text-lg font-semibold text-neutral-900 leading-tight block" />
                      <Text path={['courses', index, 'institution']} as="h4" className="text-base font-medium text-brand-600 block" />
                    </div>
                    <div className="flex items-center text-neutral-600 text-sm mt-1 sm:mt-0 sm:ml-4">
                      <Calendar className="w-4 h-4 mr-1 flex-shrink-0" />
                      <Text path={['courses', index, 'duration']} />
                    </div>
                  </div>

                  <div className="flex items-center text-neutral-600 mb-3">
                    <MapPin className="w-4 h-4 mr-1 flex-shrink-0" />
                    <Text path={['courses', index, 'location']} />
                  </div>

                  <div className="mb-4">
                    <Text path={['courses', index, 'description']} as="p" multiline className="text-neutral-700 leading-relaxed text-sm" />
                  </div>

                  <Tags path={['courses', index, 'skills']} tagClassName="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs font-medium border border-blue-200" />
                  <Documents path={['courses', index, 'documents']} />
                </div>
              </div>
            </div>
          ))}
        </div>
        <AddButton listPath={['courses']} template={NEW_COURSE} label="Add course" className="mt-6" />
      </div>
    </section>
  );
};

export default Courses;
