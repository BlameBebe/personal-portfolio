const $ = s => document.querySelector(s);

// Visitors arriving from a signature: blamebebe.dev/?from=maxvision
// Add one line here for each new client site.
const CLIENTS = {
  maxvision: 'Max Vision',
};
const client = CLIENTS[new URLSearchParams(location.search).get('from')];
if (client) {
  $('#from').textContent = `You came from ${client}. Yes, that one’s on me.`;
  $('#from').hidden = false;
}

$('#yr').textContent = new Date().getFullYear();

const header = $('.top');
const onScroll = () => header.classList.toggle('on', scrollY > 40);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

$('#blame').addEventListener('click', e => {
  const on = document.body.classList.toggle('blaming');
  e.currentTarget.setAttribute('aria-pressed', on);
});

// The request that travels Angular -> Java -> SQL and back
const steps = [...document.querySelectorAll('#trip li')];
const wait = ms => new Promise(r => setTimeout(r, ms));
let id = 1041;
$('#svc').addEventListener('change', e => {
  $('#val').textContent = e.target.value;
  steps.forEach(s => s.classList.remove('ok'));
});
$('#trip form').addEventListener('submit', async e => {
  e.preventDefault();
  const button = e.target.querySelector('button'), select = $('#svc'), service = select.value;
  button.disabled = select.disabled = true;
  $('#result').textContent = 'On its way down…';
  steps.forEach(s => s.classList.remove('ok'));
  for (const s of steps) {
    s.classList.add('at');
    await wait(750);
    s.classList.replace('at', 'ok');
  }
  $('#result').textContent = `Booking ${++id} saved: ${service}.`;
  button.disabled = select.disabled = false;
});

// The 3D mark loads after the page is readable. Without WebGL the flat logo stays.
const hero = $('.hero');
import('./assets/mark3d.js')
  .then(({ mount }) => {
    mount(hero.querySelector('canvas'), hero);
    hero.classList.add('live');
  })
  .catch(() => {});
