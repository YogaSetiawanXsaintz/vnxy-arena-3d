import { useEffect, useMemo, useRef, useState } from 'react';
import { ELEMENTS, LOBBIES, PETS, trainerExpMax, type LobbyId, type PetId } from '../data';
import { ACHIEVEMENTS, achDone, BIO_MAX, cosOwned, FRAMES, frameOf, howTo, itemOf, KINDS, KIND_IDS, NAME_MAX, nameError, tidy, titleOf, type Frame, type Item, type Kind, type Title } from '../cosmetics';
import { Coin, Gem, Icon } from '../icons';
import { setGuard } from '../leave';
import { sfx } from '../sound';
import { avatarOf, buyCos, favOf, set, useSave, type Save } from '../store';
import { Art, Badge, Btn, fmt, Modal, Side, type Go } from '../ui';
import { Avatar } from './Avatar';
import type { Toast } from './Menus';

type Draft = { name: string; bio: string } & Record<Kind, string>;
const read = (s: Save): Draft => ({ name: s.name, bio: s.bio, avatar: avatarOf(s), frame: s.frame, banner: s.banner, title: s.title, fav: favOf(s) });
export const TitleTag = ({ t }: { t: Title }) => <span className="ttag" style={{ ['--t' as string]: t.color }}><Icon n={t.icon} s={2.6} />{t.name}</span>;

/** Gambar kecil satu pilihan, sesuai jenisnya. */
function Look({ kind, item, avatar }: { kind: Kind; item: Item; avatar: PetId }) {
  if (kind === 'frame') return <Avatar pet={avatar} frame={item as Frame} s={11} />;
  if (kind === 'banner') return <img className="lk-ban" src={`${import.meta.env.BASE_URL}lobby/${item.id}-kecil.webp`} alt="" draggable={false} />;
  if (kind === 'title') return <TitleTag t={item as Title} />;
  return <span className="ava" style={{ background: `radial-gradient(circle at 50% 30%, ${item.color}, #0a1238 78%)` }}><Art id={item.id as PetId} /></span>;
}
export const Cost = ({ x, s = 2.8 }: { x: Item; s?: number }) => ('coin' in x.unlock ? <span className="price"><Coin s={s} />{fmt(x.unlock.coin)}</span> : 'gem' in x.unlock ? <span className="price gem"><Gem s={s} />{fmt(x.unlock.gem)}</span> : null);
const sold = (x: Item) => 'coin' in x.unlock || 'gem' in x.unlock;

/** Jendela cara mendapatkan kosmetik: beli, ke Shop, atau syarat achievement. */
export function CosInfo({ kind, item, onClose, onOwned, go, toast }: { kind: Kind; item: Item; onClose: () => void; onOwned: () => void; go: Go; toast: Toast }) {
  const s = useSave(), how = howTo(s, item), hero = 'hero' in item.unlock;
  const buy = () => { const r = buyCos(kind, item.id); if (r === 'ok') { sfx.up(); toast(`${KINDS[kind].label} ${item.name} dibeli!`); onOwned(); } else { sfx.no(); toast(r === 'coin' ? 'Koin belum cukup.' : 'Diamond belum cukup. Menangkan stage Adventure.'); } onClose(); };
  return <Modal onClose={onClose} className="cosm"><h2>{KINDS[kind].label} {item.name}</h2><div className="cosv"><Look kind={kind} item={item} avatar={avatarOf(s)} /></div>
    <p>{!sold(item) && <Icon n="lock" s={2.6} />}{how.text}{kind === 'banner' && ' Sekali beli, bisa juga dipakai jadi latar lobby.'}</p>
    {how.goal && how.goal > 1 && <div className="bar exp"><i style={{ width: (how.at! / how.goal) * 100 + '%' }} /><span>{fmt(how.at!)} / {fmt(how.goal)}</span></div>}{sold(item) && <p>Harga: <Cost x={item} /></p>}
    <div className="row"><Btn kind="navy" onClick={onClose}>Tutup</Btn>{sold(item) && <Btn kind="gold" onClick={buy}>Beli</Btn>}{hero && <Btn kind="gold" onClick={() => { onClose(); go('shop'); }}><Icon n="shop" s={3} />Ke Shop</Btn>}</div></Modal>;
}

