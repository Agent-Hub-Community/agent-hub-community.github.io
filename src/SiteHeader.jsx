import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import AgentDialog from './AgentDialog';
import BrandWordmark from './BrandWordmark';
import { LanguageSwitch, useHomeLanguage } from './HomeLanguage';
import { useThemePack } from './ThemePack';
import { PRIMARY, sitePath } from './site-map';

export default function SiteHeader({ current = 'home' }) {
  const { copy } = useHomeLanguage();
  const themePack = useThemePack();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const agent = useRef(null);
  const header = useRef(null), menu = useRef(null);
  // The same sections, in the same order, as the newspaper's masthead, plus News and About.
  const navigation = PRIMARY.map((item, index) => [item.id, item.path, copy.nav[index]]);
  const join = sitePath('join');
  const homeHref = current === 'home' ? '#cover' : '/';
  useEffect(() => {
    const desktop = matchMedia('(min-width: 961px)');
    const resize = () => { if (desktop.matches) setOpen(false); };
    const scroll = () => setScrolled(window.scrollY > 30);
    scroll();
    desktop.addEventListener('change', resize);
    window.addEventListener('scroll', scroll, { passive: true });
    return () => { desktop.removeEventListener('change', resize); window.removeEventListener('scroll', scroll); };
  }, []);
  useLayoutEffect(() => {
    if (!open) return;
    const list = header.current?.querySelector('.nav');
    if (list) list.scrollTop = 0;
    list?.querySelector('a')?.focus({ preventScroll: true });
    const dismiss = event => {
      if (event.type === 'keydown' && event.key === 'Escape') { setOpen(false); menu.current?.focus(); }
      if (event.type === 'pointerdown' && !header.current?.contains(event.target)) setOpen(false);
      if (event.type === 'focusin' && !header.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('keydown', dismiss);
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => { document.removeEventListener('keydown', dismiss); document.removeEventListener('pointerdown', dismiss); document.removeEventListener('focusin', dismiss); };
  }, [open]);
  return <header ref={header} className={'site-header module-header is-visible ' + 'cinema-header' + (scrolled ? ' is-scrolled' : '') + (open ? ' menu-open' : '')}>
    <div className="header-inner cinema-wrap">
      <a className="brand" href={homeHref} aria-label={copy.home}><img src="/assets/agenthub-icon.webp" alt="" width="28" height="28"/><BrandWordmark/></a>
      {themePack?.home && <a className="header-theme-pill" href={themePack.home.href} title={themePack.home.summary}><span className="header-theme-dot" aria-hidden="true"/>{themePack.home.badge}</a>}
      <nav id="site-navigation" className={'nav' + (open ? ' is-open' : '')} aria-label={copy.navigation}>
        {navigation.map(([id, href, label]) => <a key={href} href={href} aria-current={id === current ? 'page' : undefined} onClick={() => setOpen(false)}>{label}</a>)}
        <a className="nav-agent" href={sitePath('skill')} aria-haspopup="dialog" aria-controls="agent-dialog" onClick={event => {
          if (!agent.current?.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          if (open) menu.current.focus();
          setOpen(false);
          agent.current.showModal();
        }}>{copy.agent.title}</a>
        <a className="nav-join" href={join} onClick={() => setOpen(false)}>{copy.join}</a>
      </nav>
      <div className="header-actions">
        <a className="header-join" href={join} onClick={() => setOpen(false)}>{copy.join}</a>
        <LanguageSwitch/>
        <button ref={menu} className="menu-toggle" type="button" aria-label={open ? copy.menuClose : copy.menuOpen} aria-controls="site-navigation" aria-expanded={open} onClick={() => setOpen(value => !value)}>{open ? <X size={21}/> : <Menu size={21}/>}</button>
      </div>
    </div>
    <AgentDialog dialog={agent} text={copy.agent}/>
  </header>;
}
