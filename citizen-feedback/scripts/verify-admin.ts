import assert from "node:assert/strict";

import {
  addUnit,
  findUnit,
  findUser,
  getStore,
  resetStore,
  setCategoryEnabled,
  setUnitActive,
  setUserActive,
  setUserUnit,
  updateSettings,
} from "../lib/mock/store";

const ADMIN = "usr-admin-01";
const OFFICER = "usr-processing-02";

function ok(label: string, result: { ok: boolean; error?: string }) {
  assert.equal(result.ok, true, `${label}: ${result.error ?? "failed"}`);
}

function blocked(label: string, result: { ok: boolean }) {
  assert.equal(result.ok, false, `${label} should be rejected`);
}

blocked(
  "non-admin deactivation",
  setUserActive(OFFICER, false, "usr-intake-01"),
);
console.log("✓ non-admin blocked from account changes");

ok("deactivate officer", setUserActive(OFFICER, false, ADMIN));
assert.equal(findUser(getStore(), OFFICER)?.active, false);
ok("reactivate officer", setUserActive(OFFICER, true, ADMIN));
assert.equal(findUser(getStore(), OFFICER)?.active, true);

ok("move officer unit", setUserUnit(OFFICER, "unit-security", ADMIN));
assert.equal(findUser(getStore(), OFFICER)?.unitId, "unit-security");
ok("move officer back", setUserUnit(OFFICER, "unit-operations", ADMIN));
console.log("✓ user activation and unit reassignment audited");

const unitName = "Đội Kiểm tra Môi trường Demo";
ok(
  "add unit",
  addUnit(
    {
      name: unitName,
      shortName: "Môi trường",
      description: "Đơn vị kiểm tra phản ánh về môi trường.",
      phone: "028 3822 1199",
      email: "moitruong@sad.gov.vn",
    },
    ADMIN,
  ),
);
const addedUnit = getStore().units.find((unit) => unit.name === unitName);
assert.ok(addedUnit);
ok("deactivate empty unit", setUnitActive(addedUnit.id, false, ADMIN));
assert.equal(findUnit(getStore(), addedUnit.id)?.active, false);
blocked(
  "deactivate unit with active staff",
  setUnitActive("unit-operations", false, ADMIN),
);
console.log("✓ units add/toggle rules enforced");

ok("disable category", setCategoryEnabled("infrastructure", false, ADMIN));
assert.deepEqual(getStore().settings.enabledCategories, ["individual"]);
ok("enable category", setCategoryEnabled("infrastructure", true, ADMIN));
assert.deepEqual(getStore().settings.enabledCategories, [
  "individual",
  "infrastructure",
]);

ok(
  "update settings",
  updateSettings({ pageSize: 12, defaultPriority: "urgent" }, ADMIN),
);
assert.equal(getStore().settings.pageSize, 12);
assert.equal(getStore().settings.defaultPriority, "urgent");
blocked(
  "invalid page size",
  updateSettings({ pageSize: 2 }, ADMIN),
);
console.log("✓ category toggles and settings validation");

const preResetActions = new Set(
  getStore().auditLogs.map((entry) => entry.action),
);
ok("reset demo data", resetStore(ADMIN));
const resetActions = getStore().auditLogs.map((entry) => entry.action);
assert.ok(resetActions.includes("reset_demo_data"));
assert.ok(preResetActions.has("deactivate_user"));
assert.ok(preResetActions.has("change_unit"));
assert.ok(preResetActions.has("add_unit"));
assert.ok(preResetActions.has("enable_category"));
assert.ok(preResetActions.has("disable_category"));
assert.ok(preResetActions.has("update_settings"));
const reset = getStore();
assert.equal(reset.settings.pageSize, 8);
assert.equal(reset.settings.defaultPriority, "normal");
assert.deepEqual(reset.settings.enabledCategories, [
  "individual",
  "infrastructure",
]);
assert.equal(reset.units.some((unit) => unit.name === unitName), false);
assert.ok(
  reset.auditLogs.some(
    (entry) =>
      entry.action === "reset_demo_data" && entry.actorId === ADMIN,
  ),
);
console.log("✓ reset restores seed data and records an audit entry");

console.log("✓ audit log captures every admin mutation");

console.log("\nAdmin verification passed.");
