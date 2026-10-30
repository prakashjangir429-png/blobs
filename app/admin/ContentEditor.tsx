'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import LocationContentTools from './LocationContentTools'
import { ArrowDown, ArrowUp, Check, ChevronRight, FilePenLine, ImagePlus, LoaderCircle, Plus, RotateCcw, Save, Trash2, Upload } from 'lucide-react'
import { contentKeys, contentLabels, type ContentKey, type Json } from '@/lib/content-types'

type Path = (string | number)[]
const input = 'w-full min-w-0 rounded-xl border border-[#e0e6f0] bg-white px-3 py-2.5 text-sm text-[#34445e] outline-none focus:border-rose-300 focus:ring-2 focus:ring-rose-50 disabled:bg-slate-50'
const labelFor = (key: string) => key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]/g, ' ').replace(/^\w/, value => value.toUpperCase())
function updateAt(value: Json, path: Path, next: Json): Json {
  if (!path.length) return next
  const [key, ...rest] = path
  if (Array.isArray(value)) return value.map((item, index) => index === key ? updateAt(item, rest, next) : item)
  if (value && typeof value === 'object') return { ...value, [key]: updateAt(value[String(key)], rest, next) }
  return value
}
function blank(value: Json): Json {
  if (Array.isArray(value)) return []
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, blank(child)]))
  return typeof value === 'number' ? 0 : typeof value === 'boolean' ? false : value === null ? null : ''
}
function title(value: Json, index: number) {
  if (value && typeof value === 'object' && !Array.isArray(value)) return String(value.name || value.title || value.technology || value.slug || value.heading || `Item ${index + 1}`)
  return typeof value === 'string' && value ? value : `Item ${index + 1}`
}

