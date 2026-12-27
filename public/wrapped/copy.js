// FPL Wrapped: svi tekstovi i fore. Svaki red je [opis uslova, uslov, tekst], a tekst se veže za stvarne brojeve.
// Isti tim uvijek dobija iste fore: bira se po ID-u među redovima čiji je uslov ispunjen.
// \u0001...\u0002 je podebljano. Tekst na ekran ide samo kroz textContent.

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const w = (n) => WORDS[n] || String(n), W = (n) => w(n).replace(/^./, (c) => c.toUpperCase());
export const num = (n) => n.toLocaleString('en-GB');
export const many = (n, one, more = one + 's') => `${num(n)} ${n === 1 ? one : more}`;
const manyW = (n, one, more = one + 's') => `${w(n)} ${n === 1 ? one : more}`;
const times = (n) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${w(n)} times`);
export const ord = (n) => num(n) + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const bold = (s) => `\u0001${s}\u0002`;
const big = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1).replace('.0', '')} million` : num(Math.round(n / 1e5) * 1e5));
const cap1 = (s) => s.replace(/^./, (c) => c.toUpperCase());
const gw = (n) => `Gameweek ${n}`;
const CHIP = { bboost: 'Bench Boost', '3xc': 'Triple Captain', freehit: 'Free Hit', wildcard: 'Wildcard' };
export const chipName = (c) => CHIP[c] || 'Chip';

// sve što tekstovi trebaju, a nije direktno u rezultatima
function facts(D) {
  const r = D.ranks, bestR = r.length ? r.reduce((a, b) => (b.rank < a.rank ? b : a)) : null, worstR = r.length ? r.reduce((a, b) => (b.rank > a.rank ? b : a)) : null;
  const xi = D.best.xi, bc = xi.find((p) => p.cap), lowTop = [...D.worst.xi].sort((a, b) => b.base - a.base)[0];
  const xiSum = xi.reduce((a, p) => a + p.pts, 0), wild = D.chips.find((c) => c.chip === 'wildcard' && bestR && c.gw > bestR.gw && c.gw <= worstR.gw);
  const used = D.chips.length, lastChip = used ? D.chips.at(-1).gw : 0, half = D.last >= 20 ? 2 : 1;
  const left = 4 - D.chips.filter((c) => (half === 2 ? c.gw >= 20 : c.gw < 20)).length;
  const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), out = D.moves.worst?.out;
  const inName = !!out && [out.w, out.l].map((s) => plain(s).replace(/^[a-z]\./, '')).some((s) => s.length > 2 && new RegExp(`(^|[^a-z])${s.replace(/[^a-z ]/g, '.')}([^a-z]|$)`).test(plain(D.team)));
  return { bestR, worstR, bc, rest: xiSum - (bc?.pts || 0), whole: xiSum - D.best.hit === D.best.points && xi.length === 11, lowTop, wild,
    drop: bestR && worstR.gw > bestR.gw ? worstR.rank - bestR.rank : 0, used, lastChip, left, inName, first: D.first === 1 ? 'August' : `gameweek ${D.first}`,
    n: D.weeks, caps: D.captains.length, topC: D.captains[0], hit: D.perfect.length, only: new Set(D.perfect.map((p) => p.id)).size === 1 };
}

const span = (D) => (D.first === D.last ? `Gameweek ${D.last}` : `Gameweeks ${D.first} to ${D.last}`);

