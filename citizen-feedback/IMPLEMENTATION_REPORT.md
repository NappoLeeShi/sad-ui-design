# Báo cáo triển khai — SAD · Cổng Góp ý & Phản ánh

- **Ngày hoàn thiện:** 02/12/2026
- **Thư mục:** `citizen-feedback/`
- **Nền tảng:** Next.js 16.4.6, React 19.3, TypeScript 5, Tailwind CSS 4
- **Trạng thái:** prototype chạy được end-to-end bằng dữ liệu mock phía client
- **Phạm vi không làm:** backend/DB thật, API thật, VNeID clone, thanh toán, email/SMS, upload server

---

## 1. Mục tiêu và kết quả

Mục tiêu là hợp nhất prototype người dân hiện có với các vai trò vận hành còn thiếu, trong **một ứng dụng duy nhất**, có phân quyền, trạng thái tập trung, dữ liệu mock bền vững và luồng xử lý khép kín.

Kết quả đạt được:

- Một cổng đăng nhập cho cả 5 vai trò; mỗi vai trò có dashboard, điều hướng, dữ liệu và hành động riêng.
- Giữ nguyên luồng gửi phản ánh của người dân (chọn danh mục → biểu mẫu → validation → đính kèm → gửi → lịch sử/chi tiết).
- Một state machine trạng thái dùng chung, có kiểm tra vai trò/trạng thái/người sở hữu/cán bộ được phân công.
- Một store mock duy nhất trong `localStorage`, có seed, thông báo, audit và settings.
- Hàng đợi cán bộ có tìm kiếm, lọc, sắp xếp, phân trang; dashboard có biểu đồ dựng bằng CSS/SVG từ dữ liệu thật.
- Quản trị viên quản lý người dùng, đơn vị, danh mục, cấu hình và nhật ký.
- Kiểm thử logic và kiểm thử trình duyệt đã chạy thực tế, kết quả được ghi ở §8.

---

## 2. Tái sử dụng và phần viết mới

### 2.1. Tái sử dụng từ `topic-prototype` / `frontend-design`

| Hạng mục | Cách tái sử dụng |
|---|---|
| Design tokens | Giữ bảng màu MD3 light (`#a51b1d`, `#ffebec`, `#ffffff`, `#f2f2f2`, `#858585`, `#b3261e`), typography Be Vietnam Pro, thang chữ/bo góc/bóng |
| Catalog phản ánh | Giữ `report_options.json`, metadata 2 danh mục, mã `BC`/`HT`, dữ liệu lịch sử mẫu |
| Biểu mẫu người dân | Giữ cấu trúc, field, validation và bố cục của `IndividualReportForm` / `InfrastructureReportForm`; chỉ thay lớp lưu trữ và bổ sung trạng thái lỗi/thành công |
| Thành phần phụ trợ | Giữ `LocationPickerDialog`, `ImageUploader`, `HotlineAction`, `ReportSuccessState`, các primitive `Button`, `Field`, `TextInput`, `SelectField`, `RadioCardGroup`, `CheckboxField`, `Dialog` |
| Tiện ích | Giữ `cn`, format ngày/giờ, xử lý ảnh, mock geocoding |
| Nhận diện | Đổi tên/thông điệp sang **SAD**, không dùng logo hay nhãn VNeID |

`topic-prototype/` không bị sửa. Kiểm tra `git status` tại repo cha chỉ thấy `citizen-feedback/`, `SAD_PROJECT_CONTEXT.md` và `frontend-design/` là untracked; không có tệp tracked nào bị thay đổi.

### 2.2. Viết mới

