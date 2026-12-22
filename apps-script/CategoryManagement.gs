function categoryJsonResponse_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}

function categoryNormalizeName_(value) {
  return String(value || '').trim().replace(/\s+/g, ' ');
}

function categoryKey_(value) {
  return categoryNormalizeName_(value).toLowerCase();
}

function categoryGetSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName('Categories');
  if (!sheet) {
    sheet = ss.insertSheet('Categories');
    sheet.appendRow(['category_id', 'category_name', 'created_at', 'updated_at']);
    sheet.getRange(1, 1, 1, 4).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function categoryGetRows_() {
  const sheet = categoryGetSheet_();
  const values = sheet.getDataRange().getValues();
  if (!values.length) return [];
  const headers = values[0].map((header) => String(header).trim().toLowerCase());
  const idCol = headers.indexOf('category_id');
  const nameCol = headers.indexOf('category_name');
  const createdCol = headers.indexOf('created_at');
  const updatedCol = headers.indexOf('updated_at');
  const nameIndex = nameCol >= 0 ? nameCol : 1;

  return values.slice(1).map((row, index) => ({
    row: index + 2,
    category_id: idCol >= 0 ? String(row[idCol] || '').trim() : '',
    category_name: String(row[nameIndex] || '').trim(),
    created_at: createdCol >= 0 ? String(row[createdCol] || '') : '',
    updated_at: updatedCol >= 0 ? String(row[updatedCol] || '') : '',
  })).filter((row) => row.category_name);
}

function categoryCountProductsUsing_(categoryName) {
  const sheets = SpreadsheetApp.getActiveSpreadsheet().getSheets();
  const target = categoryKey_(categoryName);
  let count = 0;

  for (const sheet of sheets) {
    const values = sheet.getDataRange().getValues();
    if (!values.length) continue;
    const headers = values[0].map((header) => String(header).trim().toLowerCase());
    const categoryCol = headers.indexOf('category');
    if (categoryCol < 0) continue;
    for (let i = 1; i < values.length; i++) {
      if (categoryKey_(values[i][categoryCol]) === target) count++;
    }
  }
  return count;
}

function categoryPublicRows_() {
  return categoryGetRows_().map((row) => ({
    category_id: row.category_id,
    category_name: row.category_name,
    product_count: categoryCountProductsUsing_(row.category_name),
  }));
}

function categoryComputeSha256_(value) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, value);
  return bytes.map((byte) => ('0' + (byte & 0xff).toString(16)).slice(-2)).join('');
}

function setupAdminPin() {
  const props = PropertiesService.getScriptProperties();
  props.setProperty('ADMIN_PIN_HASH', categoryComputeSha256_('athithi-category-admin-v1:admin@athithi'));
  props.setProperty('ADMIN_PIN_UPDATED_AT', new Date().toISOString());
  return categoryJsonResponse_({ success: true, data: { configured: true } });
}

function categoryRequireAdmin_(payload) {
  const props = PropertiesService.getScriptProperties();
  const storedHash = String(props.getProperty('ADMIN_PIN_HASH') || '').trim();
  const providedKey = String((payload && payload.admin_key) || '').trim();
  if (!storedHash) {
    throw new Error('Admin PIN is not configured. Run setupAdminPin() from the Apps Script editor.');
  }
  if (!providedKey || providedKey !== storedHash) {
    throw new Error('Invalid administrator credentials.');
  }
}

function categoryAdd_(payload) {
  categoryRequireAdmin_(payload);
  const name = categoryNormalizeName_(payload.category_name);
  if (!name) throw new Error('Category name is required.');
  if (categoryGetRows_().some((row) => categoryKey_(row.category_name) === categoryKey_(name))) {
    throw new Error('A category with this name already exists.');
  }
  const now = new Date().toISOString();
  const id = Utilities.getUuid();
  categoryGetSheet_().appendRow([id, name, now, now]);
  return { category_id: id, category_name: name, product_count: 0 };
}

