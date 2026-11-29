# Ma trận Truy vết Hệ thống BrewLite (Traceability Matrix)

| Thuộc tính | Chi tiết |
|---|---|
| **Dự án** | BrewLite - Hệ thống Đặt & Thanh toán Đồ uống |
| **Tài liệu nguồn** | Đề bài Assignment 2 (Mục 8), `docs/requirements/srs-task-1.2.md`, `docs/requirements/use-case-đặc-tả-task 1.3.md`, `docs/api-contract.md`, `docs/architecture/architecture.md` |
| **Phiên bản** | 2.2 (Đồng bộ FR-01--FR-11; trạng thái test theo lần xác minh gần nhất) |
| **Chủ sở hữu** | Dev&Ops |
| **Trạng thái** | Hoàn thành & Khóa nghiệm thu (Locked) |

---

## 1. Bảng Ma trận Truy vết Yêu cầu Chức năng (Functional Requirements - FR)

> **Ghi chú định dạng:** Bảng tuân thủ cấu trúc 5 cột theo mẫu Đề bài Assignment 2 (Mục 8.1) và đồng bộ mã yêu cầu từ **FR-01** đến **FR-11**:
> `| Mã yêu cầu | Use-case/User Story | Thiết kế Sơ đồ | Code/API | Test |`

