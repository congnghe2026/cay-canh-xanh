# Kế hoạch thực hiện – Website bán hàng

Thứ tự đọc: **03-PLAN** → 02-CONSTRAINTS → 01-FEATURES. Mỗi phase tham chiếu ràng buộc áp dụng.

---

## Giai đoạn 1: Backend (GAS)

**Mục tiêu:** File `code.gs` xử lý toàn bộ API.

**Công việc:**
- doGet, doPost, CORS (§1)
- Tự tạo sheet Products, Orders, Config, WebhookLogs (§2)
- getProducts (cache 3 phút), getProductBySlug, getOrderStatus (§1, §3)
- createOrder: Lock, counter Config, validate, tính actualTotal, PRICE_CHANGED, gọi PayOS, ghi Orders (§4, §5, §6, §8)
- Webhook: verify signature, idempotency, WebhookLogs (§7)
- Menu "⚡ Quản lý Shop": Khởi tạo dữ liệu mẫu, Xác thực Webhook PayOS, Update lại cache (§9)
- Bảo mật: validate input, honeypot, rate limit (§5)

**Tham chiếu:** §1, §2, §3, §4, §5, §6, §7, §8, §9

**Done khi:**
- [ ] doGet/doPost trả JSON đúng format
- [ ] getProducts có cache 3 phút
- [ ] createOrder dùng Lock, trừ tồn kho, gọi PayOS
- [ ] Webhook verify signature, cập nhật PAID
- [ ] Menu "⚡ Quản lý Shop" có 3 mục

---

## Giai đoạn 2: State & API Service

**Mục tiêu:** Nền tảng React, Context, gọi GAS.

**Công việc:**
- Cài react-router-dom, react-hot-toast
- Types/Interface (`src/types.ts`)
- API Service (`src/services/api.ts`) gọi GAS
- ThemeProvider (Light/Dark)
- CartContext (LocalStorage, sync focus)
- ProductContext (getProducts, stale-while-revalidate, sessionStorage, refocus revalidate) (§3, §10)

**Tham chiếu:** §3, §10

**Done khi:**
- [ ] CartContext lưu/đọc LocalStorage
- [ ] ProductContext fetch getProducts, cache SWR

---

## Giai đoạn 3: UI Components

**Mục tiêu:** Components tái sử dụng theo design system.

**Công việc:**
- Header (Logo, Search realtime, Cart icon, Theme toggle)
- Footer
- HeroCarousel (2 slide, nút trái/phải không che nội dung, không auto-play) (§10)
- ProductCard (ảnh, nhãn, giá, nút mua)
- SkeletonCard
- CountdownTimer (§10)

**Tham chiếu:** §10

**Done khi:**
- [ ] Header có search, cart, theme
- [ ] HeroCarousel: 2 slide, nút trái/phải không che nội dung
- [ ] ProductCard, SkeletonCard, CountdownTimer

---

## Giai đoạn 4: Pages

**Mục tiêu:** Luồng người dùng hoàn chỉnh.

**Công việc:**
- HomePage: HeroCarousel (Siêu sale + Bán chạy), Filter chips, Sort, Product Grid, Empty state (§10, 01-FEATURES)
- ProductDetailPage: Gallery, Specs, Features, Sticky Buy (§10)
- CartPage: Danh sách, Form (honeypot), Nút thanh toán (xử lý PRICE_CHANGED) (§5, §8)
- OrderSuccessPage: Poll PENDING, hiển thị PAID/thất bại (§5, §10)
- OrderFailedPage, NotFoundPage

**Tham chiếu:** §5, §8, §10, 01-FEATURES

**Done khi:**
- [ ] HomePage: HeroCarousel, filter, sort, grid
- [ ] ProductDetail: gallery, specs, sticky buy
- [ ] Cart: form, honeypot, PRICE_CHANGED
- [ ] OrderSuccess: getOrderStatus, poll PENDING

---

## Giai đoạn 5: Hoàn thiện & Deploy

**Mục tiêu:** Deploy, kiểm tra, tài liệu.

**Công việc:**
- Kiểm tra luồng đầy đủ
- Deploy Vercel, GAS, Hookdeck (§11)
- Sinh `SETUP-GUIDE.md` hoặc `docs/SETUP-GUIDE.md` (hướng dẫn từng bước)

**Tham chiếu:** §11

**Done khi:**
- [ ] Frontend deploy Vercel
- [ ] GAS deploy Web App
- [ ] Hookdeck + PayOS webhook cấu hình
- [ ] Setup guide có checklist đầy đủ
