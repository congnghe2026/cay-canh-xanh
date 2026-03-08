# Hướng dẫn setup website bán cây cảnh (lần đầu)

Hướng dẫn từng bước để triển khai website bán cây cảnh. Làm đúng thứ tự.

---

## Phần 1: Google Sheets & Apps Script

### Bước 1: Tạo trang tính Google

1. Vào [Google Sheets](https://sheets.google.com)
2. Bấm **Blank** (Trống) để tạo trang tính mới
3. Đặt tên (vd: "Shop Cây Cảnh")
4. Bạn sẽ thấy một trang tính trống

### Bước 2: Mở Apps Script

1. Trong trang tính, bấm **Extensions** (Tiện ích)
2. Chọn **Apps Script**
3. Màn hình sẽ mở tab mới với trình soạn thảo code

### Bước 3: Dán code backend

1. Xóa toàn bộ nội dung trong file `Code.gs`
2. Mở file `backend/code.gs` trong dự án
3. Copy toàn bộ nội dung và dán vào `Code.gs`
4. Bấm **Save** (Lưu) hoặc Ctrl+S

### Bước 4: Cấu hình Script Properties

1. Bấm biểu tượng **Đồng hồ** (Triggers) bên trái – hoặc bấm **Project Settings** (biểu tượng bánh răng)
2. Chọn **Script Properties**
3. Thêm các thuộc tính sau (bấm **Add script property** cho mỗi dòng):


| Thuộc tính            | Giá trị                                                            |
| --------------------- | ------------------------------------------------------------------ |
| `PAYOS_CLIENT_ID`     | Client ID từ PayOS (xem Phần 2)                                    |
| `PAYOS_API_KEY`       | API Key từ PayOS                                                   |
| `PAYOS_CHECKSUM_KEY`  | Checksum Key từ PayOS                                              |
| `FRONTEND_URL`        | URL website (vd: [https://xxx.vercel.app](https://xxx.vercel.app)) |
| `HOOKDECK_SOURCE_URL` | URL webhook từ Hookdeck (xem Phần 4)                               |


1. Bấm **Save**

### Bước 5: Deploy Web App

1. Bấm **Deploy** → **New deployment**
2. Ở **Select type**, chọn **Web app**
3. Điền **Description** (vd: "API v1")
4. Ở **Execute as**, chọn **Me**
5. Ở **Who has access**, chọn **Anyone**
6. Bấm **Deploy**
7. Lần đầu có thể yêu cầu **Authorize** – bấm **Authorize**, chọn tài khoản Google, bấm **Advanced** → **Go to ... (unsafe)** → **Allow**
8. Sao chép **Web app URL** (dạng `https://script.google.com/macros/s/xxx/exec`) – dùng cho frontend

**Bạn đã hoàn thành cấu hình Google Sheets và GAS.**

---

## Phần 2: PayOS (không có Sandbox)

### Bước 1: Tạo kênh thanh toán

1. Vào [Dashboard PayOS](https://my.payos.vn)
2. Đăng nhập
3. Vào **Kênh thanh toán** → tạo hoặc chọn kênh có sẵn

### Bước 2: Lấy keys

1. Trong kênh thanh toán, lấy **Client ID**, **API Key**, **Checksum Key**
2. Sao chép và dán vào Script Properties (Phần 1, Bước 4)

**Bạn đã hoàn thành cấu hình PayOS.**

---

## Phần 3: Deploy Frontend (Vercel – bắt buộc)

### Bước 1: Chuẩn bị

1. Cài [Node.js](https://nodejs.org) nếu chưa có
2. Mở terminal trong thư mục `frontend`
3. Chạy `npm install`

### Bước 2: Tạo file .env

1. Tạo file `.env` trong thư mục `frontend`
2. Thêm dòng: `VITE_APP_GAS_URL=<Web app URL từ Bước 5 Phần 1>`
3. Ví dụ: `VITE_APP_GAS_URL=https://script.google.com/macros/s/ABC123/exec`

### Bước 3: Deploy lên Vercel

1. Vào [Vercel](https://vercel.com), đăng nhập
2. Bấm **Add New** → **Project**
3. Import từ Git (GitHub/GitLab) hoặc upload thư mục `frontend`
4. Ở **Environment Variables**, thêm:
  - Name: `VITE_APP_GAS_URL`
  - Value: Web app URL từ GAS
5. Bấm **Deploy**
6. Sao chép URL production (vd: `https://xxx.vercel.app`)

### Bước 4: Cập nhật FRONTEND_URL

1. Quay lại Google Apps Script → Script Properties
2. Cập nhật `FRONTEND_URL` = URL Vercel vừa deploy

**Bạn đã hoàn thành deploy frontend.**

---

## Phần 4: Hookdeck & Webhook PayOS

### Bước 1: Tạo Hookdeck

1. Vào [Hookdeck](https://hookdeck.com), đăng ký
2. Tạo **Source** mới
3. Tạo **Connection**: Source → Destination
4. **Destination** = Web app URL GAS (URL doPost, cùng URL đã dùng cho frontend)
5. Sao chép **Source URL** (URL mà PayOS sẽ gửi webhook đến)

### Bước 2: Cấu hình PayOS Webhook

1. Vào Dashboard PayOS → Kênh thanh toán
2. Tìm mục **Webhook URL**
3. Dán **Source URL** từ Hookdeck

### Bước 3: Cập nhật Script Properties

1. Trong GAS Script Properties, thêm/cập nhật `HOOKDECK_SOURCE_URL` = Source URL từ Hookdeck

### Bước 4: Xác thực Webhook

1. Mở trang tính Google
2. Bấm **Extensions** → **Apps Script** (nếu đã đóng)
3. Chạy hàm `onOpen` (hoặc refresh trang tính) để hiện menu
4. Trong trang tính, bấm **⚡ Quản lý Shop** → **Xác thực Webhook PayOS**
5. Nếu thành công, sẽ thông báo "Xác thực webhook thành công!"

**Bạn đã hoàn thành cấu hình webhook.**

---

## Phần 5: Khởi tạo dữ liệu mẫu

1. Trong trang tính Google, bấm menu **⚡ Quản lý Shop**
2. Chọn **Khởi tạo dữ liệu mẫu**
3. Nếu đã có dữ liệu, chọn **Yes** để ghi đè
4. Sẽ tạo sản phẩm mẫu cho shop cây cảnh

**Bạn đã hoàn thành setup. Truy cập URL Vercel để xem website.**

---

## Xử lý lỗi "Mã kiểm tra (signature) không hợp lệ"

Khi thanh toán báo lỗi **PAYOS_CREATE_LINK_FAILED: Mã kiểm tra(signature) không hợp lệ**, làm lần lượt:

### 1. Kiểm tra Checksum Key

- Vào [Dashboard PayOS](https://my.payos.vn) → **Kênh thanh toán**
- Sao chép lại **Checksum Key** (chuỗi hex ~64 ký tự)
- **Lưu ý:** Checksum Key ≠ API Key. Dùng đúng trường **Checksum Key**
- Mở **Apps Script** → **Project Settings** → **Script Properties**
- Sửa `PAYOS_CHECKSUM_KEY`, dán key mới **không thêm khoảng trắng hay xuống dòng**
- Bấm **Save**, sau đó **Deploy** lại Web App (New deployment)

### 2. Kiểm tra FRONTEND_URL

- `FRONTEND_URL` phải trùng chính xác với URL Vercel của site
- Đúng: `https://xxx.vercel.app` (không có `/` cuối)
- Sai: `https://xxx.vercel.app/` hoặc URL localhost

### 3. Xem log debug

- Khi lỗi signature, code ghi log vào sheet **PayOSDebug**
- Mở sheet **PayOSDebug**, xem cột **signData** của dòng mới nhất
- Đối chiếu: chuỗi `amount=...&cancelUrl=...&description=...&orderCode=...&returnUrl=...` phải đúng thứ tự alphabet

### 4. Nếu vẫn lỗi

- Tạo kênh thanh toán mới trên PayOS và lấy lại đủ 3 key
- Đảm bảo Client ID, API Key, Checksum Key cùng thuộc một kênh

---

## Checklist

- Google Sheets + Apps Script + Deploy Web App
- Script Properties: PAYOS_*, FRONTEND_URL, HOOKDECK_SOURCE_URL
- PayOS: Client ID, API Key, Checksum Key
- Vercel: Deploy frontend với VITE_APP_GAS_URL
- Hookdeck: Source → Destination = GAS URL
- PayOS Webhook URL = Hookdeck Source URL
- Menu "Xác thực Webhook PayOS" chạy thành công
- Khởi tạo dữ liệu mẫu

