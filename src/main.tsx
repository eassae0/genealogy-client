import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent, PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { cardWidth, directRelations, layoutTree, loadGenealogy, relationError, saveGenealogy } from './genealogy';
import { fetchGenealogy, loadServerUrl, normalizeServerUrl, saveServerUrl, writeCharacter, writeRelation } from './serverApi';
import type { Character, Relation } from './genealogy';
import './styles.css';

const icons = {
  orbit: 'M17.8 6.1a7.3 7.3 0 0 1-9.2 11.3M6.2 17.9A7.3 7.3 0 0 1 15.4 6.6M3 18.4c1.1 1.9 6.5.7 11.8-2.5 5.4-3.2 8.9-7.2 7.8-9.1-1.1-1.9-6.4-.7-11.8 2.5-5.3 3.2-8.9 7.2-7.8 9.1Z',
  search: 'M15.8 15.8 21 21M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  close: 'm6 6 12 12M18 6 6 18',
  fit: 'M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4',
  edit: 'm4 16-.7 4.7 4.7-.7L20 8l-4-4L4 16Zm9.9-9.9 4 4',
  link: 'M10 13a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.7-5.7l-1.7 1.7m2.4 4.6a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.7 5.7l1.7-1.7',
  up: 'M12 6v12m-5-7 5-5 5 5',
  down: 'M12 18V6m-5 7 5 5 5-5',
  chevron: 'm9 5 7 7-7 7',
};

function Icon({ name, size = 18 }: { name: keyof typeof icons; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={icons[name]} />
  </svg>;
}

function Portrait({ index, className = '' }: { index: number; className?: string }) {
  const tile = (index - 6) % 15;
  const style = index >= 6 ? {
    backgroundImage: `url(./family-${index < 21 ? 1 : 2}.png)`,
    backgroundSize: '500% 300%',
    backgroundPosition: `${(tile % 5) * 25}% ${Math.floor(tile / 5) * 50}%`,
  } : { backgroundPosition: `${(index % 3) * 50}% ${index >= 3 ? 100 : 0}%` };
  return <div className={`portrait ${className}`} aria-hidden="true"><div style={style} /></div>;
}

function Modal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  return <dialog ref={dialog} onClose={onClose} aria-labelledby="dialog-title">
    <div className="dialog-heading">
      <h2 id="dialog-title">{title}</h2>
      <button className="icon-button" type="button" aria-label="Закрыть окно" onClick={onClose}><Icon name="close" /></button>
    </div>
    {children}
  </dialog>;
}

type DialogState = 'new' | 'edit' | 'connection' | null;
type LinkMode = { parentId: string | null; error: string };

type TreeCanvasProps = {
  tree: ReturnType<typeof layoutTree>;
  selectedId: string | null;
  matches: Set<string> | null;
  linkMode: LinkMode | null;
  drawnRelation: Relation | null;
  onSelect: (id: string) => void;
};

