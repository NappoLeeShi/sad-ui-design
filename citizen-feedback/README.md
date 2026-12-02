# SAD · Cổng Góp ý & Phản ánh

Prototype đa vai trò cho hệ thống tiếp nhận, phân công, xử lý và giám sát phản ánh của người dân. Toàn bộ dữ liệu là mock phía client; không có backend, cơ sở dữ liệu hay API thật.

- **Stack:** Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS 4, `lucide-react`.
- **Nguồn giao diện:** kế thừa `topic-prototype` và hệ thống màu/typography trong `frontend-design/vneid-color-design-system`, nhưng đã rebrand thành **SAD**, không dùng nhận diện VNeID.
- **Phạm vi:** 5 vai trò — Người dân, Cán bộ tiếp nhận, Cán bộ xử lý, Giám sát, Quản trị viên — dùng chung một cổng đăng nhập và một kho dữ liệu mock.

## Chạy nhanh

```bash
cd citizen-feedback
npm install        # lần đầu
npm run dev        # http://localhost:3000
```

Các lệnh kiểm tra:

```bash
npx tsc --noEmit
npm run lint
npm run build
```

> **Phiên bản:** `next@16.4.6` (đã nâng từ 16.4.3 để xử lý cảnh báo bảo mật). `npm audit` vẫn báo một số lỗ hổng ở dependency gián tiếp; các lỗ hổng này chưa được xử lý trong phạm vi prototype.

## Tài khoản demo

Mật khẩu chung: **`demo123`**. Trang đăng nhập có nút chọn nhanh từng tài khoản.

| Vai trò | Tên đăng nhập | Họ tên | Trang chủ |
|---|---|---|---|
| Người dân | `nguyenvana` | Nguyễn Văn A | `/home` |
| Cán bộ tiếp nhận | `tiepnhan` | Lê Thu Hà | `/intake` |
| Cán bộ xử lý (địa bàn) | `xuly1` | Phạm Minh Quân | `/processing` |
| Cán bộ xử lý (an ninh) | `xuly2` | Ngô Thị Lan | `/processing` |
| Giám sát | `giamsat` | Trần Quốc Bảo | `/supervisor` |
| Quản trị viên | `quantri` | Vũ Hoàng Anh | `/admin` |

Đăng nhập là mock: phiên được lưu ở `localStorage` (`sad:session:v1`) và mirror sang cookie `sad_session` để proxy phía server đọc được. Cookie chỉ là **gợi ý định tuyến**, không phải cơ chế bảo mật.

## Vai trò và quyền truy cập

| Khu vực | Người dân | Tiếp nhận | Xử lý | Giám sát | Quản trị |
|---|:---:|:---:|:---:|:---:|:---:|
| `/home`, `/feedback`, `/reports`, `/lookup` | ✓ | – | – | – | – |
| `/intake` | – | ✓ | – | – | – |
| `/processing` | – | – | ✓ | – | – |
| `/supervisor` | – | – | – | ✓ | – |
| `/admin` | – | – | – | – | ✓ |
| `/workspace/[id]` | – | ✓ | ✓ (chỉ hồ sơ được phân công) | ✓ | ✓ (chỉ đọc) |
| `/account`, `/notifications` | ✓ | ✓ | ✓ | ✓ | ✓ |

Quyền được kiểm tra hai lớp:

1. `proxy.ts` chặn theo tiền tố đường dẫn và chuyển hướng về trang chủ của vai trò.
2. `lib/workflow.ts` kiểm tra lại vai trò, trạng thái, người sở hữu và cán bộ được phân công trước mỗi thao tác.

Quản trị viên **không** có nút xử lý nghiệp vụ trên hồ sơ; chỉ xem để đối soát.

## Luồng trạng thái

```text
submitted ──accept──▶ accepted ──assign──▶ assigned ──start──▶ processing
    │                                                             │
    └──reject──▶ rejected                              request_info ▼
                                                        info_requested
                                                             │ provide_info
                                                             ▼
                                                         processing
                                                             │ resolve
                                                             ▼
                                                         resolved ──return──▶ processing
                                                             │ approve
                                                             ▼
                                                         completed
```

- Quy tắc chuyển trạng thái, vai trò được phép và payload bắt buộc nằm trong `lib/workflow.ts`; thực thi tập trung trong `lib/mock/store.ts` (`transitionReport`).
- Mọi thao tác hợp lệ tạo timeline event, thông báo cho bên liên quan và một bản ghi audit.
- SLA được tính từ mức ưu tiên khi phân công; hồ sơ quá hạn được đánh dấu trong hàng đợi.

## Bản đồ màn hình

### Người dân
- `/home` — trang chủ, thống kê nhanh, phản ánh gần đây.
- `/feedback` — chọn danh mục (cá nhân/tổ chức hoặc cơ sở hạ tầng).
- `/reports/[category]` — landing giới thiệu danh mục.
- `/reports/[category]/new` — biểu mẫu gửi phản ánh, giữ nguyên validation và đính kèm ảnh của bản gốc.
- `/reports/[category]/history` — danh sách có tìm kiếm, lọc trạng thái, sắp xếp, phân trang.
- `/reports/[category]/history/[id]` — chi tiết, tiến trình, yêu cầu bổ sung, kết quả xử lý.
- `/reports` — lịch sử tổng hợp.
- `/lookup` — tra cứu theo mã báo cáo.
- `/notifications`, `/account` — thông báo và hồ sơ tài khoản.

