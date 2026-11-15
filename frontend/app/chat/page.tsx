'use client'

import { useEffect, useState } from 'react'
import { chatConfigApi, ChatConfig } from '@/lib/api/chatConfig'
import Icon from '@/components/Icon'
import { PageHead } from '@/components/ui'

type ChatMessage = { role: 'user' | 'assistant'; text: string }

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export default function ChatPage() {
  const [apiUrl, setApiUrl] = useState('')
  const [model, setModel] = useState('claude-sonnet-5-5')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [draft, setDraft] = useState('')
  const [sessionId, setSessionId] = useState<string>()
  const [sending, setSending] = useState(false)
  const [chatReady, setChatReady] = useState(false)
  const [config, setConfig] = useState<ChatConfig | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    chatConfigApi.get().then((saved) => {
      if (saved) {
        setConfig(saved)
        setApiUrl(saved.api_url || '')
        setModel(saved.model)
        setChatReady(saved.is_active)
      }
    }).catch((cause) => setError(cause instanceof Error ? cause.message : 'Failed to load chat configuration'))
      .finally(() => setLoading(false))
  }, [])

  async function sendMessage() {
    const prompt = draft.trim()
    if (!prompt || sending || !chatReady) return
    setDraft('')
    setSending(true)
    setError('')
    setMessages((current) => [...current, { role: 'user', text: prompt }, { role: 'assistant', text: '' }])

    try {
      const response = await fetch(`${API_BASE_URL}/api/chat/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: prompt, session_id: sessionId }),
      })
      if (!response.ok || !response.body) throw new Error(`Chat request failed (${response.status})`)

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let assistantText = ''
      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const events = buffer.split('\n\n')
        buffer = events.pop() || ''
        for (const event of events) {
          const line = event.split('\n').find((part) => part.startsWith('data: '))
          if (!line) continue
          const data = JSON.parse(line.slice(6))
          if (data.type === 'error') throw new Error(data.error)
          if (data.session_id) setSessionId(data.session_id)
          if (data.type === 'text') {
            assistantText += data.text
            setMessages((current) => current.map((item, index) => index === current.length - 1 ? { ...item, text: assistantText } : item))
          }
        }
      }
    } catch (cause) {
      setMessages((current) => current.filter((item, index) => !(index === current.length - 1 && item.role === 'assistant' && !item.text)))
      setError(cause instanceof Error ? cause.message : 'Chat request failed')
    } finally {
      setSending(false)
    }
  }

  async function saveConfig() {
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const saved = await chatConfigApi.save({ api_url: apiUrl.trim() || undefined, model })
      setConfig(saved)
      setChatReady(saved.is_active)
      setNotice('Connection settings saved.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Failed to save chat configuration')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="chat-page">
      <PageHead title="Claude Code Chat" sub="A workspace for talking with your local Claude Code setup." />

      <section className="chat-workspace" aria-label="Chat workspace preview">
        <aside className="chat-sidebar">
          <button type="button" className="btn solid chat-new" disabled>
            <Icon name="plus" size={17} /> New chat
          </button>
          <p className="chat-section-label">WORKSPACE</p>
          <div className="chat-history">
            <div className="chat-history-item active"><Icon name="layers" size={16} /><span>architect</span></div>
          </div>
          <div className="chat-endpoint-card">
            <span className={`chat-status-dot ${chatReady ? 'saved' : ''}`} />
            <div><strong>{chatReady ? 'Settings saved' : loading ? 'Loading settings' : 'Not configured'}</strong><small>{config ? 'CLI bridge not verified' : 'Set an API endpoint to begin'}</small></div>
          </div>
        </aside>

        <div className="chat-main">
          <div className="chat-toolbar">
            <div>
              <strong>{messages.find((item) => item.role === 'user')?.text.slice(0, 48) || 'New conversation'}</strong>
              <span className="chat-preview-tag">{chatReady ? 'WORKSPACE: ARCHITECT' : 'NOT CONNECTED'}</span>
            </div>
            <button type="button" className="chat-icon-button" aria-label="More chat options" disabled>
              <Icon name="dotsH" size={19} />
            </button>
          </div>

          <div className="chat-messages" aria-live="polite">
            {messages.length === 0 ? <div className="chat-empty"><Icon name="sparkle" size={24} /><h2>Ready to work in architect</h2><p>Ask a question or request a code change. The agent can only edit files inside this workspace.</p></div> : null}
            {messages.map((item, index) => (
              <article className={`chat-message ${item.role === 'user' ? 'user-message' : 'assistant-message'}`} key={`${index}-${item.role}`}>
                <span className={`chat-avatar ${item.role === 'user' ? 'user-avatar' : 'assistant-avatar'}`}>{item.role === 'user' ? 'Y' : <Icon name="sparkle" size={18} />}</span>
                <div><small>{item.role === 'user' ? 'You' : 'Claude Agent'}</small><p>{item.text || (sending && index === messages.length - 1 ? 'Thinking…' : '')}</p></div>
              </article>
            ))}
          </div>

          <div className="chat-compose-wrap">
            <div className="chat-connection-notice"><Icon name="info" size={15} /> {chatReady ? 'Agent SDK is restricted to the architect folder.' : 'Save connection settings to enable chat.'}</div>
            <div className="chat-compose">
              <textarea aria-label="Message Claude" placeholder={config ? 'Ask Claude to inspect or edit files in architect…' : 'Connect an endpoint to start chatting…'} value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void sendMessage() } }} disabled={!chatReady || sending} />
              <div className="chat-compose-footer">
                <span><Icon name="lock" size={15} /> architect only</span>
                <button type="button" className="chat-send" aria-label="Send message" onClick={() => void sendMessage()} disabled={!chatReady || sending || !draft.trim()}><Icon name="arrowUp" size={18} /></button>
              </div>
            </div>
            <p className="chat-disclaimer">Edits are limited to architect. Review changes before using them.</p>
          </div>
        </div>

        <aside className="chat-settings">
          <div className="chat-settings-head"><span className="chat-settings-icon"><Icon name="sliders" size={18} /></span><div><strong>Connection</strong><small>Configure Agent SDK</small></div></div>
          <label className="chat-field-label" htmlFor="chat-api-url">API URL</label>
          <input id="chat-api-url" className="chat-config-input" value={apiUrl} onChange={(event) => setApiUrl(event.target.value)} placeholder="Default Claude authentication" spellCheck={false} />
          <p className="chat-field-hint">Optional gateway base URL. Leave blank to use ANTHROPIC_API_KEY from backend environment.</p>
          <label className="chat-field-label" htmlFor="chat-model">Model</label>
          <input
            id="chat-model"
            className="chat-config-input"
            value={model}
            onChange={(event) => setModel(event.target.value)}
            placeholder="e.g. claude-sonnet-5-5"
            maxLength={100}
            required
          />
          <p className="chat-field-hint">Enter the model ID supported by your CLI bridge.</p>
          <div className="chat-settings-divider" />
          <button type="button" className="btn solid chat-connect" onClick={saveConfig} disabled={saving || loading}>
            {saving ? 'Saving…' : config ? 'Save settings' : 'Connect'} <Icon name="arrowRight" size={16} />
          </button>
          {error ? <p className="chat-connect-hint chat-error" role="alert">{error}</p> : null}
          {notice ? <p className="chat-connect-hint chat-success" role="status">{notice}</p> : null}
          {!error && !notice ? <p className="chat-connect-hint">Saves shared settings and selects the model for the agent workspace.</p> : null}
        </aside>
      </section>
    </div>
  )
}
