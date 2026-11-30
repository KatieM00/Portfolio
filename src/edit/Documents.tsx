import React from 'react';
import { FileText } from 'lucide-react';
import { Path, useContent } from '../content/ContentContext';
import { Text, ItemControls, AddButton, UrlField, UploadButton } from './Editable';

/** A list of viewable and downloadable documents, editable in edit mode. */
const Documents: React.FC<{ path: Path; heading?: string }> = ({ path, heading = 'Documents' }) => {
  const { editing, get, resolve, set } = useContent();
  const docs = ((get(path) as { label: string; link: string }[]) || []);
  if (!editing && docs.filter((d) => d.link).length === 0) return null;
  return (
    <div className="mt-6">
      <h5 className="font-medium text-neutral-800 mb-3">{heading}</h5>
      <div className="space-y-2">
        {docs.map((doc, i) =>
          editing ? (
            <div key={i} className="flex flex-wrap items-center gap-2 p-2 rounded border border-amber-200 bg-amber-50/50">
              <Text path={[...path, i, 'label']} className="text-sm" />
              <div className="w-full"><UrlField path={[...path, i, 'link']} label="Link" /></div>
              <UploadButton accept="application/pdf,image/png,image/jpeg,image/webp" label="Upload file" onUploaded={(url) => set([...path, i, 'link'], url)} />
              <ItemControls listPath={path} index={i} label="document" horizontal />
            </div>
          ) : doc.link ? (
            <a key={i} href={resolve(doc.link)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-blue-600 hover:underline text-sm">
              <FileText className="w-4 h-4 flex-shrink-0" /> {doc.label}
            </a>
          ) : null,
        )}
        <AddButton listPath={path} template={{ label: 'New document', link: '' }} label="Add document" />
      </div>
    </div>
  );
};

export default Documents;