export const LINES = {
  intro: [
    ['mnogo kapitena i puna klupa', (D, f) => f.caps > 4 && D.bench >= 60, (D, f) => `${bold(D.team + (/[.!?]$/.test(D.team) ? '' : '.'))} ${many(f.n, 'gameweek')}, ${manyW(f.caps, 'captain')} and one very busy bench. VAR has reviewed everything.`],
    ['plaćeni minusi', (D) => D.moves.hits > 0, (D, f) => `${bold(D.team + (/[.!?]$/.test(D.team) ? '' : '.'))} ${many(f.n, 'gameweek')}, ${many(D.moves.all, 'transfer')} and ${D.moves.hits} points paid in hits. We kept the receipts.`],
    ['uvijek', () => true, (D, f) => `${bold(D.team + (/[.!?]$/.test(D.team) ? '' : '.'))} ${many(f.n, 'gameweek')} of evidence, all of it admissible. You may want to sit down.`],
    ['uvijek', () => true, (D, f) => `${bold(D.team + (/[.!?]$/.test(D.team) ? '' : '.'))} ${many(f.n, 'gameweek')}, eleven players at a time, and none of them has seen your group chat.`],
    ['najviše 5 transfera', (D) => D.moves.all <= 5, (D, f) => `${bold(D.team + (/[.!?]$/.test(D.team) ? '' : '.'))} ${many(f.n, 'gameweek')} and ${D.moves.all ? manyW(D.moves.all, 'transfer') : 'not one transfer'}. We knocked twice to see if you were still in there.`],
    ['najviše 3 kapitena', (D, f) => f.caps <= 3 && f.n > 5, (D, f) => `${bold(D.team + (/[.!?]$/.test(D.team) ? '' : '.'))} ${many(f.n, 'gameweek')} and only ${manyW(f.caps, 'captain')}. Loyalty, or a forgotten password.`],
    ['ispod prosjeka', (D) => D.diff < 0, (D, f) => `${bold(D.team + (/[.!?]$/.test(D.team) ? '' : '.'))} ${many(f.n, 'gameweek')}. The good news is that the animations turned out nice.`],
    ['top 5%', (D) => D.top && D.top <= 5, (D, f) => `${bold(D.team + (/[.!?]$/.test(D.team) ? '' : '.'))} ${many(f.n, 'gameweek')} and a rank you have definitely brought up at dinner.`],
    ['krenuo kasnije', (D) => D.first > 1, (D, f) => `${bold(D.team + (/[.!?]$/.test(D.team) ? '' : '.'))} You joined in gameweek ${D.first}, so we only have ${many(f.n, 'week')} of material. It was enough.`]
  ],
  avgUp: [
    ['60 i više iznad', (D) => D.diff >= 60, (D) => `A comfortable ${D.diff}-point win. We'd stop reading here and not open your mini league.`],
    ['60 i više iznad', (D) => D.diff >= 60, (D) => `${D.diff} points clear of a number with no squad and no phone. Still counts.`],
    ['bar 2 po kolu iznad', (D, f) => D.diff / f.n >= 2, (D, f) => `That is about ${many(Math.round(D.diff / f.n), 'point')} better every single week. Funny how it never felt like it.`],
    ['uvijek', () => true, (D) => `Ahead by ${D.diff}. The average includes every team abandoned in August, but a win is a win.`],
    ['ispod 60', (D) => D.diff < 60, (D) => `Above average by ${many(D.diff, 'point')}. Put it on a mug. A small mug.`],
    ['ispod 60', (D) => D.diff < 60, (D) => `A ${D.diff}-point lead. Thin, but so are most of our arguments.`],
    ['manje od bod po kolu', (D, f) => D.diff < f.n, (D, f) => `${many(D.diff, 'point')} ahead after ${many(f.n, 'gameweek')}. Less than a point a week, so let's keep our voices down.`]
  ],
  avgDown: [
    ['uvijek', () => true, (D) => `The average is ${many(-D.diff, 'point')} ahead. It never checks injury news and it still won.`],
    ['uvijek', () => true, (D) => `The average manager does not exist, and they still beat you by ${-D.diff}.`],
    ['uvijek', () => true, (D) => `${many(-D.diff, 'point')} behind a number. It has no captain, no bench and no plan.`],
    ['do 40', (D) => D.diff >= -40, (D) => `Only ${many(-D.diff, 'point')} behind. One good captain and nobody would ever have known.`],
    ['preko 40', (D) => D.diff < -40, (D) => `Behind by ${-D.diff}. Every average needs somebody to hold up the other end.`]
  ],
  avgSame: [
    ['jednako', () => true, (D) => `${D.total} each. You are, statistically, everybody.`],
    ['jednako', () => true, () => `Exactly average. That is much harder to do than it looks.`],
    ['jednako', (D, f) => f.n > 1, (D, f) => `Dead level after ${f.n} gameweeks. The average has asked for a replay.`],
    ['jednako', () => true, () => `A draw with eleven million people at once.`]
  ],
  // naslov u novinama: dva reda, razdvojena sa |
  paperUp: [
    ['iznad prosjeka', () => true, () => 'AVERAGE|STUNNED'],
    ['iznad prosjeka', () => true, () => 'MATHS|DEFEATED'],
    ['iznad prosjeka', () => true, () => 'AVERAGE|IN TEARS'],
    ['iznad prosjeka', () => true, () => 'NUMBER|HUMBLED']
  ],
  paperDown: [
    ['ispod prosjeka', () => true, () => 'BEATEN BY|NOBODY'],
    ['ispod prosjeka', () => true, () => 'LOST TO|A NUMBER'],
    ['ispod prosjeka', () => true, () => 'MATHS|WINS AGAIN'],
    ['ispod prosjeka', () => true, () => 'AVERAGE|TOO STRONG']
  ],
  paperSame: [
    ['jednako', () => true, () => 'ONE POINT|EACH'],
    ['jednako', () => true, () => 'PERFECTLY|AVERAGE'],
    ['jednako', () => true, () => 'NOBODY|WINS'],
    ['jednako', () => true, () => 'HONOURS|EVEN']
  ],
  subUp: [
    ['iznad prosjeka', () => true, (D) => `${D.name} does it by ${D.diff}, neighbours informed`],
    ['iznad prosjeka', () => true, (D) => `${D.name} ${D.diff} clear, asks for a statue`],
    ['iznad prosjeka', () => true, (D) => `${D.name} wins by ${D.diff}, tells everyone twice`],
    ['iznad prosjeka', () => true, (D) => `${D.name} up by ${D.diff}, open to interviews`]
  ],
  subDown: [
    ['ispod prosjeka', () => true, (D) => `A number with no squad wins by ${-D.diff}`],
    ['ispod prosjeka', () => true, (D) => `${D.name} ${-D.diff} short, blames the grass`],
    ['ispod prosjeka', () => true, (D) => `${D.name} down by ${-D.diff}, declines to comment`],
    ['ispod prosjeka', () => true, (D) => `${-D.diff} points in it, inquiry begins Monday`]
  ],
  subSame: [
    ['jednako', () => true, () => 'Eleven million people share the points'],
    ['jednako', () => true, (D) => `${D.name} and everybody finish level`],
    ['jednako', () => true, () => 'Witnesses describe scenes of mild interest'],
    ['jednako', () => true, () => 'Both sides claim it, neither side cares']
  ],
  rank: [
    ['više zelenih, a rang gori nego na početku', (D, f) => D.green > D.red && D.red > 0 && D.rank > D.ranks[0].rank, (D, f) => `${cap1(manyW(D.green, 'green'))}, ${manyW(D.red, 'red')}. The ${D.red === 1 ? 'red' : 'reds'} just took their job more seriously.${f.wild ? ` You even played your ${bold('wildcard')} mid-crash.` : ''}`],
    ['najbolji rang davno prošao', (D, f) => D.rank > f.bestR.rank * 3, (D, f) => `You were ${ord(f.bestR.rank)} after gameweek ${f.bestR.gw}. We hope you took a screenshot.`],
    ['trenutni rang je najbolji', (D, f) => D.rank === f.bestR.rank, () => `Your best rank is the one you have right now. Nobody touch anything.`],
    ['niz od 5 i više', (D) => D.streak >= 5, (D) => `${W(D.streak)} greens in a row. At that point it stops being luck and becomes a personality.`],
    ['trenutni rang je najgori', (D, f) => D.rank === f.worstR.rank, () => `This is the lowest you have been all season. The graph is not upside down, we checked.`],
    ['više crvenih', (D) => D.red > D.green, (D) => `${cap1(manyW(D.red, 'red'))} and ${manyW(D.green, 'green')}. The arrows are not decoration, they are trying to tell you something.`],
    ['više zelenih i bolji rang nego na početku', (D) => D.green > D.red && D.red > 0 && D.rank < D.ranks[0].rank, (D) => `${cap1(manyW(D.green, 'green'))}, ${manyW(D.red, 'red')}. Slow, steady and deeply annoying for everyone below you.`],
    ['bez crvenih', (D) => D.red === 0 && D.green > 2, () => `No red arrows. Not one. We assumed the data was broken.`],
    ['pad od 20 puta', (D, f) => f.drop && f.worstR.rank > f.bestR.rank * 20, (D, f) => `From ${ord(f.bestR.rank)} to ${ord(f.worstR.rank)}. Same manager, same phone.`],
    ['uvijek', () => true, (D) => `${cap1(manyW(D.green, 'green'))}, ${manyW(D.red, 'red')}. The line remembers every one of them.`]
  ],
  best: [
    ['kapiten nosi bar 40%', (D, f) => f.bc && f.whole && f.bc.pts >= D.best.points * 0.4, (D, f) => `${gw(D.best.gw)}. ${f.bc.n} got ${f.bc.pts}, the other ten got ${f.rest}. That's not a team, that's a backing band.`],
    ['nije zadnje kolo', (D) => D.best.gw !== D.last && D.best.points > D.best.avg, (D) => `${gw(D.best.gw)}. The average was ${D.best.avg}. You have been chasing this feeling ever since.`],
    ['bar 5 igrača sa 6+', (D) => D.best.xi.filter((p) => p.base >= 6).length >= 5, (D) => `${gw(D.best.gw)}. ${W(D.best.xi.filter((p) => p.base >= 6).length)} of your players got six or more. Everybody turned up at once, like a family photo.`],
    ['zadnje kolo', (D) => D.best.gw === D.last && D.weeks > 1, (D) => `${gw(D.best.gw)}, your latest one. You are peaking, so this is a good time to close the app.`],
    ['prvo kolo', (D) => D.best.gw === D.first && D.weeks > 3, (D) => `${gw(D.best.gw)}, straight from the off. Everything since has been the director's cut.`],
    ['uz čip', (D) => D.best.chip, (D) => `${gw(D.best.gw)}, with the ${chipName(D.best.chip)} on. The chip would like half the credit.`],
    ['kapiten razočarao', (D) => D.best.captain && D.best.captain.base <= 4 && D.best.captain.m > 0, (D) => `${gw(D.best.gw)}, and your captain only scored ${D.best.captain.base}. Imagine what this could have been.`],
    ['uvijek', () => true, (D) => `${gw(D.best.gw)}. We replayed it here so you can stop bringing it up yourself.`]
  ],
  worst: [
    ['kapiten nije bio najbolji', (D, f) => D.worst.captain?.m === 2 && f.lowTop.id !== D.worst.captain.id && f.lowTop.base >= D.worst.captain.base + 5, (D, f) => `${gw(D.worst.gw)}. ${f.lowTop.n} scored ${f.lowTop.base}. You gave the armband to ${D.worst.captain.n}, who scored ${D.worst.captain.base}. ${f.lowTop.n} has not commented.`],
    ['bar 3 igrača bez boda', (D) => D.worst.xi.filter((p) => p.base <= 0).length >= 3, (D) => `${gw(D.worst.gw)}. ${W(D.worst.xi.filter((p) => p.base <= 0).length)} of your eleven got nothing. They send their regards.`],
    ['minus bodovi', (D) => D.worst.hit > 0, (D) => `${gw(D.worst.gw)}, including a ${D.worst.hit}-point hit. You paid extra for this.`],
    ['ispod prosjeka kola', (D) => D.worst.points < D.worst.avg, (D) => `${gw(D.worst.gw)}. The average was ${D.worst.avg}, so we can't blame the weather.`],
    ['uvijek', () => true, (D) => `${gw(D.worst.gw)}. We added the rain ourselves. It felt right.`],
    ['kapiten 1 ili 2 boda', (D) => D.worst.captain?.m === 2 && [1, 2].includes(D.worst.captain.base), (D) => `${gw(D.worst.gw)}. ${D.worst.captain.n} got ${D.worst.captain.base} as captain. Doubled, that is still ${D.worst.captain.base * 2}.`],
    ['nije ispod prosjeka', (D) => D.worst.points >= D.worst.avg, (D) => `${gw(D.worst.gw)}, and you still weren't below average. Even your disasters are sensible.`]
  ],
  caps: [
    ['7 i više', (D, f) => f.caps >= 7, () => `That's not a captaincy strategy. That's speed dating with an armband.`],
    ['7 i više', (D, f) => f.caps >= 7, () => `That armband has been on more arms than a blood pressure cuff.`],
    ['7 i više', (D, f) => f.caps >= 7, (D, f) => `${W(f.caps)} names. At this point it's quicker to list who hasn't had a go.`],
    ['7 i više', (D, f) => f.caps >= 7, () => `The kit man has stopped sewing the C on. He uses Velcro now.`],
    ['4 do 6', (D, f) => f.caps >= 4 && f.caps <= 6, (D, f) => `${W(f.caps)} captains. Enough to look flexible, not enough to look lost.`],
    ['4 do 6', (D, f) => f.caps >= 4 && f.caps <= 6, (D, f) => `A shortlist, an actual plan, and at least one Friday night panic.`],
    ['4 do 6, jedan ima bar pola', (D, f) => f.caps >= 4 && f.caps <= 6 && f.topC.count >= f.n / 2, (D, f) => `${f.topC.n} had it ${times(f.topC.count)}. Everyone else was just holding it for him.`],
    ['4 do 6', (D, f) => f.caps >= 4 && f.caps <= 6, (D, f) => `You tried ${w(f.caps)} of them. The armband has asked for a job description.`],
    ['2 ili 3', (D, f) => f.caps === 2 || f.caps === 3, (D, f) => `${W(f.caps)} names${f.n > 3 ? ` in ${f.n} weeks` : ''}. That's not a shortlist, that's a rota.`],
    ['2 ili 3', (D, f) => (f.caps === 2 || f.caps === 3) && f.topC.count > f.n / 2, (D, f) => `${f.topC.n} had it ${times(f.topC.count)}. ${f.caps === 2 ? 'The other one was' : 'The others were'} there to make it look like a choice.`],
    ['2 ili 3', (D, f) => f.caps === 2 || f.caps === 3, () => `A very short list. Your Saturday mornings must be peaceful.`],
    ['2 ili 3', (D, f) => f.caps === 2 || f.caps === 3, () => `You found something that works and refused to look at anything else.`],
    ['1', (D, f) => f.caps === 1 && f.n > 1, (D, f) => `${f.topC.n}, every single week. That is not captaincy, that is marriage.`],
    ['1', (D, f) => f.caps === 1, (D, f) => `${f.topC.n}. Just ${f.topC.n}. The vice-captain has taken up gardening.`],
    ['1', (D, f) => f.caps === 1 && f.n > 1, (D, f) => `${f.n} weeks, one name. The armband has his measurements by now.`],
    ['1', (D, f) => f.caps === 1, (D, f) => `You picked ${f.topC.n} and closed the door behind him.`]
  ],
  perfect: [
    ['isti igrač, manje od pola sezone u timu', (D, f) => f.hit > 1 && f.only && D.star && (D.owned[D.perfect[0].id] || 0) < f.n / 2, (D, f) => `${D.perfect[0].n}, ${f.hit === 2 ? 'both times' : `all ${w(f.hit)} times`}. So naturally you spent most of the season without him.`],
    ['do trećine', (D, f) => f.hit > 1 && f.hit / f.n <= 0.34, (D, f) => `${W(f.hit)} in the middle. The other ${w(f.n - f.hit)} are still being pulled out of the wall.`],
    ['do trećine', (D, f) => f.hit > 1 && f.hit / f.n <= 0.34, (D, f) => `${W(f.hit)} bullseyes, and ${manyW(f.n - f.hit, 'souvenir')} for the people in row Z.`],
    ['do trećine', (D, f) => f.hit > 1 && f.hit / f.n <= 0.34, (D, f) => `${cap1(times(f.hit))} you picked the right man. The other ${w(f.n - f.hit)} weeks you picked a man near him.`],
    ['preko trećine', (D, f) => f.hit > 1 && f.hit / f.n > 0.34, (D, f) => `${W(f.hit)} out of ${f.n}. Either you know something or you know someone.`],
    ['preko trećine', (D, f) => f.hit > 1 && f.hit / f.n > 0.34, () => `Suspiciously good. We are keeping the footage.`],
    ['preko trećine', (D, f) => f.hit > 1 && f.hit / f.n > 0.34, (D, f) => `${W(f.hit)} in the middle. Your other decisions should ask this one for advice.`],
    ['preko trećine', (D, f) => f.hit > 1 && f.hit / f.n > 0.34, () => `The bullseye has asked for a break. You may not get this praise again, so read it twice.`],
    ['jedan', (D, f) => f.hit === 1 && f.n > 3, (D) => `${D.perfect[0].n} in gameweek ${D.perfect[0].gw}. That's the whole list. Frame it.`],
    ['jedan', (D, f) => f.hit === 1 && f.n > 1, (D, f) => `One in the middle, ${w(f.n - 1)} around it. The bullseye feels perfectly safe with you.`],
    ['jedan', (D, f) => f.hit === 1, (D) => `Gameweek ${D.perfect[0].gw}, ${D.perfect[0].n}. You were a genius for about ninety minutes.`],
    ['jedan', (D, f) => f.hit === 1, () => `Just the one. Even the bullseye looks lonely.`],
    ['nula', (D, f) => f.hit === 0 && f.n > 2, (D, f) => `${W(f.n)} tries. The best man was always somebody else, usually standing next to him.`],
    ['nula', (D, f) => f.hit === 0, () => `The bullseye is still in its original packaging.`],
    ['nula', (D, f) => f.hit === 0 && f.n > 2, () => `Being wrong every single week also takes a certain consistency.`],
    ['nula', (D, f) => f.hit === 0, () => `Your captain and your top scorer have never been the same person. They nod in the corridor.`]
  ],
  bench: [
    ['isto kao najbolje kolo', (D) => D.bench > 0 && D.bench === D.best.points && D.benchTwice, (D) => `The same as your best gameweek. You benched ${D.benchTwice.n} ${times(D.benchTwice.count)} and he got ${D.benchTwice.pts}. Your subs are having a great season.`],
    ['isti igrač više puta', (D) => D.benchTwice && D.benchTwice.pts >= 10, (D) => `You benched ${D.benchTwice.n} ${times(D.benchTwice.count)} and he got ${D.benchTwice.pts}. He keeps a diary.`],
    ['neko sa 10+', (D) => D.benchTop[0]?.pts >= 10, (D) => `${D.benchTop[0].n} scored ${D.benchTop[0].pts} in gameweek ${D.benchTop[0].gw} from your bench. Best seat in the house.`],
    ['80 i više', (D) => D.bench >= 80, () => `Your bench could start its own mini league. It would not invite you.`],
    ['80 i više', (D) => D.bench >= 80, (D) => `${D.bench} points in bibs. Somebody warm them up, or let them manage.`],
    ['40 do 79', (D) => D.bench >= 40 && D.bench < 80, (D) => `${D.bench} points sat down and watched. They saw everything.`],
    ['40 do 79', (D) => D.bench >= 40 && D.bench < 80, () => `Not a scandal, but the subs have started a petition.`],
    ['1 do 39', (D) => D.bench > 0 && D.bench < 40, (D) => `Only ${many(D.bench, 'point')} wasted. Either you pick well or your bench is furniture.`],
    ['1 do 39', (D) => D.bench > 0 && D.bench < 40, () => `Your subs mostly came for the view.`],
    ['1 do 39', (D) => D.bench > 0 && D.bench < 40, (D, f) => `${many(D.bench, 'point')} in ${many(f.n, 'week')}. Nobody back there is losing you any sleep.`],
    ['nula', (D) => D.bench <= 0, () => `Nobody on your bench has done anything. That is a kind of planning.`],
    ['nula', (D) => D.bench <= 0, () => `Not one point left behind. Those seats are spotless.`],
    ['nula', (D) => D.bench <= 0, () => `Zero. The bench was decorative and it knew.`],
    ['nula', (D) => D.bench <= 0, () => `Four men with the best view and no responsibilities.`]
  ],
  moves: [
    ['samo 15185, prodao Ezea', (D) => D.id === 15185 && D.moves.best && D.moves.worst?.out.w === 'Eze', () => `One masterclass. Then a man whose team is called Eze Come Eze Go sold Eze. At least the name was honest.`],
    ['ime prodatog je u imenu tima', (D, f) => D.id !== 15185 && f.inName, (D) => `You sold ${D.moves.worst.out.n}. His name is still over your front door. Awkward for the postman.`],
    ['najbolji i najgori', (D) => D.moves.best && D.moves.worst, (D) => `${D.moves.best.out.n} out, ${D.moves.best.in.n} in: genius. ${D.moves.worst.out.n} out, ${D.moves.worst.in.n} in: also you.`],
    ['najbolji i najgori', (D) => D.moves.best && D.moves.worst, (D) => `Plus ${D.moves.best.diff} on the first one, minus ${-D.moves.worst.diff} on the second. Football is all about balance.`],
    ['najbolji i najgori', (D) => D.moves.best && D.moves.worst, () => `Put the top one in your bio. We will never mention the bottom one again.`],
    ['najbolji i najgori', (D) => D.moves.best && D.moves.worst && D.moves.worst.out.pts > 8, (D) => `${D.moves.worst.out.n} sends his regards. All ${D.moves.worst.out.pts} of them.`],
    ['najbolji i najgori, minus 12+', (D) => D.moves.best && D.moves.worst && D.moves.hits >= 12, (D) => `You also paid ${D.moves.hits} points in hits. The agents have never been happier.`],
    ['samo najbolji', (D) => D.moves.best && !D.moves.worst, () => `We looked for a bad one and could not find it. This has ruined the joke.`],
    ['samo najbolji', (D) => D.moves.best && !D.moves.worst, () => `Nothing backfired. Please stop before something does.`],
    ['samo najbolji', (D) => D.moves.best && !D.moves.worst, (D) => `${D.moves.best.in.n} for ${D.moves.best.out.n}. No victims, no regrets, no second board.`],
    ['samo najbolji', (D) => D.moves.best && !D.moves.worst, () => `Only a good one to show. We have asked for a second opinion.`],
    ['samo najgori', (D) => !D.moves.best && D.moves.worst, () => `We looked for a good one to put above it. We are still looking.`],
    ['samo najgori', (D) => !D.moves.best && D.moves.worst, (D) => `${D.moves.worst.out.n} out, ${D.moves.worst.in.n} in. The fourth official held it up very slowly.`],
    ['samo najgori', (D) => !D.moves.best && D.moves.worst, () => `Your transfers have a perfect record. Not the kind you want.`],
    ['samo najgori', (D) => !D.moves.best && D.moves.worst, (D) => `${D.moves.worst.out.n} has already forgiven you. He was better off anyway.`]
  ],
  varAsk: [
    ['uvijek', () => true, (D, f) => `Checking what happens if you never touch your ${f.first} team.`],
    ['uvijek', () => true, () => `Replaying the season with your hands tied behind your back.`],
    ['uvijek', () => true, () => `Checking your first squad. It has been waiting for this call.`],
    ['uvijek', () => true, () => `Going back to the start and hiding the transfer button.`]
  ],
  varUp: [
    ['plus', (D) => D.gain >= 40, (D) => `All that tinkering was worth ${D.gain} points. The transfers stand.${D.id === 15185 && D.moves.worst?.out.w === 'Eze' ? ` Eze's representatives have asked for a second look.` : ''}`],
    ['plus 40 i više', (D) => D.gain >= 40, (D) => `${D.gain} points better than doing nothing. Plenty of managers would lose this one.`],
    ['plus', (D) => D.gain > 0, (D, f) => `Your ${f.first} team would be on ${D.untouched}. You were right to stop trusting it.`],
    ['plus', (D) => D.gain > 0, (D) => `The changes stand, ${D.gain === 1 ? 'for one whole point' : `all ${D.gain} points of them`}. You may continue fiddling.`],
    ['plus ispod 40', (D) => D.gain > 0 && D.gain < 40, (D) => `${many(D.gain, 'point')} for all that scrolling. It still counts.`],
    ['plus ispod 40', (D) => D.gain > 0 && D.gain < 40, (D) => `Worth ${many(D.gain, 'point')}. Now add up the hours and never tell anyone.`]
  ],
  varDown: [
    ['minus', (D) => D.gain < 0, (D, f) => `Your ${f.first} team would be ${many(-D.gain, 'point')} better off. It never even had a pep talk.`],
    ['minus', (D) => D.gain < 0, (D) => `${many(-D.gain, 'point')} lost by trying. The review is over and so is the argument.`],
    ['minus', (D, f) => D.gain < 0, (D, f) => `If you had lost your phone in ${f.first} you would have ${many(-D.gain, 'more point', 'more points')}.`],
    ['minus', (D) => D.gain < 0, (D, f) => `The best manager you had this season was you, once, in ${f.first}.`],
    ['minus', (D) => D.gain < 0, (D, f) => `The ${f.first} lads would like an apology. All fifteen of them.`]
  ],
  varSame: [
    ['nula', () => true, () => `No difference at all. A whole season of thinking, cancelled out to the exact point.`],
    ['nula', () => true, () => `Same total either way. The transfer button is a fidget toy.`],
    ['nula', () => true, () => `VAR has looked at both teams and would like its afternoon back.`],
    ['nula', () => true, (D) => `${D.total} with you, ${D.total} without you. Try not to read into it.`]
  ],
  varNone: [
    ['bez transfera', () => true, () => `No transfers at all, so this one is down to captains and line-ups. VAR has made itself a tea.`],
    ['bez transfera', () => true, () => `You never touched the squad. VAR came all this way to check an empty folder.`],
    ['bez transfera', () => true, () => `There were no transfers to review. The monitor was already warm, so we checked your armbands.`],
    ['bez transfera', () => true, () => `Zero transfers. This is the quickest VAR check in the history of the sport.`]
  ],
  starAsk: [
    ['bio kapiten', (D) => D.star.caps > 0, () => `Your captain's captain. Three clues.`],
    ['uvijek', () => true, () => `One man did most of the work. Three clues.`],
    ['uvijek', () => true, () => `He would never ask for a trophy. Three clues.`],
    ['uvijek', () => true, () => `Somebody carried this. Three clues, no phoning a friend.`]
  ],
  star: [
    ['manje od pola sezone u timu', (D, f) => D.star.owned < f.n / 2 && D.star.caps > 0, (D) => `${D.star.pts} points in just ${many(D.star.starts, 'start')}, armband included. You owned him for less than half the season. Imagine if you two had talked.`],
    ['manje od pola sezone u timu, nikad kapiten', (D, f) => D.star.owned < f.n / 2 && !D.star.caps, (D) => `${D.star.pts} points in just ${many(D.star.starts, 'start')}. You owned him for less than half the season and he still won it.`],
    ['kapiten bar 4 puta', (D) => D.star.caps >= 4, (D) => `${D.star.pts} points, and ${times(D.star.caps)} as captain. He carried you and he carried the bags.`],
    ['igrao skoro uvijek', (D, f) => D.star.starts >= f.n * 0.8 && f.n > 3, (D) => `${D.star.pts} points from ${D.star.starts} starts. Nobody else in your team does this much overtime.`],
    ['nikad kapiten', (D) => !D.star.caps, (D) => `${D.star.pts} points and never once the captain. He noticed.`],
    ['drugi zaostaje bar 10', (D) => D.runners[0] && D.star.pts - D.runners[0].pts >= 10, (D) => `${D.star.pts} points. ${D.runners[0].n} is next with ${D.runners[0].pts} and has been very brave about it.`],
    ['uvijek', () => true, (D) => `${D.star.pts} of your ${num(D.total)} points. The rest of the squad has chipped in for a card.`],
    ['odbrambeni', (D) => D.star.p === 2, (D) => `${D.star.pts} points, and he is a defender. Your forwards are pretending not to hear this.`],
    ['golman', (D) => D.star.p === 1, (D) => `${D.star.pts} points, and he is a goalkeeper. A moment of silence for your attack.`]
  ],
  chips: [
    ['sva 4 do 8. kola', (D, f) => f.used >= 4 && f.left === 0 && f.lastChip <= 8, () => `Other managers save them for a rainy day. You are the rainy day.`],
    ['sva 4 do 8. kola', (D, f) => f.used >= 4 && f.left === 0 && f.lastChip <= 8, (D, f) => `All gone by gameweek ${f.lastChip}. From here it's just you and your opinions.`],
    ['sva 4 do 8. kola', (D, f) => f.used >= 4 && f.left === 0 && f.lastChip <= 8, () => `Spent like a gift card on the way out of the shop.`],
    ['sva 4 do 8. kola', (D, f) => f.used >= 4 && f.left === 0 && f.lastChip <= 8, () => `The drawer is empty. It didn't even have time to get dusty.`],
    ['svi potrošeni kasnije', (D, f) => f.used >= 4 && f.left === 0 && f.lastChip > 8, () => `All of them used, none left to go off in the fridge.`],
    ['svi potrošeni kasnije', (D, f) => f.used >= 4 && f.left === 0 && f.lastChip > 8, (D, f) => `The last one went in gameweek ${f.lastChip}. The drawer has been very quiet since.`],
    ['svi potrošeni kasnije', (D, f) => f.used >= 4 && f.left === 0 && f.lastChip > 8, () => `Everything played. No excuses left in the cupboard either.`],
    ['svi potrošeni kasnije', (D, f) => f.used >= 4 && f.left === 0 && f.lastChip > 8, () => `Full set, all stamped. Somewhere a loyalty card is jealous.`],
    ['dio potrošen', (D, f) => f.used > 0 && f.left > 0, (D, f) => `${W(f.left)} still in the drawer. ${f.left === 1 ? 'It can' : 'They can'} hear you checking.`],
    ['dio potrošen', (D, f) => f.used > 0 && f.left > 0, (D, f) => `${W(f.used)} played, ${w(f.left)} to go. You say it every week and one day it will be true.`],
    ['dio potrošen', (D, f) => f.used > 0 && f.left > 0, (D, f) => `The last one was in gameweek ${f.lastChip}. ${f.left === 1 ? 'The one left is' : `The other ${w(f.left)} are`} waiting for the perfect week, like everybody else.`],
    ['dio potrošen', (D, f) => f.used > 0 && f.left > 0, () => `Half planner, half squirrel.`],
    ['nijedan', (D, f) => f.used === 0, () => `They're chips, not a pension.`],
    ['nijedan', (D, f) => f.used === 0, () => `Still in the wrapper. Mint condition, no points.`],
    ['nijedan', (D, f) => f.used === 0, () => `You are saving them for something. They would love to know what.`],
    ['nijedan', (D, f) => f.used === 0, () => `Nobody has told you about the button, have they.`]
  ],
  typeAsk: [
    ['uvijek', () => true, () => `Twelve balls, one verdict. The draw is not rigged, your season was.`],
    ['uvijek', () => true, () => `The balls are in the bowl. Nobody has ever wanted The Sheep.`],
    ['uvijek', () => true, () => `Please remain seated. The Accountant has already counted the balls.`],
    ['uvijek', () => true, () => `Somebody warm up the hands. This one is permanent.`]
  ],
  'The Gambler': [
    ['mnogo kapitena, bez čipova, veliki pad', (D, f) => f.caps >= 7 && f.left === 0 && f.drop >= 5e5, (D, f) => `${W(f.caps)} captains, no chips left and a ${big(f.drop)} place nosedive. Nobody could call it boring.`],
    ['bar 5 kapitena', (D, f) => f.caps >= 5, (D, f) => `${W(f.caps)} captains. You don't pick one, you spin for one.`],
    ['čipovi potrošeni do 8. kola', (D, f) => f.used >= 3 && f.lastChip <= 8, (D, f) => `${W(f.used)} chips gone by gameweek ${f.lastChip}. The casino sends you a birthday card.`],
    ['uvijek', () => true, () => `Your rank graph should come with a seat belt.`],
    ['uvijek', () => true, () => `Every deadline you look at the safe option, nod politely and walk past it.`],
    ['uvijek', () => true, () => `You have a feeling about this one. You had a feeling about the last one too.`]
  ],
  'The Sheep': [
    ['uvijek', () => true, (D) => `Your average starter is owned by ${Math.round(D.traits.own)}% of the game. You know the whole flock by name.`],
    ['uvijek', () => true, () => `You saw what everyone else was buying and said yes, that.`],
    ['uvijek', () => true, () => `Original ideas: pending. Wool: excellent.`],
    ['iznad prosjeka', (D) => D.diff > 0, () => `The crowd was right and you were in it. Nobody asks a sheep how it got to the field.`],
    ['uvijek', () => true, () => `Your team looks familiar. We have seen it on a few million other phones.`]
  ],
  'The Tinkerer': [
    ['uvijek', () => true, (D, f) => `${many(D.moves.all, 'transfer')} in ${many(f.n, 'week')}. Your players keep their coats on.`],
    ['plaćeni minusi', (D) => D.moves.hits > 0, (D) => `${D.moves.hits} points spent on hits. The transfer button knows your fingerprint.`],
    ['uvijek', () => true, () => `Nobody at your club has ever fully unpacked a suitcase.`],
    ['uvijek', () => true, () => `You could leave it alone. You have heard of people who do.`],
    ['uvijek', (D) => D.moves.all >= 15, (D) => `${D.moves.all} transfers. The team photo is out of date before the flash goes off.`]
  ],
  'The Hoarder': [
    ['uvijek', () => true, (D) => `${many(D.bench, 'point')} on the bench. You are keeping them somewhere safe, away from your score.`],
    ['čipovi ostali', (D, f) => f.left > 0, (D, f) => `${cap1(manyW(f.left, 'chip'))} in the drawer and ${many(D.bench, 'point')} on the bench. It might all come in handy one day.`],
    ['uvijek', () => true, () => `You own things you will never use. The bench is just where they live.`],
    ['uvijek', () => true, () => `Best substitutes in the country. Shame about the rule with eleven.`],
    ['uvijek', () => true, () => `Every good player you have is doing very well, over there, sitting down.`]
  ],
  'The Ghost': [
    ['uvijek', () => true, (D, f) => `${D.moves.all ? many(D.moves.all, 'transfer') : 'No transfers'} in ${many(f.n, 'week')}. Your players think you are a myth.`],
    ['uvijek', () => true, (D, f) => `The lights are on and the squad is still from ${f.first}.`],
    ['bar 1 po kolu ne igra', (D) => D.traits.zeros >= 1, (D) => `About ${manyW(Math.round(D.traits.zeros), 'starter')} a week never even got on the pitch. Neither did you.`],
    ['uvijek', () => true, () => `We sent a search party. It found a cup of tea, still warm, from ages ago.`],
    ['uvijek', () => true, () => `Welcome back. The league has started, by the way.`]
  ],
  'The Accountant': [
    ['bez minusa', (D) => D.moves.hits === 0, () => `Zero points spent on hits. Every receipt filed, every risk politely declined.`],
    ['uvijek', () => true, () => `You would captain a savings account if it had good fixtures.`],
    ['uvijek', () => true, () => `Sensible picks, sensible captains, sensible shoes.`],
    ['uvijek', () => true, () => `Your rank graph looks like a well kept hedge.`],
    ['uvijek', () => true, () => `Nothing went badly wrong. It is all in the folder, in date order.`]
  ],
  'The Hipster': [
    ['uvijek', () => true, (D) => `Your average starter is owned by ${Math.round(D.traits.own)}% of the game. You liked them before they scored.`],
    ['uvijek', () => true, () => `If a player gets popular, you take it personally.`],
    ['uvijek', () => true, () => `Your team is on vinyl. The rest of us are still looking for the shop.`],
    ['iznad prosjeka', (D) => D.diff > 0, () => `Nobody else has this team, and it is beating the average. Please act surprised.`],
    ['ispod prosjeka', (D) => D.diff <= 0, () => `Nobody else has this team. The table has a theory about why.`]
  ],
  'The Professor': [
    ['bar 3 pogođena kapitena', (D, f) => f.hit >= 3, (D, f) => `${W(f.hit)} perfect captains from ${f.n}. You did the reading and it shows.`],
    ['uvijek', (D) => D.diff > 0, (D) => `${many(D.diff, 'point')} above average. Somewhere there is a spreadsheet, and it has tabs.`],
    ['uvijek', () => true, () => `You don't have opinions about players. You have findings.`],
    ['uvijek', () => true, () => `Your group chat asks you first and thanks you last.`],
    ['uvijek', () => true, () => `Annoyingly sensible, and annoyingly right. Class dismissed.`]
  ],
  'The Loyalist': [
    ['uvijek', () => true, (D) => `Your regulars have been there for ${Math.round(D.traits.keep * 100)}% of the season. They have their own mugs.`],
    ['jedan kapiten bar pola kola', (D, f) => f.topC.count >= f.n / 2 && f.n > 3, (D, f) => `${f.topC.n} was captain ${times(f.topC.count)}. You two should get matching towels.`],
    ['uvijek', () => true, () => `One bad week is not a reason to leave. Neither, apparently, are four.`],
    ['uvijek', () => true, () => `You don't drop players. You wait for them to feel better.`],
    ['uvijek', () => true, () => `Your squad has a family photo, and everybody in it still plays for you.`]
  ],
  'The Panic Buyer': [
    ['plaćeni minusi', (D) => D.moves.hits > 0, (D) => `${D.moves.hits} points spent on hits. The deadline sees you coming and rubs its hands.`],
    ['najgori transfer', (D) => D.moves.worst, (D) => `${D.moves.worst.out.n} out, ${D.moves.worst.in.n} in. It made sense at the time, which was one minute to the deadline.`],
    ['uvijek', () => true, () => `One bad Saturday and the whole shop is in your basket.`],
    ['uvijek', () => true, () => `You read one injury rumour and did all the rest yourself.`],
    ['uvijek', () => true, () => `Calm down. The next gameweek is not going anywhere without you.`]
  ],
  'The Late Bloomer': [
    ['uvijek', (D) => D.rank < D.ranks[0].rank, (D) => `From ${ord(D.ranks[0].rank)} to ${ord(D.rank)}. You were not late, you were making an entrance.`],
    ['uvijek', () => true, () => `The first part of your season was a warm-up. Nobody told the table.`],
    ['uvijek', () => true, () => `Slow start, strong middle. Like a good sofa.`],
    ['uvijek', () => true, () => `Everyone who laughed at you in autumn has gone very quiet.`],
    ['uvijek', () => true, () => `Your rank woke up, had a coffee and got on with it.`]
  ],
  'The August Hero': [
    ['uvijek', (D, f) => f.bestR.gw < f.n / 2 && f.bestR.rank < D.rank, (D, f) => `Best rank of the season: ${ord(f.bestR.rank)}, in gameweek ${f.bestR.gw}. You still mention it at dinner.`],
    ['uvijek', () => true, () => `If the season ended in August, there would be a statue.`],
    ['uvijek', () => true, () => `You peaked early, like a firework in a car park.`],
    ['uvijek', () => true, () => `A great start. The rest of the season would like to be left out of this.`],
    ['uvijek', () => true, () => `You still have the screenshot. We know you do.`]
  ],
  card: [
    ['uvijek', () => true, (D) => `${span(D)}. Post it before the next one ruins it.`],
    ['uvijek', () => true, (D) => `${span(D)}. Send it to the group chat before they send theirs.`],
    ['uvijek', () => true, (D) => `${span(D)}. Screenshots do not take transfers.`],
    ['uvijek', () => true, (D) => `${span(D)}. No refunds on the arrows.`]
  ]
};

export const LOADING = ['Asking VAR...', 'Counting your bench...', 'Waking up your vice-captain...', 'Finding the armband...', 'Checking the receipts...', 'Inflating the balls...', 'Reading your old line-ups...'];
export const ERRORS = {
  empty: 'We need a number. It is the one in the address of your Points page.',
  bad: 'That does not look like a team ID. Try only the number.',
  missing: 'There is no team with that ID. Check the number and try again.',
  none: 'This team has not finished a gameweek yet. Come back after the next one.',
  down: 'FPL is not answering right now'
};

const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h ^ (h >>> 13)) >>> 0; };
export const linesFor = (key, D, f = facts(D)) => LINES[key].filter(([, ok]) => ok(D, f)).map(([, , t]) => t(D, f));
// tim 15185 je uzor iz dizajna: uvijek dobija prvi red koji vrijedi
const pick = (key, D, f) => { const l = linesFor(key, D, f); return l[D.id === 15185 ? 0 : hash(key + D.id) % l.length]; };

