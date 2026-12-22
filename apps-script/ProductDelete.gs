/**
 * ATHITHI ACHAR - Product delete patch for existing Google Apps Script.
 *
 * Add this to your existing Apps Script project (same project as doGet/doPost).
 * Do NOT remove or change existing addProduct/updateProduct/order/review actions.
 *
 * 1) In doPost(e), after parsing payload/action, add:
 *
 *    if (action === 'deleteProduct' || action === 'deleteproduct') {
 *      return productDeleteResponse_(payload);
 *    }
 *
 * 2) Paste the functions below.
 * 3) Save, then Deploy > Manage deployments > Edit > New version.
 *    Keep the same Web App URL.
 */

function productJson_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}

function productDeleteResponse_(payload) {
  try {
    var productId = String((payload && payload.product_id) || '').trim();
    if (!productId) {
      return productJson_({ success: false, error: 'Product ID is required.' });
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('Products');
    if (!sheet) {
      return productJson_({ success: false, error: 'Products sheet not found.' });
    }

    var values = sheet.getDataRange().getValues();
    if (!values || values.length < 2) {
      return productJson_({ success: false, error: 'Product not found.' });
    }

    var headers = values[0].map(function (h) { return String(h || '').trim().toLowerCase(); });
    var idCol = headers.indexOf('product_id');
    if (idCol < 0) idCol = 0; // fallback: first column

    for (var i = 1; i < values.length; i++) {
      var rowId = String(values[i][idCol] || '').trim();
      if (rowId === productId) {
        sheet.deleteRow(i + 1); // sheet rows are 1-based; +1 for header
        return productJson_({ success: true, data: { product_id: productId } });
      }
    }

    return productJson_({ success: false, error: 'Product not found.' });
  } catch (error) {
    return productJson_({ success: false, error: error && error.message ? error.message : 'Unable to delete product.' });
  }
}
