import reportOptionsJson from "@/data/mock/report_options.json";
import type {
  ActionResult,
  AppNotification,
  AppStore,
  AuditLogEntry,
  Unit,
  UserAccount,
} from "@/lib/types/domain";
import type {
  NewReportInput,
  ReportCategory,
  ReportPriority,
  ReportRecord,
  ReportStatus,
  ReportTimelineEvent,
  SelectOption,
  UserRole,
  WorkflowAction,
} from "@/lib/types/report";
import {
  REPORT_CATEGORY_META,
  REPORT_CATEGORIES,
} from "@/lib/report-catalog";
import { REPORT_PRIORITY_META } from "@/lib/report-status";
import {
  WORKFLOW_ACTIONS,
  derivePriority,
  dueDateFor,
} from "@/lib/workflow";

import { createSeedStore, DEMO_PASSWORD } from "./seed";
import { isBrowser, readStoredJson, STORAGE_KEYS, writeStoredJson } from "./storage";

export const STORE_CHANGED_EVENT = "sad:store-changed";

const reportOptions = reportOptionsJson as {
  individual: { subjectTypes: SelectOption[]; behaviors: SelectOption[] };
  infrastructure: { types: SelectOption[]; issues: SelectOption[] };
};

let cachedStore: AppStore | null = null;

function clone<T>(value: T): T {
  if (typeof structuredClone === "function") return structuredClone(value);
  return JSON.parse(JSON.stringify(value)) as T;
}

export function newId(prefix: string): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function isStore(value: unknown): value is AppStore {
  if (!value || typeof value !== "object") return false;
  const store = value as Partial<AppStore>;
  return (
    store.version === 2 &&
    Array.isArray(store.users) &&
    Array.isArray(store.units) &&
    Array.isArray(store.reports) &&
    Array.isArray(store.notifications) &&
    Array.isArray(store.auditLogs) &&
    !!store.settings &&
    typeof store.seededAt === "string"
  );
}

/**
 * Returns the persisted mock store. On the server it returns a freshly built
 * seed store, which is only used for static metadata and never hydrated into
 * the client tree.
 */
export function getStore(): AppStore {
  if (cachedStore) return cachedStore;

  if (!isBrowser()) return createSeedStore();

  const stored = readStoredJson<unknown>(STORAGE_KEYS.store);
  if (isStore(stored)) {
    cachedStore = stored;
    return stored;
  }

  const seed = createSeedStore();
  writeStoredJson(STORAGE_KEYS.store, seed);
  cachedStore = seed;
  return seed;
}

export function refreshStore(): void {
  cachedStore = null;
  if (isBrowser()) window.dispatchEvent(new Event(STORE_CHANGED_EVENT));
}

function writeStore(store: AppStore): boolean {
  const next = { ...store, updatedAt: new Date().toISOString() };
  cachedStore = next;
  const persisted = writeStoredJson(STORAGE_KEYS.store, next);
  if (isBrowser()) window.dispatchEvent(new Event(STORE_CHANGED_EVENT));
  return persisted;
}

export function subscribeToStore(callback: () => void): () => void {
  if (!isBrowser()) return () => {};

  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEYS.store) {
      cachedStore = null;
      callback();
    }
  };

  window.addEventListener("storage", onStorage);
  window.addEventListener(STORE_CHANGED_EVENT, callback);

  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(STORE_CHANGED_EVENT, callback);
  };
}

/* -------------------------------------------------------------------------- */
/* Lookups                                                                    */
/* -------------------------------------------------------------------------- */

export function findUser(store: AppStore, userId: string): UserAccount | undefined {
  return store.users.find((user) => user.id === userId);
}

export function findUnit(store: AppStore, unitId?: string): Unit | undefined {
  if (!unitId) return undefined;
  return store.units.find((unit) => unit.id === unitId);
}

export function unitName(store: AppStore, unitId?: string): string {
  return findUnit(store, unitId)?.name ?? "Chưa phân công";
}

export function findReport(
  store: AppStore,
  reportIdOrCode: string,
): ReportRecord | undefined {
  const needle = reportIdOrCode.toLowerCase();
  return store.reports.find(
    (report) =>
      report.id.toLowerCase() === needle ||
      report.code.toLowerCase() === needle,
  );
}

