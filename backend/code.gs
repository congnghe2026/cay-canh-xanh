/**
 * Website bán cây cảnh - Backend GAS
 * Tuân thủ PROMPTS/02-CONSTRAINTS.md
 */

// ============ CONSTANTS ============
const CACHE_TTL = 180; // 3 phút
const CACHE_KEY_PRODUCTS = 'products';
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW = 60;
const BODY_MAX_BYTES = 10240;
const ITEMS_MAX = 20;
const ORDER_CODE_INIT = 1000;

// Danh mục cây cảnh
const CATEGORIES = ['Cây trong nhà', 'Cây ngoài trời', 'Sen đá', 'Cây văn phòng', 'Cây bonsai', 'Cây phong thủy'];

// ============ SHEETS ============
function getOrCreateSheet(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    if (headers && headers.length) sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  }
  return sheet;
}

function ensureSheets() {
  getOrCreateSheet('Products', ['id', 'name', 'slug', 'category', 'tags', 'price', 'salePrice', 'saleEndDate', 'images', 'thumbnail', 'description', 'specs', 'features', 'stock', 'sku', 'isFeatured']);
  getOrCreateSheet('Orders', ['orderCode', 'customerName', 'phone', 'email', 'address', 'items', 'totalAmount', 'payosPaymentId', 'payosTransactionId', 'status', 'createdAt', 'updatedAt', 'webhookRawLog']);
  getOrCreateSheet('WebhookLogs', ['rawBody', 'computedSignature', 'receivedSignature', 'error', 'timestamp']);
  getOrCreateSheet('PayOSDebug', ['timestamp', 'httpCode', 'response', 'signData']);
  const configSheet = getOrCreateSheet('Config', ['key', 'value']);
  const configData = configSheet.getDataRange().getValues();
  let hasOrderId = false;
  for (let i = 0; i < configData.length; i++) {
    if (configData[i][0] === 'LATEST_ORDER_ID') { hasOrderId = true; break; }
  }
  if (!hasOrderId) {
    const lastRow = configSheet.getLastRow();
    configSheet.getRange(lastRow + 1, 1).setValue('LATEST_ORDER_ID');
    configSheet.getRange(lastRow + 1, 2).setValue(ORDER_CODE_INIT);
  }
}

// ============ CORS ============
function jsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

// ============ doGet ============
function doGet(e) {
  ensureSheets();
  const action = e.parameter.action;
  let result = { success: false, error: 'Unknown action' };

  if (action === 'getProducts') {
    result = handleGetProducts();
  } else if (action === 'getProductBySlug') {
    const slug = e.parameter.slug;
    if (!slug) result = { success: false, error: 'Missing slug' };
    else result = handleGetProductBySlug(slug);
  } else if (action === 'getOrderStatus') {
    const orderCode = e.parameter.orderCode;
    const code = parseInt(orderCode, 10);
    if (!orderCode || isNaN(code) || code <= 0) result = { success: false, error: 'Invalid orderCode' };
    else result = handleGetOrderStatus(code);
  }

  return jsonResponse(result);
}

// ============ doPost ============
function doPost(e) {
  ensureSheets();
  let result = { success: false, error: 'Unknown action' };

  try {
    const rawBody = e.postData ? e.postData.contents : '';
    if (rawBody.length > BODY_MAX_BYTES) {
      return jsonResponse({ success: false, error: 'Request too large' });
    }
    const body = rawBody ? JSON.parse(rawBody) : {};

    // Webhook PayOS
    if (body.code !== undefined && body.data !== undefined && body.signature !== undefined) {
      return jsonResponse(handleWebhook(body, rawBody));
    }

    // createOrder
    if (body.action === 'createOrder') {
      result = handleCreateOrder(body);
    }
  } catch (err) {
    result = { success: false, error: err.message || 'Parse error' };
  }

  return jsonResponse(result);
}

