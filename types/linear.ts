export interface LinearProject {
  id: string;
  name: string;
}

export interface LinearWorkflowState {
  id: string;
  name: string;
  // e.g. "backlog" | "unstarted" | "started" | "completed" | "canceled"
  type?: string;
}

export interface LinearIssueType {
  id: string;
  name: string;
}

export interface LinearPriorityOption {
  id: string; // stringified numeric value for convenience
  value: number; // 0..4
  name: string; // human-readable label
}


