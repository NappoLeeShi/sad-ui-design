import type { AuditLogEntry } from "@/lib/types/domain";
import type { UserRole } from "@/lib/types/report";

export const AUDIT_ACTION_LABELS: Record<string, string> = {
  submit: "Gửi báo cáo",
  accept: "Tiếp nhận báo cáo",
  reject: "Không tiếp nhận",
  assign: "Phân công xử lý",
  start: "Bắt đầu xử lý",
  request_info: "Yêu cầu bổ sung",
  provide_info: "Người dân bổ sung thông tin",
  resolve: "Gửi kết quả xử lý",
  approve: "Phê duyệt hoàn thành",
  return: "Trả lại để xử lý",
  activate_user: "Mở khóa tài khoản",
  deactivate_user: "Khóa tài khoản",
  change_unit: "Đổi đơn vị",
  add_unit: "Thêm đơn vị",
  activate_unit: "Kích hoạt đơn vị",
  deactivate_unit: "Ngưng đơn vị",
  enable_category: "Bật danh mục",
  disable_category: "Tắt danh mục",
  update_settings: "Cập nhật cấu hình",
  reset_demo_data: "Khôi phục dữ liệu mẫu",
  seed: "Khởi tạo dữ liệu mẫu",
};

export const AUDIT_TARGET_LABELS: Record<AuditLogEntry["targetType"], string> = {
  report: "Báo cáo",
  user: "Tài khoản",
  unit: "Đơn vị",
  settings: "Cấu hình",
  system: "Hệ thống",
};

export function auditActionLabel(action: string): string {
  return AUDIT_ACTION_LABELS[action] ?? action;
}

const ROLE_AUDIT_LABELS: Record<UserRole | "system", string> = {
  citizen: "Người dân",
  intake: "Cán bộ tiếp nhận",
  processing: "Cán bộ xử lý",
  supervisor: "Giám sát",
  admin: "Quản trị viên",
  system: "Hệ thống",
};

export function auditActorLabel(
  entry: Pick<AuditLogEntry, "actorName" | "actorRole">,
): string {
  return `${entry.actorName} · ${ROLE_AUDIT_LABELS[entry.actorRole]}`;
}
