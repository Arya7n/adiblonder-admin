export const getFormattedDayBreak = (isoString: string): string => {
  const messageDate = new Date(isoString);
  const now = new Date();

  const isSameDay = (d1: Date, d2: Date) =>
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate();

  const getYesterday = () => {
    const yesterday = new Date();
    yesterday.setDate(now.getDate() - 1);
    return yesterday;
  };

  if (isSameDay(messageDate, now)) return 'Today';
  else if (isSameDay(messageDate, getYesterday())) return 'Yesterday';
  else if (
    messageDate > new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6)
  )
    return messageDate.toLocaleDateString('en-US', { weekday: 'long' });
  else
    return messageDate.toLocaleDateString('en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
};
