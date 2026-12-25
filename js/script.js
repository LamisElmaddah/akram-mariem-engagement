/* =========================
   SETTINGS
========================= */
// January 22, 2027 at 6:00 PM Egypt time (UTC+2 in January), the same moment for every visitor.
const EVENT_DATE = new Date("2027-01-22T18:00:00+02:00");

const $ = (id) => document.getElementById(id);
const intro = $("intro");
const audio = $("audio");
const musicToggle = $("music-toggle");

function syncMusicButton(isPlaying) {
    musicToggle.setAttribute("aria-label", isPlaying ? "Pause music" : "Play music");
    musicToggle.setAttribute("title", isPlaying ? "Pause music" : "Play music");
    musicToggle.classList.toggle("is-playing", isPlaying);
}

audio.addEventListener("play", () => syncMusicButton(true));
audio.addEventListener("pause", () => syncMusicButton(false));
audio.addEventListener("ended", () => syncMusicButton(false));

async function playMusic() {
    try {
        await audio.play();
        syncMusicButton(true);
    } catch (error) {
        // Browser autoplay policies may block playback; the fixed control remains available.
        syncMusicButton(false);
    }
}

/* =========================
   ENVELOPE
========================= */
// Preserve the original four-piece envelope animation and timing.
const OPEN_DURATION = 3600;

$("open-invitation").addEventListener("click", () => {
    intro.classList.add("opening");
    playMusic();

    setTimeout(() => {
        intro.classList.add("closed");
        document.body.classList.remove("no-scroll");
        observeSections();
        // Show the control once the 1s intro fade has also finished.
        setTimeout(() => musicToggle.classList.add("ready"), 1000);
    }, OPEN_DURATION);
}, { once: true });

/* =========================
   FIXED MUSIC CONTROL
========================= */
musicToggle.addEventListener("click", async () => {
    if (audio.paused) {
        await playMusic();
    } else {
        audio.pause();
        syncMusicButton(false);
    }
});
syncMusicButton(false);

/* =========================
   COUNTDOWN
========================= */
const timeEls = { days: $("days"), hours: $("hours"), minutes: $("minutes"), seconds: $("seconds") };
const pad = (n) => String(n).padStart(2, "0");

function updateCountdown() {
    const distance = Math.max(0, EVENT_DATE - Date.now());
    timeEls.days.textContent    = pad(Math.floor(distance / 864e5));
    timeEls.hours.textContent   = pad(Math.floor(distance % 864e5 / 36e5));
    timeEls.minutes.textContent = pad(Math.floor(distance % 36e5 / 6e4));
    timeEls.seconds.textContent = pad(Math.floor(distance % 6e4 / 1e3));
    return distance > 0;
}
if (updateCountdown()) {
    const timer = setInterval(() => { if (!updateCountdown()) clearInterval(timer); }, 1000);
}

/* =========================
   SCROLL REVEAL
========================= */
function observeSections() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.15 });
    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
}
