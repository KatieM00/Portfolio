import React from 'react';
import { Code, Database, File, Calendar, Shield, Users, MessageCircle, Notebook, Headset, Layout, Bot, FileText, Palette, Github, Gitlab, Laptop } from 'lucide-react';
import { useContent } from '../content/ContentContext';
import { Text, Tags, ItemControls, AddButton } from '../edit/Editable';

const ICONS = { Code, Database, File, Calendar, Shield, Users, MessageCircle, Notebook, Headset, Layout, Bot, FileText, Palette, Github, Gitlab, Laptop };
type IconName = keyof typeof ICONS;

interface Tool { name: string; icon: IconName; level: 'L' | 'M' | 'H'; isLearning?: boolean }

const getIconColor = (level: string) => {
  switch (level) {
    case 'L': return 'text-amber-600';
    case 'M': return 'text-blue-600';
    case 'H': return 'text-emerald-600';
    default: return 'text-neutral-600';
  }
};

const Dots: React.FC<{ level: string }> = ({ level }) => {
  const dotCount = level === 'L' ? 1 : level === 'M' ? 2 : 3;
  return (
    <div className="flex gap-0.5 ml-1">
      {[...Array(3)].map((_, i) => (
        <div key={i} className={`w-1.5 h-1.5 rounded-full ${i < dotCount ? 'bg-brand-600' : 'bg-neutral-300'}`} />
      ))}
    </div>
  );
};

const Skills: React.FC = () => {
  const { content, editing, set } = useContent();
  const tools: Tool[] = content.tools;

  const pill = (skill: Tool, index: number, learning: boolean) => {
    const Icon = ICONS[skill.icon] || Code;
    const cls = learning ? 'bg-violet-50 border-violet-200' : 'bg-emerald-50 border-emerald-100';
    if (!editing) {
      return (
        <div key={index} className={`flex items-center gap-2 px-4 py-2 ${cls} text-neutral-800 border rounded-full text-sm shadow-sm`}>
          <Icon className={`w-4 h-4 ${getIconColor(skill.level)}`} />
          <span className="font-medium">{skill.name}</span>
          <Dots level={skill.level} />
        </div>
      );
    }
    const sel = 'text-xs border border-amber-300 rounded bg-white px-1 py-0.5';
    return (
      <div key={index} className={`flex flex-wrap items-center gap-2 px-3 py-2 ${cls} text-neutral-800 border rounded-xl text-sm shadow-sm`}>
        <Icon className={`w-4 h-4 ${getIconColor(skill.level)}`} />
        <Text path={['tools', index, 'name']} className="font-medium text-sm" />
        <select className={sel} value={skill.level} onChange={(e) => set(['tools', index, 'level'], e.target.value)} title="Level">
          <option value="L">Basic</option><option value="M">Good</option><option value="H">Strong</option>
        </select>
        <select className={sel} value={skill.icon} onChange={(e) => set(['tools', index, 'icon'], e.target.value)} title="Icon">
          {Object.keys(ICONS).map((k) => <option key={k} value={k}>{k}</option>)}
        </select>
        <label className="text-xs flex items-center gap-1">
          <input type="checkbox" checked={!!skill.isLearning} onChange={(e) => set(['tools', index, 'isLearning'], e.target.checked)} /> Learning
        </label>
        <ItemControls listPath={['tools']} index={index} label="tool" horizontal />
      </div>
    );
  };

  const withIndex = tools.map((t, i) => ({ t, i }));
  const regular = withIndex.filter(({ t }) => !t.isLearning);
  const learning = withIndex.filter(({ t }) => t.isLearning);

  return (
    <section id="skills" className="py-12 px-6 lg:px-12 bg-neutral-50 section-divider">
      <div className="max-w-6xl">
        <Text path={['headings', 'skills']} as="h2" className="text-4xl font-bold text-neutral-900 mb-12 block" />

        <Text path={['headings', 'tools']} as="h3" className="text-2xl font-semibold text-neutral-800 mb-4 block" />
        <div className="flex flex-wrap gap-3 mb-12">
          {regular.map(({ t, i }) => pill(t, i, false))}
          <AddButton listPath={['tools']} template={{ name: 'New tool', icon: 'Code', level: 'M', isLearning: false }} label="Add tool" />
        </div>

        {(learning.length > 0 || editing) && (
          <>
            <Text path={['headings', 'learning']} as="h4" className="text-xl font-semibold text-neutral-700 mb-4 block" />
            <div className="flex flex-wrap gap-3 mb-12">
              {learning.map(({ t, i }) => pill(t, i, true))}
              <AddButton listPath={['tools']} template={{ name: 'New skill', icon: 'Code', level: 'L', isLearning: true }} label="Add learning" />
            </div>
          </>
        )}

        <div>
          <Text path={['headings', 'professional']} as="h3" className="text-2xl font-semibold text-neutral-800 mb-8 block" />
          <Tags
            path={['professionalSkills']}
            className="flex flex-wrap gap-3"
            tagClassName="px-4 py-2 bg-brand-600 text-white rounded-full text-sm font-medium hover:bg-brand-700 transition-colors duration-200 cursor-default"
          />
        </div>
      </div>
    </section>
  );
};

export default Skills;
