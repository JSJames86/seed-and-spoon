export const metadata = {
  title: 'Full Spoons Intake & Enrollment | Seed & Spoon',
  description: 'Family intake and enrollment for the Full Spoons pilot. Captures allergen, dietary, and delivery information required before a household receives kits.',
  robots: { index: false, follow: false },
};

import IntakeEnrollmentPage from '@/components/enrollment/IntakeEnrollmentPage';

export default function EnrollmentRoute() {
  return <IntakeEnrollmentPage />;
}
