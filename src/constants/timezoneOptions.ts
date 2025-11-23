// src/constants/timezoneOptions.ts

const rawTimezones = [
  { name: "Etc/GMT+12", offset: -720, dstOffset: 0 },
  { name: "Etc/GMT+11", offset: -660, dstOffset: 0 },
  { name: "Pacific/Honolulu", offset: -600, dstOffset: 0 },
  { name: "America/Anchorage", offset: -540, dstOffset: 60 },
  { name: "America/Los_Angeles", offset: -480, dstOffset: 60 },
  { name: "America/Denver", offset: -420, dstOffset: 60 },
  { name: "America/Chicago", offset: -360, dstOffset: 60 },
  { name: "America/New_York", offset: -300, dstOffset: 60 },
  { name: "America/Halifax", offset: -240, dstOffset: 60 },
  { name: "America/St_Johns", offset: -210, dstOffset: 60 },
  { name: "America/Argentina/Buenos_Aires", offset: -180, dstOffset: 0 },
  { name: "Atlantic/Azores", offset: -60, dstOffset: 60 },
  { name: "Europe/London", offset: 0, dstOffset: 60 },
  { name: "Europe/Berlin", offset: 60, dstOffset: 60 },
  { name: "Europe/Helsinki", offset: 120, dstOffset: 60 },
  { name: "Europe/Moscow", offset: 180, dstOffset: 0 },
  { name: "Asia/Tehran", offset: 210, dstOffset: 60 },
  { name: "Asia/Dubai", offset: 240, dstOffset: 0 },
  { name: "Asia/Kabul", offset: 270, dstOffset: 0 },
  { name: "Asia/Karachi", offset: 300, dstOffset: 0 },
  { name: "Asia/Kolkata", offset: 330, dstOffset: 0 },
  { name: "Asia/Kathmandu", offset: 345, dstOffset: 0 },
  { name: "Asia/Dhaka", offset: 360, dstOffset: 0 },
  { name: "Asia/Yangon", offset: 390, dstOffset: 0 },
  { name: "Asia/Bangkok", offset: 420, dstOffset: 0 },
  { name: "Asia/Shanghai", offset: 480, dstOffset: 0 },
  { name: "Australia/Eucla", offset: 525, dstOffset: 0 },
  { name: "Asia/Tokyo", offset: 540, dstOffset: 0 },
  { name: "Australia/Adelaide", offset: 570, dstOffset: 60 },
  { name: "Australia/Sydney", offset: 600, dstOffset: 60 },
  { name: "Pacific/Noumea", offset: 660, dstOffset: 0 },
  { name: "Pacific/Auckland", offset: 720, dstOffset: 60 },
  { name: "Pacific/Chatham", offset: 765, dstOffset: 60 },
  { name: "Pacific/Tongatapu", offset: 780, dstOffset: 0 },
  { name: "Pacific/Kiritimati", offset: 840, dstOffset: 0 }
];

export { rawTimezones };

const formatOffset = (minutes: number) => {
  const sign = minutes >= 0 ? '+' : '-';
  const abs = Math.abs(minutes);
  const hours = String(Math.floor(abs / 60)).padStart(2, '0');
  const mins = String(abs % 60).padStart(2, '0');
  return `${sign}${hours}:${mins}`;
};

export const timezoneOptions = rawTimezones.map(tz => ({
  label: `${tz.name} (UTC${formatOffset(tz.offset)})`,
  value: tz.name
}));
