
export enum AgentRole {
  CEO = 'CEO Orchestrator',
  SALES = 'Sales Agent',
  MARKETING = 'Marketing Agent',
  FINANCE = 'Finance Agent',
  OPERATIONS = 'Operations Agent',
  SUPPORT = 'Customer Attention Agent',
  HR = 'Human Resources Agent'
}

export interface AgentArtifact {
  title: string;
  content: string;
  type: 'text' | 'table' | 'chart' | 'list';
  data?: any;
}

export interface DepartmentPlan {
  role: AgentRole;
  status: 'idle' | 'processing' | 'completed' | 'error';
  summary: string;
  artifacts: AgentArtifact[];
  kpis: { name: string; value: string; target: string }[];
}

export interface StrategicResponse {
  executiveSummary: string;
  strategicOptions: { title: string; description: string; tradeOffs: string }[];
  budgetImpact: string;
  headcountImpact: string;
  risks: string[];
  timeline: string;
  departmentalPlans: DepartmentPlan[];
}

export interface AuditLogEntry {
  timestamp: number;
  from: AgentRole;
  to: AgentRole | 'GLOBAL';
  message: string;
  type: 'instruction' | 'report' | 'conflict_resolution';
}

export interface AppState {
  currentPrompt: string;
  isProcessing: boolean;
  strategy: StrategicResponse | null;
  logs: AuditLogEntry[];
}
