/** Shared domain types for the SAD reporting prototype. */

export type ReportCategory = "individual" | "infrastructure";

/**
 * The single status model used by every role. A report only moves through
 * the transitions declared in `lib/workflow.ts`.
 */
export type ReportStatus =
  | "submitted"
  | "accepted"
  | "assigned"
  | "processing"
  | "info_requested"
  | "resolved"
  | "completed"
  | "rejected";

export type ReportPriority = "low" | "normal" | "high" | "urgent";

export type UserRole =
  | "citizen"
  | "intake"
  | "processing"
  | "supervisor"
  | "admin";

export type WorkflowAction =
  | "accept"
  | "reject"
  | "assign"
  | "start"
  | "request_info"
  | "provide_info"
  | "resolve"
  | "approve"
  | "return";

export type TimelineAction = WorkflowAction | "submit";

export interface MockUserProfile {
  id: string;
  fullName: string;
  citizenId: string;
  permanentAddress: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  accountLevel: string;
  initials: string;
}

export interface ReportReporter {
  fullName: string;
  citizenId: string;
  permanentAddress: string;
  phone?: string;
}

export interface ReportEvidence {
  id: string;
  name: string;
  type: string;
  size: number;
  dataUrl: string;
}

export interface ReportLocation {
  address: string;
  lat?: number;
  lng?: number;
  source?: "manual" | "map" | "geolocation";
  unknown?: boolean;
}

export interface ReportTimelineEvent {
  id: string;
  action: TimelineAction;
  fromStatus?: ReportStatus;
  toStatus: ReportStatus;
  at: string;
  actorId?: string;
  actorName: string;
  actorRole: UserRole | "system";
  note?: string;
}

export interface ReportResolution {
  summary: string;
  actions?: string;
  resolvedAt: string;
  resolvedBy: string;
  resolvedByName: string;
  approvedAt?: string;
  approvedBy?: string;
  approvedByName?: string;
  approvalNote?: string;
  returnedAt?: string;
  returnedBy?: string;
  returnedByName?: string;
  returnNote?: string;
  returnCount?: number;
}

export interface ReportInfoRequest {
  message: string;
  requestedAt: string;
  requestedBy: string;
  requestedByName: string;
  response?: string;
  respondedAt?: string;
  respondedByName?: string;
}

export type ReportSubjectType = "individual" | "organization" | "unknown";

export interface IndividualReportDetails {
  organizationName?: string;
  representativeRole?: string;
  subjectType: ReportSubjectType;
  subjectName?: string;
  subjectIdentifier?: string;
  subjectAddress?: string;
  subjectDescription?: string;
  behaviorType: string;
  behaviorOther?: string;
  occurredAt?: string;
  timeUnknown: boolean;
  locationUnknown: boolean;
}

export interface InfrastructureReportDetails {
  infrastructureType: string;
  infrastructureTypeOther?: string;
  issueType: string;
  issueTypeOther?: string;
  severity?: string;
  summary?: string;
}

export interface ReportRecordBase {
  id: string;
  code: string;
  title: string;
  description: string;
  submittedAt: string;
  status: ReportStatus;
  statusUpdatedAt: string;
  priority: ReportPriority;
  dueAt?: string;
  reporter: ReportReporter;
  location?: ReportLocation;
  evidence: ReportEvidence[];
  timeline: ReportTimelineEvent[];
  createdByUserId: string;
  assignedUnitId?: string;
  assignedOfficerId?: string;
  resolution?: ReportResolution;
  infoRequest?: ReportInfoRequest;
  rejectionReason?: string;
}

export interface IndividualReportRecord extends ReportRecordBase {
  category: "individual";
  details: IndividualReportDetails;
}

export interface InfrastructureReportRecord extends ReportRecordBase {
  category: "infrastructure";
  details: InfrastructureReportDetails;
}

export type ReportRecord = IndividualReportRecord | InfrastructureReportRecord;

export type NewReportInput =
  | {
      category: "individual";
      title: string;
      description: string;
      details: IndividualReportDetails;
      location?: ReportLocation;
      evidence?: ReportEvidence[];
    }
  | {
      category: "infrastructure";
      title: string;
      description: string;
      details: InfrastructureReportDetails;
      location?: ReportLocation;
      evidence?: ReportEvidence[];
    };

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
}

export interface ReportOptions {
  evidence: {
    maxImages: number;
    maxSizeMb: number;
    acceptedTypes: string[];
  };
  individual: {
    subjectTypes: SelectOption[];
    behaviors: SelectOption[];
  };
  infrastructure: {
    types: SelectOption[];
    issues: SelectOption[];
    severities: SelectOption[];
  };
}

export interface CreateReportResult {
  record: ReportRecord;
  persisted: boolean;
}
