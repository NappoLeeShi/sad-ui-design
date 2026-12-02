import assert from "node:assert/strict";

import {
  createReport,
  findReport,
  getStore,
  notificationsFor,
  transitionReport,
} from "../lib/mock/store";
import type { NewReportInput } from "../lib/types/report";

const CITIZEN = "usr-citizen-01";
const INTAKE = "usr-intake-01";
const OFFICER = "usr-processing-01";
const SUPERVISOR = "usr-supervisor-01";
const UNIT = "unit-operations";

function ok(label: string, result: { ok: boolean; error?: string }) {
  assert.equal(result.ok, true, `${label}: ${result.error ?? "failed"}`);
}

const input: NewReportInput = {
  category: "infrastructure",
  title: "Đèn chiếu sáng hỏng tại hẻm 42",
  description:
    "Đèn đường trong hẻm đã hỏng nhiều ngày, gây mất an toàn cho người dân đi lại buổi tối.",
  details: {
    infrastructureType: "lighting",
    issueType: "damaged",
    severity: "high",
    summary: "Đèn không sáng",
  },
  location: { address: "Hẻm 42, Phường 5", source: "manual" },
};

const created = createReport(input, CITIZEN);
assert.ok(created.record, `createReport: ${created.error ?? "no record"}`);
const id = created.record.code.toLowerCase();
assert.equal(created.record.status, "submitted");
assert.equal(created.record.priority, "high");
console.log("✓ citizen created report", created.record.code);

let report = findReport(getStore(), id)!;
assert.equal(report.status, "submitted");

ok("accept", transitionReport({ reportId: id, actorId: INTAKE, action: "accept" }));
report = findReport(getStore(), id)!;
assert.equal(report.status, "accepted");

ok(
  "assign",
  transitionReport({
    reportId: id,
    actorId: INTAKE,
    action: "assign",
    assignment: { unitId: UNIT, officerId: OFFICER, priority: "high" },
  }),
);
report = findReport(getStore(), id)!;
assert.equal(report.status, "assigned");
assert.equal(report.assignedOfficerId, OFFICER);
assert.equal(report.assignedUnitId, UNIT);

const wrongOfficer = transitionReport({
  reportId: id,
  actorId: "usr-processing-02",
  action: "start",
});
assert.equal(wrongOfficer.ok, false);
console.log("✓ unassigned officer blocked from start");

ok("start", transitionReport({ reportId: id, actorId: OFFICER, action: "start" }));
report = findReport(getStore(), id)!;
assert.equal(report.status, "processing");

ok(
  "request_info",
  transitionReport({
    reportId: id,
    actorId: OFFICER,
    action: "request_info",
    infoMessage: "Vui lòng cung cấp ảnh hiện trường.",
  }),
);
report = findReport(getStore(), id)!;
assert.equal(report.status, "info_requested");

ok(
  "provide_info",
  transitionReport({
    reportId: id,
    actorId: CITIZEN,
    action: "provide_info",
    infoResponse: "Tôi đã bổ sung ảnh chụp tại hẻm.",
  }),
);
report = findReport(getStore(), id)!;
assert.equal(report.status, "processing");
assert.equal(report.infoRequest?.response, "Tôi đã bổ sung ảnh chụp tại hẻm.");

ok(
  "resolve",
  transitionReport({
    reportId: id,
    actorId: OFFICER,
    action: "resolve",
    resolution: {
      summary: "Đã thay bóng đèn và kiểm tra toàn bộ tuyến hẻm.",
      actions: "Thay bóng LED, kiểm tra tủ điện.",
    },
  }),
);
report = findReport(getStore(), id)!;
assert.equal(report.status, "resolved");

const citizenWarning = transitionReport({
  reportId: id,
  actorId: CITIZEN,
  action: "approve",
});
assert.equal(citizenWarning.ok, false);
console.log("✓ citizen blocked from approving");

