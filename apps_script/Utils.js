function parseReceivedDateTime(value) {
  const m = normalizeText(value).match(/^(\d{1,2})\/(\d{1,2}),\s+(\d{1,2}):(\d{2})\s*([AP]M)$/i);
  if (!m) return null;

  const now = new Date();
  let hour = Number(m[3]);
  const meridiem = m[5].toUpperCase();
  if (meridiem === 'PM' && hour < 12) hour += 12;
  if (meridiem === 'AM' && hour === 12) hour = 0;

  let year = now.getFullYear();
  const month = Number(m[1]);
  const day = Number(m[2]);
  const minute = Number(m[4]);

  let date = new Date(year, month - 1, day, hour, minute, 0);
  const diffDays = (date - now) / (1000 * 60 * 60 * 24);
  if (diffDays > 182) date = new Date(year - 1, month - 1, day, hour, minute, 0);
  else if (diffDays < -182) date = new Date(year + 1, month - 1, day, hour, minute, 0);

  return isNaN(date.getTime()) ? null : date;
}

function pad2(value) {
  return String(value).padStart(2, '0');
}

function formatDate(year, month, day) {
  const y = String(year);
  const fullYear = y.length === 2 ? `14${y}` : y;
  return `${fullYear}/${pad2(month)}/${pad2(day)}`;
}

function formatTime(hour, minute, second) {
  return `${pad2(hour)}:${pad2(minute)}:${pad2(second || '00')}`;
}

function normalizeText(str) {
  if (!str) return '';
  return String(str)
    .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/[،٬]/g, ',')
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/\u200c/g, ' ')
    .trim();
}

function toNumber(numStr) {
  const n = Number(String(numStr).replace(/[,،٬\s]/g, ''));
  return Number.isFinite(n) ? n : '-';
}
