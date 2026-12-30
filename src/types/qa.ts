export type AppRoute = 'overview' | 'issues' | 'topics' | 'tools' | 'archive';

export type AccentColorId = 'blue' | 'emerald' | 'teal' | 'indigo' | 'slate' | 'amber';

export type IssueStatus = 'open' | 'in_review' | 'resolved' | 'monitoring';

export type IssueSeverity = 'critical' | 'high' | 'medium' | 'low';

export type LabDepartmentId =
  | 'chemistry'
  | 'microbiology'
  | 'glassware'
  | 'calibration'
  | 'cold_storage'
  | 'packaging';

export interface LabPhoto {
  id: string;
  url: string;
  caption: string;
  takenAt?: string;
}

export interface IssueRecord {
  id: string;
  code: string;
  title: string;
  department: LabDepartmentId;
  severity: IssueSeverity;
  status: IssueStatus;
  location: string;
  reportedAt: string;
  updatedAt: string;
  reportedBy: string;
  summary: string;
  observation: string;
  rootCause?: string;
  correctiveAction?: string;
  photos: LabPhoto[];
  tags?: string[];
}

export interface TopicSection {
  id: string;
  heading: string;
  body: string;
  layout?: 'split' | 'stacked' | 'gallery';
  photos: LabPhoto[];
  checklist?: string[];
}

export interface TopicPage {
  id: string;
  slug: string;
  title: string;
  category: string;
  department: LabDepartmentId;
  summary: string;
  updatedAt: string;
  author: string;
  coverPhoto?: string;
  customReportId?: string;
  sections: TopicSection[];
}

export type ToolCategory = 'calculations' | 'measurements' | 'sampling' | 'conversions';

export interface ToolDefinition {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  category: ToolCategory;
  iconName: 'percent' | 'flask' | 'ruler' | 'arrow-left-right' | 'clipboard-check';
  component: React.ComponentType;
}

export interface QAStoreSnapshot {
  version: number;
  issues: IssueRecord[];
  topics: TopicPage[];
  exportedAt?: string;
}