ok(
  "approve",
  transitionReport({
    reportId: id,
    actorId: SUPERVISOR,
    action: "approve",
    note: "Kết quả đạt yêu cầu.",
  }),
);
report = findReport(getStore(), id)!;
assert.equal(report.status, "completed");
assert.ok(report.resolution?.approvedAt);
assert.equal(
  report.timeline.map((event) => event.action).join(","),
  "submit,accept,assign,start,request_info,provide_info,resolve,approve",
);

const store = getStore();
const citizenNotifications = notificationsFor(store, CITIZEN);
assert.ok(citizenNotifications.some((item) => item.reportId === id));
assert.ok(
  store.auditLogs.some(
    (entry) => entry.targetId === id && entry.action === "approve",
  ),
);
console.log("✓ citizen notifications and audit trail recorded");

const rejectInput: NewReportInput = {
  ...input,
  title: "Phản ánh ngoài phạm vi tiếp nhận",
  details: { infrastructureType: "lighting", issueType: "other" },
};
const rejectedCreate = createReport(rejectInput, CITIZEN);
assert.ok(rejectedCreate.record);
const rejectId = rejectedCreate.record.code.toLowerCase();

const rejectWithoutReason = transitionReport({
  reportId: rejectId,
  actorId: INTAKE,
  action: "reject",
});
assert.equal(rejectWithoutReason.ok, false);
console.log("✓ reject requires a reason");

ok(
  "reject",
  transitionReport({
    reportId: rejectId,
    actorId: INTAKE,
    action: "reject",
    rejectionReason: "Không thuộc phạm vi xử lý của đơn vị.",
  }),
);
assert.equal(findReport(getStore(), rejectId)?.status, "rejected");
console.log("✓ reject path reached terminal state");

/* Supervisor return path: resolved -> processing -> resolved -> completed. */
const returnCreate = createReport(
  { ...input, title: "Phản ánh cần làm rõ kết quả xử lý" },
  CITIZEN,
);
assert.ok(returnCreate.record);
const returnId = returnCreate.record.code.toLowerCase();

ok("return path accept", transitionReport({ reportId: returnId, actorId: INTAKE, action: "accept" }));
ok(
  "return path assign",
  transitionReport({
    reportId: returnId,
    actorId: INTAKE,
    action: "assign",
    assignment: { unitId: UNIT, officerId: OFFICER, priority: "normal" },
  }),
);
ok("return path start", transitionReport({ reportId: returnId, actorId: OFFICER, action: "start" }));
ok(
  "return path resolve",
  transitionReport({
    reportId: returnId,
    actorId: OFFICER,
    action: "resolve",
    resolution: { summary: "Đã kiểm tra nhưng chưa đủ ảnh hiện trường." },
  }),
);
ok(
  "return path return",
  transitionReport({
    reportId: returnId,
    actorId: SUPERVISOR,
    action: "return",
    note: "Bổ sung ảnh hiện trường trước khi phê duyệt.",
  }),
);
assert.equal(findReport(getStore(), returnId)?.status, "processing");

const returnWithoutReason = transitionReport({
  reportId: returnId,
  actorId: SUPERVISOR,
  action: "return",
});
assert.equal(returnWithoutReason.ok, false);
console.log("✓ return requires a reason");

ok(
  "return path resolve again",
  transitionReport({
    reportId: returnId,
    actorId: OFFICER,
    action: "resolve",
    resolution: {
      summary: "Đã bổ sung ảnh hiện trường và xử lý dứt điểm.",
      actions: "Gửi ảnh trước/sau, kiểm tra lại tuyến hẻm.",
    },
  }),
);
ok(
  "return path approve",
  transitionReport({
    reportId: returnId,
    actorId: SUPERVISOR,
    action: "approve",
    note: "Đã đủ căn cứ, đóng hồ sơ.",
  }),
);
const returnedReport = findReport(getStore(), returnId)!;
assert.equal(returnedReport.status, "completed");
assert.equal(
  returnedReport.timeline.map((event) => event.action).join(","),
  "submit,accept,assign,start,resolve,return,resolve,approve",
);
console.log("✓ supervisor return loop reaches completed");

console.log("\nWorkflow verification passed.");