function categoryUpdate_(payload) {
  categoryRequireAdmin_(payload);
  const id = String(payload.category_id || '').trim();
  const name = categoryNormalizeName_(payload.category_name);
  if (!id || !name) throw new Error('Category ID and name are required.');
  const rows = categoryGetRows_();
  const target = rows.find((row) => row.category_id === id);
  if (!target) throw new Error('Category not found.');
  if (rows.some((row) => row.category_id !== id && categoryKey_(row.category_name) === categoryKey_(name))) {
    throw new Error('A category with this name already exists.');
  }
  categoryGetSheet_().getRange(target.row, 2).setValue(name);
  categoryGetSheet_().getRange(target.row, 4).setValue(new Date().toISOString());
  return {
    category_id: id,
    category_name: name,
    product_count: categoryCountProductsUsing_(name),
  };
}

function categoryDelete_(payload) {
  categoryRequireAdmin_(payload);
  const id = String(payload.category_id || '').trim();
  if (!id) throw new Error('Category ID is required.');
  const rows = categoryGetRows_();
  const target = rows.find((row) => row.category_id === id);
  if (!target) throw new Error('Category not found.');
  const productCount = categoryCountProductsUsing_(target.category_name);
  categoryGetSheet_().deleteRow(target.row);
  return { category_id: id, category_name: target.category_name, product_count: productCount };
}

function categoryCheckPin_(payload) {
  const props = PropertiesService.getScriptProperties();
  const storedHash = String(props.getProperty('ADMIN_PIN_HASH') || '').trim();
  const pin = String((payload && payload.pin) || '').trim();
  return Boolean(storedHash && pin && categoryComputeSha256_('athithi-category-admin-v1:' + pin) === storedHash);
}

function categoryVerifySession_(payload) {
  const props = PropertiesService.getScriptProperties();
  const token = String((payload && payload.token) || '').trim();
  const storedToken = String(props.getProperty('ADMIN_SESSION_TOKEN') || '').trim();
  const expiresAt = Number(props.getProperty('ADMIN_SESSION_EXPIRES_AT') || 0);
  return Boolean(token && storedToken && token === storedToken && expiresAt > Date.now());
}

function categoryCreateSession_() {
  const props = PropertiesService.getScriptProperties();
  const expiresAt = Date.now() + (8 * 60 * 60 * 1000);
  const token = Utilities.getUuid() + Utilities.getUuid();
  props.setProperty('ADMIN_SESSION_TOKEN', token);
  props.setProperty('ADMIN_SESSION_EXPIRES_AT', String(expiresAt));
  return { token: token, expires_at: expiresAt };
}

function categoryAdminLogout_() {
  const props = PropertiesService.getScriptProperties();
  props.deleteProperty('ADMIN_SESSION_TOKEN');
  props.deleteProperty('ADMIN_SESSION_EXPIRES_AT');
  return true;
}

function handleCategoryGet(e) {
  const action = String((e && e.parameter && e.parameter.action) || '').trim().toLowerCase();
  if (action === 'getcategories') {
    return categoryJsonResponse_({ success: true, data: categoryPublicRows_() });
  }
  if (action === 'verifyadminsession') {
    return categoryJsonResponse_({ success: true, data: { valid: categoryVerifySession_(e.parameter) } });
  }
  return null;
}

function handleCategoryPost(e) {
  const raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
  let payload;
  try {
    payload = JSON.parse(raw);
  } catch (error) {
    return categoryJsonResponse_({ success: false, error: 'Invalid JSON payload.' });
  }

  const action = String(payload.action || '').trim().toLowerCase();
  if (action === 'checkadminpin') {
    return categoryJsonResponse_({ success: true, data: { valid: categoryCheckPin_(payload) } });
  }
  if (action === 'createsession') {
    return categoryJsonResponse_({ success: categoryCheckPin_(payload), data: categoryCheckPin_(payload) ? categoryCreateSession_() : null });
  }
  if (action === 'verifyadminsession') {
    return categoryJsonResponse_({ success: true, data: { valid: categoryVerifySession_(payload) } });
  }
  if (action === 'adminlogout') {
    return categoryJsonResponse_({ success: true, data: { logged_out: categoryAdminLogout_() } });
  }

  try {
    if (action === 'addcategory') {
      return categoryJsonResponse_({ success: true, data: categoryAdd_(payload) });
    }
    if (action === 'updatecategory') {
      return categoryJsonResponse_({ success: true, data: categoryUpdate_(payload) });
    }
    if (action === 'deletecategory') {
      return categoryJsonResponse_({ success: true, data: categoryDelete_(payload) });
    }
  } catch (error) {
    return categoryJsonResponse_({ success: false, error: error && error.message ? error.message : 'Category request failed.' });
  }
  return null;
}
