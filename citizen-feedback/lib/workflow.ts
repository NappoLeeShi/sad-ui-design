import type {
  ReportPriority,
  ReportRecord,
  ReportStatus,
  TimelineAction,
  UserRole,
  WorkflowAction,
} from "@/lib/types/report";
import { REPORT_PRIORITY_META } from "@/lib/report-status";

export interface WorkflowActionMeta {
  action: WorkflowAction;
  label: string;
  shortLabel: string;
  description: string;
  from: ReportStatus[];
  to: ReportStatus;
  roles: UserRole[];
  /** Human-readable summary of the payload the dialog must collect. */
  payloadHint: string;
  confirm?: boolean;
  tone: "primary" | "secondary" | "danger";
}

export const WORKFLOW_ACTIONS: Record<WorkflowAction, WorkflowActionMeta> = {
  accept: {
    action: "accept",
    label: "Tiếp nhận báo cáo",
    shortLabel: "Tiếp nhận",
    description:
      "Ghi nhận báo cáo vào hàng đợi xử lý. Người dân sẽ nhận được thông báo.",
    from: ["submitted"],
    to: "accepted",
    roles: ["intake"],
    payloadHint: "Ghi chú tiếp nhận (không bắt buộc)",
    tone: "primary",
  },
  reject: {
    action: "reject",
    label: "Không tiếp nhận",
    shortLabel: "Từ chối",
    description:
      "Kết thúc báo cáo vì không thuộc phạm vi hoặc không đủ căn cứ tiếp nhận.",
    from: ["submitted", "accepted"],
    to: "rejected",
    roles: ["intake"],
    payloadHint: "Lý do không tiếp nhận (bắt buộc)",
    confirm: true,
    tone: "danger",
  },
  assign: {
    action: "assign",
    label: "Phân công xử lý",
    shortLabel: "Phân công",
    description:
      "Giao báo cáo cho một đơn vị và cán bộ xử lý, kèm thời hạn xử lý.",
    from: ["accepted"],
    to: "assigned",
    roles: ["intake"],
    payloadHint: "Đơn vị, cán bộ, mức ưu tiên và thời hạn",
    tone: "primary",
  },
  start: {
    action: "start",
    label: "Bắt đầu xử lý",
    shortLabel: "Bắt đầu",
    description:
      "Xác nhận đã tiếp nhận nhiệm vụ và chuyển báo cáo sang trạng thái đang xử lý.",
    from: ["assigned"],
    to: "processing",
    roles: ["processing"],
    payloadHint: "Ghi chú bắt đầu xử lý (không bắt buộc)",
    tone: "primary",
  },
  request_info: {
    action: "request_info",
    label: "Yêu cầu bổ sung",
    shortLabel: "Yêu cầu bổ sung",
    description:
      "Gửi yêu cầu tới người dân để bổ sung thông tin còn thiếu. Báo cáo tạm dừng xử lý.",
    from: ["processing"],
    to: "info_requested",
    roles: ["processing", "intake"],
    payloadHint: "Nội dung cần bổ sung (bắt buộc)",
    tone: "secondary",
  },
  provide_info: {
    action: "provide_info",
    label: "Gửi thông tin bổ sung",
    shortLabel: "Bổ sung thông tin",
    description:
      "Phản hồi yêu cầu của cán bộ xử lý. Báo cáo tiếp tục được xử lý.",
    from: ["info_requested"],
    to: "processing",
    roles: ["citizen"],
    payloadHint: "Thông tin bổ sung (bắt buộc)",
    tone: "primary",
  },
  resolve: {
    action: "resolve",
    label: "Gửi kết quả xử lý",
    shortLabel: "Gửi kết quả",
    description:
      "Ghi nhận kết quả và chuyển báo cáo tới cấp giám sát để phê duyệt.",
    from: ["processing"],
    to: "resolved",
    roles: ["processing"],
    payloadHint: "Kết quả xử lý và các bước đã thực hiện (bắt buộc)",
    confirm: true,
    tone: "primary",
  },
  approve: {
    action: "approve",
    label: "Phê duyệt hoàn thành",
    shortLabel: "Phê duyệt",
    description:
      "Chấp thuận kết quả, đóng báo cáo và gửi kết quả chính thức tới người dân.",
    from: ["resolved"],
    to: "completed",
    roles: ["supervisor"],
    payloadHint: "Nhận xét phê duyệt (không bắt buộc)",
    confirm: true,
    tone: "primary",
  },
  return: {
    action: "return",
    label: "Trả lại xử lý",
    shortLabel: "Trả lại",
    description:
      "Yêu cầu đơn vị làm rõ hoặc xử lý lại trước khi phê duyệt kết quả.",
    from: ["resolved"],
    to: "processing",
    roles: ["supervisor"],
    payloadHint: "Lý do trả lại (bắt buộc)",
    confirm: true,
    tone: "danger",
  },
};

