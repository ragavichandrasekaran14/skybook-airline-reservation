export function formatCurrency(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatTime(isoString) {
  if (!isoString) return '--:--';
  return new Date(isoString).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function formatDate(isoString) {
  if (!isoString) return '--';
  return new Date(isoString).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(isoString) {
  if (!isoString) return '--';
  return `${formatDate(isoString)} • ${formatTime(isoString)}`;
}

export function formatDuration(minutes) {
  if (!minutes && minutes !== 0) return '--';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hrs}h ${mins}m`;
}

export function getCabinPrice(flight, cabinClass) {
  if (!flight) return 0;
  if (cabinClass === 'FIRST') return flight.firstClassPrice;
  if (cabinClass === 'BUSINESS') return flight.businessPrice;
  return flight.basePrice;
}

export function extractErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  const data = err?.response?.data;
  if (data?.validationErrors) {
    const firstMsg = Object.values(data.validationErrors)[0];
    if (firstMsg) return firstMsg;
  }
  return data?.message || err?.message || fallback;
}