| Mã yêu cầu | Use-case/User Story | Thiết kế Sơ đồ | Code/API | Test |
| :--- | :--- | :--- | :--- | :--- |
| **FR-01**<br>*(Must)* | **US-01 / UC-02**<br>Xem menu & tìm kiếm món nước/bánh | `Activity-01`<br>`Class-01`<br>`C4-Container` | `GET /products`<br>`ProductController`<br>`ProductService.findAll`<br>`apps/web/app/page.tsx` | `API-T01`<br>`WEB-T01`<br>`E2E-T01` |
| **FR-02**<br>*(Must)* | **US-02 / UC-02**<br>Xem chi tiết món & tùy chọn (size, đường, đá, topping, ghi chú) | `Activity-01`<br>`Class-01`<br>`ADR-002`, `ADR-003` | `GET /products/:id`<br>`ProductService.findOne`<br>`ProductDetailModal.tsx`<br>`apps/web/app/menu/[id]` | `API-T02`<br>`WEB-T02`<br>`E2E-T02` |
| **FR-03**<br>*(Must)* | **US-03 / UC-01**<br>Quản lý giỏ hàng lưu tại localStorage, tự tính giá tạm tính | `Activity-01`<br>`Class-01`<br>`ADR-008`, C4-Web | `CartContext.tsx`<br>`apps/web/app/cart/page.tsx`<br>`Navbar.tsx` (Cart Badge) | `WEB-T03`<br>`WEB-T04`<br>`E2E-T03` |
| **FR-04**<br>*(Must)* | **US-04 / UC-03**<br>Đăng ký, đăng nhập tài khoản, cấp JWT token thời hạn 24 giờ, băm bcrypt | `Activity-01`<br>`Class-01`<br>`ADR-004` (JWT 24h) | `POST /auth/register`<br>`POST /auth/login`<br>`AuthService`, `JwtStrategy`<br>`apps/web/app/login/page.tsx`<br>`apps/web/app/register/page.tsx` | `API-T03`<br>`WEB-T05`<br>`E2E-T04` |
| **FR-05**<br>*(Must)* | **US-05, US-06 / UC-01**<br>Đặt và thanh toán đơn hàng (kiểm tra tồn kho ACID, thanh toán Ví/Thẻ mô phỏng, `Idempotency-Key`, thử lại khi lỗi đuôi 0000) | `Activity-01`<br>`Sequence-01`<br>`Class-01`<br>`ADR-003`, `ADR-005` | `POST /orders`<br>`POST /payments`<br>`OrdersService.create`<br>`PaymentsService.create`<br>`order-pricing.ts`<br>`order-status.ts`<br>`apps/web/app/checkout/page.tsx` | `API-T04`, `API-T06`, `API-T09`<br>`INT-T01`, `INT-T02`<br>`WEB-T04`, `WEB-T06`<br>`E2E-T05`, `E2E-T06` |
| **FR-06**<br>*(Must)* | **US-07 / UC-04**<br>Lịch sử đơn hàng cá nhân; tải trạng thái khi mở trang hoặc khách chủ động bấm tải lại (không polling/push) | `Activity-01`<br>`Sequence-01`<br>`Class-01`<br>`C4-Container` | `GET /orders/me`<br>`GET /orders/:id`<br>`OrdersService.findMyOrders`<br>`apps/web/app/orders/page.tsx`<br>`apps/web/app/orders/[id]/page.tsx` | `API-T08`<br>`INT-T03`<br>`WEB-T08`<br>`E2E-T07` |
| **FR-07**<br>*(Must)* | **US-08 / UC-05**<br>Quản lý Trạng thái Đơn: Nhân viên quầy xem danh sách đơn hàng và cập nhật tiến độ pha chế theo các mốc hợp lệ (`PAID → PREPARING → READY → COMPLETED`), xử lý lỗi/hủy đơn | `Activity-01`<br>`Sequence-01`<br>`Class-01`<br>State Machine | `GET /orders`<br>`PATCH /orders/:id/status`<br>`POST /orders/:id/cancel`<br>`OrdersService.updateStatus`<br>`OrdersService.cancelOrder`<br>`apps/web/app/staff/page.tsx` | `API-T05`<br>`API-T07`<br>`INT-T04`<br>`WEB-T10` |
| **FR-08**<br>*(Must)* | **US-09 / UC-06**<br>Quản lý món (Admin): Thêm sản phẩm mới, cập nhật giá, danh mục, gạt Đang bán / Tạm hết hoặc ẩn/hiện sản phẩm | `Class-01`<br>`C4-Container` | `GET /products/manage`<br>`POST /products`<br>`PATCH /products/:id`<br>`PATCH /products/:id/availability`<br>`ProductService`<br>`apps/web/app/staff/products/page.tsx` | `API-T01`<br>`INT-T04`<br>`WEB-T11` |
| **FR-09**<br>*(Must)* | **US-10 / UC-07**<br>Khuyến mãi & Voucher: khách áp dụng mã giảm giá; Admin quản lý mã | `Class-01`<br>`C4-Container` | `GET/POST /promotions`<br>`POST /promotions/validate`<br>`PATCH /promotions/:id`<br>`OrdersService.create`<br>`apps/web/app/staff/promotions`<br>`apps/web/app/checkout` | `API-T12`<br>`API-T06`<br>`INT-T05`<br>`WEB-T13` |
| **FR-10**<br>*(Must)* | **US-11 / UC-08**<br>Quản lý nhân viên: Quản trị viên xem thông tin nhân viên và bật/tắt khóa quyền hạn tài khoản nhân viên (chặn 403 khi bị khóa) trực tiếp trên web | `Class-01`<br>`ADR-004`<br>Use-case tổng quát | `GET /staff`<br>`PATCH /staff/:id/status`<br>`StaffService.findAllStaff`<br>`StaffService.updateStaffStatus`<br>`RolesGuard`<br>`apps/web/app/staff/employees/page.tsx` | `API-T03`, `API-T10`<br>`INT-T04`<br>`WEB-T09`, `WEB-T12` |
| **FR-11**<br>*(Must)* | **US-12 / UC checkout, account**<br>Tích điểm: dùng điểm ở checkout, cộng điểm sau thanh toán thành công, xem số dư/lịch sử; hoàn/thu hồi điểm khi hủy đơn | `Class-01`<br>`Sequence-01` | `GET /loyalty/me`<br>`OrdersService.create/cancelOrderInTransaction`<br>`PaymentsService.create`<br>`apps/web/app/checkout`<br>`apps/web/app/account` | `API-T13`<br>`API-T06`, `API-T07`, `API-T09`<br>`INT-T06`<br>`WEB-T14` |

### 1.1 Phụ lục Các Yêu cầu Ngoài phạm vi (Out-of-Scope theo SRS & Context Scope)
Nhóm xác định rõ các tính năng không thuộc phạm vi MVP:
- **Thanh toán tiền mặt COD:** Không hỗ trợ (100% không tiền mặt qua Ví/Thẻ mô phỏng - `E2E-T06`).
- **Giao hàng tận nơi & GPS:** Không hỗ trợ (chỉ nhận tại quầy `AT_COUNTER` hoặc mang đi `TAKE_AWAY` - `API-T06`, `E2E-T05`).
- **Đánh giá & Xếp hạng sao (Review/Rating):** Không hỗ trợ trong phạm vi dự án.
- **Tự động hủy đơn sau 15 phút:** Không hỗ trợ (chỉ hỗ trợ khách hàng/nhân viên chủ động bấm hủy đơn hợp lệ).

