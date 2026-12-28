'use client'

import { useState } from 'react'
import Navigation from '@/components/Navigation'

type ContentType = 'blog-post' | 'product-review' | 'social-media' | 'generic'

export default function ContentGeneratorPage() {
  const [topic, setTopic] = useState('')
  const [type, setType] = useState<ContentType>('blog-post')
  const [keywords, setKeywords] = useState('')
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [wordCount, setWordCount] = useState<number | null>(null)
  const [seoScore, setSeoScore] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function generateContent(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setTitle('')
    setContent('')
    setWordCount(null)
    setSeoScore(null)
    setLoading(true)
    try {
      const response = await fetch('/api/content/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, type, keywords: keywords.split(',').map((item) => item.trim()).filter(Boolean) }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Could not generate content.')
      setTitle(data.title)
      setContent(data.content)
      setWordCount(data.wordCount)
      setSeoScore(data.seoScore)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 pb-12">
      <Navigation />
      <div className="mx-auto max-w-5xl px-6 pt-10">
        <a href="/dashboard" className="text-sm text-purple-200 hover:text-white">← Back to dashboard</a>
        <header className="mb-8 mt-5">
          <h1 className="text-3xl font-bold text-white sm:text-4xl">AI Content Generator</h1>
          <p className="mt-2 text-purple-200">Create articles and social posts using your saved OpenAI integration.</p>
        </header>

        <form onSubmit={generateContent} className="space-y-5 rounded-2xl bg-white/5 p-6 ring-1 ring-white/20">
          <div>
            <label htmlFor="topic" className="mb-2 block text-sm font-medium text-white">What should the content be about?</label>
            <textarea id="topic" required maxLength={300} value={topic} onChange={(e) => setTopic(e.target.value)} rows={3} placeholder="Example: Best AI tools for small businesses" className="w-full rounded-lg border border-white/20 bg-slate-950/40 p-3 text-white placeholder:text-purple-300 focus:border-yellow-400 focus:outline-none" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="type" className="mb-2 block text-sm font-medium text-white">Content type</label>
              <select id="type" value={type} onChange={(e) => setType(e.target.value as ContentType)} className="w-full rounded-lg border border-white/20 bg-slate-950/70 p-3 text-white">
                <option value="blog-post">Blog post</option>
                <option value="product-review">Product review</option>
                <option value="social-media">Social media post</option>
                <option value="generic">General article</option>
              </select>
            </div>
            <div>
              <label htmlFor="keywords" className="mb-2 block text-sm font-medium text-white">Keywords (optional)</label>
              <input id="keywords" value={keywords} onChange={(e) => setKeywords(e.target.value)} placeholder="AI, small business, automation" className="w-full rounded-lg border border-white/20 bg-slate-950/40 p-3 text-white placeholder:text-purple-300 focus:border-yellow-400 focus:outline-none" />
              <p className="mt-1 text-xs text-purple-300">Separate keywords with commas.</p>
            </div>
          </div>
          <button type="submit" disabled={loading || !topic.trim()} className="rounded-lg bg-gradient-to-r from-blue-500 to-cyan-500 px-6 py-3 font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50">
            {loading ? 'Generating…' : 'Generate content'}
          </button>
          {error && <p role="alert" className="rounded-lg border border-red-400/40 bg-red-500/10 p-3 text-red-200">{error}</p>}
        </form>

        {content && (
          <section className="mt-8 rounded-2xl bg-white/5 p-6 ring-1 ring-white/20">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-white">{title}</h2>
                <p className="mt-1 text-sm text-purple-200">{wordCount} words · SEO score: {seoScore}/100</p>
              </div>
              <button type="button" onClick={() => navigator.clipboard.writeText(`${title}\n\n${content}`)} className="rounded-lg border border-white/20 px-4 py-2 text-sm font-medium text-white hover:bg-white/10">Copy article</button>
            </div>
            <pre className="whitespace-pre-wrap font-sans leading-7 text-purple-100">{content}</pre>
          </section>
        )}
      </div>
    </main>
  )
}
