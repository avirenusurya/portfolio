// Opens Night Shift over the page and takes all of it away again on the way out.
import { tune } from './tune';
export function arcade(open = () => {}, shut = () => {}) {
  const box = document.querySelector<HTMLDialogElement>('#night')!, screen = box.querySelector<HTMLElement>('#screen')!, note = screen.querySelector('p')!; let game: any, turn = 0;
  const load = async () => {
    const mine = ++turn; note.hidden = false; note.textContent = 'Loading the camp';
    try {
      const at = new URL('/night-shift/night-shift.js', location.origin).href; await import(/* @vite-ignore */ at); if (mine !== turn) return; game = document.createElement('night-shift'); game.style.visibility = 'hidden'; screen.append(game); await game.ready; if (mine !== turn) return;
      tune(game.engine); const c = game.shadowRoot.querySelector('canvas'); c.style.imageRendering = 'auto'; c.style.outline = 'none'; game.style.visibility = ''; note.hidden = true; game.shadowRoot.querySelector('.play').focus({ preventScroll: true });
      game.play().catch(() => {}); // they have just pressed Play. A browser that wants one more press for sound still shows the game's own button
    } catch (e) { if (mine !== turn) return; console.error(e); game?.remove(); const b = document.createElement('button'); b.type = 'button'; b.className = 'again'; b.textContent = 'It did not load. Try again'; b.onclick = load; note.replaceChildren(b); }
  };
  box.addEventListener('close', () => { turn++; game?.remove(); game = undefined; shut(); }); box.querySelector<HTMLElement>('#night-off')!.onclick = () => box.close();
  return { play() { if (box.open) return; open(); box.showModal(); load(); }, get open() { return box.open; } };
}
