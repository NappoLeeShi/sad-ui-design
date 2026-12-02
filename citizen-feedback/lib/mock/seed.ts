import individualSeedJson from "@/data/mock/report_individual_history.json";
import infrastructureSeedJson from "@/data/mock/report_infrastructure_history.json";
import type {
  AppNotification,
  AppSettings,
  AppStore,
  AuditLogEntry,
  Unit,
  UserAccount,
} from "@/lib/types/domain";
import type {
  IndividualReportDetails,
  InfrastructureReportDetails,
  ReportCategory,
  ReportPriority,
  ReportRecord,
  ReportStatus,
  ReportTimelineEvent,
  TimelineAction,
  UserRole,
} from "@/lib/types/report";
import { REPORT_PRIORITY_META } from "@/lib/report-status";
import { derivePriority } from "@/lib/workflow";

const CITIZEN_ID = "usr-citizen-01";
const INTAKE_ID = "usr-intake-01";
const OFFICER_OPS_ID = "usr-processing-01";
const OFFICER_SECURITY_ID = "usr-processing-02";
const SUPERVISOR_ID = "usr-supervisor-01";
const ADMIN_ID = "usr-admin-01";

const UNIT_INTAKE = "unit-intake";
const UNIT_OPERATIONS = "unit-operations";
const UNIT_SECURITY = "unit-security";
const UNIT_SUPERVISOR = "unit-supervisor";
const UNIT_ADMIN = "unit-admin";

const CITIZEN_NAME = "Nguyễn Văn A";
const INTAKE_NAME = "Lê Thu Hà";
const OFFICER_OPS_NAME = "Phạm Minh Quân";
const OFFICER_SECURITY_NAME = "Ngô Thị Lan";
const SUPERVISOR_NAME = "Trần Quốc Bảo";

const DAY = 86_400_000;

export const DEMO_PASSWORD = "demo123";

export function seedUnits(): Unit[] {
  return [
    {
      id: UNIT_INTAKE,
      name: "Phòng Tiếp nhận & Điều phối",
      shortName: "Tiếp nhận",
      description:
        "Tiếp nhận, kiểm tra tính hợp lệ và phân công báo cáo của người dân.",
      phone: "028 3822 1101",
      email: "tiepnhan@sad.gov.vn",
      active: true,
    },
    {
      id: UNIT_OPERATIONS,
      name: "Đội Xử lý Đô thị & Hạ tầng",
      shortName: "Đô thị & Hạ tầng",
      description:
        "Xử lý phản ánh về đường, vỉa hè, chiếu sáng, thoát nước và công trình công cộng.",
      phone: "028 3822 1102",
      email: "dothi.hagt@sad.gov.vn",
      active: true,
    },
    {
      id: UNIT_SECURITY,
      name: "Đội An ninh Trật tự",
      shortName: "An ninh",
      description:
        "Xử lý phản ánh về hành vi gây rối, lừa đảo, xâm phạm tài sản và trật tự công cộng.",
      phone: "028 3822 1103",
      email: "anninh@sad.gov.vn",
      active: true,
    },
    {
      id: UNIT_SUPERVISOR,
      name: "Phòng Giám sát & Đánh giá",
      shortName: "Giám sát",
      description:
        "Theo dõi tiến độ, phê duyệt kết quả và đánh giá hiệu quả xử lý.",
      phone: "028 3822 1104",
      email: "giamsat@sad.gov.vn",
      active: true,
    },
    {
      id: UNIT_ADMIN,
      name: "Phòng Hành chính & Quản trị",
      shortName: "Quản trị",
      description:
        "Quản lý tài khoản, đơn vị, danh mục và cấu hình hệ thống.",
      phone: "028 3822 1105",
      email: "quantri@sad.gov.vn",
      active: true,
    },
  ];
}

export function seedUsers(): UserAccount[] {
  return [
    {
      id: CITIZEN_ID,
      username: "nguyenvana",
      password: DEMO_PASSWORD,
      role: "citizen",
      fullName: CITIZEN_NAME,
      initials: "NA",
      title: "Công dân",
      email: "nguyenvana@example.com",
      phone: "0912 345 678",
      active: true,
      citizenProfile: {
        citizenId: "123456789",
        permanentAddress: "123/67 ABC",
        dateOfBirth: "1985-03-12",
        gender: "Nam",
        accountLevel: "Định danh mức 2",
      },
    },
    {
      id: INTAKE_ID,
      username: "tiepnhan",
      password: DEMO_PASSWORD,
      role: "intake",
      fullName: INTAKE_NAME,
      initials: "TH",
      title: "Cán bộ tiếp nhận",
      unitId: UNIT_INTAKE,
      email: "thu.ha@sad.gov.vn",
      phone: "0908 221 101",
      active: true,
    },
    {
      id: OFFICER_OPS_ID,
      username: "xuly1",
      password: DEMO_PASSWORD,
      role: "processing",
      fullName: OFFICER_OPS_NAME,
      initials: "MQ",
      title: "Cán bộ xử lý địa bàn",
      unitId: UNIT_OPERATIONS,
      email: "minh.quan@sad.gov.vn",
      phone: "0908 221 102",
      active: true,
    },
    {
      id: OFFICER_SECURITY_ID,
      username: "xuly2",
      password: DEMO_PASSWORD,
      role: "processing",
      fullName: OFFICER_SECURITY_NAME,
      initials: "TL",
      title: "Cán bộ xử lý an ninh",
      unitId: UNIT_SECURITY,
      email: "thi.lan@sad.gov.vn",
      phone: "0908 221 103",
      active: true,
    },
    {
      id: SUPERVISOR_ID,
      username: "giamsat",
      password: DEMO_PASSWORD,
      role: "supervisor",
      fullName: SUPERVISOR_NAME,
      initials: "QB",
      title: "Trưởng phòng Giám sát",
      unitId: UNIT_SUPERVISOR,
      email: "quoc.bao@sad.gov.vn",
      phone: "0908 221 104",
      active: true,
    },
    {
      id: ADMIN_ID,
      username: "quantri",
      password: DEMO_PASSWORD,
      role: "admin",
      fullName: "Vũ Hoàng Anh",
      initials: "HA",
      title: "Quản trị hệ thống",
      unitId: UNIT_ADMIN,
      email: "hoang.anh@sad.gov.vn",
      phone: "0908 221 105",
      active: true,
    },
  ];
}

