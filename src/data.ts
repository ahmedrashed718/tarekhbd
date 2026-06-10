import { PersonalWish } from "./types";
import samPhoto from "../assets/photos/sam.jpeg";

import romance1 from "../assets/photos/romance1.jpeg";
import birthday from "../assets/photos/birthday.jpeg";
import romance2 from "../assets/photos/romance2.jpeg";
import romance3 from "../assets/photos/romance3.jpeg";

export { samPhoto as pro };
export const ALBUM_PHOTOS = [romance1, birthday, romance2, romance3];

export const INITIAL_WISHES: PersonalWish[] = [
  {
    id: "wish-1",
    text: "كل سنة وأنتِ جوة قلبي، كل عام وأنتِ حبي الأول والأخير وروحي وسر ضحكتي وسعادتي يا كل حياتي...",
    tags: ["حبي الأبدي ✨", "حبنا بيكبر ❤️"]
  },
  {
    id: "wish-2",
    text: "يا رب يباركلي في عمرك يا حبيبتي، ويخلي أيامنا كلها حب وضحكة حلوة وراحة بال على طول سوا.",
    tags: ["دنيتي الجميلة 🌱", "سند وعمر 🙌"]
  },
  {
    id: "wish-3",
    text: "يا نور عيني ويا حتة من روحي، كل سنة وأنتِ طيبة ومعايا وجنبي، ومنورالي حياتي يا أغلى وأجمل ما عندي في الدنيا.",
    tags: ["عشق ملوش آخر 🌹", "نور عيوني 💫"]
  },
  {
    id: "wish-4",
    text: "أنتِ مش بس فرحة يوم ميلادك، أنتِ فرحة العمر كله اللي كنت بتمناها، ربنا يديمك ليا يا أحلى حاجة حصلتلي.",
    tags: ["نبض واحد 💞", "حبيبة قلبي 🔗"]
  }
];


export const PRESET_TAG_OPTIONS = [
  "سعادة أبدية ✨",
  "حب يتجدد ❤️",
  "ود يزدهر 🌱",
  "عمر مديد 🙌",
  "عشق مخلد 🌹",
  "سامية 💫",
  "نبض واحد 💞",
  "سند دائم 🔗",
  "قلب ينبض لكي 💓",
  "ميلاد سعيد 🎂"
];

// Elegant synthesised instrumental Oud / ambient guitar sound generator
let audioCtx: AudioContext | null = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioCtx;
}

// Play a single beautiful melodic bell pluck sound
export function playHarpPluck(frequency: number, type: OscillatorType = "sine", duration: number = 0.8) {
  try {
    const ctx = getAudioContext();
    if (ctx.state === "suspended") {
      ctx.resume();
    }
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);

    // Beautiful exponential decay volume envelope
    gainNode.gain.setValueAtTime(0.25, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (e) {
    console.warn("Audio context not supported yet or gesture required", e);
  }
}

// Play a gorgeous multi-tonal sound effect representing sent love pulses
export function playChimeCascade() {
  const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 (Major triad cascade)
  notes.forEach((freq, idx) => {
    setTimeout(() => {
      playHarpPluck(freq, "triangle", 1.2);
    }, idx * 120);
  });
}

// Play a cozy acoustic warmth sequence
export function playWarmHarmony() {
  const notes = [329.63, 392.00, 493.88, 587.33]; // E4, G4, B4, D5 (Em7 chord vibe)
  notes.forEach((freq, idx) => {
    setTimeout(() => {
      playHarpPluck(freq, "sine", 1.5);
    }, idx * 150);
  });
}

// Native HTML5 Audio player integration for background music
let bgAudio: HTMLAudioElement | null = null;
let audioInitialized = false;
let musicRequested = true;

function initAudio() {
  if (audioInitialized && bgAudio) return;
  try {
    bgAudio = new Audio("/background_music.mp3");
    bgAudio.loop = true;
    bgAudio.volume = 0.5; // Soft background music volume
    audioInitialized = true;
    console.log("Native HTML5 Audio initialized successfully.");
  } catch (e) {
    console.error("Failed to initialize native HTML5 audio:", e);
  }
}

export function initYouTubeAPI(initialVideoId: string = "fGFB29lQ-Vs") {
  // Map YouTube init to preloading native audio
  initAudio();
}

export function playYouTubeSync() {
  initAudio();
  if (bgAudio && musicRequested) {
    bgAudio.play().then(() => {
      console.log("Audio playing successfully via sync gesture");
    }).catch(e => {
      console.warn("Audio play via sync gesture blocked or failed:", e);
    });
  }
}

export function startAmbientMusic(isPlaying: boolean, _videoId: string = "fGFB29lQ-Vs") {
  initAudio();
  if (!bgAudio) return;

  if (isPlaying) {
    musicRequested = true;
    bgAudio.play().then(() => {
      console.log("Ambient music playing successfully");
    }).catch(e => {
      console.warn("Ambient music play failed (awaiting user gesture):", e);
    });
  } else {
    musicRequested = false;
    bgAudio.pause();
    console.log("Ambient music paused");
  }
}


