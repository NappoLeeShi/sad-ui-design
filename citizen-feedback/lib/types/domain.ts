import type {
  ReportCategory,
  ReportPriority,
  UserRole,
} from "@/lib/types/report";

export interface Unit {
  id: string;
  name: string;
  shortName: string;
  description: string;
  phone: string;
  email: string;
  active: boolean;
}

export interface UserAccount {
  id: string;
  username: string;
  password: string;
  role: UserRole;
  fullName: string;
  initials: string;
  title: string;
  unitId?: string;
  email: string;
  phone: string;
  active: boolean;
  citizenProfile?: {
    citizenId: string;
    permanentAddress: string;
    dateOfBirth: string;
    gender: string;
    accountLevel: string;
  };
}

export type NotificationKind =
  | "submitted"
  | "accepted"
  | "rejected"
  | "assigned"
  | "processing"
  | "info_requested"
  | "info_provided"
  | "resolved"
  | "completed"
  | "returned"
  | "system";

export interface AppNotification {
  id: string;
  userId: string;
  kind: NotificationKind;
  title: string;
  message: string;
  reportId?: string;
  reportCode?: string;
  createdAt: string;
  readAt?: string;
}

export interface AuditLogEntry {
  id: string;
  at: string;
  actorId?: string;
  actorName: string;
  actorRole: UserRole | "system";
  action: string;
  targetType: "report" | "user" | "unit" | "settings" | "system";
  targetId?: string;
  targetLabel?: string;
  fromValue?: string;
  toValue?: string;
  note?: string;
}

export interface AppSettings {
  enabledCategories: ReportCategory[];
  defaultPriority: ReportPriority;
  pageSize: number;
}

export interface AppStore {
  version: 2;
  seededAt: string;
  updatedAt: string;
  users: UserAccount[];
  units: Unit[];
  reports: import("@/lib/types/report").ReportRecord[];
  notifications: AppNotification[];
  auditLogs: AuditLogEntry[];
  settings: AppSettings;
}

export interface MockSessionV2 {
  userId: string;
  role: UserRole;
  signedInAt: string;
}

export interface ActionResult {
  ok: boolean;
  error?: string;
  reportCode?: string;
  persisted?: boolean;
}

export interface DemoAccountSummary {
  id: string;
  username: string;
  role: UserRole;
  fullName: string;
  title: string;
  initials: string;
  description: string;
}