function actor(
  role: UserRole,
  id: string,
  name: string,
): Pick<ReportTimelineEvent, "actorId" | "actorName" | "actorRole"> {
  return { actorId: id, actorName: name, actorRole: role };
}

const ACTORS = {
  citizen: actor("citizen", CITIZEN_ID, CITIZEN_NAME),
  intake: actor("intake", INTAKE_ID, INTAKE_NAME),
  operations: actor("processing", OFFICER_OPS_ID, OFFICER_OPS_NAME),
  security: actor("processing", OFFICER_SECURITY_ID, OFFICER_SECURITY_NAME),
  supervisor: actor("supervisor", SUPERVISOR_ID, SUPERVISOR_NAME),
} as const;

function at(daysAgo: number, hour = 9, now = new Date()): string {
  const date = new Date(now.getTime() - daysAgo * DAY);
  date.setHours(hour, Math.min(59, Math.round((daysAgo % 1) * 60)), 0, 0);
  return date.toISOString();
}

function event(
  action: TimelineAction,
  fromStatus: ReportStatus | undefined,
  toStatus: ReportStatus,
  timestamp: string,
  actorInfo: Pick<
    ReportTimelineEvent,
    "actorId" | "actorName" | "actorRole"
  >,
  note?: string,
): ReportTimelineEvent {
  return {
    id: `tl-${action}-${timestamp}-${Math.random().toString(36).slice(2, 6)}`,
    action,
    fromStatus,
    toStatus,
    at: timestamp,
    ...actorInfo,
    note,
  };
}

interface LegacyReport {
  id: string;
  code: string;
  category: ReportCategory;
  title: string;
  description: string;
  submittedAt: string;
  status: string;
  statusUpdatedAt: string;
  reporter: {
    fullName: string;
    citizenId: string;
    permanentAddress: string;
  };
  location?: ReportRecord["location"];
  evidence: ReportRecord["evidence"];
  timeline: Array<{ status: ReportStatus; at: string; note?: string }>;
  details: IndividualReportDetails | InfrastructureReportDetails;
}

function legacyStatus(status: string): ReportStatus {
  if (status === "received") return "accepted";
  return status as ReportStatus;
}

function assignmentFor(category: ReportCategory) {
  return category === "individual"
    ? { unitId: UNIT_SECURITY, officerId: OFFICER_SECURITY_ID, actor: ACTORS.security }
    : {
        unitId: UNIT_OPERATIONS,
        officerId: OFFICER_OPS_ID,
        actor: ACTORS.operations,
      };
}

function priorityFor(legacy: LegacyReport): ReportPriority {
  return derivePriority({
    category: legacy.category,
    details: legacy.details as { severity?: string; behaviorType?: string },
  });
}

function buildLegacyTimeline(legacy: LegacyReport): ReportTimelineEvent[] {
  const status = legacyStatus(legacy.status);
  const submitted = new Date(legacy.submittedAt).getTime();
  const updated = new Date(legacy.statusUpdatedAt).getTime();
  const span = Math.max(DAY, updated - submitted);
  const assignment = assignmentFor(legacy.category);

  const timeline: ReportTimelineEvent[] = [
    event("submit", undefined, "submitted", legacy.submittedAt, ACTORS.citizen, legacy.timeline[0]?.note ?? "Báo cáo được gửi từ ứng dụng."),
  ];

  if (status === "rejected") {
    timeline.push(
      event(
        "reject",
        "submitted",
        "rejected",
        legacy.statusUpdatedAt,
        ACTORS.intake,
        "Không thuộc phạm vi tiếp nhận của hệ thống.",
      ),
    );
    return timeline;
  }

  timeline.push(
    event(
      "accept",
      "submitted",
      "accepted",
      new Date(submitted + span * 0.2).toISOString(),
      ACTORS.intake,
      "Báo cáo đã được tiếp nhận để kiểm tra thông tin.",
    ),
  );

  if (status === "accepted") return timeline;

  timeline.push(
    event(
      "assign",
      "accepted",
      "assigned",
      new Date(submitted + span * 0.35).toISOString(),
      ACTORS.intake,
      `Giao ${assignment.actor.actorName} thuộc đơn vị chuyên môn xử lý.`,
    ),
  );

  if (status === "assigned") return timeline;

  timeline.push(
    event(
      "start",
      "assigned",
      "processing",
      new Date(submitted + span * 0.55).toISOString(),
      assignment.actor,
      "Đã tiếp nhận nhiệm vụ và bắt đầu xác minh.",
    ),
  );

  if (status === "processing") return timeline;

  if (status === "info_requested") {
    timeline.push(
      event(
        "request_info",
        "processing",
        "info_requested",
        legacy.statusUpdatedAt,
        assignment.actor,
        "Đề nghị người dân bổ sung thông tin để tiếp tục xử lý.",
      ),
    );
    return timeline;
  }

  timeline.push(
    event(
      "resolve",
      "processing",
      "resolved",
      new Date(submitted + span * 0.9).toISOString(),
      assignment.actor,
      legacy.timeline.at(-1)?.note ?? "Đã hoàn tất kiểm tra và gửi kết quả.",
    ),
  );

  if (status === "resolved") return timeline;

  timeline.push(
    event(
      "approve",
      "resolved",
      "completed",
      legacy.statusUpdatedAt,
      ACTORS.supervisor,
      "Kết quả đã được phê duyệt và gửi tới người dân.",
    ),
  );

  return timeline;
}