function EditText({ title, value, max, check, onOk, onClose, hint }: { title: string; value: string; max: number; check: (t: string) => string; onOk: (t: string) => void; onClose: () => void; hint: string }) {
  const [t, setT] = useState(value), v = tidy(t), bad = check(v);
  useEffect(() => () => window.VNXY?.full?.(), []); // keyboard ditutup: sembunyikan lagi bar tombol HP
  return <Modal onClose={onClose} className="edt"><h2>{title}</h2><form onSubmit={(e) => { e.preventDefault(); if (!bad) onOk(v); }}><input autoFocus value={t} maxLength={max} aria-invalid={!!bad} onChange={(e) => setT(e.target.value)} /><p className={bad ? 'bad' : ''}><span>{bad || hint}</span><b>{[...t].length}/{max}</b></p><div className="row"><Btn kind="navy" onClick={onClose}>Batal</Btn><Btn kind="gold" disabled={!!bad} onClick={() => onOk(v)}>OK</Btn></div></form></Modal>;
}

export function Profile({ go, toast }: { go: Go; toast: Toast }) {
  const s = useSave(), base = read(s), [chg, setChg] = useState<Partial<Draft>>({}), d: Draft = { ...base, ...chg };
  const [pick, setPick] = useState<Kind | null>(null), [ask, setAsk] = useState<Item | null>(null), [edit, setEdit] = useState<'name' | 'bio' | null>(null), [ach, setAch] = useState(false), [to, setTo] = useState<string | null>(null);
  const put = (k: keyof Draft, v: string) => setChg((c) => { const n = { ...c, [k]: v }; if (n[k] === base[k]) delete n[k]; return n; });
  const dirty = Object.keys(chg).length > 0, dr = useRef(dirty); dr.current = dirty;
  useEffect(() => { setGuard((t) => { if (!dr.current || t === 'profil') return false; setTo(t); return true; }); return () => setGuard(null); }, []);
  const save = () => { set(chg as Partial<Save>); setChg({}); dr.current = false; setPick(null); sfx.up(); toast('Profil disimpan!'); };
  const quit = (keep: boolean) => { const t = to!; if (keep) save(); dr.current = false; setTo(null); go(t); };

  const fav = d.fav as PetId, hero = PETS[fav], el = ELEMENTS[hero.el], avatar = d.avatar as PetId, max = trainerExpMax(s.level), done = useMemo(() => ACHIEVEMENTS.filter((a) => achDone(s, a)).length, [s]);
  const rate = s.stat.battle ? Math.round((s.stat.win / s.stat.battle) * 100) : 0;
  const copy = async () => { let ok = false; try { await navigator.clipboard.writeText(s.uid); ok = true; } catch { const t = document.createElement('textarea'); t.value = s.uid; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); try { ok = document.execCommand('copy'); } catch { /* tidak didukung */ } t.remove(); } toast(ok ? 'ID disalin!' : `ID kamu: ${s.uid}`); };
  const choose = (k: Kind, x: Item) => { if (cosOwned(s, k, x)) { sfx.tap(); put(k, x.id); } else { sfx.no(); setAsk(x); } };
  const row = (k: Kind) => { const x = itemOf(k, d[k]); return <button type="button" key={k} className="prow" onClick={() => { sfx.tap(); setPick(k); }}><span className="pic"><Icon n={KINDS[k].icon} s={3.4} /></span><b>{KINDS[k].label}</b>
    <span className="pval">{x && k !== 'title' && <Look kind={k} item={x} avatar={avatar} />}<span>{x?.name}{k === 'fav' && <small><Badge r={hero.rarity} />Lv.{s.owned[fav]}</small>}</span></span><Icon n="back" s={2.4} style={{ transform: 'scaleX(-1)' }} /></button>; };
  const stat = (icon: string, label: string, val: string, color: string, tap?: () => void) => <button type="button" className="pst" disabled={!tap} style={{ ['--t' as string]: color }} onClick={() => { sfx.tap(); tap?.(); }}><span><Icon n={icon} s={4} /></span><div><small>{label}</small><b>{val}</b></div>{tap && <Icon n="back" s={2.2} style={{ transform: 'scaleX(-1)' }} />}</button>;

  return <main className="screen prof" style={{ ['--c' as string]: el.color, ['--g' as string]: hero.glow }}><Btn className="sq phome" label="Kembali ke lobby" onClick={() => go('home')}><Icon n="home" s={4} /></Btn><Side on="profil" go={go} />
    <section className="panel pfp">
      <button type="button" className="pban" aria-label="Ganti banner" onClick={() => { sfx.tap(); setPick('banner'); }}><img key={d.banner} src={`${import.meta.env.BASE_URL}${LOBBIES[d.banner as LobbyId].file}.webp`} alt="" draggable={false} /><span><Icon n="image" s={3} /></span></button>
      <div className="pl"><div className="phead"><button type="button" className="pav" aria-label="Ganti avatar" onClick={() => { sfx.tap(); setPick('avatar'); }}><Avatar pet={avatar} frame={frameOf(d.frame)} s={21} /><span><Icon n="camera" s={3.2} /></span></button>
        <div className="pwho"><button type="button" className="pnm" aria-label="Ubah nama" onClick={() => { sfx.tap(); setEdit('name'); }}><b>{d.name}</b><span><Icon n="pencil" s={2.4} /></span></button><small>Trainer Lv.{s.level}</small><div className="bar exp"><i style={{ width: (s.exp / max) * 100 + '%' }} /><span>EXP {s.exp} / {max}</span></div></div></div>
        <button type="button" className="ptt" aria-label="Ganti gelar" onClick={() => { sfx.tap(); setPick('title'); }}><TitleTag t={titleOf(d.title)} /><Icon n="back" s={2} style={{ transform: 'scaleX(-1)' }} /></button>
        <button type="button" className="pbio" aria-label="Ubah bio" onClick={() => { sfx.tap(); setEdit('bio'); }}><span className={d.bio ? '' : 'nil'}>{d.bio || 'Tulis bio singkatmu di sini.'}</span><Icon n="pencil" s={2.6} /></button></div>
      {pick ? <div className="ppick" key={pick}><header><h2>{KINDS[pick].label}</h2><small>{KINDS[pick].items.filter((x) => cosOwned(s, pick, x)).length}/{KINDS[pick].items.length}</small><Btn kind="blue" className="mini pdone" onClick={() => setPick(null)}><Icon n="check" s={2.2} />Selesai</Btn></header>
        <div className={`pgrid scr k-${pick}`}>{[...KINDS[pick].items].sort((a, b) => Number(cosOwned(s, pick, b)) - Number(cosOwned(s, pick, a))).map((x) => { const own = cosOwned(s, pick, x), on = d[pick] === x.id; return <button type="button" key={x.id} className={`pit ${on ? 'on' : ''} ${own ? '' : 'no'}`} style={{ ['--t' as string]: x.color }} onClick={() => choose(pick, x)}><Look kind={pick} item={x} avatar={avatar} />{pick !== 'title' && <b>{x.name}</b>}<em>{on ? 'Dipilih' : own ? (pick === 'fav' ? `Lv.${s.owned[x.id as PetId]}` : 'Dimiliki') : sold(x) ? <Cost x={x} s={2} /> : <><Icon n="lock" s={1.8} />Terkunci</>}</em></button>; })}</div></div>
        : <div className="prs">{KIND_IDS.map(row)}</div>}
      <div className={`psts ${pick ? 'half' : ''}`}>{stat('battle', 'Total Battle', fmt(s.stat.battle), '#ff9a3c')}{stat('trophy', 'Menang', fmt(s.stat.win), '#ffcf4a')}{stat('target', 'Win Rate', rate + '%', '#3fe08a')}{stat('medal', 'Achievement', `${done}/${ACHIEVEMENTS.length}`, '#7fb8ff', () => setAch(true))}</div>
      <footer><button type="button" className="pid" onClick={() => { sfx.tap(); void copy(); }}><small>ID Pemain</small><b>{s.uid}</b><Icon n="copy" s={2.6} /></button>{dirty && <em>Belum disimpan</em>}<Btn kind="navy" disabled={!dirty} onClick={() => { setChg({}); setPick(null); toast('Perubahan dibatalkan.'); }}>Batal</Btn><Btn kind="gold" className="psv" disabled={!dirty} onClick={save}><Icon n="check" s={4} />Simpan</Btn></footer>
    </section>
    {edit === 'name' && <EditText title="Ubah Nama" value={d.name} max={NAME_MAX} check={nameError} hint="Huruf, angka, spasi, titik, dan garis." onClose={() => setEdit(null)} onOk={(t) => { put('name', t); setEdit(null); }} />}
    {edit === 'bio' && <EditText title="Ubah Bio" value={d.bio} max={BIO_MAX} check={(t) => (t.length > BIO_MAX ? `Maksimal ${BIO_MAX} karakter.` : '')} hint="Boleh dikosongkan." onClose={() => setEdit(null)} onOk={(t) => { put('bio', t); setEdit(null); }} />}
    {ask && pick && <CosInfo kind={pick} item={ask} go={go} toast={toast} onClose={() => setAsk(null)} onOwned={() => put(pick, ask.id)} />}
    {ach && <Modal onClose={() => setAch(false)} className="achs"><header><h2>Achievement {done}/{ACHIEVEMENTS.length}</h2><Btn kind="gold" className="mini" onClick={() => setAch(false)}>Tutup</Btn></header><div className="achl scr">{ACHIEVEMENTS.map((a) => { const n = Math.min(a.get(s), a.goal), ok = n >= a.goal; return <div key={a.id} className={ok ? 'ok' : ''}><span><Icon n={ok ? 'check' : a.icon} s={3} /></span><div><b>{a.name}</b><small>{a.desc}</small></div><em>{fmt(n)}/{fmt(a.goal)}</em></div>; })}</div></Modal>}
    {to && <Modal onClose={() => setTo(null)}><h2>Simpan perubahan?</h2><p>Perubahan profilmu belum disimpan.</p><div className="row"><Btn kind="navy" onClick={() => setTo(null)}>Lanjut edit</Btn><Btn kind="red" onClick={() => quit(false)}>Buang</Btn><Btn kind="gold" onClick={() => quit(true)}>Simpan</Btn></div></Modal>}
  </main>;
}