export const TIMELINE_ACTION_LABELS: Record<TimelineAction, string> = {
  submit: "Gửi báo cáo",
  accept: "Tiếp nhận báo cáo",
  reject: "Không tiếp nhận",
  assign: "Phân công xử lý",
  start: "Bắt đầu xử lý",
  request_info: "Yêu cầu bổ sung thông tin",
  provide_info: "Người dân bổ sung thông tin",
  resolve: "Gửi kết quả xử lý",
  approve: "Phê duyệt hoàn thành",
  return: "Trả lại để xử lý",
};

export interface WorkflowActor {
  id: string;
  role: UserRole;
}

/** Returns the actions the actor may perform on this report right now. */
export function getAvailableActions(
  report: ReportRecord,
  actor: WorkflowActor,
): WorkflowActionMeta[] {
  return Object.values(WORKFLOW_ACTIONS).filter((meta) => {
    if (!meta.roles.includes(actor.role)) return false;
    if (!meta.from.includes(report.status)) return false;
    if (meta.action === "provide_info") {
      return report.createdByUserId === actor.id;
    }
    if (actor.role === "processing") {
      return report.assignedOfficerId === actor.id;
    }
    return true;
  });
}

export function isActionAvailable(
  report: ReportRecord,
  actor: WorkflowActor,
  action: WorkflowAction,
): boolean {
  return getAvailableActions(report, actor).some(
    (meta) => meta.action === action,
  );
}

export function canViewReport(
  report: ReportRecord,
  actor: WorkflowActor,
): boolean {
  if (actor.role === "citizen") return report.createdByUserId === actor.id;
  if (actor.role === "processing") {
    return report.assignedOfficerId === actor.id;
  }
  return actor.role === "intake" ||
    actor.role === "supervisor" ||
    actor.role === "admin";
}

export function derivePriority(input: {
  category: "individual" | "infrastructure";
  details: {
    severity?: string;
    behaviorType?: string;
  };
}): ReportPriority {
  if (input.category === "infrastructure") {
    if (input.details.severity === "high") return "high";
    if (input.details.severity === "low") return "low";
    return "normal";
  }

  if (
    input.details.behaviorType === "harassment" ||
    input.details.behaviorType === "property"
  ) {
    return "high";
  }
  if (input.details.behaviorType === "fraud") return "high";
  return "normal";
}

export function dueDateFor(
  priority: ReportPriority,
  from: Date = new Date(),
): string {
  const due = new Date(from);
  due.setDate(due.getDate() + REPORT_PRIORITY_META[priority].slaDays);
  due.setHours(17, 0, 0, 0);
  return due.toISOString();
}

export function isOverdue(
  report: ReportRecord,
  now: Date = new Date(),
): boolean {
  if (!report.dueAt) return false;
  if (report.status === "completed" || report.status === "rejected") {
    return false;
  }
  return new Date(report.dueAt).getTime() < now.getTime();
}

export function daysUntil(isoDate: string, now: Date = new Date()): number {
  return Math.ceil(
    (new Date(isoDate).getTime() - now.getTime()) / 86_400_000,
  );
}

export function reportProcessingDays(
  report: ReportRecord,
  now: Date = new Date(),
): number {
  const end =
    report.status === "completed" || report.status === "rejected"
      ? new Date(report.statusUpdatedAt).getTime()
      : now.getTime();
  return Math.max(
    0,
    Math.round((end - new Date(report.submittedAt).getTime()) / 86_400_000),
  );
}