function adaptLegacy(legacy: LegacyReport): ReportRecord {
  const status = legacyStatus(legacy.status);
  const assignment = assignmentFor(legacy.category);
  const priority = priorityFor(legacy);
  const assigned =
    status === "assigned" ||
    status === "processing" ||
    status === "info_requested" ||
    status === "resolved" ||
    status === "completed";
  const dueAt = new Date(
    new Date(legacy.submittedAt).getTime() +
      REPORT_PRIORITY_META[priority].slaDays * DAY,
  ).toISOString();

  const base = {
    id: legacy.id,
    code: legacy.code,
    title: legacy.title,
    description: legacy.description,
    submittedAt: legacy.submittedAt,
    status,
    statusUpdatedAt: legacy.statusUpdatedAt,
    priority,
    dueAt,
    reporter: legacy.reporter,
    location: legacy.location,
    evidence: legacy.evidence,
    timeline: buildLegacyTimeline(legacy),
    createdByUserId: CITIZEN_ID,
    assignedUnitId: assigned ? assignment.unitId : undefined,
    assignedOfficerId: assigned ? assignment.officerId : undefined,
  };

  const record: ReportRecord =
    legacy.category === "individual"
      ? {
          ...base,
          category: "individual",
          details: legacy.details as IndividualReportDetails,
        }
      : {
          ...base,
          category: "infrastructure",
          details: legacy.details as InfrastructureReportDetails,
        };

  if (status === "completed") {
    const notes = legacy.timeline.at(-1)?.note;
    record.resolution = {
      summary:
        notes ??
        "Đơn vị chức năng đã kiểm tra, xử lý và ghi nhận kết quả tại hiện trường.",
      actions:
        "Xác minh thông tin, phối hợp đơn vị liên quan và cập nhật kết quả cho người dân.",
      resolvedAt: new Date(
        new Date(legacy.statusUpdatedAt).getTime() - DAY,
      ).toISOString(),
      resolvedBy: assignment.officerId,
      resolvedByName: assignment.actor.actorName,
      approvedAt: legacy.statusUpdatedAt,
      approvedBy: SUPERVISOR_ID,
      approvedByName: SUPERVISOR_NAME,
      approvalNote: "Kết quả đầy đủ, đúng thời hạn và đã được xác minh.",
    };
  }

  if (status === "info_requested") {
    record.infoRequest = {
      message:
        "Đề nghị cung cấp thêm thời gian cụ thể và hình ảnh hiện trường để đơn vị xác minh.",
      requestedAt: legacy.statusUpdatedAt,
      requestedBy: assignment.officerId,
      requestedByName: assignment.actor.actorName,
    };
  }

  if (status === "rejected") {
    record.rejectionReason =
      "Nội dung không thuộc phạm vi tiếp nhận của hệ thống.";
  }

  return record;
}

interface SyntheticSpec {
  code: string;
  category: ReportCategory;
  title: string;
  description: string;
  status: ReportStatus;
  priority: ReportPriority;
  submittedDaysAgo: number;
  updatedDaysAgo: number;
  unitId?: string;
  officerId?: string;
  dueInDays?: number;
  location: string;
  details: IndividualReportDetails | InfrastructureReportDetails;
  resolution?: { summary: string; actions: string };
  infoMessage?: string;
  rejectionReason?: string;
}

