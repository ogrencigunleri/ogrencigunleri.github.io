// Takvime ekleme: Google Takvim linki ve .ics dosyası (ayarlar + mekan'dan üretilir).

const utcStamp = (iso) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

function eventText(c, siteUrl) {
  const s = c.ayarlar;
  const location = [c.mekan.name, c.mekan.address, c.mekan.city].filter(Boolean).join(', ');
  const details = [s.tagline, `Düzenleyen: ${s.organizer.name}`, siteUrl && `Program ve güncel bilgiler: ${siteUrl}`]
    .filter(Boolean)
    .join('\n');
  return { title: s.fullName, location, details };
}

export function googleCalendarUrl(c, siteUrl) {
  const s = c.ayarlar;
  const { title, location, details } = eventText(c, siteUrl);
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${utcStamp(s.start)}/${utcStamp(s.end)}`,
    location,
    details,
    ctz: s.timezone,
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

const icsEscape = (v) => v.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');

// RFC 5545: satırlar 75 bayttan uzun olamaz, devam satırı boşlukla başlar
function fold(line) {
  const out = [];
  let cur = '';
  let bytes = 0;
  for (const ch of line) {
    const b = Buffer.byteLength(ch);
    if (bytes + b > 73) {
      out.push(cur);
      cur = ' ';
      bytes = 1;
    }
    cur += ch;
    bytes += b;
  }
  out.push(cur);
  return out.join('\r\n');
}

export function buildIcs(c, siteUrl) {
  const s = c.ayarlar;
  const { title, location, details } = eventText(c, siteUrl);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Lokman Hekim Dis Hekimleri Toplulugu//Ogrenci Gunleri//TR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:ogrenci-gunleri-${s.start.slice(0, 10)}@lhudishekimligi`,
    `DTSTAMP:${utcStamp(new Date().toISOString())}`,
    `DTSTART:${utcStamp(s.start)}`,
    `DTEND:${utcStamp(s.end)}`,
    `SUMMARY:${icsEscape(title)}`,
    `LOCATION:${icsEscape(location)}`,
    `DESCRIPTION:${icsEscape(details)}`,
    siteUrl && `URL:${siteUrl}/`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].filter(Boolean);
  return lines.map(fold).join('\r\n') + '\r\n';
}
