import type {
  ReportPriority,
  ReportStatus,
  UserRole,
} from "@/lib/types/report";

export type StatusTone =
  | "neutral"
  | "accent"
  | "attention"
  | "warning"
  | "complete"
  | "danger";

export interface ReportStatusMeta {
  label: string;
  shortLabel: string;
  description: string;
  tone: StatusTone;
  /** Position in the citizen-facing happy path, `null` for side states. */
  step: number | null;
  terminal: boolean;
}

export const REPORT_STATUS_META: Record<ReportStatus, ReportStatusMeta> = {
  submitted: {
    label: "Chờ tiếp nhận",
    shortLabel: "Chờ tiếp nhận",
    description: "Báo cáo đã được gửi và đang chờ cán bộ tiếp nhận kiểm tra.",
    tone: "neutral",
    step: 1,
    terminal: false,
  },
  accepted: {
    label: "Đã tiếp nhận",
    shortLabel: "Đã tiếp nhận",
    description: "Báo cáo đã được tiếp nhận và đang chờ phân công xử lý.",
    tone: "accent",
    step: 2,
    terminal: false,
  },
  assigned: {
    label: "Đã phân công",
    shortLabel: "Đã phân công",
    description: "Báo cáo đã được giao cho đơn vị và cán bộ xử lý.",
    tone: "accent",
    step: 3,
    terminal: false,
  },
  processing: {
    label: "Đang xử lý",
    shortLabel: "Đang xử lý",
    description: "Đơn vị chức năng đang kiểm tra, xác minh và xử lý.",
    tone: "attention",
    step: 4,
    terminal: false,
  },
  info_requested: {
    label: "Chờ bổ sung",
    shortLabel: "Chờ bổ sung",
    description: "Cán bộ xử lý đã yêu cầu người dân bổ sung thông tin.",
    tone: "warning",
    step: null,
    terminal: false,
  },
  resolved: {
    label: "Chờ phê duyệt",
    shortLabel: "Chờ duyệt",
    description: "Đơn vị đã gửi kết quả, đang chờ cấp giám sát phê duyệt.",
    tone: "attention",
    step: 5,
    terminal: false,
  },
  completed: {
    label: "Đã hoàn thành",
    shortLabel: "Hoàn thành",
    description: "Kết quả xử lý đã được phê duyệt và gửi tới người dân.",
    tone: "complete",
    step: 6,
    terminal: true,
  },
  rejected: {
    label: "Không tiếp nhận",
    shortLabel: "Không tiếp nhận",
    description: "Báo cáo không thuộc phạm vi tiếp nhận hoặc thiếu căn cứ.",
    tone: "danger",
    step: null,
    terminal: true,
  },
};

export const REPORT_STATUSES = Object.keys(
  REPORT_STATUS_META,
) as ReportStatus[];

/** The citizen-facing happy path, used by the status tracker. */
export const REPORT_STATUS_PATH: readonly ReportStatus[] = [
  "submitted",
  "accepted",
  "assigned",
  "processing",
  "resolved",
  "completed",
];

export const REPORT_STATUS_ORDER: readonly ReportStatus[] = [
  "submitted",
  "accepted",
  "assigned",
  "processing",
  "info_requested",
  "resolved",
  "completed",
  "rejected",
];

export interface ReportPriorityMeta {
  label: string;
  shortLabel: string;
  description: string;
  tone: StatusTone;
  order: number;
  slaDays: number;
}

export const REPORT_PRIORITY_META: Record<ReportPriority, ReportPriorityMeta> = {
  low: {
    label: "Thấp",
    shortLabel: "Thấp",
    description: "Không ảnh hưởng trực tiếp đến an toàn hoặc sinh hoạt.",
    tone: "neutral",
    order: 1,
    slaDays: 10,
  },
  normal: {
    label: "Bình thường",
    shortLabel: "Bình thường",
    description: "Cần xử lý theo thời hạn tiêu chuẩn.",
    tone: "accent",
    order: 2,
    slaDays: 7,
  },
  high: {
    label: "Cao",
    shortLabel: "Cao",
    description: "Ảnh hưởng đến sinh hoạt hoặc có dấu hiệu vi phạm rõ ràng.",
    tone: "attention",
    order: 3,
    slaDays: 4,
  },
  urgent: {
    label: "Khẩn cấp",
    shortLabel: "Khẩn cấp",
    description: "Có nguy cơ mất an toàn, cần xử lý trong thời gian ngắn.",
    tone: "danger",
    order: 4,
    slaDays: 2,
  },
};

export const REPORT_PRIORITIES: readonly ReportPriority[] = [
  "low",
  "normal",
  "high",
  "urgent",
];

export const ROLE_LABELS: Record<UserRole, string> = {
  citizen: "Người dân",
  intake: "Cán bộ tiếp nhận",
  processing: "Cán bộ xử lý",
  supervisor: "Giám sát",
  admin: "Quản trị hệ thống",
};

export const ROLE_HOME: Record<UserRole, string> = {
  citizen: "/home",
  intake: "/intake",
  processing: "/processing",
  supervisor: "/supervisor",
  admin: "/admin",
};