const syntheticSpecs: SyntheticSpec[] = [
  {
    code: "BC-2026-0104",
    category: "individual",
    title: "Quảng cáo sai sự thật về dịch vụ khám bệnh",
    description:
      "Một trang mạng xã hội giới thiệu phòng khám với cam kết chữa khỏi bệnh chỉ sau một lần điều trị. Nội dung quảng cáo không ghi rõ cơ sở chịu trách nhiệm và thu tiền đặt cọc trước.",
    status: "submitted",
    priority: "normal",
    submittedDaysAgo: 0.3,
    updatedDaysAgo: 0.3,
    dueInDays: 7,
    location: "Phường Bến Nghé, quận 1, TP. Hồ Chí Minh",
    details: {
      subjectType: "organization",
      organizationName: "Phòng khám An Sinh (theo quảng cáo)",
      representativeRole: "Chủ cơ sở",
      subjectDescription:
        "Trang quảng cáo dùng tên phòng khám An Sinh nhưng không có địa chỉ rõ ràng.",
      behaviorType: "fraud",
      occurredAt: at(2, 10),
      timeUnknown: false,
      locationUnknown: false,
    },
  },
  {
    code: "HT-2026-0131",
    category: "infrastructure",
    title: "Nắp cống mất nắp trên đường Nguyễn Thị Minh Khai",
    description:
      "Nắp cống tại đoạn trước số nhà 88 bị mất, hố sâu khoảng 50 cm nằm sát làn xe máy. Khu vực không có rào chắn hoặc biển cảnh báo.",
    status: "submitted",
    priority: "urgent",
    submittedDaysAgo: 0.15,
    updatedDaysAgo: 0.15,
    dueInDays: 2,
    location: "Đường Nguyễn Thị Minh Khai, phường Đa Kao, quận 1",
    details: {
      infrastructureType: "drainage",
      issueType: "damaged",
      severity: "high",
      summary: "Hố cống hở, nguy hiểm cho người đi xe máy và người đi bộ.",
    },
  },
  {
    code: "HT-2026-0130",
    category: "infrastructure",
    title: "Cây xanh nghiêng vào ban công nhà dân",
    description:
      "Cây me tây trước hẻm 42 nghiêng khoảng 30 độ về phía nhà dân. Cành lớn đã chạm vào mái tôn và có thể gãy khi mưa lớn.",
    status: "submitted",
    priority: "high",
    submittedDaysAgo: 1,
    updatedDaysAgo: 1,
    dueInDays: 3,
    location: "Hẻm 42 đường Trần Hưng Đạo, phường Cầu Ông Lãnh, quận 1",
    details: {
      infrastructureType: "trees",
      issueType: "damaged",
      severity: "high",
      summary: "Cây nghiêng, cần kiểm tra và cắt tỉa khẩn cấp.",
    },
  },
  {
    code: "BC-2026-0103",
    category: "individual",
    title: "Xả rác thường xuyên ra khu đất trống",
    description:
      "Một hộ dân gần khu đất trống thường đổ rác sinh hoạt ra khu vực công cộng vào chiều tối. Rác tích tụ gây mùi và thu hút côn trùng.",
    status: "accepted",
    priority: "normal",
    submittedDaysAgo: 2,
    updatedDaysAgo: 1.5,
    dueInDays: 5,
    location: "Khu đất trống cạnh hẻm 57, phường Bến Thành, quận 1",
    details: {
      subjectType: "individual",
      subjectDescription:
        "Người phụ nữ khoảng 50 tuổi, thường đẩy xe rác nhỏ ra khu đất vào khoảng 18 giờ.",
      behaviorType: "property",
      occurredAt: at(3, 18),
      timeUnknown: false,
      locationUnknown: false,
    },
  },
  {
    code: "HT-2026-0129",
    category: "infrastructure",
    title: "Đèn đường chập chờn tại tuyến hẻm 89",
    description:
      "Ba bóng đèn trên tuyến hẻm 89 bật tắt liên tục trong nhiều ngày. Đoạn hẻm tối, người dân lo ngại mất an toàn vào buổi tối.",
    status: "accepted",
    priority: "normal",
    submittedDaysAgo: 3,
    updatedDaysAgo: 2,
    dueInDays: 4,
    location: "Hẻm 89 đường Lê Lợi, phường Bến Thành, quận 1",
    details: {
      infrastructureType: "lighting",
      issueType: "not-working",
      severity: "medium",
      summary: "Đèn chập chờn, cần kiểm tra bóng và đường dây.",
    },
  },
  {
    code: "BC-2026-0102",
    category: "individual",
    title: "Thu tiền giữ xe nhưng không có biên lai",
    description:
      "Điểm giữ xe tự phát trước chợ thu 10.000 đồng mỗi lượt nhưng không phát biên lai, không niêm yết giá. Người gửi xe không biết ai chịu trách nhiệm khi mất xe.",
    status: "assigned",
    priority: "high",
    submittedDaysAgo: 4,
    updatedDaysAgo: 1,
    unitId: UNIT_SECURITY,
    officerId: OFFICER_SECURITY_ID,
    dueInDays: 2,
    location: "Trước cổng chợ Bến Thành, quận 1",
    details: {
      subjectType: "organization",
      organizationName: "Điểm giữ xe tự phát trước chợ",
      subjectDescription:
        "Nhóm ba người thu tiền, không mặc đồng phục và không có bảng niêm yết giá.",
      behaviorType: "fraud",
      occurredAt: at(5, 8),
      timeUnknown: false,
      locationUnknown: false,
    },
  },
  {
    code: "HT-2026-0128",
    category: "infrastructure",
    title: "Ổ gà lớn trên đường Pasteur",
    description:
      "Ổ gà rộng khoảng 60 cm, sâu 15 cm tại làn xe máy hướng từ Nguyễn Du về Lê Lợi. Nhiều người đi xe máy phải lách sang làn ô tô.",
    status: "assigned",
    priority: "high",
    submittedDaysAgo: 5,
    updatedDaysAgo: 2,
    unitId: UNIT_OPERATIONS,
    officerId: OFFICER_OPS_ID,
    dueInDays: 1,
    location: "Đường Pasteur, phường Bến Nghé, quận 1",
    details: {
      infrastructureType: "road",
      issueType: "damaged",
      severity: "high",
      summary: "Ổ gà lớn, có nguy cơ tai nạn vào giờ cao điểm.",
    },
  },
  {
    code: "BC-2026-0101",
    category: "individual",
    title: "Đe dọa tại khu nhà trọ",
    description:
      "Một người thuê trọ thường xuyên lớn tiếng đe dọa các hộ khác khi bị nhắc nhở về tiếng ồn. Sự việc lặp lại vào nhiều tối trong tuần.",
    status: "info_requested",
    priority: "urgent",
    submittedDaysAgo: 12,
    updatedDaysAgo: 2,
    unitId: UNIT_SECURITY,
    officerId: OFFICER_SECURITY_ID,
    dueInDays: -2,
    location: "Khu nhà trọ hẻm 124, phường Cầu Ông Lãnh, quận 1",
    details: {
      subjectType: "individual",
      subjectName: "Chưa rõ họ tên",
      subjectDescription:
        "Nam, khoảng 30 tuổi, ở phòng số 4, thường về khuya và lớn tiếng.",
      behaviorType: "harassment",
      occurredAt: at(13, 22),
      timeUnknown: false,
      locationUnknown: false,
    },
    infoMessage:
      "Đề nghị cung cấp thêm thời gian cụ thể của các lần đe dọa và thông tin liên hệ của chủ nhà trọ để đơn vị xác minh.",
  },
  {
    code: "HT-2026-0127",
    category: "infrastructure",
    title: "Ngập nước sau mưa tại hẻm 63",
    description:
      "Sau mỗi trận mưa lớn, nước ngập khoảng 30 cm và không rút trong nhiều giờ. Nước tràn vào nhà dân gần miệng cống.",
    status: "info_requested",
    priority: "normal",
    submittedDaysAgo: 9,
    updatedDaysAgo: 3,
    unitId: UNIT_OPERATIONS,
    officerId: OFFICER_OPS_ID,
    dueInDays: -1,
    location: "Hẻm 63 đường Nguyễn Trãi, phường Bến Thành, quận 1",
    details: {
      infrastructureType: "drainage",
      issueType: "flooding",
      severity: "medium",
      summary: "Cống thoát nước bị tắc, gây ngập cục bộ.",
    },
    infoMessage:
      "Đề nghị cung cấp thêm ảnh chụp miệng cống và thời điểm ngập gần nhất để đơn vị kiểm tra.",
  },
  {
    code: "BC-2026-0100",
    category: "individual",
    title: "Cửa hàng bán thiết bị không rõ nguồn gốc",
    description:
      "Cửa hàng bán tai nghe và sạc dự phòng không có tem nhãn, giá thấp bất thường. Hóa đơn chỉ ghi tay, không có thông tin đơn vị bán.",
    status: "resolved",
    priority: "high",
    submittedDaysAgo: 20,
    updatedDaysAgo: 1,
    unitId: UNIT_SECURITY,
    officerId: OFFICER_SECURITY_ID,
    dueInDays: -16,
    location: "Số 12 đường Nguyễn Trãi, phường Bến Thành, quận 1",
    details: {
      subjectType: "organization",
      organizationName: "Cửa hàng Phụ kiện Hoàng Long",
      subjectAddress: "Số 12 đường Nguyễn Trãi, phường Bến Thành, quận 1",
      subjectIdentifier: "MST 0314XXXXXX",
      behaviorType: "fraud",
      occurredAt: at(21, 15),
      timeUnknown: false,
      locationUnknown: false,
    },
    resolution: {
      summary:
        "Đã kiểm tra cửa hàng, lập biên bản đối với hàng hóa không rõ nguồn gốc và yêu cầu niêm yết giá.",
      actions:
        "Phối hợp Quản lý thị trường kiểm tra tại chỗ; tạm giữ 42 sản phẩm không có tem nhãn; yêu cầu cửa hàng bổ sung hóa đơn.",
    },
  },
  {
    code: "HT-2026-0126",
    category: "infrastructure",
    title: "Vỉa hè bị chiếm dụng làm nơi bán hàng",
    description:
      "Đoạn vỉa hè trước công viên bị dựng bàn ghế và xe bán hàng, người đi bộ phải đi xuống lòng đường. Tình trạng diễn ra từ đầu tháng.",
    status: "resolved",
    priority: "normal",
    submittedDaysAgo: 16,
    updatedDaysAgo: 2,
    unitId: UNIT_OPERATIONS,
    officerId: OFFICER_OPS_ID,
    dueInDays: -9,
    location: "Vỉa hè công viên 23/9, quận 1",
    details: {
      infrastructureType: "sidewalk",
      issueType: "blocked",
      severity: "medium",
      summary: "Vỉa hè bị chiếm dụng, ảnh hưởng lối đi bộ.",
    },
    resolution: {
      summary:
        "Đã yêu cầu các hộ bán hàng thu dọn bàn ghế và trả lại lối đi bộ. Kiểm tra lại sau hai ngày, vỉa hè thông thoáng.",
      actions:
        "Làm việc với tổ dân phố; nhắc nhở 6 hộ kinh doanh; bố trí lực lượng kiểm tra trong giờ cao điểm.",
    },
  },
  {
    code: "BC-2026-0099",
    category: "individual",
    title: "Mâu thuẫn cá nhân trong gia đình",
    description:
      "Người gửi phản ánh mâu thuẫn về việc phân chia tài sản giữa các thành viên trong gia đình và đề nghị cơ quan can thiệp.",
    status: "rejected",
    priority: "low",
    submittedDaysAgo: 7,
    updatedDaysAgo: 5,
    dueInDays: 3,
    location: "Phường Bến Thành, quận 1",
    details: {
      subjectType: "individual",
      subjectDescription: "Tranh chấp tài sản giữa các thành viên trong gia đình.",
      behaviorType: "other",
      occurredAt: at(8, 10),
      timeUnknown: false,
      locationUnknown: false,
    },
    rejectionReason:
      "Nội dung là tranh chấp dân sự trong gia đình, không thuộc phạm vi tiếp nhận của hệ thống. Người dân được hướng dẫn liên hệ tư vấn pháp lý hoặc Tòa án nhân dân.",
  },
  {
    code: "HT-2026-0125",
    category: "infrastructure",
    title: "Đề nghị mở rộng tuyến đường trước chung cư",
    description:
      "Người dân kiến nghị mở rộng đường và bổ sung làn xe đạp trước chung cư để giảm ùn tắc vào giờ cao điểm.",
    status: "rejected",
    priority: "low",
    submittedDaysAgo: 11,
    updatedDaysAgo: 9,
    dueInDays: 1,
    location: "Đường Nguyễn Hữu Cảnh, quận Bình Thạnh",
    details: {
      infrastructureType: "road",
      issueType: "other",
      issueTypeOther: "Đề xuất mở rộng đường",
      severity: "low",
      summary: "Kiến nghị quy hoạch, không phải sự cố hạ tầng đang xảy ra.",
    },
    rejectionReason:
      "Đây là kiến nghị quy hoạch dài hạn, không phải sự cố hạ tầng cần xử lý ngay. Nội dung đã được chuyển tới bộ phận tiếp nhận kiến nghị quy hoạch.",
  },
  {
    code: "BC-2026-0098",
    category: "individual",
    title: "Lấn chiếm lòng đường để kinh doanh",
    description:
      "Một nhóm bán hàng rong dựng ô và bàn trên lòng đường, chiếm gần một làn xe vào buổi chiều. Khu vực gần trường học nên rất đông phụ huynh.",
    status: "completed",
    priority: "high",
    submittedDaysAgo: 25,
    updatedDaysAgo: 10,
    unitId: UNIT_SECURITY,
    officerId: OFFICER_SECURITY_ID,
    dueInDays: -21,
    location: "Đường Nguyễn Du, phường Bến Thành, quận 1",
    details: {
      subjectType: "organization",
      organizationName: "Nhóm bán hàng rong trước cổng trường",
      subjectDescription:
        "Khoảng 5 xe bán hàng dựng sát lòng đường vào khoảng 16 giờ.",
      behaviorType: "property",
      occurredAt: at(26, 16),
      timeUnknown: false,
      locationUnknown: false,
    },
    resolution: {
      summary:
        "Đã phối hợp tổ dân phố và lực lượng trật tự đô thị nhắc nhở, di dời các điểm bán hàng ra khỏi lòng đường.",
      actions:
        "Kiểm tra hiện trường hai buổi chiều liên tiếp; yêu cầu ký cam kết; bố trí điểm bán hàng tạm tại vỉa hè rộng.",
    },
  },
  {
    code: "HT-2026-0124",
    category: "infrastructure",
    title: "Rác thải tồn đọng tại công viên",
    description:
      "Rác sinh hoạt và cành cây tồn đọng nhiều ngày tại góc công viên, gần khu vui chơi trẻ em. Mùi hôi ảnh hưởng đến người tập thể dục.",
    status: "completed",
    priority: "normal",
    submittedDaysAgo: 18,
    updatedDaysAgo: 5,
    unitId: UNIT_OPERATIONS,
    officerId: OFFICER_OPS_ID,
    dueInDays: -11,
    location: "Công viên Tao Đàn, quận 1",
    details: {
      infrastructureType: "public-works",
      issueType: "other",
      issueTypeOther: "Rác tồn đọng",
      severity: "medium",
      summary: "Rác không được thu gom đúng lịch, gây mùi.",
    },
    resolution: {
      summary:
        "Đã thu gom rác, vệ sinh khu vực và bổ sung thùng rác tại góc công viên.",
      actions:
        "Đơn vị vệ sinh thu gom 2 chuyến; lắp thêm 4 thùng rác; điều chỉnh lịch thu gom hằng ngày.",
    },
  },
  {
    code: "HT-2026-0123",
    category: "infrastructure",
    title: "Rò rỉ nước tại trụ cấp nước công cộng",
    description:
      "Trụ nước công cộng tại góc đường rò rỉ liên tục, nước chảy ra vỉa hè gây trơn trượt. Tình trạng kéo dài khoảng một tuần.",
    status: "processing",
    priority: "normal",
    submittedDaysAgo: 8,
    updatedDaysAgo: 4,
    unitId: UNIT_OPERATIONS,
    officerId: OFFICER_OPS_ID,
    dueInDays: -1,
    location: "Góc đường Lý Tự Trọng và Nam Kỳ Khởi Nghĩa, quận 1",
    details: {
      infrastructureType: "water",
      issueType: "damaged",
      severity: "medium",
      summary: "Trụ nước rò rỉ, gây trơn trượt và lãng phí nước.",
    },
  },
  {
    code: "BC-2026-0097",
    category: "individual",
    title: "Giả danh nhân viên giao hàng để chiếm đoạt",
    description:
      "Đối tượng gọi điện tự xưng nhân viên giao hàng, yêu cầu người nhận chuyển khoản phí phát sinh để được nhận bưu phẩm. Số điện thoại không trùng với đơn vị vận chuyển.",
    status: "processing",
    priority: "high",
    submittedDaysAgo: 10,
    updatedDaysAgo: 6,
    unitId: UNIT_SECURITY,
    officerId: OFFICER_SECURITY_ID,
    dueInDays: -4,
    location: "Phường Bến Nghé, quận 1",
    details: {
      subjectType: "unknown",
      subjectDescription:
        "Giọng nam, gọi từ số 09xx xxx xxx, tự xưng nhân viên giao hàng.",
      behaviorType: "fraud",
      occurredAt: at(11, 14),
      timeUnknown: false,
      locationUnknown: true,
    },
  },
  {
    code: "BC-2026-0096",
    category: "individual",
    title: "Tụ tập gây ồn ào trước khu dân cư",
    description:
      "Nhóm thanh niên tụ tập, mở nhạc lớn trước khu dân cư vào nhiều tối trong tuần, ảnh hưởng đến giờ nghỉ của các hộ xung quanh.",
    status: "resolved",
    priority: "normal",
    submittedDaysAgo: 14,
    updatedDaysAgo: 1,
    unitId: UNIT_SECURITY,
    officerId: OFFICER_SECURITY_ID,
    dueInDays: -7,
    location: "Khu dân cư đường Trần Quang Khải, quận 1",
    details: {
      subjectType: "individual",
      subjectDescription:
        "Nhóm khoảng 6-8 thanh niên, thường tụ tập từ 21 giờ đến khuya.",
      behaviorType: "harassment",
      occurredAt: at(15, 21),
      timeUnknown: false,
      locationUnknown: false,
    },
    resolution: {
      summary:
        "Đã làm việc với nhóm thanh niên và tổ dân phố, yêu cầu chấm dứt tụ tập gây ồn sau 22 giờ.",
      actions:
        "Tuần tra hai tối liên tiếp; nhắc nhở trực tiếp; tăng cường camera an ninh tại khu vực.",
    },
  },
];

