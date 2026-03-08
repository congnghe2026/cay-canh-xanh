# Cây Cảnh Xanh – Website bán cây cảnh

Website bán hàng cho shop cây cảnh, xây dựng theo PROMPTS/01-FEATURES.md và 02-CONSTRAINTS.md.

## Cấu trúc dự án

```
├── backend/
│   └── code.gs          # Google Apps Script – API, PayOS, Webhook
├── frontend/            # React 19 + Vite + TypeScript
│   ├── src/
│   │   ├── components/  # Header, Footer, HeroCarousel, ProductCard, ...
│   │   ├── contexts/    # Theme, Cart, Product
│   │   ├── pages/       # Home, ProductDetail, Cart, OrderSuccess, ...
│   │   └── services/    # API
│   └── vercel.json      # SPA rewrite cho Vercel
├── docs/
│   └── SETUP-GUIDE.md   # Hướng dẫn setup chi tiết
└── PROMPTS/             # Đặc tả tính năng & ràng buộc
```

## Chạy local

### Frontend
```bash
cd frontend
cp .env.example .env
# Sửa VITE_APP_GAS_URL = URL GAS deploy
npm install
npm run dev
```

### Backend
1. Tạo Google Sheet
2. Extensions → Apps Script
3. Dán nội dung `backend/code.gs`
4. Cấu hình Script Properties
5. Deploy Web App

## Deploy

- **Frontend:** Vercel (bắt buộc)
- **Backend:** Google Apps Script
- **Webhook:** Hookdeck → GAS

Xem hướng dẫn chi tiết: [docs/SETUP-GUIDE.md](docs/SETUP-GUIDE.md)
