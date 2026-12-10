'use client'

import { useEffect, useRef, useState } from 'react'
import Icon from '@/components/Icon'
import { Persona } from '@/components/Brand'
import { PageHead, Segmented } from '@/components/ui'
import { useApp } from '@/components/providers/AppProvider'
import { clock } from '@/lib/format'
import { AUTO_REPLIES } from '@/data/seed'

export default function Messages() {
  const { conversations, setConversations, params } = useApp()
  const [activeId, setActiveId] = useState(params.chat ?? conversations[0].id)
  const [filter, setFilter] = useState('All')
  const [q, setQ] = useState('')
  const [draft, setDraft] = useState('')
  const [typing, setTyping] = useState(null)
  const thread = useRef<HTMLDivElement | null>(null)
  const timers = useRef<number[]>([])

  const active = conversations.find((c) => c.id === activeId) ?? conversations[0]

  useEffect(() => {
    const list = timers.current
    return () => list.forEach((t) => window.clearTimeout(t))
  }, [])

  useEffect(() => {
    const el = thread.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [active.messages.length, typing, activeId])

  const open = (id: string) => {
    setActiveId(id)
    setConversations((list: any) => list.map((c: any) => (c.id === id ? { ...c, unread: 0 } : c)))
  }

  const send = (e: any) => {
    e.preventDefault()
    const text = draft.trim()
    if (!text) return
    const id = active.id
    const now = clock(new Date())
    setConversations((list: any) => list.map((c: any) => (c.id === id ? { ...c, messages: [...c.messages, { from: 'me', text, time: now }] } : c)))
    setDraft('')
    const replyIndex = Date.now() % AUTO_REPLIES.length
    timers.current.push(
      window.setTimeout(() => setTyping(id), 500),
      window.setTimeout(() => {
        setTyping(null)
        const reply = AUTO_REPLIES[replyIndex]
        setConversations((list) =>
          list.map((c) => (c.id === id ? { ...c, messages: [...c.messages, { from: 'them', text: reply, time: clock(new Date()) }] } : c)),
        )
      }, 2100),
    )
  }

  const list = conversations
    .filter((c) => filter === 'All' || c.unread > 0)
    .filter((c) => !q.trim() || c.name.toLowerCase().includes(q.trim().toLowerCase()))

  return (
    <>
      <PageHead title="Messages" sub="Talk to your bank, your team and the people you pay." />

      <section className="card messenger" style={{ '--d': '0ms' } as React.CSSProperties}>
        <aside className="convo-pane">
          <div className="convo-tools rv" style={{ '--i': 0 } as React.CSSProperties}>
            <label className="search-box">
              <Icon name="search" size={18} />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search chats" aria-label="Search chats" />
            </label>
            <Segmented items={['All', 'Unread']} value={filter} onChange={setFilter} size="sm" />
          </div>
          <div className="convo-list">
            {list.map((c, i) => {
              const last = c.messages[c.messages.length - 1]
              return (
                <button key={c.id} type="button" className={`convo rv ${c.id === active.id ? 'on' : ''}`} style={{ '--i': i + 1 } as React.CSSProperties} onClick={() => open(c.id)}>
                  <span className="convo-av">
                    <Persona name={c.name} hue={c.hue} brand={c.brand} size={44} />
                    {c.online ? <i className="online" /> : null}
                  </span>
                  <span className="convo-txt">
                    <strong>{c.name}</strong>
                    <small>
                      {typing === c.id ? <em className="typing-txt">typing…</em> : `${last.from === 'me' ? 'You: ' : ''}${last.text}`}
                    </small>
                  </span>
                  <span className="convo-meta">
                    <small>{last.time}</small>
                    {c.unread && c.id !== active.id ? <b>{c.unread}</b> : null}
                  </span>
                </button>
              )
            })}
            {list.length === 0 ? <p className="convo-empty">No chats here.</p> : null}
          </div>
        </aside>

        <div className="thread-pane" key={active.id}>
          <header className="thread-head">
            <Persona name={active.name} hue={active.hue} brand={active.brand} size={42} />
            <div>
              <strong>{active.name}</strong>
              <small className={active.online ? 'on' : ''}>{typing === active.id ? 'typing…' : active.online ? 'Online' : 'Last seen recently'}</small>
            </div>
            <button type="button" className="icon-btn soft" aria-label="Call">
              <Icon name="phone" size={18} />
            </button>
            <button type="button" className="icon-btn soft" aria-label="More">
              <Icon name="dotsV" size={18} stroke={2.6} />
            </button>
          </header>

          <div className="thread" ref={thread}>
            <span className="day-divider">Today</span>
            {active.messages.map((m: any, i: number) => (
              <div key={`${i}-${m.time}`} className={`bubble ${m.from}`} style={{ '--i': i } as React.CSSProperties}>
                <p>{m.text}</p>
                <small>{m.time}</small>
              </div>
            ))}
            {typing === active.id ? (
              <div className="bubble them typing">
                <i />
                <i />
                <i />
              </div>
            ) : null}
          </div>

          <form className="composer" onSubmit={send}>
            <button type="button" className="icon-btn" aria-label="Attach file">
              <Icon name="paperclip" size={19} />
            </button>
            <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={`Message ${active.name}…`} aria-label="Message" />
            <button type="button" className="icon-btn" aria-label="Emoji" onClick={() => setDraft((d) => `${d}🙂`)}>
              <Icon name="smile" size={19} />
            </button>
            <button type="submit" className="send-btn" disabled={!draft.trim()} aria-label="Send">
              <Icon name="send" size={18} />
            </button>
          </form>
        </div>
      </section>
    </>
  )
}
