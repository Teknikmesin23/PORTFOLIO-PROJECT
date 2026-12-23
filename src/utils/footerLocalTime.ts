/** A local clock follows the browser's configured timezone, with Indonesian zone names. */
export function getFooterLocalTime(now: Date, requestedZone = 'device', fixedLabel = '') {
  const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  let zone = requestedZone === 'device' || !requestedZone ? localZone : requestedZone;
  let clock: Intl.DateTimeFormat;
  try {
    clock = new Intl.DateTimeFormat('en-GB', {
      timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZoneName: 'short',
    });
  } catch {
    zone = localZone;
    clock = new Intl.DateTimeFormat('en-GB', {
      timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZoneName: 'short',
    });
  }
  const parts = clock.formatToParts(now);
  const hour = parts.find(part => part.type === 'hour')?.value || '--';
  const minute = parts.find(part => part.type === 'minute')?.value || '--';
  const indonesianZones: Record<string, string> = {
    'Asia/Jakarta': 'WIB', 'Asia/Pontianak': 'WIB',
    'Asia/Makassar': 'WITA', 'Asia/Ujung_Pandang': 'WITA',
    'Asia/Jayapura': 'WIT',
  };
  const label = requestedZone !== 'device' && fixedLabel
    ? fixedLabel
    : indonesianZones[zone] || parts.find(part => part.type === 'timeZoneName')?.value || 'UTC';
  const dateParts = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone, calendar: 'gregory', numberingSystem: 'latn',
    year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now);
  const day = dateParts.find(part => part.type === 'day')?.value || '--';
  const month = dateParts.find(part => part.type === 'month')?.value || '--';
  const year = dateParts.find(part => part.type === 'year')?.value || '----';
  return { zone, label, hour, minute, date: `${day}/${month}/${year}`, isoDate: `${year}-${month}-${day}` };
}