// ============ getProducts (cache 3 phút) ============
function handleGetProducts() {
  const cache = CacheService.getScriptCache();
  const cached = cache.get(CACHE_KEY_PRODUCTS);
  if (cached) {
    return { success: true, data: JSON.parse(cached) };
  }
  const products = readProductsFromSheet();
  cache.put(CACHE_KEY_PRODUCTS, JSON.stringify(products), CACHE_TTL);
  return { success: true, data: products };
}

function readProductsFromSheet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Products');
  if (!sheet || sheet.getLastRow() < 2) return [];
  const rows = sheet.getDataRange().getValues();
  const headers = rows[0];
  const products = [];
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const p = {};
    headers.forEach((h, j) => {
      let v = row[j];
      if (h === 'tags' && typeof v === 'string') v = v ? JSON.parse(v) : [];
      else if (h === 'images' && typeof v === 'string') v = v ? JSON.parse(v) : [];
      else if (h === 'specs' && typeof v === 'string') v = v ? JSON.parse(v) : [];
      else if (h === 'features' && typeof v === 'string') v = v ? JSON.parse(v) : [];
      else if (['price', 'salePrice', 'stock', 'id'].indexOf(h) >= 0) v = Number(v) || 0;
      else if (h === 'isFeatured') v = v === true || v === 'TRUE' || v === 1 || v === '1';
      p[h] = v;
    });
    products.push(p);
  }
  return products;
}

// ============ getProductBySlug ============
function handleGetProductBySlug(slug) {
  const cache = CacheService.getScriptCache();
  const cached = cache.get(CACHE_KEY_PRODUCTS);
  let products;
  if (cached) {
    products = JSON.parse(cached);
  } else {
    products = readProductsFromSheet();
  }
  const found = products.find(p => p.slug === slug);
  if (!found) return { success: false, error: 'Not found' };
  return { success: true, data: found };
}

// ============ getOrderStatus ============
function handleGetOrderStatus(orderCode) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Orders');
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (Number(data[i][0]) === orderCode) {
      return {
        success: true,
        data: {
          orderCode: orderCode,
          status: data[i][9],
          totalAmount: Number(data[i][6])
        }
      };
    }
  }
  return { success: false, error: 'Not found' };
}

