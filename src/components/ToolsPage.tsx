'use client';

import { useMemo, useState } from 'react';
import { ArrowLeftRight, ClipboardCheck, FlaskConical, Percent, Ruler, Wrench } from 'lucide-react';
import { TOOL_CATEGORIES } from '@/src/config/site';
import { TOOL_REGISTRY } from '@/src/tools/registry';
import type { ToolDefinition } from '@/src/types/qa';

function renderToolIcon(iconName: ToolDefinition['iconName']) {
  switch (iconName) {
    case 'percent':
      return <Percent className="w-4 h-4 shrink-0" />;
    case 'flask':
      return <FlaskConical className="w-4 h-4 shrink-0" />;
    case 'ruler':
      return <Ruler className="w-4 h-4 shrink-0" />;
    case 'clipboard-check':
      return <ClipboardCheck className="w-4 h-4 shrink-0" />;
    case 'arrow-left-right':
      return <ArrowLeftRight className="w-4 h-4 shrink-0" />;
  }
}

export function ToolsPage() {
  const [selectedToolId, setSelectedToolId] = useState<string>(TOOL_REGISTRY[0]?.id ?? '');

  const activeTool = useMemo(
    () => TOOL_REGISTRY.find((t) => t.id === selectedToolId) ?? TOOL_REGISTRY[0],
    [selectedToolId]
  );

  const ActiveComponent = activeTool?.component;

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">الأدوات</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          القسم المخصص للأدوات والآلات الحاسبة التي يطلبها مراقب الجودة.
        </p>
      </div>

      {TOOL_REGISTRY.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center space-y-3">
          <Wrench className="w-7 h-7 accent-text mx-auto stroke-[1.75]" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            لا توجد أدوات مضافة حالياً
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
            عندما يطلب مراقب الجودة أي أداة أو آلة حاسبة محددة هنا في المحادثة، ستُضاف في هذا القسم مباشرة بنفس التنسيق.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {TOOL_REGISTRY.map((tool) => {
              const active = activeTool?.id === tool.id;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => setSelectedToolId(tool.id)}
                  className={`text-right p-4 rounded-xl border transition-colors flex flex-col gap-2 ${
                    active
                      ? 'accent-btn border-transparent'
                      : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    {renderToolIcon(tool.iconName)}
                    <span className={`text-[11px] ${active ? 'opacity-85' : 'text-slate-500 dark:text-slate-400'}`}>
                      {TOOL_CATEGORIES[tool.category]}
                    </span>
                  </div>
                  <div className="text-sm font-semibold leading-snug">{tool.shortTitle}</div>
                </button>
              );
            })}
          </div>

          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
            {ActiveComponent && <ActiveComponent />}
          </section>
        </>
      )}
    </div>
  );
}