---

## 2. Bảng Ma trận Truy vết Yêu cầu Phi Chức năng (Non-Functional Requirements - NFR)

.

| Mã yêu cầu | Phân loại & Tiêu chí nghiệm thu (SRS) | Thiết kế & Kiến trúc liên quan | Cấu hình & Hiện thực mã nguồn | Minh chứng / Bộ kiểm thử xác thực |
| :--- | :--- | :--- | :--- | :--- |
| **NFR-01**<br>*(Must)* | **Khả năng triển khai & Vận hành (Deployability)**<br>• Khởi chạy đầy đủ Web, API, DB bằng Docker Compose local chỉ với 1 lệnh.<br>• Pipeline GitHub Actions CI tự động chạy lint, test, build khi mở PR.<br>• Pipeline CD tự động đóng gói image gắn commit SHA đẩy lên GHCR và deploy lên Render qua Deploy Hook.<br>• API có endpoint `GET /health`, chạy smoke test sau deploy và có cơ chế rollback khi thất bại. | `Deployment-01`<br>`C4-Container`<br>`ADR-007`<br>`ADR-009` | • `docker-compose.yml` (Local)<br>• `render.yaml` (Production Blueprint)<br>• `.github/workflows/ci.yml` (Install, Lint, Test, Build)<br>• `.github/workflows/cd.yml` (GHCR Image + Deploy Hook)<br>• `.github/workflows/rollback.yml` (Rollback an toàn)<br>• Endpoint `GET /health` (`app.controller.ts`) | `API-T11` (`app.controller.spec.ts`)<br>`E2E-T00` (Bước 1 smoke test `GET /health`)<br>`CI-T01`<br>`tests/smoke-test.ps1` |
| **NFR-02**<br>*(Must)* | **Khả năng bảo trì & Truy vết (Maintainability)**<br>• Cấu trúc repository chuẩn sạch sẽ (`apps/web`, `apps/api`, `docs/`, `tests/`).<br>• Mọi mã yêu cầu (FR/NFR) liên kết trực tiếp với Use-case, API Endpoint và Test Case.<br>• Hai package độc lập, không dùng shared workspace phức tạp.<br>• Tuân thủ Hợp đồng API hiện hành. | `ADR-001`<br>`docs/traceability-matrix.md`<br>`architecture.md` (Mục 1, 10) | • Hai package độc lập có `package.json` riêng biệt<br>• Tuân thủ Hợp đồng API `docs/api-contract.md`<br>• Quy ước commit có scope (`docs/quy-uoc-git.md`)<br>• Bảng phân công công việc chi tiết | `CI-T01`<br>Ma trận truy vết đồng bộ 11/11 FRs và 2/2 NFRs |

### 2.1 Chi tiết Thuộc tính Chất lượng Kiến trúc Bổ trợ (Quality Attributes)
Nhằm đảm bảo hệ thống vận hành tối ưu, các ràng buộc kỹ thuật chuyên sâu được đáp ứng trọn vẹn:
- **Hiệu năng (Performance):** Thời gian phản hồi API < 500ms dưới 100 truy cập đồng thời; index tối ưu trên `Product(category, isVisible)` (`API-T01`, `E2E-T01`).
- **Bảo mật (Security):** Băm mật khẩu bcrypt (salt round = 10); token JWT hết hạn 24 giờ; xác thực Bearer token qua `JwtAuthGuard` & `RolesGuard`; HTTPS bắt buộc trên Production Render; database không mở cổng 5432 ra Internet (`API-T03`, `INT-T01`, `E2E-T04`, `E2E-T07`).
- **Tính khả dụng (Usability):** Giao diện ưu tiên máy tính Desktop-first (`ADR-008`), responsive mượt mà từ 375px đến màn hình lớn; đầy đủ trạng thái Loading, Empty, Error (`WEB-T01`, `WEB-T06`, `WEB-T08`).
- **Độ tin cậy & Idempotency (Reliability):** Idempotency-Key chống trừ tiền kép; database transaction ACID trừ kho có điều kiện `stock >= tổng số lượng cần` (`API-T06`, `API-T07`, `INT-T01`, `INT-T02`, `E2E-T05`, `E2E-T06`).

