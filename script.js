const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#site-nav');

menuButton?.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  navigation?.classList.toggle('is-open', !isOpen);
});

navigation?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    menuButton?.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('is-open');
  });
});

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

// Shows the next weekly session in the visitor's own time zone.
// Sessions are set in Sydney wall-clock time; if JS or Intl fails, the page text stays as written.
const SESSION_ZONE = 'Australia/Sydney';

// Sydney's UTC offset in ms at a given instant (it changes with daylight saving).
function sydneyOffset(ms) {
  const p = {};
  new Intl.DateTimeFormat('en-US', {
    timeZone: SESSION_ZONE, hourCycle: 'h23', year: 'numeric', month: 'numeric',
    day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric',
  }).formatToParts(new Date(ms)).forEach((x) => { p[x.type] = Number(x.value); });
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000;
}

// Instant (ms) for a Sydney wall-clock time, using the offset in force on that date.
// A wall time inside a DST gap (it does not exist) lands just after the gap.
function sydneyWallToInstant(y, m, d, hour, minute) {
  const wall = Date.UTC(y, m - 1, d, hour, minute);
  let t = wall - sydneyOffset(wall);
  t = wall - sydneyOffset(t);
  return t;
}

// Next occurrence (ms) strictly after `now` of weekday `day` (0 = Sunday) at "HH:MM" Sydney time.
function nextSession(now, day, time) {
  const [hour, minute] = time.split(':').map(Number);
  const today = new Date(now + sydneyOffset(now)); // Sydney "today" read through UTC getters
  for (let i = 0; i <= 7; i += 1) {
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + i));
    if (d.getUTCDay() !== day) continue;
    const t = sydneyWallToInstant(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), hour, minute);
    if (t > now) return t;
  }
}

function enhanceSessionTimes() {
  const visitorZone = new Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (visitorZone === SESSION_ZONE) return;
  const format = new Intl.DateTimeFormat(undefined, {
    weekday: 'long', day: 'numeric', month: 'long',
    hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
  });
  document.querySelectorAll('[data-session-day][data-session-time]').forEach((el) => {
    const next = nextSession(Date.now(), Number(el.dataset.sessionDay), el.dataset.sessionTime);
    if (!next) return;
    el.setAttribute('datetime', new Date(next).toISOString());
    el.textContent = `${el.textContent} (next one: ${format.format(next)} your time)`;
  });
}

if (typeof document !== 'undefined') {
  try { enhanceSessionTimes(); } catch (error) { /* keep the Sydney text as written */ }
}
if (typeof module !== 'undefined') module.exports = { nextSession, sydneyOffset };
