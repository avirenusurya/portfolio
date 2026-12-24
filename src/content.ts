// All the words on the site live here, so the street and the plain page always agree.
export const me = {
  name: 'Surya',
  from: 'Data Science student',
  school: 'IIT Madras', // only on the plain page: the street belongs to no country
  does: 'I build AI products, from model to live app.',
  about: 'I study Data Science and work mostly on AI agents, retrieval and evals.',
};

export const projects = [
  {
    id: 'rooost', name: 'Rooost', kind: 'Personal project', act: 'Climb it',
    line: 'A calm task board that times your work and colours in each day you work.',
    how: 'Boards live in the browser and work with no sign-in. Sign in, and they sync across your devices, readable only by you.',
    more: ['Every card has its own timer.', 'Each day you work turns green.', 'Move cards, tags and boards around as you like.'],
    proof: 'Live now, no account needed', source: 'https://rooost.vercel.app',
    tags: ['React', 'TypeScript', 'Supabase'],
    links: [['Open Rooost', 'https://rooost.vercel.app'], ['Code', 'https://github.com/avirenusurya/rooost']],
  },
  {
    id: 'embargo', name: 'EmbargoAI', kind: 'Hackathon', act: 'Go inside',
    how: 'It plugs into Claude, ChatGPT, Cursor and others over MCP. Each request is cut down to what that person and tool may see, within a token budget. Every share is signed and recorded on Base, without its content.',
    line: 'One shared memory for AI tools. You decide who sees what.',
    more: ['Every note has an owner and a rule.', 'Each AI tool gets only what it is cleared for.', 'Take a note back and its key is destroyed.'],
    proof: 'Zero leaks in 300,000 privacy tests', source: 'https://github.com/avirenusurya/Embargo/blob/main/src/eval/out/REPORT.md', // from the project's own evaluation report
    tags: ['TypeScript', 'MCP', 'Base'],
    links: [['Open EmbargoAI', 'https://embargoai.vercel.app'], ['Code', 'https://github.com/avirenusurya/Embargo']],
  },
  {
    id: 'smurf', name: 'Smurf', kind: 'Hackathon', act: 'Go inside',
    how: 'SCRFD finds the face and ArcFace turns it into 512 numbers. A post only counts as a match above a set similarity. Change one word of the saved record and the check on the chain fails.',
    line: 'Traces a face photo to a public post, then stamps the proof on a blockchain.',
    more: ['Maps the face in a photo.', 'Searches public posts for the same face.', 'Records a fingerprint of the match on Ethereum’s Sepolia test network, never the photo.', 'Meant for public figures, or photos you have permission to check.'],
    proof: 'Watch one run, from photo to proof', source: 'https://github.com/avirenusurya/smurf/blob/main/demo/smurf-app-1080p60.mp4', care: 'Only for public figures, or with permission.', // README: cosine 0.9759, 0.75 needed
    tags: ['Next.js', 'Python', 'Solidity'],
    links: [['Watch the demo', 'https://github.com/avirenusurya/smurf/blob/main/demo/smurf-app-1080p60.mp4'], ['Code', 'https://github.com/avirenusurya/smurf']],
  },
] as const;

export const contact = [['LinkedIn', 'https://www.linkedin.com/in/avirenusurya/'], ['X', 'https://x.com/5uryc'], ['GitHub', 'https://github.com/avirenusurya'], ['Hugging Face', 'https://huggingface.co/avirenusurya']] as const;

// The page on the stand inside EmbargoAI. "open" is the widest audience allowed.
export const doc = [
  { text: 'We are making a notes app.', open: 'public' },
  { text: 'It will cost $5 a month.', open: 'partner' },
  { text: 'Launch day is 14 March.', open: 'partner' },
  { text: 'The demo still crashes on Fridays.', open: 'team' },
] as const;
export const askers = [['Teammate', 'Your team reads everything.'], ['Partner', 'Partners get the price and the date, not the crash.'], ['Public', 'Everyone else gets one line.']] as const;

// Smurf's darkroom, step by step. The photo is of the street's own cat. [button, before it, while it runs]
export const steps = [['Develop the photo', 'A photo goes in. Develop it to map the face.', ''], ['Find the post', 'Next, look for the same face in public posts.', 'Turning the face into 512 numbers.'], ['Stamp the proof', 'A match. Stamp it, so anyone can check it later.', 'Checking public posts.'], ['Start again', 'Done. Only a fingerprint goes on the chain, never the photo.', 'Stamping.']] as const;

// The arcade machine on the street. Loaded from public/night-shift only when someone plays.
export const night = { name: 'Night Shift', line: 'A small zombie game. Survive the night, clean up at sunrise.', keys: 'WASD to move, click or Space to shoot', touch: 'Drag the lower left to move, tap a zombie to shoot' } as const;

// The two colours on each look's button.
export const dots = [['#ff9358', '#5a3a94'], ['#f7a62b', '#e8f0dc'], ['#38a0dc', '#ffd84a'], ['#201a4e', '#ffe07a'], ['#fffaf0', '#33507e']] as const;