// ============ createOrder ============
function handleCreateOrder(payload) {
  const props = PropertiesService.getScriptProperties();
  const clientId = props.getProperty('PAYOS_CLIENT_ID');
  const apiKey = props.getProperty('PAYOS_API_KEY');
  const checksumKey = props.getProperty('PAYOS_CHECKSUM_KEY');
  const frontendUrl = props.getProperty('FRONTEND_URL');
  const hookdeckUrl = props.getProperty('HOOKDECK_SOURCE_URL');

  if (!clientId || !apiKey || !checksumKey || !frontendUrl) {
    return { success: false, error: 'Server chưa cấu hình PayOS. Liên hệ quản trị.' };
  }

  // Honeypot
  if (payload.website) return { success: false, error: 'Invalid request' };

  // Validate
  const err = validateCreateOrder(payload);
  if (err) return { success: false, error: err };

  // Rate limit
  const rlKey = 'rateLimit_' + (payload.phone || '') + (payload.email || '');
  const rlCache = CacheService.getScriptCache();
  const rlCount = parseInt(rlCache.get(rlKey) || '0', 10);
  if (rlCount >= RATE_LIMIT_MAX) return { success: false, error: 'Vui lòng đợi 1 phút...' };
  rlCache.put(rlKey, String(rlCount + 1), RATE_LIMIT_WINDOW);

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
  } catch (e) {
    return { success: false, error: 'Hệ thống bận, vui lòng thử lại.' };
  }

  try {
    const configSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Config');
    const configData = configSheet.getDataRange().getValues();
    let orderCode = ORDER_CODE_INIT;
    for (let i = 0; i < configData.length; i++) {
      if (configData[i][0] === 'LATEST_ORDER_ID') {
        orderCode = Number(configData[i][1]) + 1;
        configSheet.getRange(i + 1, 2).setValue(orderCode);
        break;
      }
    }

    const productsSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Products');
    const productsData = productsSheet.getDataRange().getValues();
    const now = new Date().toISOString();

    let actualTotal = 0;
    const updatedItems = [];
    const productMap = {};
    for (let r = 1; r < productsData.length; r++) {
      const id = Number(productsData[r][0]);
      productMap[id] = { row: r + 1, data: productsData[r], headers: productsData[0] };
    }

    for (let i = 0; i < payload.items.length; i++) {
      const it = payload.items[i];
      const pid = Number(it.id);
      const qty = parseInt(it.quantity, 10) || 0;
      if (!productMap[pid] || qty <= 0) {
        lock.releaseLock();
        return { success: false, error: 'Sản phẩm không hợp lệ' };
      }
      const prod = productMap[pid];
      const stock = Number(prod.data[13]) || 0;
      if (stock < qty) {
        lock.releaseLock();
        return { success: false, error: 'Sản phẩm "' + (prod.data[1] || '') + '" không đủ tồn kho. Vui lòng liên hệ shop.' };
      }

      let price = Number(prod.data[5]) || 0;
      const salePrice = Number(prod.data[6]) || 0;
      const saleEndDate = prod.data[7];
      if (salePrice > 0 && saleEndDate && new Date(saleEndDate) > new Date()) {
        price = salePrice;
      }
      const lineTotal = price * qty;
      actualTotal += lineTotal;
      updatedItems.push({ id: pid, name: prod.data[1], quantity: qty, price: price, lineTotal: lineTotal });

      // Không trừ tồn kho ở đây; chỉ trừ khi webhook báo PAID (§4).
    }

    const expectedTotal = Number(payload.expectedTotal) || 0;
    if (Math.abs(actualTotal - expectedTotal) > 1) {
      lock.releaseLock();
      return { success: false, error: 'PRICE_CHANGED', data: { updatedItems: updatedItems, actualTotal: actualTotal } };
    }

    const description = ('Don hang #' + orderCode).substring(0, 25);
    const returnUrl = (frontendUrl.replace(/\/$/, '')) + '/order-success?orderCode=' + orderCode;
    const cancelUrl = (frontendUrl.replace(/\/$/, '')) + '/payment-failed?orderCode=' + orderCode;
    const expiredAt = Math.floor(Date.now() / 1000) + 30 * 60;
    const amount = Math.round(actualTotal);
    const cKey = (checksumKey || '').trim();

    const signData = 'amount=' + amount + '&cancelUrl=' + cancelUrl + '&description=' + description + '&orderCode=' + orderCode + '&returnUrl=' + returnUrl;
    const signature = Utilities.computeHmacSha256Signature(signData, cKey).map(b => ('0' + (b & 0xff).toString(16)).slice(-2)).join('');

    const payosBody = {
      orderCode: orderCode,
      amount: amount,
      description: description,
      returnUrl: returnUrl,
      cancelUrl: cancelUrl,
      expiredAt: expiredAt,
      signature: signature
    };

    const options = {
      method: 'post',
      contentType: 'application/json',
      headers: { 'x-client-id': clientId, 'x-api-key': apiKey },
      payload: JSON.stringify(payosBody),
      muteHttpExceptions: true
    };

    let resp;
    try {
      resp = UrlFetchApp.fetch('https://api-merchant.payos.vn/v2/payment-requests', options);
    } catch (fetchErr) {
      lock.releaseLock();
      return { success: false, error: 'PAYOS_TIMEOUT' };
    }

    const respText = resp.getContentText();
    let respJson = {};
    try { respJson = respText ? JSON.parse(respText) : {}; } catch (_) {}
    const respCode = resp.getResponseCode();

    function failAndRelease(err) {
      lock.releaseLock();
      return { success: false, error: err };
    }

    function logPayOSFail() {
      try {
        const ss = SpreadsheetApp.getActiveSpreadsheet();
        const sh = ss.getSheetByName('PayOSDebug');
        if (sh) sh.appendRow([new Date().toISOString(), respCode, respText ? respText.substring(0, 500) : '(empty)', signData]);
      } catch (_) {}
    }

    if (respCode >= 400) {
      logPayOSFail();
      if (respCode === 401) return failAndRelease('PAYOS_AUTH_ERROR');
      if (respCode === 429) return failAndRelease('PAYOS_RATE_LIMIT');
      const payosMsg = (respJson.error && (respJson.error.message || respJson.error.code)) || respJson.desc || respJson.message || ('HTTP ' + respCode);
      return failAndRelease('PAYOS_CREATE_LINK_FAILED: ' + payosMsg);
    }

    if (respJson.code !== '00' || !respJson.data || !respJson.data.checkoutUrl) {
      logPayOSFail();
      const payosMsg = respJson.desc || respJson.message || (respJson.code !== undefined ? String(respJson.code) : '') || JSON.stringify(respJson).substring(0, 100);
      return failAndRelease('PAYOS_CREATE_LINK_FAILED: ' + (payosMsg || 'Unknown'));
    }

    const ordersSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Orders');
    const orderRow = [
      orderCode,
      payload.customerName || '',
      payload.phone || '',
      payload.email || '',
      payload.address || '',
      JSON.stringify(payload.items),
      actualTotal,
      respJson.data.id || '',
      '',
      'PENDING',
      now,
      now,
      ''
    ];
    ordersSheet.appendRow(orderRow);

    // -------------------------------------------------------------------------
    // QUY TẮC: Chỉ trả checkoutUrl khi đã xác nhận dòng đơn vừa ghi tồn tại trong
    // Orders sheet với đúng orderCode. Nếu không xác nhận được → coi là ghi thất bại,
    // KHÔNG trả checkoutUrl (không trừ tồn kho ở createOrder nên không cần hoàn trả).
    // -------------------------------------------------------------------------
    let lastRowOrders = ordersSheet.getLastRow();
    let orderCodeInFirstColumn = (lastRowOrders >= 2)
      ? Number(ordersSheet.getRange(lastRowOrders, 1).getValue())
      : null;
    let orderRowExistsWithCorrectCode = (orderCodeInFirstColumn === orderCode);

    if (!orderRowExistsWithCorrectCode) {
      lock.releaseLock();
      return { success: false, error: 'Ghi đơn vào Sheet thất bại, vui lòng thử lại.' };
    }

    lock.releaseLock();
    return { success: true, data: { checkoutUrl: respJson.data.checkoutUrl, orderCode: orderCode } };
  } catch (err) {
    lock.releaseLock();
    return { success: false, error: err.message || 'Lỗi hệ thống' };
  }
}

