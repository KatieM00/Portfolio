import React from 'react';
import { Heart, Calendar, MapPin, Users } from 'lucide-react';
import { useContent } from '../content/ContentContext';
import { Text, Tags, ItemControls, AddButton } from '../edit/Editable';

const NEW_VOL = { organization: 'Organisation', role: 'Role', duration: 'Start - End', location: 'Location', description: 'What you did.', impact: 'The difference it made.', skills: [] };

const Volunteering: React.FC = () => {
  const { content } = useContent();

  return (
    <section id="volunteering" className="py-12 px-6 lg:px-12 bg-neutral-50 section-divider">
      <div className="max-w-4xl">
        <Text path={['headings', 'volunteering']} as="h2" className="text-4xl font-bold text-neutral-900 mb-12 block" />

        <div className="space-y-8">
          {content.volunteering.map((_: unknown, index: number) => (
            <div key={index} className="card">
              <ItemControls listPath={['volunteering']} index={index} label="volunteering role" className="justify-end mb-2" />
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0 border border-blue-200">
                  <Heart className="w-6 h-6 text-blue-600" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3 gap-2">
                    <div className="min-w-0">
                      <Text path={['volunteering', index, 'role']} as="h3" className="text-xl font-semibold text-neutral-900 block" />
                      <Text path={['volunteering', index, 'organization']} as="h4" className="text-lg font-medium text-brand-600 block" />
                    </div>
                    <div className="flex items-center text-neutral-600 text-sm mt-2 sm:mt-0">
                      <Calendar className="w-4 h-4 mr-1 flex-shrink-0" />
                      <Text path={['volunteering', index, 'duration']} />
                    </div>
                  </div>

                  <div className="flex items-center text-neutral-600 mb-4">
                    <MapPin className="w-4 h-4 mr-1 flex-shrink-0" />
                    <Text path={['volunteering', index, 'location']} />
                  </div>

                  <div className="mb-6">
                    <Text path={['volunteering', index, 'description']} as="p" multiline className="text-neutral-700 leading-relaxed" />
                  </div>

                  <div className="bg-brand-50 p-4 rounded-lg mb-6 border border-brand-200">
                    <div className="flex items-center mb-2">
                      <Users className="w-5 h-5 text-brand-700 mr-2" />
                      <span className="font-medium text-brand-800">Impact & Results</span>
                    </div>
                    <Text path={['volunteering', index, 'impact']} as="p" multiline className="text-brand-700 text-sm leading-relaxed" />
                  </div>

                  <Tags path={['volunteering', index, 'skills']} tagClassName="px-3 py-1 bg-blue-50 text-blue-700 rounded-md text-sm font-medium border border-blue-200" />
                </div>
              </div>
            </div>
          ))}
          <AddButton listPath={['volunteering']} template={NEW_VOL} label="Add volunteering role" />
        </div>
      </div>
    </section>
  );
};

export default Volunteering;
