import type { ToolDefinition } from '@/src/types/qa';

/**
 * سجل الأدوات والحاسبات — فارغ حالياً.
 * عندما يطلب مراقب الجودة أداة أو آلة حاسبة محددة، تُنشأ في ملف مستقل داخل src/tools/
 * وتُسجّل هنا فقط دون تعديل هيكل المشروع.
 */
export const TOOL_REGISTRY: ToolDefinition[] = [];
