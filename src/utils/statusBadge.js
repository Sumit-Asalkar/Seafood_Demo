export function getStatusBadgeVariant(status) {
  switch (status) {
    case 'New':
      return 'coral';
    case 'Confirmed':
    case 'Preparing':
      return 'ocean';
    case 'Ready for Delivery':
    case 'Out for Delivery':
      return 'warning';
    case 'Delivered':
      return 'success';
    case 'Cancelled':
      return 'danger';
    default:
      return 'neutral';
  }
}
