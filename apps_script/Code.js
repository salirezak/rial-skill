const SECRET_TOKEN = PropertiesService.getScriptProperties().getProperty('SECRET_TOKEN');
const SHEET_NAME = 'Records';
const SHEET_COLUMNS = [
  'Bank',
  'Transaction Type',
  'Transaction Date',
  'Transaction Time',
  'Account',
  'Amount',
  'Balance',
  'Received Time',
  'Append Time',
  'Raw Message',
];

function doPost(e) {
  try {
    const content = e?.parameter?.content;
    if (!content) {
      throw new Error('Empty content');
    }

    const data = parsePayload(content);
    if (!data) {
      throw new Error('Invalid content');
    }

    const receivedToken = String(data.token || '').trim();
    if (!SECRET_TOKEN || receivedToken !== SECRET_TOKEN.trim()) {
      throw new Error('Invalid token');
    }

    const parsed = parseSMS(data);
    const row = buildRow(parsed);
    appendRowToSheet(row);

  } catch (err) {
    return ContentService.createTextOutput('ERROR: ' + err.message);
  }
  return ContentService.createTextOutput('OK');
}

function parsePayload(raw) {
  try {
    return JSON.parse(raw);
  } catch (_) {
    const ESCAPES = { '\n': '\\n', '\r': '\\r', '\t': '\\t' };
    const sanitized = raw.replace(/"(?:\\[\s\S]|[^"\\])*"/g, str =>
      str.replace(/[\n\r\t]/g, ch => ESCAPES[ch])
    );
    return JSON.parse(sanitized);
  }
}

function buildRow(parsed) {
  const appendTime = new Date();
  const receivedTime = parseReceivedDateTime(parsed.receivedTime) || '-';
  return [parsed.bank, parsed.transaction_type, parsed.smsDate, parsed.smsTime, parsed.account, parsed.amount, parsed.balance, receivedTime, appendTime, parsed.message];
}

function appendRowToSheet(row) {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_NAME);
    sheet.appendRow(SHEET_COLUMNS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, SHEET_COLUMNS.length).setFontWeight('bold').setHorizontalAlignment('center');
    sheet.getRange('C:C').setNumberFormat('yyyy/mm/dd');
    sheet.getRange('D:D').setNumberFormat('hh:mm AM/PM');
    sheet.getRange('E:E').setNumberFormat('@');
    sheet.getRange('F:G').setNumberFormat('#,##0');
    sheet.getRange('H:I').setNumberFormat('yyyy/mm/dd hh:mm AM/PM');
  }
  const nextRow = sheet.getLastRow() + 1;
  sheet.getRange(nextRow, 3).setNumberFormat('yyyy/mm/dd');
  sheet.getRange(nextRow, 4).setNumberFormat('hh:mm AM/PM');
  sheet.getRange(nextRow, 5).setNumberFormat('@');
  sheet.getRange(nextRow, 6, 1, 2).setNumberFormat('#,##0');
  sheet.getRange(nextRow, 8, 1, 2).setNumberFormat('yyyy/mm/dd hh:mm AM/PM');
  sheet.getRange(nextRow, 1, 1, 5).setHorizontalAlignment('left');
  sheet.getRange(nextRow, 6, 1, 2).setHorizontalAlignment('right');
  sheet.getRange(nextRow, 8, 1, 2).setHorizontalAlignment('left');
  sheet.getRange(nextRow, 10, 1, 2).setHorizontalAlignment('right');
  sheet.getRange(nextRow, 1, 1, row.length).setValues([row]);
}