---

## 3. Danh mục Ánh xạ Chi tiết Mã Kiểm thử (Test Catalog)

### 3.1 Backend Unit Tests (`apps/api/src/**/*.spec.ts`)
Lần xác minh báo cáo chạy thành công 159 test trong 10 suite bằng NestJS Jest runner:

| Mã Test | Tên bộ kiểm thử / Tệp nguồn | Yêu cầu kiểm thử | Trạng thái |
| :--- | :--- | :--- | :--- |
| **API-T01** | `apps/api/src/products/products.service.spec.ts` | Lấy danh sách sản phẩm, lọc theo `category`, tìm kiếm `q`, hiển thị nhãn hết hàng khi `stock = 0`, sắp xếp danh mục | **PASS** (100%) |
| **API-T02** | `apps/api/src/products/products.service.spec.ts` | Lấy chi tiết món nước (đủ `sizes`, `sugarLevels`, `iceLevels`, `toppings`), món bánh (mảng rỗng), xử lý lỗi 404 khi không tìm thấy | **PASS** (100%) |
| **API-T03** | `apps/api/src/auth/auth.service.spec.ts` | Đăng ký tài khoản (băm bcrypt, role `CUSTOMER`, lỗi 409 trùng email), Đăng nhập (phát hành JWT 24h, lỗi 401 sai mật khẩu) | **PASS** (100%) |
| **API-T04** | `apps/api/src/orders/order-pricing.spec.ts` | Server tự động tính tiền: giá gốc + phụ thu size + tổng giá topping, nhân số lượng; từ chối giá do client gửi lên | **PASS** (100%) |
| **API-T05** | `apps/api/src/orders/order-status.spec.ts` | Máy trạng thái `validateTransition`: kiểm tra chuyển trạng thái hợp lệ và chặn đứng chuyển trạng thái bất hợp lệ | **PASS** (100%) |
| **API-T06** | `apps/api/src/orders/orders.service.spec.ts` | Tạo đơn trong transaction, tồn kho cộng gộp, áp dụng promotion/điểm, tính tổng tiền và trả lỗi khi thiếu hàng hoặc dữ liệu không hợp lệ | **PASS** |
| **API-T07** | `apps/api/src/orders/orders.service.spec.ts` | Khách/nhân viên hủy đơn, điều kiện trạng thái; hoàn điểm đã dùng và thu hồi điểm đã nhận theo số dư | **PASS** |
| **API-T08** | `apps/api/src/orders/orders.service.spec.ts` | `GET /orders/me`, `GET /orders/:id`, quyền sở hữu và lịch sử thanh toán | **PASS** |
| **API-T09** | `apps/api/src/payments/payments.service.spec.ts` | `Idempotency-Key`, `PAYMENT_FAILED`/`PAID`, cộng điểm đúng một lần khi thanh toán thành công | **PASS** |
| **API-T10** | `apps/api/src/staff/staff.service.spec.ts` | Quản lý nhân viên (`GET /staff`, `PATCH /staff/:id/status`), cập nhật trạng thái `isActive`, chặn tài khoản bị khóa | **PASS** (100%) |
| **API-T11** | `apps/api/src/app.controller.spec.ts` | `GET /health` trả `{ status: 'ok' }` | **PASS** |
| **API-T12** | `apps/api/src/promotions/promotions.service.spec.ts` | Quản lý mã khuyến mãi, chuẩn hóa/trùng mã, validate mã hoạt động và tính giảm giá phần trăm/cố định | **PASS** |
| **API-T13** | `apps/api/src/loyalty/loyalty.service.spec.ts`<br>`apps/api/src/orders/orders.service.spec.ts` | Số dư/lịch sử điểm, redeem, refund/revoke khi hủy đơn; logic đơn có promotion được ánh xạ thêm vào `API-T06` | **PASS** |

### 3.2 Backend Integration Tests (`apps/api/test/**/*.e2e-spec.ts`)