function validateCreateOrder(p) {
  if (!p.customerName || typeof p.customerName !== 'string' || p.customerName.trim().length < 2)
    return 'Vui lòng nhập tên hợp lệ.';
  if (!p.phone || !/^\d{10,11}$/.test(String(p.phone).replace(/\s/g, '')))
    return 'Số điện thoại phải 10-11 chữ số.';
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!p.email || !emailRe.test(String(p.email).trim()))
    return 'Email không hợp lệ.';
  if (!p.address || typeof p.address !== 'string' || p.address.trim().length < 5)
    return 'Vui lòng nhập địa chỉ đầy đủ.';
  if (!Array.isArray(p.items) || p.items.length === 0)
    return 'Giỏ hàng trống.';
  if (p.items.length > ITEMS_MAX) return 'Quá nhiều sản phẩm trong giỏ.';
  for (let i = 0; i < p.items.length; i++) {
    const it = p.items[i];
    if (!it.id || !(it.quantity > 0)) return 'Thông tin sản phẩm không hợp lệ.';
  }
  return null;
}

// ============ Webhook ============
function handleWebhook(body, rawBody) {
  const props = PropertiesService.getScriptProperties();
  const checksumKey = props.getProperty('PAYOS_CHECKSUM_KEY');
  const receivedSig = body.signature || '';

  const data = body.data || {};
  const keys = Object.keys(data).sort();
  let signStr = keys.map(k => k + '=' + (data[k] === null || data[k] === undefined ? '' : data[k])).join('&');
  const computedSig = Utilities.computeHmacSha256Signature(signStr, checksumKey).map(b => ('0' + (b & 0xff).toString(16)).slice(-2)).join('');

  if (computedSig !== receivedSig) {
    const logSheet = getOrCreateSheet('WebhookLogs', ['rawBody', 'computedSignature', 'receivedSignature', 'error', 'timestamp']);
    logSheet.appendRow([rawBody, computedSig, receivedSig, 'Signature mismatch', new Date().toISOString()]);
    return { success: false };
  }

  const orderCode = parseInt(data.orderCode, 10);
  // PayOS webhook thành công: body.code === '00', body.success === true (doc PayOS không có data.status)
  const isPaid = body.code === '00' && body.success === true;
  const ordersSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Orders');
  const dataRange = ordersSheet.getDataRange().getValues();

  for (let i = 1; i < dataRange.length; i++) {
    if (Number(dataRange[i][0]) === orderCode) {
      const currentStatus = dataRange[i][9];
      if (currentStatus === 'PAID') return { success: true };
      if (isPaid) {
        // Trừ tồn kho chỉ khi PAID (createOrder không trừ).
        let itemsJson = dataRange[i][5];
        let orderItems = [];
        try {
          orderItems = itemsJson ? JSON.parse(itemsJson) : [];
        } catch (_) {}
        if (orderItems.length > 0) {
          const wbLock = LockService.getScriptLock();
          try {
            wbLock.waitLock(10000);
            const productsSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Products');
            const productRows = productsSheet.getDataRange().getValues();
            for (let j = 0; j < orderItems.length; j++) {
              const it = orderItems[j];
              const pid = Number(it.id);
              const qty = parseInt(it.quantity, 10) || 0;
              if (!pid || qty <= 0) continue;
              for (let k = 1; k < productRows.length; k++) {
                if (Number(productRows[k][0]) === pid) {
                  const currentStock = Number(productsSheet.getRange(k + 1, 14).getValue()) || 0;
                  productsSheet.getRange(k + 1, 14).setValue(currentStock - qty);
                  break;
                }
              }
            }
          } finally {
            try { wbLock.releaseLock(); } catch (_) {}
          }
        }
        ordersSheet.getRange(i + 1, 9).setValue(data.reference || data.transactionId || data.id || '');
        ordersSheet.getRange(i + 1, 10).setValue('PAID');
        ordersSheet.getRange(i + 1, 12).setValue(new Date().toISOString());
        ordersSheet.getRange(i + 1, 13).setValue(rawBody);
      }
      return { success: true };
    }
  }
  return { success: true };
}

