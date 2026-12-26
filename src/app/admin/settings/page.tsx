'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

type Integration = { key: string; label: string; group: string; configured: boolean; lastFour: string | null; updatedAt: string | null }

export default function AdminSettingsPage() {
  const router = useRouter()
  const [integrations, setIntegrations] = useState<Integration[]>([])
  const [values, setValues] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  async function load() {
    const session = await fetch('/api/admin/session', { cache: 'no-store' })
    const sessionData = await session.json()
    if (!sessionData.authenticated) { router.replace('/admin/login'); return }
    const response = await fetch('/api/admin/integrations', { cache: 'no-store' })
    const result = await response.json()
    if (!response.ok) throw new Error(result.error || 'Could not load settings')
    setIntegrations(result.integrations)
  }

  useEffect(() => {
    load().catch((err) => setError(err instanceof Error ? err.message : 'Could not load settings')).finally(() => setLoading(false))
  }, [])

  async function save(key: string) {
    setSaving(key); setNotice(''); setError('')
    try {
      const response = await fetch('/api/admin/integrations', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key, value: values[key] || '' }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Save failed')
      setValues((current) => ({ ...current, [key]: '' }))
      await load()
      setNotice('Integration saved securely.')
    } catch (err) { setError(err instanceof Error ? err.message : 'Save failed') }
    finally { setSaving(null) }
  }

  async function remove(key: string) {
    if (!window.confirm('Remove this saved integration?')) return
    setSaving(key); setNotice(''); setError('')
    try {
      const response = await fetch('/api/admin/integrations', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'delete', key }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Remove failed')
      await load(); setNotice('Integration removed.')
    } catch (err) { setError(err instanceof Error ? err.message : 'Remove failed') }
    finally { setSaving(null) }
  }

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' })
    router.replace('/admin/login')
    router.refresh()
  }

  const groups = [...new Set(integrations.map((item) => item.group))]

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950 px-6 py-10 text-white">
      <div className="mx-auto max-w-5xl">
        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div><p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-300">AutoRevenue Hub</p><h1 className="mt-2 text-3xl font-bold">API integrations</h1><p className="mt-2 text-slate-300">Manage service credentials in your private administrator area.</p></div>
          <button onClick={logout} className="rounded-xl border border-white/15 px-4 py-2 text-sm hover:bg-white/10">Sign out</button>
        </header>
        <div className="mb-8 rounded-2xl border border-emerald-400/20 bg-emerald-400/5 p-5 text-sm text-emerald-100">
          <strong>Encrypted storage:</strong> API values are encrypted on the server before being saved. Secret values are never sent back to this page; only their configured status and last four characters are shown.
        </div>
        {notice && <p role="status" className="mb-5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-4 text-emerald-200">{notice}</p>}
        {error && <p role="alert" className="mb-5 rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-red-200">{error}</p>}
        {loading ? <p className="py-16 text-center text-slate-300">Loading secure settings…</p> : <div className="space-y-8">
          {groups.map((group) => <section key={group} className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
            <h2 className="mb-5 text-xl font-semibold">{group}</h2>
            <div className="space-y-6">{integrations.filter((item) => item.group === group).map((item) => <div key={item.key} className="grid gap-3 border-t border-white/10 pt-5 md:grid-cols-[1fr_2fr_auto] md:items-end">
              <div><label htmlFor={item.key} className="block text-sm font-medium">{item.label}</label><p className="mt-1 text-xs text-slate-400">{item.configured ? `Configured • ends in ${item.lastFour}` : 'Not configured'}</p></div>
              <input id={item.key} type="password" autoComplete="new-password" placeholder={item.configured ? 'Enter a new value to replace' : 'Paste API key or integration value'} value={values[item.key] || ''} onChange={(event) => setValues((current) => ({ ...current, [item.key]: event.target.value }))} className="w-full rounded-xl border border-white/15 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none focus:border-indigo-400" />
              <div className="flex gap-2"><button onClick={() => save(item.key)} disabled={!values[item.key]?.trim() || saving === item.key} className="rounded-xl bg-indigo-500 px-4 py-3 text-sm font-semibold hover:bg-indigo-400 disabled:opacity-40">{saving === item.key ? 'Saving…' : 'Save'}</button>{item.configured && <button onClick={() => remove(item.key)} disabled={saving === item.key} className="rounded-xl border border-red-400/30 px-3 py-3 text-sm text-red-200 hover:bg-red-500/10">Remove</button>}</div>
            </div>)}</div>
          </section>)}
        </div>}
        <p className="mt-8 text-xs leading-6 text-slate-400">Initial setup also requires the server environment variables and Supabase table described in DEPLOYMENT.md. Saving a key here stores it securely; connecting each integration to a live revenue feature is a separate implementation step.</p>
      </div>
    </main>
  )
}