function TreeCanvas({ tree, selectedId, matches, linkMode, drawnRelation, onSelect }: TreeCanvasProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const start = useRef<{ pointer: number; x: number; y: number; moved: boolean } | null>(null);
  const blockClick = useRef(false);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [camera, setCamera] = useState({ x: 0, y: 0, zoom: 1 });
  const [panning, setPanning] = useState(false);
  const panelSpace = selectedId && size.width > 840 ? (size.width > 1130 ? 368 : 324) : 0;
  const shift = panelSpace ? -panelSpace / 2 : selectedId ? -size.width * .08 : 0;
  const fit = Math.max(.05, Math.min(1.3, (size.width - panelSpace - 32) / tree.width, (size.height - 39) / tree.height));
  const isDrawn = ({ parent, child }: Relation) => drawnRelation?.parent === parent && drawnRelation.child === child;
  const connections = drawnRelation
    ? [...tree.connectors.filter((edge) => !isDrawn(edge)), ...tree.connectors.filter(isDrawn)]
    : tree.connectors;

  useEffect(() => {
    const target = viewport.current!;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const target = viewport.current!;
    function wheel(event: WheelEvent) {
      event.preventDefault();
      const rect = target.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2 - shift;
      const y = event.clientY - rect.top - rect.height / 2;
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : 1);
      setCamera((current) => {
        const zoom = Math.min(6, Math.max(.45, current.zoom * Math.exp(-delta * .0016)));
        const ratio = zoom / current.zoom;
        return { x: x - (x - current.x) * ratio, y: y - (y - current.y) * ratio, zoom };
      });
    }
    target.addEventListener('wheel', wheel, { passive: false });
    return () => target.removeEventListener('wheel', wheel);
  }, [shift]);

  function pointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    blockClick.current = false;
    start.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
  }

  function pointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = start.current;
    if (!drag || drag.pointer !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    if (!drag.moved) {
      drag.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setPanning(true);
    }
    drag.x = event.clientX;
    drag.y = event.clientY;
    setCamera((current) => ({ ...current, x: current.x + dx, y: current.y + dy }));
  }

  function pointerEnd(event: ReactPointerEvent<HTMLDivElement>) {
    if (start.current?.pointer !== event.pointerId) return;
    blockClick.current = start.current.moved;
    start.current = null;
    setPanning(false);
  }

  function zoomBy(multiplier: number) {
    setCamera((current) => ({ ...current, zoom: Math.min(6, Math.max(.45, current.zoom * multiplier)) }));
  }

  return <>
    <div className={`tree-viewport ${panning ? 'panning' : ''}`} ref={viewport}
      onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerEnd} onPointerCancel={pointerEnd}
      onPointerLeave={(event) => { if (!start.current?.moved) pointerEnd(event); }}
      onClickCapture={(event) => {
        if (event.detail && blockClick.current) { event.stopPropagation(); blockClick.current = false; }
      }}>
      <div className="tree-anchoring" style={{ transform: `translateX(${shift}px)` }}>
        <div className="graph" style={{ fontSize: Math.min(23, Math.max(16, 12 / (fit * camera.zoom))), width: tree.width, height: tree.height,
          transform: `translate(${camera.x}px, ${camera.y}px) scale(${fit * camera.zoom}) translate(-50%, -50%)` }}>
          <svg viewBox={`0 0 ${tree.width} ${tree.height}`} aria-hidden="true" className="edges">
            {connections.map(({ path, head, parent, child }) => {
              const drawing = isDrawn({ parent, child });
              const active = parent === selectedId || child === selectedId;
              return <g key={`${parent}/${child}`} className={drawing ? 'drawing-edge' : active ? 'active-edge' : undefined}>
                <path d={path} className="edge-clearance" pathLength="1" />
                <path d={path} className="edge-line" pathLength="1" />
                <path d={head} className="edge-head" />
              </g>;
            })}
          </svg>
          {tree.nodes.map(({ character, x, y }) => {
            const picked = character.id === selectedId || character.id === linkMode?.parentId;
            const muted = matches && !matches.has(character.id);
            const relative = selectedId && tree.connectors.some(({ parent, child }) =>
              (parent === selectedId && child === character.id) || (child === selectedId && parent === character.id));
            return <button key={character.id} type="button" aria-pressed={picked}
              className={`node ${picked ? 'selected' : relative ? 'relative' : ''} ${muted ? 'muted' : ''}`}
              style={{ left: x - cardWidth / 2, top: y }} onClick={() => onSelect(character.id)}>
              <Portrait index={character.portrait} />
              <span>{character.name}</span>
            </button>;
          })}
        </div>
      </div>
    </div>
    <div className="graph-zoom" aria-label="Масштаб дерева">
      <button type="button" className="icon-button" aria-label="Уменьшить" onClick={() => zoomBy(1 / 1.2)} disabled={camera.zoom <= .45}><Icon name="minus" size={17} /></button>
      <output>{Math.round(camera.zoom * 100)}%</output>
      <button type="button" className="icon-button" aria-label="Увеличить" onClick={() => zoomBy(1.2)} disabled={camera.zoom >= 6}><Icon name="plus" size={17} /></button>
      <button type="button" className="icon-button" aria-label="Вернуть дерево в центр" onClick={() => setCamera({ x: 0, y: 0, zoom: 1 })}><Icon name="fit" size={17} /></button>
    </div>
  </>;
}