// ============ Menu "⚡ Quản lý Shop" ============
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('⚡ Quản lý Shop')
    .addItem('Khởi tạo dữ liệu mẫu', 'seedSampleData')
    .addItem('Xác thực Webhook PayOS', 'confirmWebhook')
    .addItem('Update lại cache', 'invalidateCache')
    .addToUi();
}

function invalidateCache() {
  CacheService.getScriptCache().remove(CACHE_KEY_PRODUCTS);
  SpreadsheetApp.getUi().alert('Đã xóa cache. Lần xem tiếp sẽ lấy dữ liệu mới từ Sheet.');
}

function confirmWebhook() {
  const props = PropertiesService.getScriptProperties();
  const hookdeckUrl = props.getProperty('HOOKDECK_SOURCE_URL');
  const clientId = props.getProperty('PAYOS_CLIENT_ID');
  const apiKey = props.getProperty('PAYOS_API_KEY');
  if (!hookdeckUrl) {
    SpreadsheetApp.getUi().alert('Chưa cấu hình HOOKDECK_SOURCE_URL trong Script Properties.');
    return;
  }
  if (!clientId || !apiKey) {
    SpreadsheetApp.getUi().alert('Chưa cấu hình PAYOS_CLIENT_ID hoặc PAYOS_API_KEY.');
    return;
  }
  const options = {
    method: 'post',
    contentType: 'application/json',
    headers: { 'x-client-id': clientId, 'x-api-key': apiKey },
    payload: JSON.stringify({ webhookUrl: hookdeckUrl }),
    muteHttpExceptions: true
  };
  try {
    const resp = UrlFetchApp.fetch('https://api-merchant.payos.vn/confirm-webhook', options);
    const json = JSON.parse(resp.getContentText());
    if (resp.getResponseCode() >= 200 && resp.getResponseCode() < 300 && json.code === '00') {
      SpreadsheetApp.getUi().alert('Xác thực webhook thành công!');
    } else {
      SpreadsheetApp.getUi().alert('Lỗi: ' + (json.desc || json.error || resp.getContentText()));
    }
  } catch (e) {
    SpreadsheetApp.getUi().alert('Lỗi gọi API: ' + e.message);
  }
}