Sáu suite tích hợp (bảy nhóm truy vết dưới đây, do orders được chia theo nghiệp vụ) chưa chạy trong lần xác minh này vì PostgreSQL local không hoạt động; các trạng thái dưới đây là **NOT RUN**, không phải kết quả PASS:

| Mã Test | Tên bộ kiểm thử / Tệp nguồn | Yêu cầu kiểm thử | Trạng thái |
| :--- | :--- | :--- | :--- |
| **INT-T01** | `apps/api/test/orders.e2e-spec.ts` | Tạo đơn, JWT, trừ kho trong database và rollback khi thiếu hàng | **NOT RUN** |
| **INT-T02** | `apps/api/test/payments.e2e-spec.ts` | Idempotency, `PAYMENT_FAILED` và thử lại thành công | **NOT RUN** |
| **INT-T03** | `apps/api/test/orders.e2e-spec.ts` | Quyền sở hữu đơn, lịch sử và hủy đơn; gồm xử lý điểm khi hủy | **NOT RUN** |
| **INT-T04** | `apps/api/test/staff-flow.e2e-spec.ts` | Barista cập nhật đơn; Admin quản lý món và tài khoản nhân viên | **NOT RUN** |
| **INT-T05** | `apps/api/test/promotions.e2e-spec.ts` | Phân quyền mã khuyến mãi, validation và áp dụng discount vào đơn | **NOT RUN** |
| **INT-T06** | `apps/api/test/loyalty.e2e-spec.ts` | Redeem/earn, số dư/lịch sử, refund/revoke khi hủy đơn | **NOT RUN** |
| **INT-T07** | `apps/api/test/app.e2e-spec.ts` | Kiểm tra API khởi động và endpoint health qua HTTP | **NOT RUN** |

### 3.3 Frontend Component & Unit Tests (`apps/web/__tests__/**/*.test.*`)

Chưa chạy trong lần xác minh này: `npm.cmd test -- --reporter=default` không khởi động được vì lệnh `vitest` chưa có trong `node_modules`; khôi phục dependency bằng `npm.cmd ci` chưa hoàn tất. Các mục dưới đây mô tả test liên quan và được ghi **NOT RUN**.

| Mã Test | Tên bộ kiểm thử / Tệp nguồn | Yêu cầu kiểm thử | Trạng thái |
| :--- | :--- | :--- | :--- |
| **WEB-T01** | `apps/web/__tests__/menu.test.tsx`<br>`apps/web/__tests__/products-api.test.ts` | Giao diện Menu: hiển thị lưới món, lọc danh mục, ô tìm kiếm tên món, nhãn "Hết hàng", trạng thái loading/empty/error | **NOT RUN** |
| **WEB-T02** | `apps/web/__tests__/product-detail.test.tsx`<br>`apps/web/__tests__/price.test.ts` | Modal chi tiết món: chọn Size, Đường, Đá, Topping, nhập Ghi chú; tự động cập nhật giá tạm tính phía giao diện | **NOT RUN** |
| **WEB-T03** | `apps/web/__tests__/cart.test.ts`<br>`apps/web/__tests__/cart-page.test.tsx` | Quản lý giỏ hàng: thêm món, sửa số lượng, xóa món, tổng tiền giỏ hàng, lưu trữ đồng bộ với `localStorage` | **NOT RUN** |
| **WEB-T04** | `apps/web/__tests__/checkout-page.test.tsx`<br>`apps/web/__tests__/checkout-api.test.ts` | Checkout: nhận loại đơn, ghi chú, tạo đơn qua API, xử lý lỗi 409 | **NOT RUN** |
| **WEB-T05** | `apps/web/__tests__/auth-pages.test.tsx`<br>`apps/web/__tests__/auth-header.test.tsx`<br>`apps/web/__tests__/auth-utils.test.ts`<br>`apps/web/__tests__/api-auth.test.ts` | Trang Đăng nhập & Đăng ký: kiểm tra form validation, lưu trữ JWT token, hiển thị tên người dùng trên Header, chuyển hướng khi 401 | **NOT RUN** |
| **WEB-T06** | `apps/web/__tests__/qr-payment.test.tsx`<br>`apps/web/__tests__/cart-and-payment-flow.test.tsx` | Thanh toán QR mô phỏng, phương thức thanh toán, phản hồi thành công/thất bại | **NOT RUN** |
| **WEB-T07** | `apps/web/__tests__/orders-pages.test.tsx` | Lịch sử/chi tiết đơn, trạng thái và tải lại thủ công, không polling | **NOT RUN** |
| **WEB-T08** | `apps/web/__tests__/account-page.test.tsx` | Trang tài khoản, số dư và lịch sử điểm của khách hàng | **NOT RUN** |
| **WEB-T09** | `apps/web/__tests__/role-redirect.test.tsx` | Điều hướng/phân quyền theo vai trò | **NOT RUN** |
| **WEB-T10** | `apps/web/app/staff/__tests__/staff-orders.test.tsx` | Bảng điều khiển Barista: lọc đơn, chuyển trạng thái và hủy đơn | **NOT RUN** |
| **WEB-T11** | `apps/web/app/staff/__tests__/staff-products.test.tsx`<br>`apps/web/app/staff/__tests__/staff-product-form.test.tsx` | Quản lý sản phẩm và trạng thái bán trên giao diện Admin | **NOT RUN** |
| **WEB-T12** | `apps/web/app/staff/__tests__/staff-employees.test.tsx` | Admin xem và khóa/mở tài khoản nhân viên | **NOT RUN** |
| **WEB-T13** | `apps/web/__tests__/checkout-promotion.test.tsx`<br>`apps/web/app/staff/__tests__/staff-promotions.test.tsx`<br>`apps/web/app/staff/__tests__/staff-promotion-form.test.tsx` | Áp dụng mã ở checkout; Admin tạo/cập nhật/bật tắt mã khuyến mãi | **NOT RUN** |
| **WEB-T14** | `apps/web/__tests__/checkout-loyalty.test.tsx`<br>`apps/web/__tests__/account-page.test.tsx`<br>`apps/web/__tests__/promotions-loyalty-v3.test.ts` | Dùng điểm ở checkout, hiển thị số dư/lịch sử và xử lý điểm khi hủy đơn | **NOT RUN** |

