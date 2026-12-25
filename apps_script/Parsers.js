const CURRENT_JALALI_YEAR = '1405';
const BANK_MAP = {
  'bank shahr': 'Shahr',
  'tejaratbank': 'Tejarat',
  'bank mellat': 'Mellat',
  '700717': 'Melli',
};
const BANK_PARSERS = {
  'Shahr': parseShahr,
  'Tejarat': parseTejarat,
  'Mellat': parseMellat,
  'Melli': parseMelli,
};
const DEFAULT_DETAILS = {
  'transaction_type': '-',
  'account': '-',
  'amount': '-',
  'balance': '-',
  'smsDate': '-',
  'smsTime': '-',
};
const TX_TYPE_MAP = {
  'واریز': 'INC',
  'برداشت': 'EXP',
};

function parseSMS(data) {
  const sender = String(data.sender || '').trim() || '-';
  const message = String(data.message || '').trim() || '-';
  const receivedTime = String(data.time || '').trim() || '-';

  const bank = BANK_MAP[sender.toLowerCase()] || sender;
  const parser = BANK_PARSERS[bank];
  const parsedDetails = parser ? parser(normalizeText(message)) : {};
  const details = { ...DEFAULT_DETAILS, ...parsedDetails };

  details.transaction_type = TX_TYPE_MAP[details.transaction_type] || details.transaction_type;
  if (details.smsDateParts) details.smsDate = formatDate(...details.smsDateParts);
  if (details.smsTimeParts) details.smsTime = formatTime(...details.smsTimeParts);

  return { receivedTime, bank, message, ...details };
}

function parseShahr(text) {
  const result = {};

  const txMatch = text.match(/(برداشت|واریز)\s*(?:از|به)\s*:\s*(\d+)/);
  if (txMatch) {
    result.transaction_type = txMatch[1];
    result.account = txMatch[2];
  }

  const amountMatch = text.match(/مبلغ\s*:\s*([0-9,]+)/);
  if (amountMatch) result.amount = toNumber(amountMatch[1]);

  const balanceMatch = text.match(/موجودی\s*:\s*([0-9,]+)/);
  if (balanceMatch) result.balance = toNumber(balanceMatch[1]);

  const dateTimeMatch = text.match(/(\d{4}|\d{2})\/(\d{1,2})\/(\d{1,2})\s+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);
  if (dateTimeMatch) {
    result.smsDateParts = [dateTimeMatch[1], dateTimeMatch[2], dateTimeMatch[3]];
    result.smsTimeParts = [dateTimeMatch[4], dateTimeMatch[5], dateTimeMatch[6]];
  }

  return result;
}

function parseTejarat(text) {
  const result = {};

  const accountMatch = text.match(/حساب\s*:\s*(\d+)/);
  if (accountMatch) result.account = accountMatch[1];

  const txMatch = text.match(/(برداشت|واریز)\s*:\s*([0-9,]+)/);
  if (txMatch) {
    result.transaction_type = txMatch[1];
    result.amount = toNumber(txMatch[2]);
  }

  const balanceMatch = text.match(/مانده\s*:\s*([0-9,]+)/);
  if (balanceMatch) result.balance = toNumber(balanceMatch[1]);

  const dateMatch = text.match(/(\d{4}|\d{2})\/(\d{1,2})\/(\d{1,2})/);
  if (dateMatch) result.smsDateParts = [dateMatch[1], dateMatch[2], dateMatch[3]];

  const timeMatch = text.match(/(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);
  if (timeMatch) result.smsTimeParts = [timeMatch[1], timeMatch[2], timeMatch[3]];

  return result;
}

function parseMelli(text) {
  const result = {};

  const txMatch = text.match(/:\s*([0-9,]+)\s*([+\-])/);
  if (txMatch) {
    result.amount = toNumber(txMatch[1]);
    result.transaction_type = txMatch[2] === '+' ? 'واریز' : 'برداشت';
  }

  const accountMatch = text.match(/حساب\s*:\s*(\d+)/);
  if (accountMatch) result.account = accountMatch[1];

  const balanceMatch = text.match(/مانده\s*:\s*([0-9,]+)/);
  if (balanceMatch) result.balance = toNumber(balanceMatch[1]);

  const dateTimeMatch = text.match(/(\d{2})(\d{2})-(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);
  if (dateTimeMatch) {
    result.smsDateParts = [CURRENT_JALALI_YEAR, dateTimeMatch[1], dateTimeMatch[2]];
    result.smsTimeParts = [dateTimeMatch[3], dateTimeMatch[4], dateTimeMatch[5]];
  }

  return result;
}

function parseMellat(text) {
  const result = {};

  const accountMatch = text.match(/حساب\s*:?\s*(\d+)/);
  if (accountMatch) result.account = accountMatch[1];

  const txMatch = text.match(/(برداشت|واریز)\s*:?\s*([0-9,]+)/);
  if (txMatch) {
    result.transaction_type = txMatch[1];
    result.amount = toNumber(txMatch[2]);
  } else {
    if (text.includes('واریز')) result.transaction_type = 'واریز';
    else if (text.includes('برداشت')) result.transaction_type = 'برداشت';

    const amountMatch = text.match(/مبلغ\s*:?\s*([0-9,]+)/);
    if (amountMatch) result.amount = toNumber(amountMatch[1]);
  }

  const balanceMatch = text.match(/مانده\s*:?\s*([0-9,]+)/);
  if (balanceMatch) result.balance = toNumber(balanceMatch[1]);

  const dateMatch = text.match(/(\d{4}|\d{2})\/(\d{1,2})\/(\d{1,2})/);
  if (dateMatch) result.smsDateParts = [dateMatch[1], dateMatch[2], dateMatch[3]];

  const timeMatch = text.match(/-(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);
  if (timeMatch) result.smsTimeParts = [timeMatch[1], timeMatch[2], timeMatch[3]];

  return result;
}