function App() {
  const [serverUrl, setServerUrl] = useState(loadServerUrl);
  const [ready, setReady] = useState(!serverUrl);
  const [busy, setBusy] = useState(Boolean(serverUrl));
  const initialServer = useRef(serverUrl);
  const [data, setData] = useState(() => serverUrl ? { characters: [], relations: [] } : loadGenealogy());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [displayedId, setDisplayedId] = useState<string | null>(null);
  const [panelVisible, setPanelVisible] = useState(false);
  const [linkMode, setLinkMode] = useState<LinkMode | null>(null);
  const [drawnRelation, setDrawnRelation] = useState<Relation | null>(null);
  const [dialog, setDialog] = useState<DialogState>(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const tree = useMemo(() => layoutTree(data), [data]);
  const selected = data.characters.find(({ id }) => id === selectedId);
  const displayed = data.characters.find(({ id }) => id === displayedId);
  const queryText = query.trim().toLocaleLowerCase('ru');
  const matches = data.characters.filter(({ name, species }) =>
    `${name} ${species}`.toLocaleLowerCase('ru').includes(queryText));
  const parents = data.characters.filter(({ id }) =>
    data.relations.some(({ parent, child }) => parent === id && child === displayedId));
  const children = data.characters.filter(({ id }) =>
    data.relations.some(({ parent, child }) => child === id && parent === displayedId));

  useEffect(() => { if (!serverUrl) saveGenealogy(data); }, [data, serverUrl]);
  useEffect(() => {
    const url = initialServer.current;
    if (!url) return;
    let canceled = false;
    fetchGenealogy(url).then((tree) => {
      if (canceled) return;
      setData(tree);
      setReady(true);
    }).catch((failure: Error) => {
      if (canceled) return;
      setError(failure.message);
      setDialog('connection');
    }).finally(() => {
      if (!canceled) setBusy(false);
    });
    return () => { canceled = true; };
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(''), 2800);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    if (selectedId === displayedId) {
      if (!selectedId) return;
      let frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => setPanelVisible(true));
      });
      return () => cancelAnimationFrame(frame);
    }
    setPanelVisible(false);
    const wait = displayedId && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 175 : 0;
    const swap = window.setTimeout(() => setDisplayedId(selectedId), wait);
    return () => window.clearTimeout(swap);
  }, [selectedId, displayedId]);

  useEffect(() => {
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || dialog || searchOpen || event.defaultPrevented) return;
      if (linkMode) setLinkMode(null);
      else setSelectedId(null);
    }
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [dialog, linkMode, searchOpen]);

  function select(id: string) {
    if (linkMode) pickForLink(id);
    else setSelectedId(id);
  }

  function openDialog(next: DialogState) {
    if (busy) return;
    setSearchOpen(false);
    setLinkMode(null);
    setError('');
    setDialog(next);
  }

  async function connect(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const value = String(new FormData(event.currentTarget).get('serverUrl') ?? '');
    setError('');
    setBusy(true);
    try {
      const url = normalizeServerUrl(value);
      const tree = await fetchGenealogy(url);
      saveServerUrl(url);
      setServerUrl(url);
      setData(tree);
      setSelectedId(null);
      setDrawnRelation(null);
      setReady(true);
      setDialog(null);
      setNotice('Подключено к серверу');
    } catch (failure) {
      setError((failure as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function saveCharacter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !ready) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get('name') ?? '').trim();
    if (!name) {
      setError('Укажите имя персонажа.');
      return;
    }
    const existing = dialog === 'edit' ? selected : undefined;
    const fields = {
      name,
      species: String(form.get('species') ?? '').trim(),
      description: String(form.get('description') ?? '').trim(),
      portrait: existing?.portrait ?? 5,
    };
    setError('');
    setBusy(true);
    try {
      const character = serverUrl
        ? await writeCharacter(serverUrl, fields, existing?.id)
        : { id: existing?.id ?? crypto.randomUUID(), ...fields };
      setData((current) => ({
        ...current,
        characters: existing
          ? current.characters.map((item) => item.id === existing.id ? character : item)
          : [...current.characters, character],
      }));
      setDialog(null);
      setSelectedId(character.id);
      setNotice(existing ? 'Карточка обновлена' : 'Персонаж добавлен');
    } catch (failure) {
      setError((failure as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function startLink() {
    setQuery('');
    setSearchOpen(false);
    setSelectedId(null);
    setLinkMode({ parentId: null, error: '' });
  }

  async function pickForLink(id: string) {
    if (busy || !ready) return;
    if (!linkMode?.parentId) {
      setLinkMode({ parentId: id, error: '' });
      return;
    }
    const relation = { parent: linkMode.parentId, child: id };
    const issue = relationError(relation, data.relations);
    if (issue) {
      setLinkMode({ ...linkMode, error: issue });
      return;
    }
    setBusy(true);
    try {
      const result = serverUrl ? await writeRelation(serverUrl, relation) : null;
      setData((current) => ({
        ...current,
        relations: result
          ? [...current.relations.filter((edge) => !result.removedRelations.some(
              (removed) => removed.parent === edge.parent && removed.child === edge.child)), result.relation]
          : directRelations([...current.relations, relation]),
      }));
      setDrawnRelation(relation);
      setLinkMode(null);
      setNotice('Родственная связь добавлена');
    } catch (failure) {
      setLinkMode((current) => current && { ...current, error: (failure as Error).message });
    } finally {
      setBusy(false);
    }
  }

  function renderFamily(title: string, relatives: Character[], icon: 'up' | 'down') {
    return <div className="family-row">
      <span className="family-icon"><Icon name={icon} size={17} /></span>
      <div className="family-value">
        <span>{title}</span>
        {relatives.length ? <div className="relative-links">
          {relatives.map(({ id, name }) => <button type="button" key={id} onClick={() => select(id)}>
            {name}<Icon name="chevron" size={13} />
          </button>)}
        </div> : <small>Связи пока нет</small>}
      </div>
    </div>;
  }

  return <>
    <header className="top-bar">
      <div className="brand"><span className="brand-icon"><Icon name="orbit" size={28} /></span><span>Космический<br className="brand-break" /> зоопарк</span></div>
      <div className="search-area">
        <form className="search" role="search" onSubmit={(event) => {
          event.preventDefault();
          if (queryText && matches[0]) {
            select(matches[0].id);
            setSearchOpen(false);
          }
        }}>
          <Icon name="search" />
          <input type="search" aria-label="Найти персонажа" placeholder="Поиск по имени или виду" value={query} onFocus={() => setSearchOpen(true)}
            onChange={(event) => { setQuery(event.target.value); setSearchOpen(true); }}
            onKeyDown={(event) => { if (event.key === 'Escape') setSearchOpen(false); }} />
        </form>
        {searchOpen && queryText && <div className="search-results" aria-label="Результаты поиска">
          {matches.length ? matches.map((character) => <button key={character.id} type="button" onClick={() => {
            select(character.id);
            setSearchOpen(false);
          }}>
            <Portrait index={character.portrait} />
            <span><strong>{character.name}</strong><small>{character.species}</small></span>
            <Icon name="chevron" size={14} />
          </button>) : <p>Персонажи не найдены</p>}
        </div>}
      </div>
      <div className="top-actions">
        <button type="button" className="button connection" disabled={busy} onClick={() => openDialog('connection')}>
          <span className={serverUrl && ready ? "online" : undefined} />{serverUrl && ready ? 'Сервер' : 'Подключение'}
        </button>
        <button type="button" className="button outline link-button" aria-pressed={!!linkMode}
          aria-label="Связать персонажей" disabled={busy || !ready || data.characters.length < 2} onClick={() => linkMode ? setLinkMode(null) : startLink()}>
          <Icon name="link" /><span>Связать</span>
        </button>
        <button type="button" className="button primary" disabled={busy || !ready} onClick={() => openDialog('new')}><Icon name="plus" />Персонаж</button>
      </div>
    </header>

    <main className="workspace" onClick={() => { if (searchOpen) setSearchOpen(false); }}>
      <section className="tree-region" aria-label="Родословная">
        <div className="page-heading" hidden={!!linkMode || !!selectedId}>
          <p>Семья с Туманной гряды</p>
          <h1>Родословная</h1>
          <dl>
            <div><dt>Персонажи</dt><dd>{data.characters.length}</dd></div>
            <div><dt>Поколения</dt><dd>{new Set(tree.nodes.map(node => node.y)).size}</dd></div>
          </dl>
        </div>
        <TreeCanvas tree={tree} selectedId={selectedId} linkMode={linkMode} drawnRelation={drawnRelation}
          matches={queryText ? new Set(matches.map(({ id }) => id)) : null} onSelect={select} />
        {linkMode && <div className="link-guide">
          <Icon name="link" />
          <div aria-live="polite">
            <strong>{linkMode.parentId ? 'Теперь выбери ребёнка' : 'Выбери родителя'}</strong>
            {linkMode.parentId && <small>Родитель — {data.characters.find(({ id }) => id === linkMode.parentId)?.name}</small>}
            {linkMode.error && <small className="form-error" role="alert">{linkMode.error}</small>}
          </div>
          <button type="button" className="icon-button" aria-label="Отменить добавление связи" onClick={() => setLinkMode(null)}><Icon name="close" /></button>
        </div>}
      </section>

      {displayed && <aside className={`profile ${panelVisible ? 'profile-open' : ''}`}
        aria-hidden={!panelVisible} inert={!panelVisible} aria-label={`Карточка персонажа ${displayed.name}`}>
        <button type="button" className="icon-button profile-close" aria-label="Закрыть карточку" onClick={() => setSelectedId(null)}><Icon name="close" /></button>
        <Portrait index={displayed.portrait} className="profile-photo" />
        <div className="profile-copy">
          <h2>{displayed.name}</h2>
          {displayed.species && <p className="species">{displayed.species}</p>}
          <p className="description">{displayed.description || 'Описание пока не добавлено.'}</p>
        </div>
        <div className="family">{renderFamily('Родители', parents, 'up')}{renderFamily('Дети', children, 'down')}</div>
        <div className="profile-actions">
          <button type="button" className="button outline" onClick={() => openDialog('edit')}><Icon name="edit" />Редактировать</button>
          <button type="button" className="button soft" onClick={startLink} disabled={data.characters.length < 2}><Icon name="link" />Добавить связь</button>
        </div>
      </aside>}
    </main>

    {(dialog === 'new' || dialog === 'edit') && <Modal title={dialog === 'new' ? 'Новый персонаж' : 'Редактировать карточку'} onClose={() => setDialog(null)}>
      <form className="dialog-form" onSubmit={saveCharacter}>
        <label>Имя<input name="name" maxLength={35} required autoFocus defaultValue={dialog === 'edit' ? selected?.name : ''} /></label>
        <label>Вид<input name="species" maxLength={60} defaultValue={dialog === 'edit' ? selected?.species : ''} /></label>
        <label>Описание<textarea name="description" maxLength={400} rows={4} defaultValue={dialog === 'edit' ? selected?.description : ''} /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="modal-actions"><button type="button" className="button outline" onClick={() => setDialog(null)}>Отмена</button>
          <button type="submit" className="button primary" disabled={busy}>Сохранить</button></div>
      </form>
    </Modal>}

    {dialog === 'connection' && <Modal title="Подключение к серверу" onClose={() => setDialog(null)}>
      <form className="dialog-form" onSubmit={connect}>
        <label>Адрес сервера<input name="serverUrl" type="url" required autoFocus disabled={busy}
          defaultValue={serverUrl || 'http://localhost:3000'} /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="modal-actions">
          <button type="button" className="button outline" disabled={busy} onClick={() => {
            saveServerUrl('');
            setServerUrl('');
            setData(loadGenealogy());
            setSelectedId(null);
            setDrawnRelation(null);
            setReady(true);
            setDialog(null);
          }}>Демо-режим</button>
          <button type="submit" className="button primary" disabled={busy}>{busy ? 'Подключаемся…' : 'Подключиться'}</button>
        </div>
      </form>
    </Modal>}

    <div className={`toast ${notice ? 'visible' : ''}`} role="status">{notice}</div>
  </>;
}

createRoot(document.getElementById('root')!).render(<App />);