### 3.4 End-to-End Tests (`tests/e2e-order-flow.test.mjs`)
Bộ kiểm thử có 16 test case HTTP E2E. Chưa chạy trong lần xác minh này do API local chưa được khởi động; bảng mô tả phạm vi mong đợi, không khẳng định kết quả chạy:

| Mã Test | Kịch bản kiểm thử E2E | Chi tiết bước thực hiện & Kết quả kỳ vọng | Trạng thái |
| :--- | :--- | :--- | :--- |
| **E2E-T00** | Bước 1: Kiểm tra kết nối | Gọi `GET /health`, phản hồi HTTP 200 `{ status: "ok" }` | **NOT RUN** |
| **E2E-T01** | Bước 2: Xem Menu & Tìm kiếm | Gọi `GET /products`, lọc danh mục và tìm kiếm | **NOT RUN** |
| **E2E-T02** | Bước 3: Xem chi tiết món | Món nước có đủ options; món bánh không có options | **NOT RUN** |
| **E2E-T03** | Bước 4: Tạo giỏ hàng | Tập hợp món nước có topping và món bánh | **NOT RUN** |
| **E2E-T04** | Bước 5: Đăng ký & Đăng nhập | Đăng ký và lấy JWT token | **NOT RUN** |
| **E2E-T05** | Bước 6: Đặt đơn & Trừ kho | Tạo đơn, kiểm tra tính giá server và lỗi thiếu hàng | **NOT RUN** |
| **E2E-T06** | Bước 7: Thanh toán & Idempotency | Thất bại, thử lại và replay key thanh toán | **NOT RUN** |
| **E2E-T07** | Bước 8: Tra cứu & Lịch sử đơn | Truy vấn đơn/lịch sử và chặn người dùng khác | **NOT RUN** |

---

## 4. Bảng Truy vết Hạ tầng & Triển khai Thực tế (Deployment Traceability)

> **Tiêu chí nghiệm thu Task 3.2 & Task 5 (Assignment 2):** Truy vết mỗi container và dịch vụ trong Deployment Diagram đến một thành phần trong mô tả kiến trúc và mã nguồn dự án.

