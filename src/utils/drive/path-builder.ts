const sanitizeSegment = (value: string) =>
  value
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();

export const buildDrivePath = ({
  issueDate,
  vendorName,
  poNumber
}: {
  issueDate: Date;
  vendorName: string;
  poNumber: string;
}) => {
  const year = issueDate.getUTCFullYear();
  const vendorSegment = sanitizeSegment(vendorName || 'Unknown Vendor');
  const filename = `PO-${poNumber}-${issueDate.toISOString().slice(0, 10)}.pdf`;
  const segments = [String(year), vendorSegment];
  return {
    segments,
    filename,
    fullPath: `${segments.join('/')}/${filename}`
  };
};
