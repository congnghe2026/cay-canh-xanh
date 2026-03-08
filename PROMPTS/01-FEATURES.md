# Website bán hàng – Tính năng (Features)

Tính năng cho khách hàng và quản trị. Không đề cập kỹ thuật. **Tham chiếu:** 02-CONSTRAINTS, 03-PLAN.

---

## Khách hàng (Frontend)

### Trang chủ
- **Hero carousel** (2 slide: Siêu sale, Bán chạy; nút trái/phải không che nội dung, không auto-play): Siêu sale = SP isFeatured; Bán chạy = tối đa 4 SP có tag "Bán chạy".
- **Hero design (bắt buộc):** Ấn tượng, thu hút. Không cố định màu/cách thiết kế. Nền không phẳng; tiêu đề rõ; CTA nổi bật; ảnh thu hút; hierarchy: label → tên → giá → CTA. 3 giây đầu thu hút.
- **Lọc:** Chips Tất cả → Hàng mới → Bán chạy → Giảm giá → danh mục (theo dự án). Click chip để lọc.
- **Sort:** Giá tăng/giảm, Mới nhất.
- **Tìm kiếm** realtime ở đầu trang.
- **Product card:** Ảnh vuông, nhãn (nếu có), tên, giá VND, "Thêm vào giỏ" + "Mua ngay". Countdown (nếu giảm giá) absolute trên ảnh – contrast cao, không làm card chênh chiều cao.
- **Loading:** Skeleton. **Empty state** khi không có kết quả.

### Trang chi tiết sản phẩm
- **Gallery:** Click ảnh nhỏ đổi ảnh chính.
- **Thông tin:** Giá gốc/giảm, countdown (nếu giảm giá), SKU, còn/hết hàng.
- **Specs** bảng, **Features** grid 3 cột (icon + tiêu đề).
- **Sticky buy:** Số lượng, "Thêm vào giỏ", "Mua ngay". Hết hàng → disable.
- **404** khi không tồn tại; F5/direct link phải hoạt động đúng.

### Giỏ hàng & thanh toán
- **Giỏ:** List, tăng/giảm/xóa. Tự tính tổng (giá KM nếu còn hạn).
- **Form:** Tên, SĐT, Email, Địa chỉ.
- **Nút "Thanh toán":** Tạo link, redirect. Không hiển thị chữ PayOS (tránh hiểu nhầm). Spinner + disable khi đang tạo đơn.
- Giỏ trống → empty state + nút về trang chủ. **Persist** LocalStorage, sync khi focus tab.
- Không mã giảm giá.

### Sau thanh toán
- **Success:** Verify trạng thái qua server (không tin URL). PAID: "Thanh toán thành công!", xóa giỏ. PENDING: "Đang xác nhận...", poll tối đa 2 phút. Không tìm thấy: liên hệ shop.
- **Failed:** "Thanh toán không thành công", mã đơn, nút quay giỏ.

### UX chung
- **Theme:** Light/Dark (hệ thống hoặc lựa chọn). Form/input màu theo design system (tokens input-bg, input-border, input-text). Nền trang đồng bộ — body, Layout, Header dùng một token page-bg; kiểm tra cả Light và Dark.
- **Responsive:** Mobile hamburger, grid 1/2/4 cột. Cart: bottom sheet mobile, sidebar desktop.
- **Toast** khi lỗi (thêm giỏ, tạo đơn, fetch).
- **PRICE_CHANGED:** Toast "Giá đã thay đổi...", cập nhật giỏ, user bấm Thanh toán lại.
- Thiết kế minh bạch, dễ dùng.

---

## Quản trị (Sheet + menu)

### Menu "⚡ Quản lý Shop"
- **Khởi tạo dữ liệu mẫu:** Ghi Products (nội dung theo ngành dự án). Có data → hỏi ghi đè. Chỉ cần bấm nút, không copy/paste.
- **Xác thực Webhook PayOS:** Đăng ký URL qua Hookdeck. Thông báo thành công/lỗi.
- **Update lại cache:** Xóa cache server; lần xem tiếp lấy data mới từ Sheet.

### Sheets (tự tạo)
- **Products, Orders, WebhookLogs, Config:** Code tự tạo. User chỉ tạo 1 spreadsheet.
- **Products:** Giá, tồn kho, giảm giá, nổi bật, specs, ảnh. Danh mục + nhãn (Hàng mới, Bán chạy, Giảm giá) theo dự án.
- **Orders:** Mã đơn, khách, sản phẩm, tổng, PENDING/PAID. PENDING quá 1 ngày → theo dõi/hủy.
- **WebhookLogs:** Log lỗi webhook. **Config:** Bộ đếm mã đơn.