| Nhóm | Nội dung chính |
|---|---|
| Domain | `lib/types/domain.ts`, mở rộng `lib/types/report.ts` với 8 trạng thái, 4 mức ưu tiên, 9 hành động workflow |
| Store | `lib/mock/store.ts`: CRUD, chuyển trạng thái, thông báo, audit, quản trị, selector theo vai trò; `use-app-store` |
| Seed | `lib/mock/seed.ts`: 6 tài khoản, 5 đơn vị, báo cáo ở đủ 8 trạng thái, thông báo, audit, settings; ngày tương đối so với hiện tại |
| Auth | `lib/mock/auth-service.ts`, `session-cookie.ts`, `lib/auth/server.ts`, `SessionProvider`, trang login đa vai trò |
| RBAC | `lib/auth/routes.ts`, `proxy.ts`, guard phiên trong `app/(app)/layout.tsx` |
| Workflow | `lib/workflow.ts`: metadata hành động, điều kiện chuyển, quyền, SLA; thực thi trong `transitionReport` |
| Shell | `CitizenShell`, `StaffShell`, `RoleShell`, `Brand` |
| Citizen mở rộng | `CitizenReportList`, `CitizenHome`, `CitizenCategorySelection`, `ReportLookup`, lịch sử tổng hợp, thông báo, tài khoản |
| Staff | `StaffReportTable`, `StaffReportQueue`, `StaffReportsPage`, `ReportWorkspace`, `ReportActionDialog`, `RoleDashboard`, `Charts`, `AuditLogTable` |
| Admin | `AdminDashboard`, `AdminUsers`, `AdminUnits`, `AdminConfig`, `AdminAudit` |
| Chi tiết dùng chung | `ReportSections` (dữ kiện, tiến trình, kết quả, yêu cầu bổ sung, từ chối), `ReportDetailView` |
| UI bổ sung | `ConfirmDialog`, `PageHeading`, `Pagination`, `PriorityBadge`, `RoleBadge`, `SearchInput`, `StatCard`, `Switch` |
| Kiểm thử | `scripts/verify-flow.ts`, `scripts/verify-admin.ts` |

### 2.3. Phần đã sửa có chủ đích

- Form người dân lấy actor từ phiên thay vì user hard-code; gọi `createReport(input, actorId)`; hiển thị lỗi nếu tài khoản bị khóa hoặc danh mục bị tắt.
- Trang chi tiết người dân dùng chung các khối `ReportSections` để người dân thấy đúng cùng dữ liệu với cán bộ.
- Login được mở rộng cho nhiều tài khoản demo, có chọn nhanh tài khoản và xử lý `?next=` an toàn.
- Layout gốc đổi metadata, màu nền và cấu trúc shell theo vai trò.
- `StatusBadge` hỗ trợ đủ 8 trạng thái mới.

---

## 3. Kiến trúc và các quyết định thiết kế

### 3.1. Một store, nhiều góc nhìn

Store `AppStore` gồm:

```ts
{
  version: 2,
  users, units, reports, notifications, auditLogs, settings,
  seededAt, updatedAt
}
```

- Khóa lưu trữ: `localStorage["sad:mock-store:v2"]`.
- `getStore()` trả seed trên server và dữ liệu đã hydrate trên client.
- `writeStore()` cập nhật cache, ghi `localStorage` và phát `sad:store-changed`; các tab khác nhận qua sự kiện `storage`.
- Mọi thao tác ghi đều trả `ActionResult` gồm `ok`, `error?`, `persisted?`. Nếu trình duyệt chặn lưu trữ, thao tác vẫn có hiệu lực trong phiên và UI báo chưa lưu bền vững.
- Selector `reportsForUser` giới hạn dữ liệu: người dân chỉ thấy báo cáo mình gửi; cán bộ xử lý chỉ thấy hồ sơ được phân công; tiếp nhận/giám sát/quản trị thấy toàn bộ.

### 3.2. Xác thực và phân quyền