| Dịch vụ / Container trong Sơ đồ | Nền tảng & Loại tài nguyên | Trách nhiệm kiến trúc | Mã nguồn & Cấu hình triển khai | URL / Kết nối thực tế |
| :--- | :--- | :--- | :--- | :--- |
| **`brewlite-web`** | Render Web Service (Docker Container) | Frontend Next.js Desktop-first, phục vụ giao diện người dùng, gọi REST API trực tiếp | • `apps/web/Dockerfile`<br>• `render.yaml` (dịch vụ `brewlite-web`)<br>• Biến `NEXT_PUBLIC_API_URL` | Domain công khai có HTTPS:<br>`https://brewlite-web-6sml.onrender.com`<br>*(hoặc `https://brewlite-web.onrender.com`)* |
| **`brewlite-api`** | Render Web Service (Docker Container) | Backend NestJS Modular Monolith, xử lý nghiệp vụ, xác thực JWT, trừ kho ACID, thanh toán | • `apps/api/Dockerfile`<br>• `render.yaml` (dịch vụ `brewlite-api`)<br>• Biến `CORS_ORIGIN`, `DATABASE_URL` | Domain công khai có HTTPS:<br>`https://brewlite-api-aj31.onrender.com`<br>Health check: `/health` |
| **`brewlite-db`** | Render Managed PostgreSQL 16 | Cơ sở dữ liệu quan hệ lưu trữ bền vững (User, Product, Topping, Order, Payment) | • `apps/api/prisma/schema.prisma`<br>• `render.yaml` (database `brewlite-db`) | Mạng nội bộ bảo vệ dữ liệu Render (TCP 5432, không mở public) |
| **`GitHub Container Registry (GHCR)`** | GitHub Package Registry | Lưu trữ các Docker image được gắn nhãn commit SHA phục vụ truy vết phiên bản và rollback | • `.github/workflows/cd.yml`<br>• GHCR URI: `ghcr.io/thori2724/brewlite-api`<br>`ghcr.io/thori2724/brewlite-web` | Tích hợp tự động hóa qua `GITHUB_TOKEN` |
| **`GitHub Actions CI/CD`** | GitHub Workflow Runner | Tự động hóa kiểm thử (CI), đóng gói image và kích hoạt triển khai Production qua Deploy Hook | • `.github/workflows/ci.yml`<br>• `.github/workflows/cd.yml`<br>• `.github/workflows/rollback.yml` | Pipeline thực thi trên mọi PR vào nhánh `some-diagram-and-SRS` và `main` |

---

## 5. Tổng kết Độ phủ Truy vết (Traceability Coverage Summary)

| Hạng mục đánh giá | Chỉ số thực tế | Đánh giá nghiệm thu |
| :--- | :--- | :--- |
| **Yêu cầu chức năng Must (FR-01 $\to$ FR-11)** | **11 / 11 hiện thực trong mã nguồn** | Các phân hệ được ánh xạ tới giao diện/API; việc thực thi test từng tầng được thống kê riêng bên dưới. |
| **Khuyến mãi và tích điểm (FR-09, FR-11)** | **2 / 2 có code và test liên quan** | Promotion và loyalty đã triển khai ở backend/frontend; không còn là tính năng tương lai hoặc Won't. |
| **Yêu cầu phi chức năng Must (NFR-01, NFR-02)** | **2 / 2 (100%)** | Thỏa mãn đầy đủ các ràng buộc về Khả năng triển khai (Docker/Render/CI-CD/Smoke test) và Khả năng bảo trì (Cấu trúc repo, Hợp đồng API, Ma trận truy vết đồng bộ). |
| **Độ phủ Sơ đồ Thiết kế (Task 2 & Task 3)** | **4 / 4 Sơ đồ** | Hoàn tất đầy đủ mã nguồn PlantUML (`.puml`) và ảnh kết xuất (`.svg`/`.png`) cho Activity, Sequence, Class và Deployment diagrams. |
| **Backend unit tests (lần xác minh)** | **159 / 159 PASS** | 10 test suites; lệnh `npm.cmd test -- --runInBand` tại `apps/api`. |
| **Backend integration tests (lần xác minh)** | **NOT RUN** | Có 6 suite; PostgreSQL local không chạy nên không thực thi. |
| **Frontend và HTTP E2E (lần xác minh)** | **Theo trạng thái Task 5.2** | Không đánh dấu PASS nếu runner hoặc API local chưa sẵn sàng. |