function buildSynthetic(
  spec: SyntheticSpec,
  now: Date,
): ReportRecord {
  const submittedAt = at(spec.submittedDaysAgo, 9, now);
  const updatedAt =
    spec.status === "submitted"
      ? submittedAt
      : at(spec.updatedDaysAgo, 15, now);
  const submittedMs = new Date(submittedAt).getTime();
  const updatedMs = new Date(updatedAt).getTime();
  const span = Math.max(DAY, updatedMs - submittedMs);
  const assignment =
    spec.unitId && spec.officerId
      ? {
          unitId: spec.unitId,
          officerId: spec.officerId,
          actor:
            spec.officerId === OFFICER_OPS_ID
              ? ACTORS.operations
              : ACTORS.security,
        }
      : null;
  const dueAt =
    spec.dueInDays !== undefined
      ? at(-spec.dueInDays, 17, now)
      : new Date(
          submittedMs + REPORT_PRIORITY_META[spec.priority].slaDays * DAY,
        ).toISOString();

  const timeline: ReportTimelineEvent[] = [
    event(
      "submit",
      undefined,
      "submitted",
      submittedAt,
      ACTORS.citizen,
      "Báo cáo được gửi từ ứng dụng.",
    ),
  ];

  if (spec.status === "rejected") {
    timeline.push(
      event(
        "reject",
        "submitted",
        "rejected",
        updatedAt,
        ACTORS.intake,
        spec.rejectionReason,
      ),
    );
  } else {
    timeline.push(
      event(
        "accept",
        "submitted",
        "accepted",
        new Date(submittedMs + span * 0.15).toISOString(),
        ACTORS.intake,
        "Báo cáo đã được tiếp nhận và kiểm tra thông tin.",
      ),
    );

    if (spec.status !== "accepted") {
      timeline.push(
        event(
          "assign",
          "accepted",
          "assigned",
          new Date(submittedMs + span * 0.3).toISOString(),
          ACTORS.intake,
          assignment
            ? `Phân công ${assignment.actor.actorName} xử lý.`
            : "Phân công đơn vị chuyên môn xử lý.",
        ),
      );
    }

    if (
      spec.status !== "accepted" &&
      spec.status !== "assigned"
    ) {
      timeline.push(
        event(
          "start",
          "assigned",
          "processing",
          new Date(submittedMs + span * 0.5).toISOString(),
          assignment?.actor ?? ACTORS.operations,
          "Đã kiểm tra thông tin và bắt đầu xử lý.",
        ),
      );
    }

    if (spec.status === "info_requested") {
      timeline.push(
        event(
          "request_info",
          "processing",
          "info_requested",
          updatedAt,
          assignment?.actor ?? ACTORS.operations,
          spec.infoMessage,
        ),
      );
    }

    if (
      spec.status === "resolved" ||
      spec.status === "completed"
    ) {
      timeline.push(
        event(
          "resolve",
          "processing",
          "resolved",
          new Date(submittedMs + span * 0.9).toISOString(),
          assignment?.actor ?? ACTORS.operations,
          spec.resolution?.summary,
        ),
      );
    }

    if (spec.status === "completed") {
      timeline.push(
        event(
          "approve",
          "resolved",
          "completed",
          updatedAt,
          ACTORS.supervisor,
          "Kết quả đã được phê duyệt.",
        ),
      );
    }
  }

  const base = {
    id: spec.code.toLowerCase(),
    code: spec.code,
    title: spec.title,
    description: spec.description,
    submittedAt,
    status: spec.status,
    statusUpdatedAt: updatedAt,
    priority: spec.priority,
    dueAt,
    reporter: {
      fullName: CITIZEN_NAME,
      citizenId: "123456789",
      permanentAddress: "123/67 ABC",
      phone: "0912 345 678",
    },
    location: { address: spec.location, source: "manual" as const },
    evidence: [],
    timeline,
    createdByUserId: CITIZEN_ID,
    assignedUnitId:
      spec.status === "assigned" ||
      spec.status === "processing" ||
      spec.status === "info_requested" ||
      spec.status === "resolved" ||
      spec.status === "completed"
        ? assignment?.unitId
        : undefined,
    assignedOfficerId:
      spec.status === "assigned" ||
      spec.status === "processing" ||
      spec.status === "info_requested" ||
      spec.status === "resolved" ||
      spec.status === "completed"
        ? assignment?.officerId
        : undefined,
  };

  const record: ReportRecord =
    spec.category === "individual"
      ? {
          ...base,
          category: "individual",
          details: spec.details as IndividualReportDetails,
        }
      : {
          ...base,
          category: "infrastructure",
          details: spec.details as InfrastructureReportDetails,
        };

  if (spec.resolution) {
    const resolvedAt = new Date(
      new Date(updatedAt).getTime() - (spec.status === "completed" ? DAY : 0),
    ).toISOString();
    record.resolution = {
      summary: spec.resolution.summary,
      actions: spec.resolution.actions,
      resolvedAt,
      resolvedBy: assignment?.officerId ?? OFFICER_OPS_ID,
      resolvedByName: assignment?.actor.actorName ?? OFFICER_OPS_NAME,
      ...(spec.status === "completed"
        ? {
            approvedAt: updatedAt,
            approvedBy: SUPERVISOR_ID,
            approvedByName: SUPERVISOR_NAME,
            approvalNote: "Kết quả đầy đủ, đúng thời hạn và đã được xác minh.",
          }
        : {}),
    };
  }

  if (spec.status === "info_requested" && spec.infoMessage) {
    record.infoRequest = {
      message: spec.infoMessage,
      requestedAt: updatedAt,
      requestedBy: assignment?.officerId ?? OFFICER_OPS_ID,
      requestedByName: assignment?.actor.actorName ?? OFFICER_OPS_NAME,
    };
  }

  if (spec.status === "rejected") {
    record.rejectionReason = spec.rejectionReason;
  }

  return record;
}

