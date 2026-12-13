'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { SubscribeForm } from '@/components/email/SubscribeForm';

const SECTIONS = [
  {
    title: 'A Deep Dive into the Policy of Food Security',
    desc: 'How food policy works, who it serves, and whether it does what it set out to do.',
  },
  {
    title: 'Around the Table',
    desc: 'The organizations, researchers, farmers, and community leaders working on solutions.',
  },
  {
    title: 'The Culture of Giving',
    desc: 'Generosity, visibility, and dignity: how we talk about giving, and why it matters.',
  },
  {
    title: 'The Future of Food',
    desc: 'Urban agriculture, regional food systems, and the infrastructure that could change access.',
  },
];

function PostCard({ post }) {
  const date = post.published_at
    ? format(new Date(post.published_at), 'MMM d, yyyy')
    : '';

  return (
    <article className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-shadow flex flex-col">
      {post.cover_image_url && (
        <Link href={`/blog/${post.slug}`} className="block aspect-video overflow-hidden">
          <img
            src={post.cover_image_url}
            alt={post.title}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
          />
        </Link>
      )}
      <div className="p-6 flex flex-col flex-1">
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
          {post.author_name && <span>{post.author_name}</span>}
          {post.author_name && date && <span>·</span>}
          {date && <time dateTime={post.published_at}>{date}</time>}
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-3 leading-snug">
          <Link href={`/blog/${post.slug}`} className="hover:text-green-700 transition-colors">
            {post.title}
          </Link>
        </h2>
        {post.excerpt && (
          <p className="text-gray-600 text-sm leading-relaxed flex-1">{post.excerpt}</p>
        )}
        <Link
          href={`/blog/${post.slug}`}
          className="mt-4 text-green-600 hover:text-green-800 text-sm font-semibold transition-colors"
        >
          Read more →
        </Link>
      </div>
    </article>
  );
}

function SignupCard({ launched = false }) {
  return (
    <div id="subscribe" className="bg-white rounded-2xl shadow-sm border border-stone-200 p-8 scroll-mt-24">
      <p className="text-orange-700 text-xs font-semibold uppercase tracking-widest mb-2">
        {launched ? 'Monthly edition' : 'Coming January 2027'}
      </p>
      <h2 className="text-gray-900 text-2xl font-bold mb-2">
        {launched ? 'Get each edition by email' : 'Be the first to read it'}
      </h2>
      <p className="text-gray-600 text-sm leading-relaxed mb-6">
        {launched
          ? 'One thoughtfully curated edition each month, delivered to your inbox.'
          : "Sign up and we'll send you the first edition when it launches. One thoughtfully curated edition each month."}
      </p>
      <SubscribeForm source="spoonful-of-impact-waitlist" />
    </div>
  );
}

function ComingSoon() {
  return (
    <section className="max-w-6xl mx-auto px-4 py-16">
      <div className="grid lg:grid-cols-5 gap-12 items-start">
        <div className="lg:col-span-3">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Food security deserves more than a headline.
          </h2>
          <p className="text-gray-700 text-lg leading-relaxed mb-4">
            <em>A Spoonful of Impact</em> is a monthly publication from Seed &amp; Spoon exploring
            the policies, people, ideas, and innovations shaping food security, starting here in
            New Jersey and looking across the country.
          </p>
          <p className="text-gray-700 leading-relaxed mb-10">
            Each edition brings one featured story, our take on food-security and philanthropy
            news worth your time, a question to discuss, and ways to get involved.
          </p>

          <h3 className="text-sm font-semibold uppercase tracking-widest text-green-800 mb-4">
            What we&apos;ll cover
          </h3>
          <ol className="divide-y divide-stone-200 border-y border-stone-200">
            {SECTIONS.map((s, i) => (
              <li key={s.title} className="flex gap-5 py-5">
                <span className="font-serif text-3xl font-semibold text-orange-700 leading-none w-10 shrink-0">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <p className="font-semibold text-gray-900">{s.title}</p>
                  <p className="text-gray-600 text-sm leading-relaxed mt-1">{s.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="lg:col-span-2 lg:sticky lg:top-28">
          <SignupCard />
        </div>
      </div>
    </section>
  );
}

export default function BlogClient() {
  const [posts, setPosts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [offset, setOffset] = useState(0);
  const LIMIT = 9;

  useEffect(() => {
    setLoading(true);
    fetch(`/api/blog/posts?limit=${LIMIT}&offset=${offset}`)
      .then((r) => r.json())
      .then(({ posts: p = [], total: t = 0 }) => {
        setPosts(p);
        setTotal(t);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [offset]);

  const hasPosts = !loading && posts.length > 0;

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <section className="relative overflow-hidden bg-green-900 py-20 px-4">
        {/* Sentinel observed by Header to detect when hero is in view */}
        <div id="hero-sentinel" className="absolute bottom-0 h-px w-full pointer-events-none" />
        <img
          src="/brand/spoon-icon.png"
          alt=""
          aria-hidden="true"
          className="hidden md:block absolute top-6 -right-16 h-[115%] w-auto opacity-95 pointer-events-none select-none"
        />
        <div className="relative max-w-6xl mx-auto">
          <p className="text-green-300 uppercase tracking-widest text-xs font-semibold mb-4">
            A Seed &amp; Spoon Publication
          </p>
          <h1 className="font-serif text-5xl sm:text-6xl font-bold text-[#F6F2E7] leading-[1.02] mb-5 max-w-2xl">
            A Spoonful of Impact
          </h1>
          <p className="text-green-100 text-lg sm:text-xl max-w-xl mb-8">
            Stirring ideas. Serving solutions. Measuring change.
          </p>
          {!hasPosts && (
            <a
              href="#subscribe"
              className="inline-flex items-center rounded-md bg-orange-600 px-5 py-3 text-sm font-semibold text-white hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-300 focus:ring-offset-2 focus:ring-offset-green-900 transition-colors"
            >
              Get the first edition
            </a>
          )}
        </div>
      </section>

      {loading ? (
        <section className="max-w-6xl mx-auto px-4 py-16">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 animate-pulse">
                <div className="aspect-video bg-gray-200" />
                <div className="p-6 space-y-3">
                  <div className="h-3 bg-gray-200 rounded w-1/3" />
                  <div className="h-5 bg-gray-200 rounded w-full" />
                  <div className="h-4 bg-gray-200 rounded w-5/6" />
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : !hasPosts ? (
        <ComingSoon />
      ) : (
        <>
          <section className="max-w-6xl mx-auto px-4 py-16">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>

            {/* Pagination */}
            {total > LIMIT && (
              <div className="flex justify-center gap-3 mt-12">
                <button
                  onClick={() => setOffset(Math.max(0, offset - LIMIT))}
                  disabled={offset === 0}
                  className="px-5 py-2 rounded-lg border border-gray-300 text-gray-700 text-sm font-medium disabled:opacity-40 hover:border-gray-400 transition"
                >
                  ← Previous
                </button>
                <span className="px-4 py-2 text-sm text-gray-500">
                  {Math.floor(offset / LIMIT) + 1} / {Math.ceil(total / LIMIT)}
                </span>
                <button
                  onClick={() => setOffset(offset + LIMIT)}
                  disabled={offset + LIMIT >= total}
                  className="px-5 py-2 rounded-lg border border-gray-300 text-gray-700 text-sm font-medium disabled:opacity-40 hover:border-gray-400 transition"
                >
                  Next →
                </button>
              </div>
            )}
          </section>

          <section className="max-w-lg mx-auto px-4 pb-20">
            <SignupCard launched />
          </section>
        </>
      )}
    </div>
  );
}
