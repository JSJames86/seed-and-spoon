// Options and limits shared by the public volunteer form, its API route, and
// the admin Volunteers tab.

export const CONTACT_OPTIONS = [
  { key: 'email', label: 'Email' },
  { key: 'text', label: 'Text' },
  { key: 'phone', label: 'Phone Call' },
];

export const TRANSPORTATION_OPTIONS = [
  { key: 'own-vehicle', label: 'I have my own vehicle' },
  { key: 'public-transit', label: 'I use public transportation' },
  { key: 'need-ride', label: 'I need transportation assistance' },
  { key: 'flexible', label: 'Flexible/Other' },
];

// 4 MB keeps the whole request under Vercel's 4.5 MB body limit.
export const RESUME_MAX_BYTES = 4 * 1024 * 1024;
export const RESUME_TYPES = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

export const RESUME_TYPE_ERROR = 'Please attach your resume as a PDF or Word file (.pdf, .doc, .docx).';
export const RESUME_SIZE_ERROR = 'That resume is too large. Please attach a file under 4 MB.';