function seedNotifications(
  reports: ReportRecord[],
  now: Date,
): AppNotification[] {
  const notifications: AppNotification[] = [];
  let index = 0;

  function push(
    userId: string,
    kind: AppNotification["kind"],
    title: string,
    message: string,
    report: ReportRecord | undefined,
    createdAt: string,
    read: boolean,
  ) {
    index += 1;
    notifications.push({
      id: `ntf-seed-${String(index).padStart(3, "0")}`,
      userId,
      kind,
      title,
      message,
      reportId: report?.id,
      reportCode: report?.code,
      createdAt,
      ...(read ? { readAt: createdAt } : {}),
    });
  }

  const sorted = [...reports].sort(
    (a, b) =>
      new Date(b.statusUpdatedAt).getTime() -
      new Date(a.statusUpdatedAt).getTime(),
  );

  for (const report of sorted) {
    if (report.status === "submitted") {
      push(
        INTAKE_ID,
        "submitted",
        "Báo cáo mới cần tiếp nhận",
        `${report.code} · ${report.title}`,
        report,
        report.submittedAt,
        false,
      );
    }
    if (report.status === "assigned") {
      push(
        report.assignedOfficerId ?? OFFICER_OPS_ID,
        "assigned",
        "Bạn được phân công xử lý",
        `${report.code} · ${report.title}`,
        report,
        report.statusUpdatedAt,
        false,
      );
    }
    if (report.status === "info_requested") {
      push(
        CITIZEN_ID,
        "info_requested",
        "Cần bổ sung thông tin",
        `${report.code} · ${report.title}`,
        report,
        report.statusUpdatedAt,
        false,
      );
    }
    if (report.status === "resolved") {
      push(
        SUPERVISOR_ID,
        "resolved",
        "Kết quả chờ phê duyệt",
        `${report.code} · ${report.title}`,
        report,
        report.statusUpdatedAt,
        false,
      );
    }
    if (report.status === "completed") {
      push(
        CITIZEN_ID,
        "completed",
        "Báo cáo đã hoàn thành",
        `${report.code} · ${report.title}`,
        report,
        report.statusUpdatedAt,
        Math.random() > 0.45,
      );
    }
    if (report.status === "rejected") {
      push(
        CITIZEN_ID,
        "rejected",
        "Báo cáo không được tiếp nhận",
        `${report.code} · ${report.rejectionReason ?? "Xem lý do trong chi tiết."}`,
        report,
        report.statusUpdatedAt,
        false,
      );
    }
  }

  push(
    ADMIN_ID,
    "system",
    "Dữ liệu mẫu đã được khởi tạo",
    `Hệ thống có ${reports.length} báo cáo mẫu và 6 tài khoản demo.`,
    undefined,
    at(30, 8, now),
    false,
  );

  push(
    SUPERVISOR_ID,
    "system",
    "Báo cáo hiệu suất tuần",
    "Đã cập nhật bảng hiệu suất theo đơn vị và trạng thái xử lý.",
    undefined,
    at(2, 8, now),
    true,
  );

  return notifications.sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

function seedAuditLogs(reports: ReportRecord[], now: Date): AuditLogEntry[] {
  const logs: AuditLogEntry[] = [];

  for (const report of reports) {
    for (const item of report.timeline) {
      logs.push({
        id: `aud-${item.id}`,
        at: item.at,
        actorId: item.actorId,
        actorName: item.actorName,
        actorRole: item.actorRole,
        action: item.action,
        targetType: "report",
        targetId: report.id,
        targetLabel: report.code,
        fromValue: item.fromStatus,
        toValue: item.toStatus,
        note: item.note,
      });
    }
  }

  logs.push({
    id: "aud-system-seed",
    at: at(30, 8, now),
    actorName: "Hệ thống",
    actorRole: "system",
    action: "seed",
    targetType: "system",
    targetLabel: "Khởi tạo dữ liệu mẫu",
    note: "Tạo tài khoản demo, đơn vị và báo cáo mẫu cho bản mô phỏng.",
  });

  return logs.sort(
    (a, b) => new Date(b.at).getTime() - new Date(a.at).getTime(),
  );
}

const defaultSettings: AppSettings = {
  enabledCategories: ["individual", "infrastructure"],
  defaultPriority: "normal",
  pageSize: 8,
};

export function createSeedStore(now: Date = new Date()): AppStore {
  const individual = (
    individualSeedJson as unknown as LegacyReport[]
  ).map((item) => ({ ...item, category: "individual" as const }));
  const infrastructure = (
    infrastructureSeedJson as unknown as LegacyReport[]
  ).map((item) => ({ ...item, category: "infrastructure" as const }));

  const reports = [
    ...individual.map((item) => adaptLegacy(item)),
    ...infrastructure.map((item) => adaptLegacy(item)),
    ...syntheticSpecs.map((spec) => buildSynthetic(spec, now)),
  ].sort(
    (a, b) =>
      new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime(),
  );

  const seededAt = now.toISOString();

  return {
    version: 2,
    seededAt,
    updatedAt: seededAt,
    users: seedUsers(),
    units: seedUnits(),
    reports,
    notifications: seedNotifications(reports, now),
    auditLogs: seedAuditLogs(reports, now),
    settings: defaultSettings,
  };
}