- Đăng nhập mock kiểm tra `username` + `password` + `active`, ghi phiên vào `localStorage` và cookie `sad_session`.
- Cookie chứa `userId`, `role`, `signedInAt`; không ký, không mã hóa. Đây là **routing hint**, không phải security boundary.
- `proxy.ts` là lớp 1: chưa có phiên → `/login?next=...`; đã có phiên vào `/login` → về trang chủ vai trò; sai tiền tố → về trang chủ vai trò.
- `app/(app)/layout.tsx` là lớp 2: đọc cookie phía server, nếu không resolve được user thì redirect `/login`.
- `lib/workflow.ts` là lớp 3: kiểm tra lại quyền trên từng hành động, kể cả khi UI bị bỏ qua.
- `safeNextPath` chỉ chấp nhận đường dẫn nội bộ bắt đầu bằng `/`, không `//`, không `\`, và phải thuộc quyền vai trò.

### 3.3. Workflow tập trung

`WORKFLOW_ACTIONS` mô tả cho từng hành động: nhãn, mô tả, trạng thái nguồn, trạng thái đích, vai trò được phép, payload bắt buộc, mức xác nhận và tone.

Các điểm quan trọng:

- `submitted → accepted` chỉ tiếp nhận.
- `accepted → assigned` cần đơn vị, cán bộ, ưu tiên; hạn xử lý tính theo SLA.
- `assigned → processing` chỉ cán bộ **được phân công**.
- `processing → info_requested` cần nội dung yêu cầu; người dân `provide_info` đưa hồ sơ về `processing`.
- `processing → resolved` cần kết quả xử lý.
- `resolved → completed` chỉ giám sát, có thể kèm nhận xét.
- `resolved → processing` là nhánh trả lại, bắt buộc lý do.
- `submitted → rejected` bắt buộc lý do.
- Mọi chuyển đổi hợp lệ ghi timeline, tạo thông báo và audit trong cùng một lần ghi store.

### 3.4. UI/UX

- Giữ ngôn ngữ thị giác MD3 nhẹ, nền trắng/xám, đỏ làm màu nhấn; không thêm bảng màu mới.
- Người dân dùng shell giới hạn 430 px như bản gốc; cán bộ dùng sidebar + vùng nội dung rộng, responsive.
- Trạng thái tải dùng `LoadingState`; rỗng dùng `EmptyState`; lỗi/thành công dùng `Notice`; hành động nguy hiểm dùng `ConfirmDialog` hoặc dialog hành động có cảnh báo.
- Bảng/hàng đợi có tìm kiếm, lọc trạng thái/danh mục/ưu tiên/đơn vị/hạn xử lý, sắp xếp và phân trang.
- Dashboard dùng `StatCard`, thanh tiến độ và donut SVG tự dựng; không thêm thư viện chart.
- Người dân thấy tiến trình trạng thái, yêu cầu bổ sung, kết quả và lý do từ chối; cán bộ thấy cùng dữ liệu nhưng có khối hành động theo quyền.

---

## 4. Tuyến đường và quyền

### 4.1. Bảng quyền

| Tuyến | Người dân | Tiếp nhận | Xử lý | Giám sát | Quản trị |
|---|:---:|:---:|:---:|:---:|:---:|
| `/login` | ✓ (chưa đăng nhập) | ✓ | ✓ | ✓ | ✓ |
| `/home`, `/feedback`, `/reports/**`, `/lookup` | ✓ | – | – | – | – |
| `/intake/**` | – | ✓ | – | – | – |
| `/processing/**` | – | – | ✓ | – | – |
| `/supervisor/**` | – | – | – | ✓ | – |
| `/admin/**` | – | – | – | – | ✓ |
| `/workspace/[id]` | – | ✓ | ✓ (giới hạn hồ sơ) | ✓ | ✓ (chỉ đọc) |
| `/account`, `/notifications` | ✓ | ✓ | ✓ | ✓ | ✓ |

### 4.2. Hành vi đã kiểm tra

Với cookie phiên hợp lệ của từng vai trò:

- Người dân: `/home` 200; `/intake`, `/processing`, `/supervisor`, `/admin`, `/workspace/*` đều 307 về `/home`; `/account`, `/notifications` 200.
- Tiếp nhận: `/intake` 200; các khu vực vai trò khác 307 về `/intake`; `/workspace/*` 200.
- Xử lý: `/processing` 200; các khu vực khác 307 về `/processing`; `/workspace/*` 200 nếu là hồ sơ được phân công.
- Giám sát: `/supervisor` 200; các khu vực khác 307 về `/supervisor`; `/workspace/*` 200.
- Quản trị: `/admin` 200; các khu vực khác 307 về `/admin`; `/workspace/*` 200 nhưng không có nút hành động.

Lưu ý: kiểm tra `curl` xác nhận **định tuyến**, còn kiểm tra sâu hơn về quyền hồ sơ nằm trong `verify-flow` và E2E trình duyệt.

---

## 5. Dữ liệu mẫu

- 6 tài khoản: 1 người dân, 1 tiếp nhận, 2 xử lý (địa bàn/an ninh), 1 giám sát, 1 quản trị.
- 5 đơn vị: Tiếp nhận, Đô thị & Hạ tầng, An ninh, Giám sát, Quản trị.
- Báo cáo mẫu trải đủ 8 trạng thái, gồm cả hồ sơ quá hạn, hồ sơ chờ bổ sung, hồ sơ chờ phê duyệt và hồ sơ đã đóng.
- Catalog danh mục, loại đối tượng, hành vi, loại hạ tầng và sự cố lấy từ `data/mock/report_options.json`.
- Dữ liệu lịch sử gốc được chuyển thành báo cáo trong seed, không còn dịch vụ mock tách rời.
- Ngày seed được tính tương đối so với lúc tạo để dashboard luôn có dữ liệu "gần đây".

---

## 6. Các quyết định có chủ ý

| Quyết định | Lý do |
|---|---|
| Không dùng backend | Đúng phạm vi prototype UI/UX; giữ chạy một lệnh, không cần cấu hình |
| Không migrate dữ liệu `vneid:*` | Tránh trộn hai phiên bản store và tránh phá prototype gốc |
| Admin không có quyền xử lý nghiệp vụ | Tách quản trị hệ thống khỏi vận hành; admin chỉ đối soát |
| Không cho sửa role | Tránh tạo tổ hợp quyền ngoài mô hình 5 vai trò; role được cố định trong seed |
| Không thêm thư viện chart | Biểu đồ hiện tại đủ cho dashboard và không tăng bundle |
| Dùng `instant = false` cho layout/login/workspace | Các route đọc cookie/param động; chấp nhận blocking để giữ guard đơn giản và build ổn định |
| Giữ mật khẩu demo trong seed | Phục vụ demo offline; đã ghi rõ không an toàn |

---

## 7. Kết quả kiểm thử

### 7.1. Typecheck và lint

```text
npx tsc --noEmit     → pass
npm run lint         → pass, 0 error, 0 warning
```

### 7.2. Build production

```text
npm run build        → pass
```

Lần chạy đầu của bản 16.4.3 từng bị Next.js dừng để cảnh báo bảo mật; sau khi nâng lên `next@16.4.6`, build hoàn tất ngay và không còn cổng cảnh báo. Build sinh 33 trang, gồm các route động `/reports/[category]`, `/reports/[category]/history/[id]`, `/workspace/[id]` và proxy.

> Đã nâng cấp tại chỗ từ `16.4.3` lên `16.4.6` và bật `experimental.agentUpgrade: "security"` trong `next.config.ts`. `npm audit` vẫn báo lỗ hổng ở một số dependency gián tiếp; chưa xử lý trong phạm vi prototype.

### 7.3. Kiểm thử workflow bằng script

```text
npx --yes tsx@4 scripts/verify-flow.ts
```

Đã pass các kiểm tra:

- Tạo báo cáo từ người dân, trạng thái `submitted`, ưu tiên suy ra từ mức độ.
- Tiếp nhận → phân công → bắt đầu xử lý.
- Cán bộ không được phân công bị chặn `start`.
- Yêu cầu bổ sung → người dân bổ sung → quay lại `processing`.
- Gửi kết quả → giám sát phê duyệt → `completed`.
- Người dân bị chặn khỏi `approve`.
- Thông báo và audit được ghi nhận.
- Từ chối không có lý do bị chặn; từ chối hợp lệ đi đến `rejected`.
- Nhánh giám sát trả lại hồ sơ, bắt buộc lý do, xử lý lại và phê duyệt thành công; timeline đúng thứ tự.

### 7.4. Kiểm thử quản trị bằng script

```text
npx --yes tsx@4 scripts/verify-admin.ts
```

Đã pass các kiểm tra:

- Vai trò không phải admin bị chặn thay đổi tài khoản.
- Khóa/kích hoạt cán bộ; đổi đơn vị; audit ghi nhận.
- Thêm đơn vị; không thể tắt đơn vị còn tài khoản hoạt động; tắt được đơn vị rỗng.
- Tắt/bật danh mục; không thể tắt danh mục cuối cùng.
- Cập nhật số dòng/trang và ưu tiên mặc định; chặn giá trị ngoài khoảng.
- Khôi phục dữ liệu mẫu, settings trở về seed và có bản ghi audit.
- Audit chứa đủ các hành động quản trị đã thực hiện.

### 7.5. Kiểm thử trình duyệt end-to-end

Chạy bằng Playwright/Chromium từ harness tạm ngoài repo (không thêm dependency vào dự án). Kết quả: **pass toàn bộ**, đã chạy lại sau khi nâng Next.js lên 16.4.6.

Các bước đã chạy:

1. Mở `/login`; dùng nút tài khoản demo để điền `nguyenvana`.
2. Đăng nhập người dân → `/home`; mở lịch sử phản ánh.
3. Đăng nhập `tiepnhan` → `/intake`; mở `BC-2026-0104`; tiếp nhận; phân công cho `unit-operations` / `usr-processing-01`.
4. Đăng nhập `xuly1` → `/processing`; bắt đầu xử lý; gửi kết quả xử lý.
5. Đăng nhập `giamsat` → `/supervisor`; phê duyệt hoàn thành.
6. Đăng nhập lại `nguyenvana`; mở `/reports/individual/history/bc-2026-0104`; thấy trạng thái **Đã hoàn thành** và nội dung kết quả.
7. Đăng nhập `quantri` → `/admin`; mở `/admin/users`, `/admin/units`, `/admin/config`, `/admin/audit`.
8. Quản trị truy cập `/processing/reports` bị chuyển về `/admin`.
9. Không có `pageerror` hay `console.error` trong toàn bộ luồng.

### 7.6. Kiểm tra RBAC bằng HTTP

Đã chạy ma trận 5 vai trò × 9 tuyến (`/home`, `/intake`, `/processing`, `/supervisor`, `/admin`, `/workspace/bc-2026-0003`, `/account`, `/notifications`). Kết quả đúng như bảng §4: đúng vai trò nhận 200, sai vai trò nhận 307 về trang chủ tương ứng; người dân bị chặn khỏi `/workspace`.

---

## 8. Hạn chế và giả định

### 8.1. Hạn chế kỹ thuật

- Không có backend, API, DB hay job nền; mọi thứ chạy trong trình duyệt.
- Phiên và mật khẩu là mock; cookie không ký; không phù hợp production.
- `localStorage` giới hạn dung lượng; ảnh đính kèm dạng data URL có thể làm đầy store.
- Không có upload file thật, virus scan, nén ảnh phía server hay lưu trữ bền vững.
- Đồng bộ giữa các tab chỉ trong cùng trình duyệt; không có đồng bộ giữa người dùng/thiết bị.
- Không có realtime notification, email, SMS, push.
- Không có automated UI test được commit; E2E trình duyệt là bằng chứng chạy tay qua harness tạm.
- Một số màn hình dùng dữ liệu seed cố định; thay đổi cấu hình chỉ ảnh hưởng các màn hình đọc store, không ảnh hưởng metadata tĩnh của Next.
- `npm audit` vẫn báo 8 lỗ hổng (7 moderate, 1 critical) ở dependency gián tiếp sau khi nâng Next.js; chưa xử lý vì có thể kéo theo thay đổi ngoài phạm vi prototype.

### 8.2. Giả định nghiệp vụ

- Không có file đặc tả PDF/SRS chính thức trong repo. Quy tắc được suy ra từ `final_report/AGENTS.md`, 4 sơ đồ UML, user flow/activity diagram và prototype gốc.
- Mô hình 8 trạng thái và 9 hành động là **giả định thiết kế** để bao phủ luồng F1–F5, không phải đặc tả đã được phê duyệt.
- SLA theo mức ưu tiên là giả định; chưa có văn bản quy định thời hạn thực tế.
- Quản trị viên không sửa role và không thao tác nghiệp vụ là quyết định phạm vi, không phải yêu cầu gốc.
- Dữ liệu cũ `vneid:*` không được migrate; người dùng cần đăng nhập lại và dùng seed mới.

### 8.3. Việc chưa làm

- Chưa có trang quản lý thông báo phía admin.
- Chưa có xuất báo cáo/CSV/PDF.
- Chưa có lịch sử phiên bản hồ sơ ngoài timeline.
- Chưa có phân quyền theo đơn vị cho tiếp nhận/giám sát (hiện thấy toàn bộ).
- Chưa có i18n; toàn bộ copy là tiếng Việt.

---

## 9. Cách demo đề xuất

1. `npm run dev`, mở `/login`.
2. Chọn tài khoản **Nguyễn Văn A**, gửi một phản ánh mới (có thể đính kèm ảnh).
3. Đăng xuất, đăng nhập **Lê Thu Hà** (`tiepnhan`), tiếp nhận và phân công hồ sơ vừa gửi.
4. Đăng nhập **Phạm Minh Quân** (`xuly1`), bắt đầu xử lý, gửi kết quả.
5. Đăng nhập **Trần Quốc Bảo** (`giamsat`), phê duyệt hoặc trả lại để thử cả hai nhánh.
6. Đăng nhập lại người dân để xem kết quả và thông báo.
7. Đăng nhập **Vũ Hoàng Anh** (`quantri`) để xem dashboard, khóa/mở tài khoản, đổi đơn vị, bật/tắt danh mục, đổi cấu hình và xem audit.
8. Dùng **Khôi phục dữ liệu mẫu** trong `/admin/config` để đưa mọi thứ về seed.

---

## 10. Kết luận

Prototype đã đáp ứng mục tiêu "một ứng dụng, nhiều vai trò, một luồng nghiệp vụ" trên nền dữ liệu mock, đồng thời giữ nguyên trải nghiệm gửi phản ánh của người dân. Phần còn thiếu chủ yếu là hạ tầng thật (backend/DB/auth/upload) và đặc tả nghiệp vụ chính thức; các điểm này đã được ghi rõ thay vì che bằng placeholder hoặc test giả.