export function officerOptions(store: AppStore, unitId?: string): UserAccount[] {
  return store.users.filter(
    (user) =>
      user.role === "processing" &&
      user.active &&
      (!unitId || user.unitId === unitId),
  );
}

export function notifyRecipients(
  store: AppStore,
  role: UserRole,
): UserAccount[] {
  return store.users.filter((user) => user.role === role && user.active);
}

/* -------------------------------------------------------------------------- */
/* Notifications                                                              */
/* -------------------------------------------------------------------------- */

function makeNotification(
  userId: string,
  kind: AppNotification["kind"],
  title: string,
  message: string,
  report: ReportRecord,
  at: string,
): AppNotification {
  return {
    id: newId("ntf"),
    userId,
    kind,
    title,
    message,
    reportId: report.id,
    reportCode: report.code,
    createdAt: at,
  };
}

function pushNotification(
  store: AppStore,
  notification: AppNotification,
): void {
  store.notifications = [notification, ...store.notifications];
}

export function notificationsFor(
  store: AppStore,
  userId: string,
): AppNotification[] {
  return [...store.notifications]
    .filter((item) => item.userId === userId)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
}

export function unreadNotificationCount(
  store: AppStore,
  userId: string,
): number {
  return store.notifications.filter(
    (item) => item.userId === userId && !item.readAt,
  ).length;
}

export function markNotificationRead(
  notificationId: string,
  userId: string,
): ActionResult {
  const store = clone(getStore());
  const item = store.notifications.find(
    (notification) =>
      notification.id === notificationId && notification.userId === userId,
  );
  if (!item) return { ok: false, error: "Không tìm thấy thông báo." };
  if (!item.readAt) {
    item.readAt = new Date().toISOString();
    return { ok: true, persisted: writeStore(store) };
  }
  return { ok: true, persisted: true };
}

export function markAllNotificationsRead(userId: string): ActionResult {
  const store = clone(getStore());
  const at = new Date().toISOString();
  let changed = false;
  store.notifications = store.notifications.map((item) => {
    if (item.userId === userId && !item.readAt) {
      changed = true;
      return { ...item, readAt: at };
    }
    return item;
  });
  if (!changed) return { ok: true, persisted: true };
  return { ok: true, persisted: writeStore(store) };
}

/* -------------------------------------------------------------------------- */
/* Report creation                                                            */
/* -------------------------------------------------------------------------- */

