import BlogClient from './BlogClient';

export const metadata = {
  title: 'A Spoonful of Impact – Seed & Spoon NJ',
  description:
    'A Spoonful of Impact is a monthly food-security publication from Seed & Spoon exploring the policies, people, ideas, and innovations shaping food security. First edition coming January 2027.',
  openGraph: {
    title: 'A Spoonful of Impact – Seed & Spoon NJ',
    description:
      'Stirring ideas. Serving solutions. Measuring change. A monthly food-security publication from Seed & Spoon.',
    url: 'https://seedandspoon.org/blog',
    siteName: 'Seed & Spoon NJ',
    type: 'website',
  },
};

export default function BlogPage() {
  return <BlogClient />;
}