/** Isi tab Frame di Shop. */
export function FrameShop({ go, toast, box }: { go: Go; toast: Toast; box: React.RefObject<HTMLDivElement | null> }) {
  const s = useSave(), [ask, setAsk] = useState<Item | null>(null), use = (x: Item) => { set({ frame: x.id }); sfx.up(); toast(`Frame ${x.name} dipakai di profil.`); };
  return <><div className="shop scr" ref={box} onWheel={(e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) e.currentTarget.scrollLeft += e.deltaY; }}>{FRAMES.map((x) => { const own = cosOwned(s, 'frame', x), on = s.frame === x.id; return <button type="button" key={x.id} className={`card tall frm ${on ? 'on' : ''}`} style={{ ['--r' as string]: x.color }} onClick={() => { if (own) use(x); else { sfx.tap(); setAsk(x); } }}><Avatar pet={avatarOf(s)} frame={x} s={19} /><b>{x.name}</b><span className="cost">{on ? <><Icon n="check" s={3} />Dipakai</> : own ? 'Pakai' : sold(x) ? <Cost x={x} s={3.4} /> : <><Icon n="lock" s={2.8} />Terkunci</>}</span></button>; })}</div>
    <p className="panel tip"><Icon n="info" s={3.4} />Frame menghias foto profilmu. Yang terkunci didapat dari achievement atau hero tertentu.</p>
    {ask && <CosInfo kind="frame" item={ask} go={go} toast={toast} onClose={() => setAsk(null)} onOwned={() => use(ask)} />}</>;
}
