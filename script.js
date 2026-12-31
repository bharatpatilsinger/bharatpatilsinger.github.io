// WhatsApp number with country code, digits only
const WHATSAPP = '919420934029';

// Singing videos, in the order shown. Write the song name in title (English) and mr (Marathi).
// Each video needs a cover picture with the same name, for example videos/song-01.jpg.
const VIDEOS = [
  { url: 'videos/song-01.mp4', title: '', mr: '' },
  { url: 'videos/song-02.mp4', title: 'Live at an event', mr: 'कार्यक्रमात थेट गायन' },
  { url: 'videos/song-03.mp4', title: '', mr: '' },
  { url: 'videos/song-04.mp4', title: 'Live on stage', mr: 'मंचावर थेट गायन' },
  { url: 'videos/song-05.mp4', title: '', mr: '' },
  { url: 'videos/song-06.mp4', title: '', mr: '' },
  { url: 'videos/song-07.mp4', title: '', mr: '' },
  { url: 'videos/song-08.mp4', title: '', mr: '' },
  { url: 'videos/song-09.mp4', title: '', mr: '' },
  { url: 'videos/song-10.mp4', title: '', mr: '' },
  { url: 'videos/song-11.mp4', title: '', mr: '' },
];

// Event photos, saved in the images folder. about describes the photo for blind visitors.
const PHOTOS = [
  { file: 'images/event-1.jpg', about: 'Bharat Patil and a woman singer performing on stage' },
  { file: 'images/event-2.jpg', about: 'Large seated crowd facing a lit stage at night' },
  { file: 'images/event-3.jpg', about: 'Crowd sitting under a decorated tent at a daytime event' },
  { file: 'images/event-4.jpg', about: 'Bharat Patil in a blue kurta with women and families at an evening event' },
];

const $ = (id) => document.getElementById(id);

const make = (tag, props) => Object.assign(document.createElement(tag), props);

for (const [i, { url, title, mr }] of VIDEOS.entries()) {
  const label = title || 'Bharat Patil singing, video ' + (i + 1);
  const video = make('video', { src: url, poster: url.replace('.mp4', '.jpg'), controls: true, playsInline: true, preload: 'none' });
  video.setAttribute('aria-label', label);
  // Only one song plays at a time. Resetting src also stops the old song's download, which saves mobile data.
  video.addEventListener('play', () => {
    for (const v of document.querySelectorAll('video')) if (v !== video && (!v.paused || v.readyState)) v.src = v.src;
  });
  const card = make('figure');
  card.append(video);
  if (title) {
    const caption = make('figcaption', { textContent: title });
    if (mr) caption.dataset.mr = mr;
    card.append(caption);
  }
  $('videoList').insertBefore(card, $('bookCard'));
}
// Shown only once all songs are in place, otherwise the row can open at the last song on phones
$('videos').hidden = false;

for (const { file, about } of PHOTOS) $('photoList').append(make('img', { src: file, alt: about, loading: 'lazy' }));

// Language switch. Add ?lang=mr to the link to open the page in Marathi.
let lang = 'en';
const texts = [...document.querySelectorAll('[data-mr]')].map((el) => ({ el, en: el.textContent, mr: el.dataset.mr }));
function setLang(next) {
  lang = next;
  document.documentElement.lang = next;
  for (const t of texts) t.el.textContent = t[next];
  $('lang').textContent = next === 'mr' ? 'English' : 'मराठी';
  $('lang').lang = next === 'mr' ? 'en' : 'mr';
}
let saved = null;
try { saved = localStorage.getItem('lang'); } catch {}
if ((new URLSearchParams(location.search).get('lang') || saved) === 'mr') setLang('mr');
$('lang').addEventListener('click', () => {
  setLang(lang === 'mr' ? 'en' : 'mr');
  try { localStorage.setItem('lang', lang); } catch {}
});

// Booking form: builds a WhatsApp message from the filled fields
const now = new Date();
$('date').min = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');

$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  const v = (id) => $(id).value.trim();
  const w = lang === 'mr'
    ? { hello: 'नमस्कार भरत पाटील जी, मला तुमचा कार्यक्रम बुक करायचा आहे.', name: 'नाव: ', type: 'कार्यक्रम: ', date: 'तारीख: ', place: 'ठिकाण: ', note: 'माहिती: ' }
    : { hello: 'Hello Bharat Patil ji, I would like to book you for an event.', name: 'Name: ', type: 'Event: ', date: 'Date: ', place: 'Place: ', note: 'Details: ' };
  const lines = [w.hello, '', w.name + v('name'), w.type + v('type')];
  if (v('date')) lines.push(w.date + v('date').split('-').reverse().join('-'));
  if (v('place')) lines.push(w.place + v('place'));
  if (v('note')) lines.push(w.note + v('note'));
  window.location.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(lines.join('\n'));
});

// Share button: phone share sheet, or copy the link on computers
$('shareBtn').addEventListener('click', async () => {
  const url = 'https://bharatpatilsinger.github.io/';
  try {
    if (navigator.share) {
      await navigator.share({ title: 'Bharat Patil, versatile singer', url });
    } else {
      await navigator.clipboard.writeText(url);
      $('status').textContent = lang === 'mr' ? 'लिंक कॉपी झाली.' : 'Link copied.';
    }
  } catch (err) {
    if (err.name !== 'AbortError') $('status').textContent = 'Copy this link: ' + url;
  }
});

// Phone call bar appears when the first call buttons are off screen
new IntersectionObserver(([e]) => $('bar').classList.toggle('on', !e.isIntersecting)).observe($('heroActions'));