function rankTitle(D, f) {
  const i = (r) => D.ranks.indexOf(r) / (D.ranks.length - 1);
  if (D.rank === f.bestR.rank) return ['Saving the best', 'for right now'];
  if (D.rank === f.worstR.rank) return ['The scenic', 'route down'];
  if (D.rank > f.bestR.rank * 3 && i(f.bestR) < 0.4) return f.bestR.gw <= 3 ? ['What goes', 'up in August'] : ['What goes up', 'must come down'];
  if (f.worstR.rank > D.rank * 1.5) return ['Down, then', 'up again'];
  return ['The rank', 'roller coaster'];
}
function chipTitle(D, f) {
  const n = f.used;
  if (!n) return ['No chips.', `${W(f.n)} ${f.n === 1 ? 'week' : 'weeks'}.`];
  return [`${W(n)} ${n === 1 ? 'chip' : 'chips'}.`, `${W(f.lastChip - D.first + 1)} ${f.lastChip === D.first ? 'week' : 'weeks'}.`];
}

export function write(D) {
  const f = facts(D), p = (k) => pick(k, D, f), pts = (n) => many(n, 'point');
  const none = D.moves.all === 0;
  const single = !(D.moves.best && D.moves.worst) && D.moves.paid < D.moves.all;
  return {
    intro: { h: ['Out you go,', D.name], p: p('intro') },
    avg: (() => { const k = D.diff > 0 ? 'Up' : D.diff < 0 ? 'Down' : 'Same'; return { h: ['It made the', 'back page'], p: p('avg' + k), paper: p('paper' + k).split('|'), sub: p('sub' + k) }; })(),
    rank: D.ranks.length > 1 ? { h: rankTitle(D, f), p: p('rank') } : null,
    best: { h: ['Best week:', pts(D.best.points)], p: p('best'), sm: D.best.chip === 'bboost' ? 'Bench Boost points are in the total, the bench is not in the picture.' : D.best.hit ? `After a ${D.best.hit}-point hit.` : '' },
    worst: { h: ['Worst week:', pts(D.worst.points)], p: p('worst') },
    caps: { h: [many(f.caps, 'captain'), `in ${many(f.n, 'week')}`], p: p('caps') },
    perfect: { h: f.hit ? [`${f.hit} perfect`, `${f.hit === 1 ? 'captain' : 'captains'} from ${f.n}`] : ['No perfect', `captains from ${f.n}`], p: p('perfect'), sm: 'Perfect = the top scorer in your starting XI. Numbers are gameweeks, further out means more points behind.' },
    bench: { h: D.bench > 0 ? [pts(D.bench), 'on the bench'] : ['Nothing left', 'on the bench'], p: p('bench') },
    moves: D.moves.best || D.moves.worst ? { h: ['The transfer', 'window'], p: p('moves'), sm: ([D.moves.best, D.moves.worst].some((m) => m && m.weeks < 3) ? 'Points over the next three gameweeks, or as many as have been played.' : 'Points over the next three gameweeks.') + (single ? ' Wildcard and Free Hit moves are not counted.' : '') } : null,
    var: { h: ['VAR check:', none ? 'your decisions' : 'your transfers'], p: p('varAsk'), p2: p(none ? 'varNone' : D.gain === 0 ? 'varSame' : D.gain > 0 ? 'varUp' : 'varDown'), sm: `Same squad and captain since gameweek ${D.first}, with auto subs and no chips.` },
    star: { h: ['Your player', 'of the season'], p: p('starAsk'), h2: starName(D.star), p2: p('star') },
    chips: { h: chipTitle(D, f), p: p('chips'), left: f.left },
    type: { h: ['What kind of', 'manager are you?'], p: p('typeAsk'), h2: ['You are', D.type], p2: p(D.type) },
    card: { p: p('card') }
  };
}

// "B.Fernandes" je Bruno / Fernandes, "Haaland" je Erling / Haaland, "João Pedro" je João / Pedro
export function starName({ w: web, f = '', l = '' }) {
  const first = f.split(' ')[0], m = web.match(/^\p{L}+\.\s?(.+)/u);
  if (m) return first ? [first, m[1]] : [m[1]];
  if (first && web !== first && (l.includes(web) || web.includes(l)) && !web.startsWith(first)) return [first, web];
  const i = web.indexOf(' ');
  return i > 0 ? [web.slice(0, i), web.slice(i + 1)] : [web];
}

export const xText = (D) => [`My FPL Wrapped 26/27: ${D.type}`, '', many(D.total, 'point'), D.green ? `${many(D.green, 'green arrow')}${D.streak > 1 ? `, ${D.streak} in a row` : ''}` : null, many(D.captains.length, 'different captain'), `${many(D.bench, 'point')} left on the bench`, '', 'What did you get?', '', 'squadjury.com/wrapped', '@fpl_graba #FPL'].filter((l) => l !== null).join('\n');