function seedSampleData() {
  ensureSheets();
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Products');
  const lastRow = sheet.getLastRow();
  if (lastRow >= 2) {
    const ui = SpreadsheetApp.getUi();
    const ok = ui.alert('Products đã có dữ liệu. Ghi đè?', ui.ButtonSet.YES_NO);
    if (ok !== ui.Button.YES) return;
    sheet.clear();
    sheet.getRange(1, 1, 1, 16).setValues([['id', 'name', 'slug', 'category', 'tags', 'price', 'salePrice', 'saleEndDate', 'images', 'thumbnail', 'description', 'specs', 'features', 'stock', 'sku', 'isFeatured']]);
  }

  const saleEnd = new Date();
  saleEnd.setDate(saleEnd.getDate() + 7);
  const saleEndStr = saleEnd.toISOString().slice(0, 10);

  const samples = [
    [1, 'Cây Lưỡi Hổ', 'cay-luoi-ho', 'Cây trong nhà', '["Cây trong nhà","Hàng mới","Bán chạy"]', 15000, 12000, saleEndStr, '["https://images.unsplash.com/photo-1593691509543-c55fb32d8de8?w=400"]', 'https://images.unsplash.com/photo-1593691509543-c55fb32d8de8?w=400', 'Cây lưỡi hổ thanh lọc không khí, dễ chăm sóc.', '[["Chiều cao","30-40cm"],["Chậu","Nhựa 15cm"]]', '[["Dễ chăm","Ít cần nước"],["Thanh lọc","Lọc khí độc"],["Phong thủy","Trừ tà"]]', 50, 'CLH001', true],
    [2, 'Sen Đá Hồng Phấn', 'sen-da-hong-phan', 'Sen đá', '["Sen đá","Hàng mới","Giảm giá"]', 8000, 6000, saleEndStr, '["https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=400"]', 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=400', 'Sen đá nhỏ xinh, phù hợp bàn làm việc.', '[["Đường kính","5-7cm"],["Chậu","Gốm mini"]]', '[["Dễ sống","Chịu hạn"],["Đẹp","Màu hồng phấn"],["Nhỏ gọn","Tiết kiệm diện tích"]]', 80, 'SDHP002', false],
    [3, 'Cây Trầu Bà Vàng', 'cay-trau-ba-vang', 'Cây văn phòng', '["Cây văn phòng","Bán chạy","Giảm giá"]', 18000, 15000, saleEndStr, '["https://images.unsplash.com/photo-1597848212624-a19eb35e2651?w=400"]', 'https://images.unsplash.com/photo-1597848212624-a19eb35e2651?w=400', 'Cây trầu bà leo đẹp, thanh lọc không khí văn phòng.', '[["Chiều cao","40-50cm"],["Chậu","Treo"]]', '[["Thanh lọc","Tốt cho văn phòng"],["Dễ trồng","Ít chăm"],["Leo đẹp","Trang trí"]]', 40, 'CTBV003', false],
    [4, 'Cây Kim Ngân', 'cay-kim-ngan', 'Cây phong thủy', '["Cây phong thủy","Hàng mới","Bán chạy"]', 12000, 0, '', '["https://images.unsplash.com/photo-1509423350716-97f9360b4e09?w=400"]', 'https://images.unsplash.com/photo-1509423350716-97f9360b4e09?w=400', 'Cây kim ngân mang lại tài lộc, may mắn.', '[["Chiều cao","25-35cm"],["Chậu","Nhựa"]]', '[["Phong thủy","Tài lộc"],["Dễ chăm","Ít nước"],["Đẹp","Lá xanh"]]', 60, 'CKN004', false],
    [5, 'Cây Bonsai Si', 'cay-bonsai-si', 'Cây bonsai', '["Cây bonsai","Giảm giá"]', 19000, 16000, saleEndStr, '["https://images.unsplash.com/photo-1463320726281-696a485928c7?w=400"]', 'https://images.unsplash.com/photo-1463320726281-696a485928c7?w=400', 'Bonsai si mini, dáng đẹp, dễ tạo hình.', '[["Chiều cao","20-30cm"],["Tuổi","1-2 năm"]]', '[["Nghệ thuật","Tạo hình đẹp"],["Lâu năm","Sống bền"],["Ý nghĩa","Tĩnh tâm"]]', 25, 'CBS005', false],
    [6, 'Cây Cau Tiểu Trâm', 'cay-cau-tieu-tram', 'Cây ngoài trời', '["Cây ngoài trời","Hàng mới"]', 14000, 0, '', '["https://images.unsplash.com/photo-1416879595882-3373a04800b5?w=400"]', 'https://images.unsplash.com/photo-1416879595882-3373a04800b5?w=400', 'Cau tiểu trâm nhỏ, phù hợp ban công, sân vườn.', '[["Chiều cao","35-45cm"],["Chậu","Đất nung"]]', '[["Chịu nắng","Ngoài trời"],["Đẹp","Dáng cau"],["Dễ sống","Ít sâu bệnh"]]', 35, 'CTT006', false],
    [7, 'Xương Rồng Tai Thỏ', 'xuong-rong-tai-tho', 'Sen đá', '["Sen đá","Bán chạy","Giảm giá"]', 7000, 5000, saleEndStr, '["https://images.unsplash.com/photo-1509937528035-ad76254b0356?w=400"]', 'https://images.unsplash.com/photo-1509937528035-ad76254b0356?w=400', 'Xương rồng hình tai thỏ, đáng yêu.', '[["Đường kính","6-8cm"],["Chậu","Gốm"]]', '[["Dễ chăm","Chịu hạn"],["Đáng yêu","Hình tai thỏ"],["Nhỏ gọn","Bàn làm việc"]]', 70, 'XRTT007', false],
    [8, 'Cây Ngọc Ngân', 'cay-ngoc-ngan', 'Cây trong nhà', '["Cây trong nhà","Hàng mới","Bán chạy"]', 16000, 0, '', '["https://images.unsplash.com/photo-1593691509543-c55fb32d8de8?w=400"]', 'https://images.unsplash.com/photo-1593691509543-c55fb32d8de8?w=400', 'Cây ngọc ngân lá đốm trắng xanh, trang trí đẹp.', '[["Chiều cao","30-40cm"],["Chậu","Nhựa"]]', '[["Đẹp lá","Đốm trắng"],["Thanh lọc","Không khí"],["Dễ chăm","Bóng râm"]]', 45, 'CNN008', false]
  ];

  for (let i = 0; i < samples.length; i++) {
    sheet.appendRow(samples[i]);
  }

  invalidateCache();
  SpreadsheetApp.getUi().alert('Đã khởi tạo ' + samples.length + ' sản phẩm mẫu.');
}