function nextCode(category: ReportCategory, reports: ReportRecord[]): string {
  const meta = REPORT_CATEGORY_META[category];
  const year = new Date().getFullYear();
  const pattern = new RegExp(`^${meta.codePrefix}-${year}-(\\d+)$`);
  const highest = reports.reduce((max, report) => {
    const match = pattern.exec(report.code);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return `${meta.codePrefix}-${year}-${String(highest + 1).padStart(4, "0")}`;
}

export function createReport(
  input: NewReportInput,
  actorId: string,
): {
  record?: ReportRecord;
  persisted: boolean;
  error?: string;
} {
  const store = clone(getStore());
  const actor = findUser(store, actorId);

  if (!actor || actor.role !== "citizen" || !actor.active) {
    return { persisted: false, error: "Chỉ người dân đang hoạt động mới có thể gửi báo cáo." };
  }
  if (!store.settings.enabledCategories.includes(input.category)) {
    return {
      persisted: false,
      error: "Danh mục này đang tạm đóng. Vui lòng chọn danh mục khác.",
    };
  }

  const now = new Date();
  const timestamp = now.toISOString();
  const code = nextCode(input.category, store.reports);
  const priority = derivePriority({
    category: input.category,
    details: input.details as { severity?: string; behaviorType?: string },
  });
  const profile = actor.citizenProfile;

  const base = {
    id: code.toLowerCase(),
    code,
    title: input.title,
    description: input.description,
    submittedAt: timestamp,
    status: "submitted" as const,
    statusUpdatedAt: timestamp,
    priority,
    dueAt: dueDateFor(priority, now),
    reporter: {
      fullName: actor.fullName,
      citizenId: profile?.citizenId ?? "Chưa cập nhật",
      permanentAddress: profile?.permanentAddress ?? "Chưa cập nhật",
      phone: actor.phone,
    },
    location: input.location,
    evidence: input.evidence ?? [],
    timeline: [
      {
        id: newId("tl"),
        action: "submit" as const,
        toStatus: "submitted" as const,
        at: timestamp,
        actorId: actor.id,
        actorName: actor.fullName,
        actorRole: "citizen" as const,
        note: "Báo cáo được gửi từ ứng dụng.",
      },
    ],
    createdByUserId: actor.id,
  };

  const record: ReportRecord =
    input.category === "individual"
      ? { ...base, category: "individual", details: input.details }
      : { ...base, category: "infrastructure", details: input.details };

  store.reports = [record, ...store.reports];
  store.auditLogs = [
    {
      id: newId("aud"),
      at: timestamp,
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: "citizen",
      action: "submit",
      targetType: "report",
      targetId: record.id,
      targetLabel: record.code,
      toValue: "submitted",
      note: record.title,
    },
    ...store.auditLogs,
  ];

  for (const officer of notifyRecipients(store, "intake")) {
    pushNotification(
      store,
      makeNotification(
        officer.id,
        "submitted",
        "Báo cáo mới cần tiếp nhận",
        `${record.code} · ${record.title}`,
        record,
        timestamp,
      ),
    );
  }

  if (store.settings.enabledCategories.length === 0) {
    store.settings.enabledCategories = [...REPORT_CATEGORIES];
  }

  const persisted = writeStore(store);
  return { record, persisted };
}

/* -------------------------------------------------------------------------- */
/* Workflow transitions                                                       */
/* -------------------------------------------------------------------------- */

export interface TransitionInput {
  reportId: string;
  actorId: string;
  action: WorkflowAction;
  note?: string;
  rejectionReason?: string;
  infoMessage?: string;
  infoResponse?: string;
  assignment?: {
    unitId: string;
    officerId: string;
    priority: ReportPriority;
    dueAt?: string;
  };
  resolution?: {
    summary: string;
    actions?: string;
  };
}

interface TransitionNotification {
  userId: string;
  kind: AppNotification["kind"];
  title: string;
  message: string;
}

function notificationsForTransition(
  report: ReportRecord,
  actor: UserAccount,
  action: WorkflowAction,
  note: string | undefined,
): TransitionNotification[] {
  const summary = `${report.code} · ${report.title}`;
  const result: TransitionNotification[] = [];
  const citizenId = report.createdByUserId;
  const assignedOfficer = report.assignedOfficerId;

  switch (action) {
    case "accept":
      result.push({
        userId: citizenId,
        kind: "accepted",
        title: "Báo cáo đã được tiếp nhận",
        message: summary,
      });
      break;
    case "reject":
      result.push({
        userId: citizenId,
        kind: "rejected",
        title: "Báo cáo không được tiếp nhận",
        message: `${summary}${note ? ` · ${note}` : ""}`,
      });
      break;
    case "assign":
      if (assignedOfficer) {
        result.push({
          userId: assignedOfficer,
          kind: "assigned",
          title: "Bạn được phân công xử lý",
          message: `${summary} · Hạn xử lý ${report.dueAt ? new Date(report.dueAt).toLocaleDateString("vi-VN") : "chưa đặt"}`,
        });
      }
      result.push({
        userId: citizenId,
        kind: "assigned",
        title: "Báo cáo đã được phân công",
        message: summary,
      });
      break;
    case "start":
      result.push({
        userId: citizenId,
        kind: "processing",
        title: "Báo cáo đang được xử lý",
        message: summary,
      });
      break;
    case "request_info":
      result.push({
        userId: citizenId,
        kind: "info_requested",
        title: "Cần bổ sung thông tin",
        message: note ?? summary,
      });
      break;
    case "provide_info":
      if (assignedOfficer) {
        result.push({
          userId: assignedOfficer,
          kind: "info_provided",
          title: "Người dân đã bổ sung thông tin",
          message: summary,
        });
      }
      break;
    case "resolve":
      for (const supervisor of notifyRecipients(getStore(), "supervisor")) {
        result.push({
          userId: supervisor.id,
          kind: "resolved",
          title: "Kết quả chờ phê duyệt",
          message: summary,
        });
      }
      result.push({
        userId: citizenId,
        kind: "resolved",
        title: "Đơn vị đã gửi kết quả xử lý",
        message: summary,
      });
      break;
    case "approve":
      result.push({
        userId: citizenId,
        kind: "completed",
        title: "Báo cáo đã hoàn thành",
        message: `${summary}${note ? ` · ${note}` : ""}`,
      });
      break;
    case "return":
      if (assignedOfficer) {
        result.push({
          userId: assignedOfficer,
          kind: "returned",
          title: "Kết quả bị trả lại để xử lý",
          message: `${summary}${note ? ` · ${note}` : ""}`,
        });
      }
      break;
  }

  if (actor.id === citizenId && action === "provide_info") {
    // The citizen already knows; no self-notification.
  }

  return result;
}

export function transitionReport(input: TransitionInput): ActionResult {
  const store = clone(getStore());
  const report = findReport(store, input.reportId);
  if (!report) return { ok: false, error: "Không tìm thấy báo cáo." };

  const actor = findUser(store, input.actorId);
  if (!actor || !actor.active) {
    return { ok: false, error: "Tài khoản không hợp lệ hoặc đã bị khóa." };
  }

  const meta = WORKFLOW_ACTIONS[input.action];
  if (!meta) return { ok: false, error: "Hành động không hợp lệ." };
  if (!meta.from.includes(report.status)) {
    return {
      ok: false,
      error: `Không thể thực hiện "${meta.label}" khi báo cáo đang ở trạng thái hiện tại.`,
    };
  }
  if (!meta.roles.includes(actor.role)) {
    return { ok: false, error: "Vai trò của bạn không được phép thực hiện hành động này." };
  }
  if (input.action === "provide_info" && report.createdByUserId !== actor.id) {
    return { ok: false, error: "Bạn chỉ có thể bổ sung thông tin cho báo cáo của mình." };
  }
  if (
    actor.role === "processing" &&
    report.assignedOfficerId !== actor.id
  ) {
    return { ok: false, error: "Báo cáo này không được phân công cho bạn." };
  }

  const note = input.note?.trim();
  const rejectionReason = input.rejectionReason?.trim();
  const infoMessage = input.infoMessage?.trim();
  const infoResponse = input.infoResponse?.trim();
  const now = new Date().toISOString();

  if (input.action === "reject" && !rejectionReason) {
    return { ok: false, error: "Vui lòng nhập lý do không tiếp nhận." };
  }
  if (input.action === "request_info" && !infoMessage) {
    return { ok: false, error: "Vui lòng nhập nội dung cần bổ sung." };
  }
  if (input.action === "provide_info" && !infoResponse) {
    return { ok: false, error: "Vui lòng nhập thông tin bổ sung." };
  }
  if (input.action === "resolve" && !input.resolution?.summary.trim()) {
    return { ok: false, error: "Vui lòng nhập kết quả xử lý." };
  }
  if (input.action === "return" && !note) {
    return { ok: false, error: "Vui lòng nhập lý do trả lại." };
  }

  if (input.action === "assign") {
    const assignment = input.assignment;
    if (!assignment) return { ok: false, error: "Thiếu thông tin phân công." };

    const unit = findUnit(store, assignment.unitId);
    const officer = findUser(store, assignment.officerId);
    if (!unit || !unit.active) {
      return { ok: false, error: "Đơn vị xử lý không hợp lệ hoặc đã ngừng hoạt động." };
    }
    if (
      !officer ||
      officer.role !== "processing" ||
      !officer.active ||
      officer.unitId !== unit.id
    ) {
      return { ok: false, error: "Cán bộ xử lý không thuộc đơn vị đã chọn." };
    }
    if (!REPORT_PRIORITY_META[assignment.priority]) {
      return { ok: false, error: "Mức ưu tiên không hợp lệ." };
    }

    report.assignedUnitId = unit.id;
    report.assignedOfficerId = officer.id;
    report.priority = assignment.priority;
    report.dueAt =
      assignment.dueAt && !Number.isNaN(Date.parse(assignment.dueAt))
        ? assignment.dueAt
        : dueDateFor(assignment.priority, new Date());
  }

  if (input.action === "resolve" && input.resolution) {
    report.resolution = {
      summary: input.resolution.summary.trim(),
      actions: input.resolution.actions?.trim() || undefined,
      resolvedAt: now,
      resolvedBy: actor.id,
      resolvedByName: actor.fullName,
      returnCount: report.resolution?.returnCount,
      returnedAt: report.resolution?.returnedAt,
      returnedBy: report.resolution?.returnedBy,
      returnedByName: report.resolution?.returnedByName,
      returnNote: report.resolution?.returnNote,
    };
  }

  if (input.action === "approve") {
    if (!report.resolution) {
      return { ok: false, error: "Báo cáo chưa có kết quả xử lý để phê duyệt." };
    }
    report.resolution = {
      ...report.resolution,
      approvedAt: now,
      approvedBy: actor.id,
      approvedByName: actor.fullName,
      approvalNote: note || "Kết quả đã được phê duyệt.",
    };
  }

  if (input.action === "return") {
    report.resolution = {
      ...(report.resolution ?? {
        summary: "",
        resolvedAt: now,
        resolvedBy: actor.id,
        resolvedByName: actor.fullName,
      }),
      returnedAt: now,
      returnedBy: actor.id,
      returnedByName: actor.fullName,
      returnNote: note,
      returnCount: (report.resolution?.returnCount ?? 0) + 1,
      approvedAt: undefined,
      approvedBy: undefined,
      approvedByName: undefined,
      approvalNote: undefined,
    };
  }

  if (input.action === "request_info") {
    report.infoRequest = {
      message: infoMessage!,
      requestedAt: now,
      requestedBy: actor.id,
      requestedByName: actor.fullName,
    };
  }

  if (input.action === "provide_info") {
    report.infoRequest = {
      ...(report.infoRequest ?? {
        message: "",
        requestedAt: now,
        requestedBy: actor.id,
        requestedByName: actor.fullName,
      }),
      response: infoResponse,
      respondedAt: now,
      respondedByName: actor.fullName,
    };
  }

  if (input.action === "reject") {
    report.rejectionReason = rejectionReason;
  }

  const fromStatus = report.status;
  report.status = meta.to;
  report.statusUpdatedAt = now;
  const timelineEvent: ReportTimelineEvent = {
    id: newId("tl"),
    action: input.action,
    fromStatus,
    toStatus: meta.to,
    at: now,
    actorId: actor.id,
    actorName: actor.fullName,
    actorRole: actor.role,
    note:
      input.action === "reject"
        ? rejectionReason
        : input.action === "request_info"
          ? infoMessage
          : input.action === "provide_info"
            ? infoResponse
            : input.action === "resolve"
              ? input.resolution?.summary
              : note,
  };
  report.timeline = [...report.timeline, timelineEvent];

  store.auditLogs = [
    {
      id: newId("aud"),
      at: now,
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      action: input.action,
      targetType: "report",
      targetId: report.id,
      targetLabel: report.code,
      fromValue: fromStatus,
      toValue: meta.to,
      note: timelineEvent.note,
    },
    ...store.auditLogs,
  ];

  const transitionNotifications = notificationsForTransition(
    report,
    actor,
    input.action,
    timelineEvent.note,
  );
  for (const item of transitionNotifications) {
    if (item.userId === actor.id) continue;
    pushNotification(
      store,
      makeNotification(
        item.userId,
        item.kind,
        item.title,
        item.message,
        report,
        now,
      ),
    );
  }

  const persisted = writeStore(store);
  return { ok: true, reportCode: report.code, persisted };
}

/* -------------------------------------------------------------------------- */
/* Administration                                                             */
/* -------------------------------------------------------------------------- */

function addAudit(
  store: AppStore,
  entry: Omit<AuditLogEntry, "id" | "at">,
): void {
  store.auditLogs = [
    { ...entry, id: newId("aud"), at: new Date().toISOString() },
    ...store.auditLogs,
  ];
}

export function setUserActive(
  userId: string,
  active: boolean,
  actorId: string,
): ActionResult {
  const store = clone(getStore());
  const actor = findUser(store, actorId);
  const target = findUser(store, userId);
  if (!actor || actor.role !== "admin" || !actor.active) {
    return { ok: false, error: "Chỉ quản trị viên mới có thể thay đổi tài khoản." };
  }
  if (!target) return { ok: false, error: "Không tìm thấy tài khoản." };
  if (target.id === actor.id && !active) {
    return { ok: false, error: "Bạn không thể tự khóa tài khoản đang đăng nhập." };
  }
  if (target.role === "admin" && !active) {
    const activeAdmins = store.users.filter(
      (user) => user.role === "admin" && user.active,
    );
    if (activeAdmins.length <= 1) {
      return { ok: false, error: "Hệ thống cần ít nhất một quản trị viên đang hoạt động." };
    }
  }
  if (target.active === active) return { ok: true, persisted: true };

  target.active = active;
  addAudit(store, {
    actorId: actor.id,
    actorName: actor.fullName,
    actorRole: actor.role,
    action: active ? "activate_user" : "deactivate_user",
    targetType: "user",
    targetId: target.id,
    targetLabel: target.fullName,
    fromValue: String(!active),
    toValue: String(active),
    note: target.title,
  });
  const persisted = writeStore(store);
  return { ok: true, persisted };
}

export function setUserUnit(
  userId: string,
  unitId: string,
  actorId: string,
): ActionResult {
  const store = clone(getStore());
  const actor = findUser(store, actorId);
  const target = findUser(store, userId);
  const unit = findUnit(store, unitId);
  if (!actor || actor.role !== "admin" || !actor.active) {
    return { ok: false, error: "Chỉ quản trị viên mới có thể thay đổi đơn vị." };
  }
  if (!target) return { ok: false, error: "Không tìm thấy tài khoản." };
  if (!unit) return { ok: false, error: "Không tìm thấy đơn vị." };
  if (target.role === "citizen") {
    return { ok: false, error: "Tài khoản người dân không thuộc đơn vị xử lý." };
  }

  const previous = unitName(store, target.unitId);
  target.unitId = unit.id;
  addAudit(store, {
    actorId: actor.id,
    actorName: actor.fullName,
    actorRole: actor.role,
    action: "change_unit",
    targetType: "user",
    targetId: target.id,
    targetLabel: target.fullName,
    fromValue: previous,
    toValue: unit.name,
  });
  const persisted = writeStore(store);
  return { ok: true, persisted };
}

export interface NewUnitInput {
  name: string;
  shortName: string;
  description: string;
  phone: string;
  email: string;
}

export function addUnit(input: NewUnitInput, actorId: string): ActionResult {
  const store = clone(getStore());
  const actor = findUser(store, actorId);
  if (!actor || actor.role !== "admin" || !actor.active) {
    return { ok: false, error: "Chỉ quản trị viên mới có thể thêm đơn vị." };
  }
  const name = input.name.trim();
  const shortName = input.shortName.trim();
  if (!name || !shortName) {
    return { ok: false, error: "Tên đơn vị và tên viết tắt là bắt buộc." };
  }
  if (
    store.units.some(
      (unit) => unit.name.toLowerCase() === name.toLowerCase(),
    )
  ) {
    return { ok: false, error: "Tên đơn vị đã tồn tại." };
  }

  const slug = shortName
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  const unit: Unit = {
    id: `unit-${slug || newId("unit")}`,
    name,
    shortName,
    description: input.description.trim(),
    phone: input.phone.trim(),
    email: input.email.trim(),
    active: true,
  };
  store.units = [...store.units, unit];
  addAudit(store, {
    actorId: actor.id,
    actorName: actor.fullName,
    actorRole: actor.role,
    action: "add_unit",
    targetType: "unit",
    targetId: unit.id,
    targetLabel: unit.name,
    toValue: unit.shortName,
  });
  const persisted = writeStore(store);
  return { ok: true, persisted };
}

export function setUnitActive(
  unitId: string,
  active: boolean,
  actorId: string,
): ActionResult {
  const store = clone(getStore());
  const actor = findUser(store, actorId);
  const unit = findUnit(store, unitId);
  if (!actor || actor.role !== "admin" || !actor.active) {
    return { ok: false, error: "Chỉ quản trị viên mới có thể thay đổi đơn vị." };
  }
  if (!unit) return { ok: false, error: "Không tìm thấy đơn vị." };
  if (
    !active &&
    store.users.some((user) => user.unitId === unit.id && user.active)
  ) {
    return {
      ok: false,
      error: "Đơn vị vẫn còn tài khoản đang hoạt động. Hãy chuyển hoặc khóa các tài khoản trước.",
    };
  }
  unit.active = active;
  addAudit(store, {
    actorId: actor.id,
    actorName: actor.fullName,
    actorRole: actor.role,
    action: active ? "activate_unit" : "deactivate_unit",
    targetType: "unit",
    targetId: unit.id,
    targetLabel: unit.name,
    fromValue: String(!active),
    toValue: String(active),
  });
  const persisted = writeStore(store);
  return { ok: true, persisted };
}

export function setCategoryEnabled(
  category: ReportCategory,
  enabled: boolean,
  actorId: string,
): ActionResult {
  const store = clone(getStore());
  const actor = findUser(store, actorId);
  if (!actor || actor.role !== "admin" || !actor.active) {
    return { ok: false, error: "Chỉ quản trị viên mới có thể thay đổi danh mục." };
  }
  const current = store.settings.enabledCategories;
  const next = enabled
    ? [...new Set([...current, category])]
    : current.filter((item) => item !== category);

  if (next.length === 0) {
    return { ok: false, error: "Phải giữ lại ít nhất một danh mục đang hoạt động." };
  }

  store.settings = { ...store.settings, enabledCategories: next };
  addAudit(store, {
    actorId: actor.id,
    actorName: actor.fullName,
    actorRole: actor.role,
    action: enabled ? "enable_category" : "disable_category",
    targetType: "settings",
    targetId: category,
    targetLabel: REPORT_CATEGORY_META[category].label,
  });
  const persisted = writeStore(store);
  return { ok: true, persisted };
}

export function updateSettings(
  patch: Partial<Pick<AppStore["settings"], "defaultPriority" | "pageSize">>,
  actorId: string,
): ActionResult {
  const store = clone(getStore());
  const actor = findUser(store, actorId);
  if (!actor || actor.role !== "admin" || !actor.active) {
    return { ok: false, error: "Chỉ quản trị viên mới có thể thay đổi cấu hình." };
  }
  if (patch.pageSize !== undefined && (patch.pageSize < 4 || patch.pageSize > 20)) {
    return { ok: false, error: "Số dòng mỗi trang phải từ 4 đến 20." };
  }
  store.settings = { ...store.settings, ...patch };
  addAudit(store, {
    actorId: actor.id,
    actorName: actor.fullName,
    actorRole: actor.role,
    action: "update_settings",
    targetType: "settings",
    targetLabel: "Cấu hình chung",
    note: JSON.stringify(patch),
  });
  const persisted = writeStore(store);
  return { ok: true, persisted };
}

export function resetStore(actorId?: string): ActionResult {
  const store = createSeedStore();
  if (actorId) {
    const actor = findUser(store, actorId);
    if (actor) {
      store.auditLogs = [
        {
          id: newId("aud"),
          at: new Date().toISOString(),
          actorId: actor.id,
          actorName: actor.fullName,
          actorRole: actor.role,
          action: "reset_demo_data",
          targetType: "system",
          targetLabel: "Khôi phục dữ liệu mẫu",
          note: "Toàn bộ dữ liệu mô phỏng được tạo lại từ bộ dữ liệu gốc.",
        },
        ...store.auditLogs,
      ];
    }
  }
  const persisted = writeStore(store);
  return { ok: true, persisted };
}

/* -------------------------------------------------------------------------- */
/* Reporting scope helpers                                                    */
/* -------------------------------------------------------------------------- */

export function reportsForUser(
  store: AppStore,
  user: UserAccount,
): ReportRecord[] {
  if (user.role === "citizen") {
    return store.reports.filter(
      (report) => report.createdByUserId === user.id,
    );
  }
  if (user.role === "processing") {
    return store.reports.filter(
      (report) => report.assignedOfficerId === user.id,
    );
  }
  return store.reports;
}

export function demoAccounts(store: AppStore): UserAccount[] {
  const order: UserRole[] = [
    "citizen",
    "intake",
    "processing",
    "supervisor",
    "admin",
  ];
  return [...store.users]
    .filter((user) => user.active)
    .sort((a, b) => order.indexOf(a.role) - order.indexOf(b.role));
}

export function categoryOptions() {
  return REPORT_CATEGORIES.map((value) => ({
    value,
    label: REPORT_CATEGORY_META[value].label,
  }));
}

export function issueOptions(category: ReportCategory): SelectOption[] {
  if (category === "individual") {
    return reportOptions.individual.behaviors;
  }
  return reportOptions.infrastructure.issues;
}

export function reportStatuses(): ReportStatus[] {
  return [
    "submitted",
    "accepted",
    "assigned",
    "processing",
    "info_requested",
    "resolved",
    "completed",
    "rejected",
  ];
}

/** Exposed for the login screen's demo hint only. */
export const DEMO_PASSWORD_HINT = DEMO_PASSWORD;
