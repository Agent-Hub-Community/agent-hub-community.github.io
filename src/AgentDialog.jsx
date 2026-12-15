import { useEffect, useRef, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { SKILL_SOURCE } from './site-map';

export default function AgentDialog({ dialog, text }) {
  const body = useRef(null);
  const [status, setStatus] = useState('copy');
  const prompt = text.prompt.replace('{skill}', SKILL_SOURCE);

  useEffect(() => {
    if (status !== 'copied') return;
    const timer = setTimeout(() => setStatus('copy'), 2400);
    return () => clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setStatus('copied');
    } catch {
      const range = document.createRange();
      range.selectNodeContents(body.current);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      setStatus('selected');
    }
  }

  return <dialog ref={dialog} id="agent-dialog" aria-labelledby="agent-title" aria-describedby="agent-prompt"
    onClose={() => setStatus('copy')} onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}>
    <div className="agent-panel">
      <h2 id="agent-title">{text.title}</h2>
      <button type="button" aria-label={text.close} onClick={() => dialog.current.close()}><X size={18}/></button>
      <p ref={body} id="agent-prompt">{prompt}</p>
      <button type="button" className="agent-copy" onClick={copy} aria-live="polite">
        {status === 'copied' ? <Check size={16}/> : <Copy size={16}/>}{text[status]}
      </button>
    </div>
  </dialog>;
}