### Cán bộ
- `/intake`, `/intake/reports` — dashboard và hàng đợi chờ tiếp nhận.
- `/processing`, `/processing/reports` — dashboard và hồ sơ được phân công.
- `/supervisor`, `/supervisor/reports` — dashboard, hồ sơ chờ phê duyệt.
- `/workspace/[id]` — màn hình hồ sơ dùng chung: dữ kiện, timeline, kết quả, khối hành động.

### Quản trị
- `/admin` — tổng quan, biểu đồ CSS/SVG lấy từ dữ liệu thật của store.
- `/admin/users` — kích hoạt/khóa tài khoản, đổi đơn vị.
- `/admin/units` — thêm đơn vị, bật/tắt đơn vị.
- `/admin/config` — bật/tắt danh mục, số dòng mỗi trang, mức ưu tiên mặc định, khôi phục dữ liệu mẫu.
- `/admin/audit` — nhật ký hoạt động, lọc và phân trang.

## Kiến trúc dữ liệu

- `lib/mock/store.ts` — kho duy nhất, versioned tại `localStorage["sad:mock-store:v2"]`, phát sự kiện `sad:store-changed` để các hook cập nhật.
- `lib/mock/seed.ts` — người dùng, đơn vị, báo cáo, thông báo, audit và settings mẫu, được tạo tương đối so với ngày hiện tại.
- `lib/types/domain.ts` — `AppStore`, người dùng, đơn vị, thông báo, audit, settings.
- `lib/types/report.ts` — trạng thái, ưu tiên, hành động, hồ sơ và timeline.
- `lib/mock/use-app-store.ts` — hook đọc store sau khi hydrate; trả `store: null` trong lần render đầu.
- `components/providers/SessionProvider.tsx` — phiên đăng nhập, đăng xuất, chuyển tài khoản demo.

Dữ liệu cũ của `topic-prototype` (`vneid:*`, cookie `vneid_mock_session`) **không** được migrate; đây là chủ ý để hai prototype chạy độc lập.

## Cấu trúc thư mục

```text
app/
  (app)/            # khu vực sau đăng nhập, có guard phiên phía server
  login/            # cổng đăng nhập dùng chung
components/
  admin/            # dashboard, users, units, config, audit
  auth/             # form đăng nhập
  citizen/          # home, chọn danh mục, lịch sử, tra cứu
  layout/           # CitizenShell, StaffShell, RoleShell, Brand
  reports/          # biểu mẫu, chi tiết, các khối dùng chung
  staff/            # hàng đợi, bảng, workspace, dialog hành động, charts
  ui/               # primitive dùng chung
lib/
  auth/             # route policy và session phía server
  mock/             # store, seed, auth service, storage, hook
  types/            # domain và report types
  workflow.ts       # state machine + quyền + SLA
scripts/            # kiểm thử workflow/admin chạy bằng tsx
```

## Kiểm thử

Hai script kiểm thử logic chạy trực tiếp trên store (không cần trình duyệt):

```bash
npx --yes tsx@4 scripts/verify-flow.ts
npx --yes tsx@4 scripts/verify-admin.ts
```

Kết quả mong đợi: toàn bộ assertion pass, in ra `Workflow verification passed.` và `Admin verification passed.`

Kiểm thử trình duyệt end-to-end đã được chạy bằng Playwright từ một harness tạm ngoài repo (không thêm dependency Playwright vào dự án). Luồng đã kiểm tra: đăng nhập 5 vai trò, tiếp nhận → phân công → bắt đầu → gửi kết quả → phê duyệt, người dân thấy kết quả, quản trị xem 4 màn hình và bị chặn khỏi `/processing`.

Chi tiết bằng chứng, phạm vi tái sử dụng và hạn chế: xem [`IMPLEMENTATION_REPORT.md`](./IMPLEMENTATION_REPORT.md).

## Hạn chế đã biết

- Không có backend/DB/API thật; dữ liệu chỉ tồn tại trong `localStorage` của từng trình duyệt.
- Xác thực là mock, mật khẩu nằm trong bundle và cookie không được ký. **Không dùng cho production.**
- Không có upload file thật; ảnh được đọc thành data URL phía client và có thể bị giới hạn bởi dung lượng `localStorage`.
- Không có realtime đa tab/đa người dùng thật; đồng bộ chỉ qua sự kiện `storage` cùng trình duyệt.
- Không có thông báo email/SMS; thông báo chỉ nằm trong app.
- Chưa có bộ yêu cầu chính thức (SRS/PDF) trong repo; các quy tắc nghiệp vụ được suy ra từ `final_report/AGENTS.md`, sơ đồ và prototype gốc.
- Chưa có automated test được commit cho UI; E2E trình duyệt chỉ là bằng chứng chạy tay có thể tái lập bằng script tương tự.
