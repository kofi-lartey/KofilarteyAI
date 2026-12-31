import { useEffect, useMemo, useState } from 'react';
import { ArrowUp, Check, History, Sparkles, X, XCircle } from 'lucide-react';

const ACTION_LOG_KEY = 'kl_ai_action_log_v1';
function loadLog(){ try { const r=localStorage.getItem(ACTION_LOG_KEY); const v=r?JSON.parse(r):[]; return Array.isArray(v)?v:[]; } catch { return []; } }
function saveLog(v){ localStorage.setItem(ACTION_LOG_KEY, JSON.stringify(v)); }

export default function AiAssistantPanel({
  selectedBlock,
  messages,
  draft,
  onDraftChange,
  onSend,
  onClose,
  pendingChange,
  onConfirm,
  onCancel,
}) {
  const [tab, setTab] = useState('chat');
  const [log, setLog] = useState(() => loadLog());
  useEffect(() => { const sync=()=>setLog(loadLog()); window.addEventListener('kl:ai-log-updated', sync); window.addEventListener('storage', sync); return ()=>{window.removeEventListener('kl:ai-log-updated', sync); window.removeEventListener('storage', sync);} ; }, []);
  const pending = useMemo(() => log.filter((i) => i.status === 'pending'), [log]);
  const updateStatus = (id, status) => { const next = loadLog().map((i)=>i.id===id?{...i,status,resolvedAt:new Date().toISOString()}:i); saveLog(next); setLog(next); window.dispatchEvent(new CustomEvent('kl:ai-log-updated')); };
  const approve = (item) => { if (item?.action?.type === 'price' && typeof window.__klApplyAiPrice === 'function') window.__klApplyAiPrice(item.action); updateStatus(item.id,'approved'); };
  const reject = (id) => updateStatus(id,'rejected');
  return (
    <aside className="w-full xl:w-[360px] shrink-0 bg-surface-container-lowest border-l border-outline-variant/60 flex flex-col min-h-0 h-full overflow-hidden">
      <header className="px-5 py-4 border-b border-outline-variant/50 flex items-center justify-between gap-3 shrink-0 bg-surface-container-lowest">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary/15 to-coral-tint text-primary inline-flex items-center justify-center shrink-0">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="font-title text-title-md text-on-surface">AI assistant</h2>
            <p className="font-body text-label-sm text-on-surface-variant truncate">Edit your store with prompts</p>
          </div>
        </div>
        <button type="button" aria-label="Close AI assistant" onClick={onClose} className="w-9 h-9 rounded-full border border-outline-variant/70 hover:bg-surface-container-low inline-flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors shrink-0">
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </header>

      <div className="px-5 pt-4 border-b border-outline-variant/40 flex items-center gap-2">
        <button type="button" onClick={()=>setTab('chat')} className={`rounded-full px-3 py-1.5 font-label text-label-sm border ${tab==='chat'?'bg-primary text-on-primary border-primary':'bg-surface-container-lowest border-outline-variant text-on-surface-variant'}`}>Chat</button>
        <button type="button" onClick={()=>setTab('log')} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-label text-label-sm border ${tab==='log'?'bg-primary text-on-primary border-primary':'bg-surface-container-lowest border-outline-variant text-on-surface-variant'}`}><History className="h-3.5 w-3.5" aria-hidden="true" />Action log {pending.length ? <span className={`ml-0.5 rounded-full px-1.5 py-0.5 text-[10px] ${tab==='log'?'bg-white/20 text-white':'bg-primary-tint text-primary'}`}>{pending.length}</span> : null}</button>
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto p-5 flex flex-col gap-4">
        <div className="rounded-2xl border border-outline-variant/60 bg-surface-container-low/40 px-4 py-3.5">
          <span className="font-label text-[11px] uppercase tracking-[0.08em] text-on-surface-variant">Selected block</span>
          {selectedBlock ? (
            <>
              <p className="font-title text-title-md text-on-surface mt-1.5">{selectedBlock.title}</p>
              <p className="font-body text-body-sm text-on-surface-variant mt-0.5">{selectedBlock.subtitle}</p>
            </>
          ) : (
            <p className="font-body text-body-sm text-on-surface-variant mt-1.5">Select a product block to ask the AI assistant to edit it.</p>
          )}
        </div>

        {tab === 'log' ? (
          <div className="flex flex-col gap-3">
            <div className="rounded-2xl border border-outline-variant/60 bg-surface-container-low/40 px-4 py-3.5">
              <p className="font-title text-title-md text-on-surface">Action log & approvals</p>
              <p className="font-body text-body-sm text-on-surface-variant mt-1">Review AI-suggested changes. Nothing is applied until you approve.</p>
            </div>
            {log.length === 0 ? <p className="font-body text-body-sm text-on-surface-variant">No AI actions yet.</p> : log.map((item) => (
              <div key={item.id} className="rounded-2xl border border-outline-variant/60 bg-surface-container-lowest p-4 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-title text-title-md text-on-surface">{item.title}</p>
                    <p className="font-body text-label-sm text-on-surface-variant mt-0.5">{item.detail}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 font-label text-[11px] ${item.status==='approved'?'bg-primary-tint text-on-primary-tint':item.status==='rejected'?'bg-surface-container text-on-surface-variant':'bg-amber-50 text-amber-700 ring-1 ring-amber-200'}`}>{item.status}</span>
                </div>
                {item.status === 'pending' ? (
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => approve(item)} className="inline-flex items-center gap-1.5 rounded-full bg-primary text-on-primary px-3 py-2 font-label text-label-sm"><Check className="h-3.5 w-3.5" aria-hidden="true" />Approve</button>
                    <button type="button" onClick={() => reject(item.id)} className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant px-3 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low"><XCircle className="h-3.5 w-3.5" aria-hidden="true" />Reject</button>
                  </div>
                ) : <p className="font-body text-[11px] text-on-surface-variant">{item.resolvedAt ? new Date(item.resolvedAt).toLocaleString() : ''}</p>}
              </div>
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-outline-variant/70 bg-surface-container-low/20 px-4 py-5">
            <p className="font-title text-title-md text-on-surface">Try a quick edit</p>
            <p className="font-body text-body-sm text-on-surface-variant mt-1.5 leading-6">Select a block, then ask for a change like “cut the price to GHS19” or “make this feel more premium”.</p>
          </div>
        ) : null}

        {messages.map((msg) => (
          msg.role === 'user' ? (
            <div key={msg.id} className="flex flex-col gap-1.5 items-end self-end max-w-[88%]">
              <span className="font-label text-label-sm text-on-surface-variant">You</span>
              <div className="rounded-2xl rounded-br-md bg-primary text-on-primary px-4 py-3 font-body text-body-sm leading-6 shadow-sm">{msg.text}</div>
            </div>
          ) : (
            <div key={msg.id} className="flex flex-col gap-1.5 max-w-[92%]">
              <span className="font-label text-label-sm text-on-surface-variant">kofiLartey AI</span>
              <div className="rounded-2xl rounded-bl-md bg-surface-container-low border border-outline-variant/50 px-4 py-3 font-body text-body-sm text-on-surface leading-6">{msg.text}</div>
            </div>
          )
        ))}

        {pendingChange ? (
          <div className="rounded-2xl border border-primary/15 bg-primary-tint/20 p-4 flex flex-col gap-3">
            <p className="font-label text-label-sm text-primary uppercase tracking-wide">Suggested change</p>
            <div className="rounded-xl bg-surface-container-lowest border border-outline-variant/60 overflow-hidden">
              <div className="flex items-center justify-between gap-4 px-4 py-3 border-b border-outline-variant/50">
                <span className="font-body text-body-sm text-on-surface-variant">Before</span>
                <span className="font-body text-body-sm text-on-surface-variant line-through tabular-nums">{pendingChange.before}</span>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="font-body text-body-sm text-on-surface">After</span>
                  {pendingChange.note ? <span className="rounded-full bg-primary-tint text-primary px-2 py-0.5 font-label text-label-sm tabular-nums">{pendingChange.note}</span> : null}
                </div>
                <span className="font-headline text-title-lg text-primary tabular-nums">{pendingChange.after}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button type="button" onClick={onCancel} className="inline-flex items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface px-4 py-2.5 font-label text-label-md hover:bg-surface-container-low transition-colors">
                Cancel
              </button>
              <button type="button" onClick={onConfirm} className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-4 py-2.5 font-label text-label-md hover:bg-primary-container transition-colors shadow-sm">
                Apply change
              </button>
            </div>
          </div>
        ) : null}
      </div>

      <div className="p-4 border-t border-outline-variant/50 bg-surface-container-lowest shrink-0">
        <form className="flex items-center gap-2 rounded-2xl border border-outline-variant bg-surface-container-low/30 px-3 py-2 focus-within:border-primary/40 focus-within:bg-surface-container-lowest transition-colors" onSubmit={(e) => { e.preventDefault(); onSend(); }}>
          <input
            type="text"
            value={draft}
            onChange={(e) => onDraftChange(e.target.value)}
            placeholder={selectedBlock ? `Ask AI to edit ${selectedBlock.title}...` : 'Select a block, then ask AI...'}
            className="w-full min-w-0 border-0 bg-transparent px-1 py-1.5 font-body text-body-sm text-on-surface placeholder:text-on-surface-variant/60 focus:ring-0 outline-none"
          />
          <button type="submit" aria-label="Send message" className="w-9 h-9 rounded-xl bg-primary text-on-primary inline-flex items-center justify-center shrink-0 hover:bg-primary-container transition-colors shadow-sm">
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
        <p className="font-body text-[11px] text-on-surface-variant/70 mt-2 px-1">AI can make mistakes. Review changes before publishing.</p>
      </div>
    </aside>
  );
}