export default function ContentEditor() {
  const router = useRouter()
  const [key, setKey] = useState<ContentKey>('services')
  const [data, setData] = useState<Json | null>(null)
  const [revision, setRevision] = useState(0)
  const [section, setSection] = useState('')
  const [record, setRecord] = useState(0)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploads, setUploads] = useState(0)
  const [dirty, setDirty] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [reload, refresh] = useState(0)
  const [updatedAt, setUpdatedAt] = useState('')
  const templates = useRef<Record<string, Json>>({})
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true); setData(null); setError(''); setNotice(''); setSearch(''); setDirty(false)
    fetch(`/api/admin/content/${key}`, { cache: 'no-store', signal: controller.signal }).then(async response => {
      if (response.status === 401) { router.replace('/admin/login'); return }
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Unable to load content.')
      setData(result.data); setRevision(result.revision); setUpdatedAt(result.updatedAt || '')
      setSection(Object.keys(result.data)[0] || ''); setRecord(0); templates.current = result.templates || {}
    }).catch(error => { if (error.name !== 'AbortError') setError(error.message) }).finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [key, reload, router])
  useEffect(() => {
    function warn(event: BeforeUnloadEvent) { if (dirty) { event.preventDefault(); event.returnValue = '' } }
    function navigate(event: MouseEvent) {
      if (!dirty) return
      const link = (event.target as HTMLElement).closest<HTMLAnchorElement>('a[href]')
      if (link && link.target !== '_blank' && link.href !== window.location.href && !window.confirm('Discard your unsaved content changes?')) { event.preventDefault(); event.stopPropagation() }
    }
    document.addEventListener('click', navigate, true)
    window.addEventListener('beforeunload', warn)
    return () => { window.removeEventListener('beforeunload', warn); document.removeEventListener('click', navigate, true) }
  }, [dirty])
  const root = data && !Array.isArray(data) && typeof data === 'object' ? data : {}
  const current = root[section]
  const records = Array.isArray(current) ? current : null
  const path: Path = records ? [section, record] : [section]
  const selected = records ? records[record] : current
  if (records?.length && !templates.current[section]) templates.current[section] = records[0]
  const busy = saving || uploads > 0
  function edit(path: Path, value: Json) { setData(current => current === null ? current : updateAt(current, path, value)); setDirty(true); setNotice('') }
  function selectPage(next: ContentKey) {
    if (dirty && !window.confirm('Discard your unsaved content changes?')) return
    setKey(next)
  }
  async function save() {
    if (busy || !data || !dirty) return
    setSaving(true); setError(''); setNotice('')
    try {
      const response = await fetch(`/api/admin/content/${key}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data, revision }) })
      if (response.status === 401) { router.replace('/admin/login'); return }
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Unable to save content.')
      setRevision(result.revision); setUpdatedAt(result.updatedAt); setDirty(false); setNotice('Content saved. Your changes are now available on the website.')
    } catch (error) { setError(error instanceof Error ? error.message : 'Unable to save content.') }
    finally { setSaving(false) }
  }
  return <>
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4"><div><h1 className="text-[28px] font-bold tracking-[-0.6px] text-[#28354b]">Page content editor</h1><p className="mt-2 text-sm text-[#7d8ca3]">Edit your page sections, SEO, lists, and images through structured form fields.</p></div><div className="flex items-center gap-2"><button onClick={() => { if (!dirty || window.confirm('Discard changes and reload saved content?')) refresh(value => value + 1) }} disabled={busy || loading} className="flex items-center gap-2 rounded-xl border border-[#e2e7f1] bg-white px-4 py-3 text-xs font-medium text-[#718198] disabled:opacity-50"><RotateCcw size={14} />Reload</button><button onClick={save} disabled={busy || loading || !dirty} className="flex items-center gap-2 rounded-xl bg-[#e51b46] px-5 py-3 text-xs font-semibold text-white disabled:opacity-40">{saving ? <LoaderCircle size={15} className="animate-spin" /> : <Save size={15} />}{saving ? 'Saving…' : uploads ? 'Uploading…' : 'Save content'}</button></div></div>
    <div className="mb-5 flex flex-wrap gap-2">{contentKeys.map(value => <button key={value} onClick={() => selectPage(value)} disabled={busy} aria-pressed={key === value} className={`rounded-full border px-5 py-2.5 text-sm font-medium ${key === value ? 'border-rose-200 bg-rose-50 text-[#df345c]' : 'border-[#e2e7f1] bg-white text-[#77869b]'}`}>{contentLabels[value]}</button>)}</div>
    {error && <p role="alert" className="mb-5 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
    {notice && <p role="status" className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"><Check size={16} />{notice}</p>}
    {loading ? <p role="status" className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-[#8a99af]">Loading page content…</p> : data && <div className="overflow-hidden rounded-[24px] border border-[#e1e7f2] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e8edf5] px-6 py-4"><div className="flex items-center gap-2 text-sm font-semibold text-[#52647f]"><FilePenLine size={17} />{contentLabels[key]}<ChevronRight size={14} /><span className="text-[#8c9ab0]">{dirty ? 'Unsaved changes' : revision ? `Saved version ${revision}` : 'Original JSON content'}</span></div><p className="text-[10px] text-[#a0adbf]">{updatedAt ? `Last saved ${new Date(updatedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST` : 'The original files remain your defaults.'}</p></div>
      <div className="flex flex-wrap gap-2 border-b border-[#edf1f7] bg-[#fafbfe] px-5 py-3">{Object.keys(root).map(name => <button key={name} disabled={busy} onClick={() => { setSection(name); setRecord(0); setSearch('') }} aria-pressed={section === name} className={`rounded-lg px-3 py-2 text-xs font-medium ${section === name ? 'bg-white text-[#df345c] shadow-sm' : 'text-[#8997ad]'}`}>{labelFor(name)} {Array.isArray(root[name]) && <span className="ml-1 text-[#adb8c8]">{(root[name] as Json[]).length}</span>}</button>)}</div>
      <div className={`grid ${records ? 'xl:grid-cols-[260px_minmax(0,1fr)]' : ''}`}>
        {records && <aside className="border-b border-[#e8edf5] bg-[#fcfdff] p-4 xl:border-r xl:border-b-0"><input type="search" aria-label="Find content item" value={search} onChange={event => setSearch(event.target.value)} placeholder="Find a page or item…" className={input} disabled={busy} /><button disabled={busy} type="button" onClick={() => { edit([section], [...records, blank(templates.current[section] ?? {})]); setRecord(records.length); setSearch('') }} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#e1e7f2] bg-white px-3 py-2.5 text-xs text-[#8a9cba]"><Plus size={14} />Add page item</button><button disabled={busy || !records.length} type="button" onClick={() => { const clone = structuredClone(records[record]); if (clone && typeof clone === 'object' && !Array.isArray(clone) && typeof clone.slug === 'string') { let slug = clone.slug + '-copy'; while (records.some(item => item && typeof item === 'object' && !Array.isArray(item) && item.slug === slug)) slug += '-copy'; clone.slug = slug; if ('enabled' in clone) clone.enabled = false; if ('showInFooter' in clone) clone.showInFooter = false; } edit([section], [...records, clone]); setRecord(records.length); setSearch('') }} className="mt-2 w-full rounded-xl border border-[#e1e7f2] px-3 py-2.5 text-xs text-[#8a9cba]">Duplicate selected item</button><div className="mt-3 max-h-[460px] space-y-1 overflow-y-auto xl:max-h-[70vh]">{records.map((value, index) => ({ value, index })).filter(({ value, index }) => title(value, index).toLowerCase().includes(search.toLowerCase())).map(({ value, index }) => <button key={index} disabled={busy} onClick={() => setRecord(index)} className={`block w-full rounded-xl px-3 py-3 text-left text-xs leading-relaxed ${record === index ? 'bg-[#fff0f3] font-semibold text-[#d93d61]' : 'text-[#7e8da4] hover:bg-[#f3f6fc]'}`}><span className="mr-2 text-[10px] opacity-50">{String(index + 1).padStart(2, '0')}</span>{title(value, index)}</button>)}</div></aside>}
        <fieldset disabled={busy} className="min-w-0 p-5 disabled:opacity-70 sm:p-7">{selected !== undefined ? <><div className="mb-6 border-b border-[#edf1f7] pb-5"><p className="text-xs font-medium uppercase tracking-widest text-[#9faac0]">{labelFor(section)}{records ? ` · ${record + 1} of ${records.length}` : ''}</p><div className="mt-2 flex items-start justify-between gap-3"><h2 className="text-xl font-semibold text-[#3d506d]">{records ? title(selected, record) : labelFor(section)}</h2>{records && <button type="button" onClick={() => { if (window.confirm('Remove this page item?')) { edit([section], records.filter((_, index) => index !== record)); setRecord(Math.max(0, record - 1)) } }} className="shrink-0 rounded-lg p-2 text-rose-300 hover:bg-rose-50" aria-label="Remove page item"><Trash2 size={15} /></button>}</div><p className="mt-2 text-xs leading-relaxed text-[#9aa7bb]">Expand any section to edit every field. Upload an image or paste its URL, then save your changes.</p></div><div id="content-fields">{((key === 'locations' && section === 'pages') || (key === 'portfolio' && section === 'projects') || (key === 'packages' && section === 'packages')) && <LocationContentTools value={selected} prefix={path.join('.')} portfolio={key === 'portfolio'} packages={key === 'packages'} />}<JsonFields value={selected} path={path} name={records ? 'Page sections' : labelFor(section)} edit={edit} templates={templates.current} onUpload={delta => setUploads(value => value + delta)} /></div></> : <p className="py-12 text-center text-sm text-slate-400">This section is empty.</p>}</fieldset>
      </div>
    </div>}
  </>
}

type FieldProps = { value: Json; path: Path; name: string; edit: (path: Path, value: Json) => void; templates: Record<string, Json>; onUpload: (delta: number) => void }
function JsonFields({ value, path, name, edit, templates, onUpload }: FieldProps) {
  const id = path.join('.')
  if (Array.isArray(value)) {
    if (value.length && !templates[id]) templates[id] = value[0]
    return <div className="space-y-3"><div className="flex items-center justify-between gap-3"><p className="text-xs font-semibold text-[#687d9b]">{name} <span className="ml-1 text-[#b2bdcc]">{value.length} items</span></p><button type="button" onClick={() => edit(path, [...value, blank(templates[id] ?? '')])} className="flex items-center gap-1 rounded-lg border border-[#e2e8f2] px-2.5 py-2 text-[11px] text-[#8b9cb7]"><Plus size={13} />Add item</button></div>{value.map((item, index) => <div key={index} className="rounded-xl border border-[#e6ebf4] bg-[#fbfcff] p-4"><div className="mb-3 flex items-center justify-between gap-2"><p className="truncate text-xs font-medium text-[#8d9db5]">{title(item, index)}</p><div className="flex shrink-0 gap-1">{[-1, 1].map(direction => <button key={direction} type="button" disabled={index + direction < 0 || index + direction >= value.length} aria-label={direction < 0 ? 'Move item up' : 'Move item down'} onClick={() => { const next = [...value]; [next[index], next[index + direction]] = [next[index + direction], next[index]]; edit(path, next) }} className="rounded-md p-1.5 text-[#a6b3c7] hover:bg-white disabled:opacity-20">{direction < 0 ? <ArrowUp size={13} /> : <ArrowDown size={13} />}</button>)}<button type="button" aria-label="Remove item" onClick={() => { if (window.confirm('Remove this item from the section?')) edit(path, value.filter((_, i) => i !== index)) }} className="rounded-md p-1.5 text-rose-300 hover:bg-rose-50"><Trash2 size={13} /></button></div></div><JsonFields value={item} path={[...path, index]} name={`${name} ${index + 1}`} edit={edit} templates={templates} onUpload={onUpload} /></div>)}</div>
  }
  if (value && typeof value === 'object') return <div className="space-y-4">{Object.entries(value).map(([key, child], index) => child && typeof child === 'object' ? <details key={`${id}.${key}`} data-content-path={`${id}.${key}`} open={path.length <= 2 && index < 2} className="group rounded-xl border border-[#e5ebf4] bg-white"><summary className="cursor-pointer list-none px-4 py-4 text-sm font-semibold text-[#536b8d]"><span className="inline-flex items-center gap-2"><ChevronRight size={14} className="transition-transform group-open:rotate-90" />{labelFor(key)}<span className="text-[10px] font-normal text-[#a8b5c8]">{Array.isArray(child) ? `${child.length} items` : `${Object.keys(child).length} fields`}</span></span></summary><div className="border-t border-[#edf1f7] p-4"><JsonFields value={child} path={[...path, key]} name={labelFor(key)} edit={edit} templates={templates} onUpload={onUpload} /></div></details> : <JsonFields key={`${id}.${key}`} value={child} path={[...path, key]} name={labelFor(key)} edit={edit} templates={templates} onUpload={onUpload} />)}</div>
  const image = typeof value === 'string' && (/image|thumbnail|banner|photo|avatar|logo|cover/i.test(id) || /\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(value) || value.startsWith('/api/media/')) && !/alt|description|title|caption/i.test(String(path[path.length - 1]))
  if (image) return <ImageField value={value as string} name={name} onChange={next => edit(path, next)} onUpload={onUpload} />
  if (typeof value === 'boolean') return <label className="flex items-center gap-3 rounded-xl border border-[#e6ebf4] px-4 py-3 text-sm text-[#687d9b]"><input type="checkbox" checked={value} onChange={event => edit(path, event.target.checked)} className="accent-rose-500" />{name}</label>
  if (typeof value === 'number') return <label className="block text-xs font-medium text-[#7c8ea8]">{name}<input type="number" step="any" value={value} onChange={event => { if (event.target.value !== '' && Number.isFinite(Number(event.target.value))) edit(path, Number(event.target.value)) }} className={`${input} mt-2`} /></label>
  const text = value === null ? '' : String(value)
  const multiline = text.length > 140 || /description|content|text|excerpt|answer|body|summary|html/i.test(name)
  return <label className="block text-xs font-medium text-[#7c8ea8]">{name}{value === null && <span className="ml-1 text-[#bac4d2]">Optional</span>}{multiline ? <textarea value={text} rows={Math.min(10, Math.max(3, Math.ceil(text.length / 150)))} onChange={event => edit(path, event.target.value)} className={`${input} mt-2 resize-y leading-relaxed`} /> : <input value={text} onChange={event => edit(path, event.target.value)} className={`${input} mt-2`} />}</label>
}

function ImageField({ value, name, onChange, onUpload }: { value: string; name: string; onChange: (value: string) => void; onUpload: (delta: number) => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function upload(file?: File) {
    if (!file || busy) return
    if (file.size > 5 * 1024 * 1024) { setError('Choose an image smaller than 5 MB.'); return }
    setBusy(true); setError(''); onUpload(1)
    try {
      const data = new FormData(); data.set('image', file)
      const response = await fetch('/api/admin/media', { method: 'POST', body: data })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Unable to upload this image.')
      onChange(result.url)
    } catch (error) { setError(error instanceof Error ? error.message : 'Upload failed.') }
    finally { setBusy(false); onUpload(-1) }
  }
  return <div className="rounded-xl border border-[#e3eaf4] bg-[#fbfcff] p-4"><p className="text-xs font-semibold text-[#687d9b]">{name}</p><div className="mt-3 flex flex-col items-start gap-4 sm:flex-row"><div className="grid h-24 w-32 shrink-0 place-items-center overflow-hidden rounded-xl border border-[#e4eaf4] bg-white">{value ? <img key={value} src={value} alt={`${name} preview`} className="max-h-full w-full object-contain" /> : <ImagePlus size={24} className="text-[#bcc9dd]" />}</div><div className="w-full min-w-0"><input aria-label={`${name} URL`} value={value} onChange={event => onChange(event.target.value)} placeholder="Image URL or upload a file" className={input} /><label className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#e1e7f2] bg-white px-3 py-2 text-xs font-medium text-[#8c9fbd]">{busy ? <LoaderCircle size={14} className="animate-spin" /> : <Upload size={14} />}{busy ? 'Uploading…' : 'Upload image'}<input type="file" aria-label={`Upload ${name}`} accept="image/png,image/jpeg,image/webp,image/gif" className="sr-only" disabled={busy} onChange={event => { void upload(event.target.files?.[0]); event.currentTarget.value = '' }} /></label><p className="mt-2 text-[10px] text-[#acb8cb]">PNG, JPEG, WebP, or GIF · Maximum 5 MB</p>{error && <p role="alert" className="mt-2 text-xs text-rose-600">{error}</p>}</div></div></div>
}
