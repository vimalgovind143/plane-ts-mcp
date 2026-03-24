// Plane API Type Definitions

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  workspace: string;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  email: string;
  display_name: string;
  avatar?: string;
}

export interface State {
  id: string;
  name: string;
  color: string;
  sequence: number;
}

export interface Label {
  id: string;
  name: string;
  color: string;
  description?: string;
}

export interface Issue {
  id: string;
  sequence_id: number;
  name: string;
  description: string;
  description_html: string;
  priority: "urgent" | "high" | "medium" | "low" | "none";
  state: State;
  assignees: User[];
  labels: Label[];
  created_by: User;
  created_at: string;
  updated_at: string;
}

export interface Cycle {
  id: string;
  name: string;
  description: string;
  start_date: string;
  end_date: string;
  status: "draft" | "active" | "completed" | "cancelled";
  total_issues: number;
  completed_issues: number;
  created_at: string;
}

export interface Module {
  id: string;
  name: string;
  description: string;
  total_issues: number;
  completed_issues: number;
  created_at: string;
}

export interface Page {
  id: string;
  name: string;
  description: string;
  description_html: string;
  created_by: User;
  created_at: string;
  updated_at: string;
}

export interface Comment {
  id: string;
  comment: string;
  comment_html: string;
  created_by: User;
  created_at: string;
  updated_at: string;
}

export interface Member {
  id: string;
  user: User;
  role: "admin" | "member" | "guest" | "viewer";
}

export interface SearchResult {
  type: "issue" | "page" | "module" | "cycle";
  id: string;
  name: string;
  description: string;
  project?: string;
  highlight?: string;
}

export interface PaginatedResponse<T> {
  results: T[];
  next_cursor?: string;
  prev_cursor?: string;
  next_page_results?: boolean;
  prev_page_results?: boolean;
  count?: number;
  total_pages?: number;
  total_results?: number;
}

// Issue Activity (change history)
export interface IssueActivity {
  id: string;
  issue: string;
  actor: User;
  field: string;
  old_value: string | null;
  new_value: string | null;
  verb: string;
  comment?: string;
  created_at: string;
  updated_at: string;
}

// Issue Attachment
export interface Attachment {
  id: string;
  issue: string;
  attributes: {
    name: string;
    size: number;
  };
  asset: string;
  created_by: User;
  created_at: string;
  updated_at: string;
}

// Issue Link
export interface IssueLink {
  id: string;
  issue: string;
  title: string;
  url: string;
  metadata?: Record<string, any>;
  created_by: User;
  created_at: string;
  updated_at: string;
}

// Issue Relation (linked issues)
export interface IssueRelation {
  id: string;
  issue: string;
  related_issue: string;
  relation_type: "blocked_by" | "blocks" | "relates_to" | "duplicate";
  created_at: string;
}

// Sub-issue structure
export interface SubIssue extends Issue {
  parent: string;
}

// Estimate point
export interface Estimate {
  id: string;
  name: string;
  description?: string;
  points: EstimatePoint[];
}

export interface EstimatePoint {
  id: string;
  key: number;
  value: string;
  description?: string;
}

// View (saved filter)
export interface View {
  id: string;
  name: string;
  description?: string;
  query: Record<string, any>;
  query_data: Record<string, any>;
  filters: Record<string, any>;
  created_by: User;
  created_at: string;
  updated_at: string;
}

// Cycle Issue (issue in a cycle)
export interface CycleIssue {
  id: string;
  cycle: string;
  issue: string;
  created_at: string;
}

// Module Issue (issue in a module)
export interface ModuleIssue {
  id: string;
  module: string;
  issue: string;
  created_at: string;
}

// Create/Update DTOs
export interface CreateIssueData {
  name: string;
  description?: string;
  description_html?: string;
  priority?: "urgent" | "high" | "medium" | "low" | "none";
  state_id?: string;
  assignee_ids?: string[];
  label_ids?: string[];
  parent_id?: string;
  cycle_id?: string;
  module_ids?: string[];
  estimate_point?: number;
  start_date?: string;
  target_date?: string;
}

export interface UpdateIssueData {
  name?: string;
  description?: string;
  description_html?: string;
  priority?: "urgent" | "high" | "medium" | "low" | "none";
  state_id?: string;
  assignee_ids?: string[];
  label_ids?: string[];
  parent_id?: string;
  estimate_point?: number;
  start_date?: string;
  target_date?: string;
}

export interface CreateCycleData {
  name: string;
  description?: string;
  start_date?: string;
  end_date?: string;
}

export interface UpdateCycleData {
  name?: string;
  description?: string;
  start_date?: string;
  end_date?: string;
}

export interface CreateModuleData {
  name: string;
  description?: string;
  start_date?: string;
  target_date?: string;
  lead_id?: string;
  member_ids?: string[];
}

export interface UpdateModuleData {
  name?: string;
  description?: string;
  start_date?: string;
  target_date?: string;
  lead_id?: string;
  member_ids?: string[];
}

export interface CreatePageData {
  name: string;
  description?: string;
  description_html?: string;
  access?: "public" | "private";
}

export interface UpdatePageData {
  name?: string;
  description?: string;
  description_html?: string;
  access?: "public" | "private";
}

export interface CreateLabelData {
  name: string;
  color?: string;
  description?: string;
}

export interface CreateStateData {
  name: string;
  color?: string;
  group: "backlog" | "unstarted" | "started" | "completed" | "cancelled";
  description?: string;
}

export interface CreateIssueLinkData {
  title: string;
  url: string;
}

export interface CreateIssueRelationData {
  related_issue: string;
  relation_type: "blocked_by" | "blocks" | "relates_to" | "duplicate";
}
