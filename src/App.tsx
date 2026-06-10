import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Heart,
  Music,
  Plus,
  Share2,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  Mail,
  Camera,
  Calendar,
  ThumbsUp,
  RotateCcw,
  BookOpen,
  ArrowLeft,
  PenTool,
  Send,
  Download
} from "lucide-react";
import { PersonalWish, LovePulse } from "./types";
import {
  INITIAL_WISHES,
  PRESET_TAG_OPTIONS,
  playChimeCascade,
  playWarmHarmony,
  playHarpPluck,
  startAmbientMusic,
  initYouTubeAPI,
  playYouTubeSync,
  pro,
  ALBUM_PHOTOS
} from "./data";
import birthdayBanner from "../assets/birthday_banner.png";
import loveLetterBg from "../assets/love_letter_bg.png";

// Type definitions for falling items
interface RainParticle {
  id: number;
  left: number;
  delay: number;
  duration: number;
  size: number;
  rotation: number;
  type: "rose" | "star" | "heart";
}

export default function App() {
  // --- States ---
  const name1 = "طارق";
  const name2 = "ساميه";

  const [wishes] = useState<PersonalWish[]>(INITIAL_WISHES);

  const [currentWishIndex, setCurrentWishIndex] = useState<number>(0);
  const [typewriterText, setTypewriterText] = useState<string>("");
  const [typewriterCharIndex, setTypewriterCharIndex] = useState<number>(0);
  const [isErasing, setIsErasing] = useState<boolean>(false);

  // Love Pulses (Interactive live notification of sent love)
  const [lovePulses, setLovePulses] = useState<LovePulse[]>([
    {
      id: "p1",
      message: "أُرسلت نبضة مودة ودفء متبادل 🌹✨",
      timestamp: "صباح اليوم",
      emoji: "❤️"
    }
  ]);

  // Interactive Animations states
  const [rainParticles, setRainParticles] = useState<RainParticle[]>([]);
  const [isMusicPlaying, setIsMusicPlaying] = useState<boolean>(true);
  const [loveCount, setLoveCount] = useState<number>(72);

  // Uploader / Modal Managers
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState<boolean>(false);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState<boolean>(false);

  // Routing and Lock Screen states
  const [isLocked, setIsLocked] = useState<boolean>(() => {
    // Clear lock status cache on mount to force password screen on reload
    sessionStorage.removeItem("is_unlocked");
    return true;
  });
  const [route, setRoute] = useState<"lock" | "home">("lock");
  const [passwordInput, setPasswordInput] = useState<string>("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [isUnlocking, setIsUnlocking] = useState<boolean>(false);
  const [attempts, setAttempts] = useState<number>(0);
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);

  // Show Toast Indicator message
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Countdown state
  const targetDate = new Date("2026-06-11T00:00:00+03:00");
  const [bypassCountdown, setBypassCountdown] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isCompleted: false
  });

  useEffect(() => {
    const calculateTimeLeft = () => {
      if (bypassCountdown) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isCompleted: true });
        return;
      }

      const now = new Date();
      const difference = targetDate.getTime() - now.getTime();
      
      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isCompleted: true });
        return;
      }
      
      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((difference / 1000 / 60) % 60);
      const seconds = Math.floor((difference / 1000) % 60);
      
      setTimeLeft({ days, hours, minutes, seconds, isCompleted: false });
    };

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(interval);
  }, [bypassCountdown]);

  // --- Core Lifecycle/Effects ---
  
  // Pre-initialize YouTube API immediately so it's ready when user clicks unlock
  useEffect(() => {
    initYouTubeAPI("fGFB29lQ-Vs");
  }, []);

  // Generate continuous background petal/star rain falling
  useEffect(() => {
    const list: RainParticle[] = [];
    for (let i = 0; i < 15; i++) {
      list.push({
        id: Math.random(),
        left: Math.random() * 100,
        delay: Math.random() * 6,
        duration: Math.random() * 8 + 6,
        size: Math.random() * 16 + 8,
        rotation: Math.random() * 360,
        type: i % 3 === 0 ? "rose" : i % 3 === 1 ? "star" : "heart"
      });
    }
    setRainParticles(list);
  }, []);

  // Sync ambient music playing state with synth loops in data.ts
  useEffect(() => {
    const activeVideoId = "fGFB29lQ-Vs";
    startAmbientMusic(isMusicPlaying, activeVideoId);
    return () => {
      startAmbientMusic(false, activeVideoId);
    };
  }, [isMusicPlaying]);

  // Listen globally to first user interaction to bypass browser audio autoplay restrictions
  useEffect(() => {
    const handleGlobalInteraction = () => {
      if (!hasInteracted) {
        setHasInteracted(true);
        if (isMusicPlaying) {
          startAmbientMusic(true, "fGFB29lQ-Vs");
        }
      }
    };
    window.addEventListener("click", handleGlobalInteraction);
    window.addEventListener("touchstart", handleGlobalInteraction);
    window.addEventListener("keydown", handleGlobalInteraction);
    return () => {
      window.removeEventListener("click", handleGlobalInteraction);
      window.removeEventListener("touchstart", handleGlobalInteraction);
      window.removeEventListener("keydown", handleGlobalInteraction);
    };
  }, [hasInteracted, isMusicPlaying]);

  // Sync URL hash with route state
  useEffect(() => {
    if (isLocked) {
      window.location.hash = "#/";
      setRoute("lock");
    } else {
      window.location.hash = "#/home";
      setRoute("home");
    }
  }, [isLocked]);

  // Sync route and lock states on hash change
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash === "#/home") {
        const unlocked = sessionStorage.getItem("is_unlocked") === "true";
        if (unlocked) {
          setIsLocked(false);
          setRoute("home");
        } else {
          window.location.hash = "#/";
          setIsLocked(true);
          setRoute("lock");
        }
      } else {
        setIsLocked(true);
        setRoute("lock");
      }
    };
    window.addEventListener("hashchange", handleHashChange);
    // Initialize correct hash on mount
    handleHashChange();
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  // Typewriter effect cycler for wishing cards
  useEffect(() => {
    if (wishes.length === 0) return;
    const activeText = wishes[currentWishIndex].text;

    let timer: NodeJS.Timeout;

    if (!isErasing) {
      if (typewriterCharIndex < activeText.length) {
        timer = setTimeout(() => {
          setTypewriterText((prev) => prev + activeText.charAt(typewriterCharIndex));
          setTypewriterCharIndex((prev) => prev + 1);
        }, 80);
      } else {
        // Stay on wish for 5 seconds before erasing
        timer = setTimeout(() => {
          setIsErasing(true);
        }, 4500);
      }
    } else {
      if (typewriterCharIndex > 0) {
        timer = setTimeout(() => {
          setTypewriterText((prev) => prev.substring(0, typewriterCharIndex - 1));
          setTypewriterCharIndex((prev) => prev - 1);
        }, 40);
      } else {
        setIsErasing(false);
        setCurrentWishIndex((prev) => (prev + 1) % wishes.length);
      }
    }

    return () => clearTimeout(timer);
  }, [currentWishIndex, typewriterCharIndex, isErasing, wishes]);

  // Toast auto-clear
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // --- Handlers & Actions ---

  const handleFirstInteraction = () => {
    if (!hasInteracted) {
      setHasInteracted(true);
      playYouTubeSync();
      startAmbientMusic(true, "fGFB29lQ-Vs");
    }
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Convert Arabic numerals to English numerals
    let cleanInput = passwordInput.replace(/[٠-٩]/g, (d) => 
      "٠١٢٣٤٥٦٧٨٩".indexOf(d).toString()
    );
    
    // Strip all non-digit characters
    const clean = cleanInput.replace(/\D/g, "");
    
    const validCodes = ["942026", "09042026", "20260409", "202649", "0942026", "9042026"];
    
    if (validCodes.includes(clean)) {
      setPasswordError(null);
      setIsUnlocking(true);
      playChimeCascade();
      
      // Force start background music directly inside user interaction thread
      // This is crucial for mobile browser autoplay policies!
      playYouTubeSync();
      startAmbientMusic(true, "fGFB29lQ-Vs");
      setHasInteracted(true);
      
      // Delay to let the split heart and rising picture animation play beautifully!
      setTimeout(() => {
        setIsLocked(false);
        sessionStorage.setItem("is_unlocked", "true");
        setIsMusicPlaying(true);
        // Play warm harmony when entering main page
        playWarmHarmony();
      }, 3000);
    } else {
      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);
      if (nextAttempts >= 3) {
        setPasswordError("فكري في تاريخ اول يوم عرفتك فيه .. 💖");
      } else {
        setPasswordError("التاريخ ده مش صح يا حبيبتي.. فكري تاني في يومنا المميز 💖");
      }
      playHarpPluck(261.63, "triangle", 0.6);
      showToast("تاريخ غير صحيح.. جرب تاني 🌸");
    }
  };

  const handleSendLovePulse = () => {
    const nextCount = loveCount + 1;
    setLoveCount(nextCount);
    localStorage.setItem("tarek_love_count", nextCount.toString());

    // Auditory feedback via our lovely synthesiser
    playChimeCascade();

    // Generate cute romantic celebration explosion particles
    const burstParticles: RainParticle[] = [];
    for (let i = 0; i < 22; i++) {
      burstParticles.push({
        id: Math.random(),
        left: Math.random() * 100,
        delay: 0,
        duration: Math.random() * 3 + 1.5,
        size: Math.random() * 24 + 14,
        rotation: Math.random() * 360,
        type: i % 2 === 0 ? "rose" : "heart"
      });
    }

    // Add temporarily to background rain
    setRainParticles((prev) => [...burstParticles, ...prev.slice(0, 30)]);

    // Add a beautiful love note log into pulses list
    const timestamp = new Date().toLocaleTimeString("ar-EG", {
      hour: "2-digit",
      minute: "2-digit"
    });

    const quotes = [
      `أرسل نبضة حب دافئة من المودة ❤️`,
      `أرسل باقة ورد رقمية افتراضية معطرة عهدًا بالوفاء 🌹`,
      `دعا لك ببهجة وسعادة تملأ فؤادك في عامك الجديد وعيد ميلادك السعيد ✨`,
      `يرسل لك مودة نابضة بعطر الجوري الأحمر 💘`
    ];

    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    const cleanMsg = `${name1} ${randomQuote} إلى ${name2}`;

    const newPulse: LovePulse = {
      id: "p-" + Date.now(),
      message: cleanMsg,
      timestamp: `في تمام الساعة ${timestamp}`,
      emoji: Math.random() > 0.5 ? "❤️" : "✨"
    };

    setLovePulses((prev) => [newPulse, ...prev].slice(0, 15));
    showToast(`أُرسلت نبضة مودة ودفء متبادل بين ${name1} و ${name2}! ❤️🌹`);
  };


  return (
    <div className="min-h-screen relative font-sans text-on-surface bg-background arabesque-texture flex flex-col justify-between overflow-x-hidden selection:bg-secondary-container selection:text-on-secondary-container">
      
      {/* Decorative Interactive Falling/Floating Particle layer */}
      <div className="fixed inset-0 pointer-events-none z-10 overflow-hidden select-none">
        {rainParticles.map((pt) => {
          if (pt.type === "rose") {
            return (
              <div
                key={pt.id}
                className="petal absolute"
                style={{
                  left: `${pt.left}%`,
                  top: `-40px`,
                  width: `${pt.size}px`,
                  height: `${pt.size}px`,
                  animation: `float-petal ease-in-out infinite`,
                  animationDuration: `${pt.duration}s`,
                  animationDelay: `${pt.delay}s`,
                  opacity: 0.8,
                  transform: `rotate(${pt.rotation}deg)`
                }}
              />
            );
          } else if (pt.type === "star") {
            return (
              <div
                key={pt.id}
                className="star-shimmer absolute bg-white"
                style={{
                  left: `${pt.left}%`,
                  top: `${pt.left * 1.3 + Math.sin(pt.delay) * 20}%`,
                  width: `${Math.max(2, pt.size / 6)}px`,
                  height: `${Math.max(2, pt.size / 6)}px`,
                  animation: `shinner infinite alternate`,
                  animationDuration: `${pt.duration / 3}s`,
                  animationDelay: `${pt.delay}s`,
                  opacity: Math.random() * 0.7 + 0.3
                }}
              />
            );
          } else {
            return (
              <div
                key={pt.id}
                className="absolute text-secondary/35 select-none"
                style={{
                  left: `${pt.left}%`,
                  top: `-20px`,
                  fontSize: `${pt.size - 4}px`,
                  animation: `float-petal ease-in-out infinite`,
                  animationDuration: `${pt.duration + 2}s`,
                  animationDelay: `${pt.delay}s`,
                  opacity: 0.45
                }}
              >
                ❤️
              </div>
            );
          }
        })}
      </div>

      {/* Embedded dynamic keyframes for custom background floral floating animation */}
      <style>{`
        @keyframes float-petal {
          0% {
            transform: translateY(-5vh) rotate(0deg) translateX(0);
            opacity: 0;
          }
          10% {
            opacity: 0.8;
          }
          90% {
            opacity: 0.5;
          }
          100% {
            transform: translateY(105vh) rotate(320deg) translateX(30px);
            opacity: 0;
          }
        }
        @keyframes shinner {
          0% { opacity: 0.2; transform: scale(0.7); }
          100% { opacity: 1; transform: scale(1.3); }
        }
      `}</style>

      {/* Toast alert display */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-16 inset-x-4 max-w-sm mx-auto z-50 glass-card px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 border-[#dfbfbc]"
          >
            <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center text-sm">
              ❤️
            </div>
            <p className="text-xs font-semibold text-on-surface-variant leading-normal flex-1 text-right">
              {toastMessage}
            </p>
            <button onClick={() => setToastMessage(null)} className="text-[#8b716e] hover:text-[#1d1b19]">
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {route === "lock" ? (
          <motion.div
            key="lock-page"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, y: -30, transition: { duration: 0.8, ease: "easeInOut" } }}
            className="flex-grow flex flex-col items-center justify-center p-4 select-none overflow-x-hidden overflow-y-auto min-h-screen bg-[#12080a] relative"
            onClick={handleFirstInteraction}
            onTouchStart={handleFirstInteraction}
          >
            {/* Soft glowing ambient backgrounds */}
            <div 
              className="absolute inset-0 z-0 opacity-70"
              style={{ backgroundImage: "radial-gradient(circle at center, #2e0c10 0%, #0d0406 100%)" }}
            ></div>
            <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-rose-900/10 rounded-full blur-xl opacity-60 pointer-events-none"></div>
            <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-amber-900/10 rounded-full blur-xl opacity-60 pointer-events-none"></div>



            {/* Falling shimmers inside gateway */}
            <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden select-none opacity-50">
              {rainParticles.slice(0, 24).map((pt) => (
                <div
                  key={pt.id}
                  className="absolute"
                  style={{
                    left: `${pt.left}%`,
                    top: `-30px`,
                    fontSize: `${pt.size + 4}px`,
                    animation: `float-petal ease-in-out infinite`,
                    animationDuration: `${pt.duration - 3}s`,
                    animationDelay: `${pt.delay}s`,
                    color: pt.type === "rose" ? "rgba(244,63,94,0.3)" : pt.type === "heart" ? "rgba(225,29,72,0.3)" : "rgba(253,224,71,0.25)"
                  }}
                >
                  {pt.type === "rose" ? "🌹" : pt.type === "heart" ? "❤️" : "✨"}
                </div>
              ))}
            </div>

            {/* The Heart Core and Polaroid container */}
            <div className="relative h-[280px] w-full flex items-center justify-center z-20 mb-4 md:mb-8">
              {!isUnlocking ? (
                // Single Beating Heart
                <motion.div
                  key="single-heart"
                  animate={{ 
                    scale: [1, 1.15, 1]
                  }}
                  transition={{ repeat: Infinity, duration: 1.0, ease: "easeInOut" }}
                  className="text-rose-600 hover:text-rose-500 cursor-pointer drop-shadow-[0_0_20px_rgba(220,38,38,0.7)] z-20"
                  onClick={(e) => {
                    e.stopPropagation();
                    playHarpPluck(329.63, "sine", 0.8);
                    setIsMusicPlaying(true);
                    startAmbientMusic(true, "fGFB29lQ-Vs");
                  }}
                >
                  <Heart size={150} className="fill-current" />
                </motion.div>
              ) : (
                // Split Hearts and Rising Picture
                <div className="relative w-[180px] h-[180px] flex items-center justify-center">
                  {/* Left Half */}
                  <motion.div
                    initial={{ x: 0, opacity: 1, rotate: 0 }}
                    animate={{ x: -140, opacity: 0, rotate: -25 }}
                    transition={{ duration: 1.4, ease: "easeOut" }}
                    className="absolute text-rose-600 w-[180px] h-[180px] flex items-center justify-center z-20 pointer-events-none"
                    style={{ clipPath: "polygon(0 0, 50% 0, 50% 100%, 0 100%)" }}
                  >
                    <Heart size={150} className="fill-current" />
                  </motion.div>

                  {/* Right Half */}
                  <motion.div
                    initial={{ x: 0, opacity: 1, rotate: 0 }}
                    animate={{ x: 140, opacity: 0, rotate: 25 }}
                    transition={{ duration: 1.4, ease: "easeOut" }}
                    className="absolute text-rose-600 w-[180px] h-[180px] flex items-center justify-center z-20 pointer-events-none"
                    style={{ clipPath: "polygon(50% 0, 100% 0, 100% 100%, 50% 100%)" }}
                  >
                    <Heart size={150} className="fill-current" />
                  </motion.div>

                  {/* Rising Polaroid Sticker */}
                  <motion.div
                    initial={{ scale: 0.1, y: 80, opacity: 0, rotate: -15 }}
                    animate={{ scale: 1, y: -10, opacity: 1, rotate: 3 }}
                    transition={{ delay: 0.3, duration: 1.3, ease: "backOut" }}
                    className="absolute bg-white p-3.5 pb-6 rounded-2xl shadow-[0_15px_45px_rgba(254,179,173,0.25)] border border-neutral-100/90 w-[200px] md:w-[240px] z-30 flex flex-col items-center select-none romantic-glow"
                  >
                    <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-16 h-5 bg-amber-200/40 backdrop-blur-xs border-x border-amber-300/30 transform rotate-1 shadow-sm opacity-90 pointer-events-none"></div>

                    <div className="aspect-square w-full rounded-xl overflow-hidden bg-slate-50 relative border border-neutral-100 mb-3.5">
                      <img className="w-full h-full object-cover" src={pro} alt="سامية" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#6a0109]/10 to-transparent pointer-events-none"></div>
                    </div>
                    
                    <div className="text-center font-display text-base text-[#6a0109] font-amiri font-bold">
                      سامية يا كل عمري 💖
                    </div>
                  </motion.div>
                </div>
              )}
            </div>

            {/* Input Passcode Form */}
            {!isUnlocking && (
              <motion.form
                key={attempts}
                initial={{ opacity: 0, y: 20 }}
                animate={{ 
                  opacity: 1, 
                  y: 0,
                  x: attempts > 0 ? [-10, 10, -10, 10, -5, 5, 0] : 0
                }}
                transition={{ 
                  x: { type: "spring", stiffness: 350, damping: 12 },
                  delay: attempts > 0 ? 0 : 0.3
                }}
                onSubmit={handleUnlock}
                className="w-full max-w-xs space-y-4 text-center z-10 px-4"
              >
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-rose-300/90 font-sans block">
                    اكتب تاريخ ذكرى مميزة جداً لينا.. 💖
                  </label>
                  <input
                    type="text"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    onFocus={handleFirstInteraction}
                    onKeyDown={handleFirstInteraction}
                    placeholder="حاول ان تدخل كلمه السر"
                    className="w-full px-5 py-3.5 bg-white/5 hover:bg-white/10 focus:bg-white/12 text-white rounded-full border border-white/15 focus:border-rose-400 focus:outline-none text-center placeholder:text-neutral-500 transition-all font-display text-sm tracking-widest leading-none shadow-inner"
                  />
                  {passwordError && (
                    <motion.p
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-[11px] font-semibold text-rose-300 leading-normal pt-1"
                    >
                      {passwordError}
                    </motion.p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-rose-700 hover:bg-rose-600 text-white font-montserrat font-bold text-xs tracking-wider rounded-full shadow-lg hover:shadow-rose-700/20 transition-all cursor-pointer select-none active:scale-95 flex items-center justify-center gap-2"
                >
                  <span>فتح بوابة الحب 🔑</span>
                </button>
              </motion.form>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="home-page"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.6 }}
            className="flex-grow flex flex-col justify-between"
          >
            {/* Main Container / Content Flow */}
            <main className="flex-grow py-8 max-w-3xl w-full mx-auto px-4 relative z-20">
              
              {/* All sections rendered in a single, continuous, highly animated page */}
              <div className="space-y-10 md:space-y-16">
                
                {/* Section 1: Hero & Journey Timeline Preview */}
                <motion.div
                  id="hero-section"
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="space-y-8"
                >
                  
                  {/* Image Hero Section with Backdrop */}
                  <motion.section 
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                    className="relative min-h-[600px] md:h-[620px] w-full rounded-3xl overflow-hidden shadow-2xl group flex flex-col justify-center items-center p-4 md:p-8">
                    <div className="absolute inset-0 z-0 bg-[#1a0204]">
                      <img
                        alt="Birthday Celebration Background"
                        className="w-full h-full object-cover transform scale-100 group-hover:scale-105 transition-transform duration-700 pointer-events-none"
                        src={birthdayBanner}
                      />
                      <div className="absolute inset-0 hero-vignette bg-gradient-to-t from-background via-black/10 to-black/35"></div>
                    </div>

                    {/* Ambient Equalizer Bars */}
                    {isMusicPlaying && (
                      <div className="absolute top-5 left-5 z-20 flex items-end gap-1 px-3 py-2 rounded-xl bg-black/30 backdrop-blur-sm pointer-events-none">
                        <div className="w-1 bg-[#e9c349] h-4 animate-[bounce_0.6s_infinite_alternate]" />
                        <div className="w-1 bg-[#ffe088] h-6 animate-[bounce_0.75s_infinite_60ms_alternate]" />
                        <div className="w-1 bg-[#e9c349] h-3 animate-[bounce_0.5s_infinite_120ms_alternate]" />
                        <div className="w-1 bg-white h-5 animate-[bounce_0.8s_infinite_180ms_alternate]" />
                      </div>
                    )}

                    {/* Central Intimate Card */}
                    <div className="z-10 w-full flex items-center justify-center py-6">
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 15 }}
                        animate={{ 
                          opacity: 1, 
                          scale: 1, 
                          y: [0, -8, 0] 
                        }}
                        transition={{
                          initial: { duration: 0.8 },
                          y: { repeat: Infinity, duration: 4, ease: "easeInOut" }
                        }}
                        className="glass-card w-full max-w-sm p-6 md:p-10 rounded-3xl shadow-2xl flex flex-col items-center gap-4 md:gap-5 relative overflow-hidden text-center border border-white/60 romantic-glow"
                      >
                        
                        {/* Golden design accent watermarks */}
                        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#ffe088]/60 to-transparent"></div>
                        
                        <span className="material-symbols-outlined text-tertiary-fixed-dim text-4xl animate-pulse" style={{ fontVariationSettings: "'FILL' 1" }}>
                          auto_awesome
                        </span>

                        <div className="space-y-1 select-none flex flex-col items-center">
                          <motion.h1
                            animate={{ scale: [1, 1.02, 1] }}
                            transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                            className="font-display font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#6a0109] via-[#8b1d1d] to-[#6a0109] text-4xl xs:text-5xl md:text-6xl tracking-tight leading-normal drop-shadow-sm font-amiri"
                          >
                            {name2}
                          </motion.h1>
                          <div className="w-16 h-[2.5px] bg-gradient-to-r from-transparent via-[#6a0109]/40 to-transparent mx-auto rounded-full mb-1"></div>
                          
                          {/* Birthdate Luxury Badge */}
                          <div className="relative inline-flex flex-col items-center group/badge mt-1.5">
                            {/* Tiny animated glowing stars above birthdate */}
                            <div className="absolute -top-3.5 flex gap-5 pointer-events-none">
                              <span className="text-[9px] animate-ping text-yellow-500">✦</span>
                              <span className="text-[9px] animate-ping text-yellow-500" style={{ animationDelay: '0.5s' }}>✦</span>
                            </div>
                            
                            <div className="px-4 py-2 bg-gradient-to-r from-[#ffe088]/30 via-[#ffe088]/15 to-[#ffe088]/30 border border-[#e9c349]/50 rounded-2xl shadow-sm flex items-center gap-2 transition-transform duration-300 hover:scale-105">
                              <span className="text-sm">👑</span>
                              <span className="font-sans text-xs text-[#6a0109] font-extrabold tracking-widest leading-none">
                                11 • 06 • 2009
                              </span>
                              <span className="text-xs animate-bounce">🎂</span>
                            </div>
                          </div>
                        </div>

                        <motion.p 
                          animate={{ opacity: [0.9, 1, 0.9] }}
                          transition={{ repeat: Infinity, duration: 2.5 }}
                          className="font-display text-lg md:text-xl text-on-surface-variant italic leading-relaxed px-2 font-amiri"
                        >
                          "عامك الجديد وعمري ما يكملوش غير بنور عينيكي وضحكة قلبك الصافية"
                        </motion.p>

                        <div className="flex flex-col gap-3 w-full max-w-[220px]">
                          <button
                            onClick={handleSendLovePulse}
                            className="w-full py-3.5 bg-primary text-on-primary rounded-full font-montserrat font-bold text-xs tracking-widest hover:bg-primary-container hover:shadow-lg hover:shadow-primary/20 transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer shadow-md"
                          >
                            <Heart size={14} className="fill-white" />
                            <span>أرسل حبي</span>
                          </button>
                        </div>
                      </motion.div>
                    </div>

                    {/* Date display label overlay */}
                    <div className="absolute bottom-4 left-4 md:bottom-6 md:left-6 z-10 text-white/95">
                      <div className="flex items-center gap-2 bg-black/75 md:bg-black/40 backdrop-blur-none md:backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 text-[11px] font-sans">
                        <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                        <span>احتفالاً بيوم ميلادك المميز 💖</span>
                      </div>
                    </div>
                  </motion.section>

                  {/* Section 2: Romantic Couple Polaroid Sticker (سامية سر سعادتي) */}
                  <motion.section
                    initial={{ opacity: 0, scale: 0.9, rotate: -6 }}
                    animate={{ opacity: 1, scale: 1, rotate: -2 }}
                    whileHover={{ scale: 1.03, rotate: 1, transition: { duration: 0.3 } }}
                    transition={{ delay: 0.2, duration: 0.6 }}
                    className="bg-white p-5 pb-9 rounded-3xl shadow-xl border border-outline-variant/25 max-w-sm mx-auto transform -rotate-2 relative group hover:shadow-2xl transition-all duration-350 cursor-zoom-in overflow-hidden sticker-glow select-none romantic-glow"
                    onClick={() => {
                      setSelectedPhoto(pro);
                      setIsPhotoModalOpen(true);
                    }}
                  >
                    {/* Decorative tape at the top of the polaroid sticker */}
                    <div className="absolute top-1 left-1/2 -translate-x-1/2 w-28 h-7 bg-amber-200/40 backdrop-blur-xs border-x border-amber-300/30 transform -rotate-1 shadow-sm opacity-80 pointer-events-none"></div>

                    {/* Gold heart badge accent */}
                    <div className="absolute top-3 right-3 z-10 w-8 h-8 bg-[#6a0109] rounded-full flex items-center justify-center shadow-md animate-heart-pulse">
                      <Heart size={14} className="fill-white text-white" />
                    </div>

                    {/* The image container */}
                    <div className="aspect-square w-full rounded-2xl overflow-hidden bg-[#fef8f4] mb-5 border border-neutral-100 relative">
                      <img
                        className="w-full h-full object-cover grayscale-[10%] group-hover:grayscale-0 transition-all duration-500"
                        src={pro}
                        alt="سامية"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#6a0109]/10 to-transparent pointer-events-none"></div>
                    </div>

                    {/* Polaroid bottom text area */}
                    <div className="text-center space-y-1">
                      <p className="font-display text-2xl text-[#6a0109] font-bold font-amiri tracking-wide">
                        سامية
                      </p>
                      <div className="flex items-center justify-center gap-1.5 text-xs text-secondary font-semibold">
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-rose-400"></span>
                        <span>سامية سر سعادتي وعمري 🌹</span>
                      </div>
                    </div>
                  </motion.section>

                  {/* Section 3: Countdown Timer (العد التنازلي الرومانسي الأكثر روعة لعيد الميلاد) */}
                  <motion.section
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                    className="relative overflow-hidden rounded-3xl p-4 sm:p-8 md:p-10 text-center border border-white/60 bg-white/95 md:bg-gradient-to-br md:from-white/60 md:via-[#fef8f4]/50 md:to-white/40 backdrop-blur-none md:backdrop-blur-xl shadow-2xl group romantic-glow select-none"
                  >
                    {/* Immersive background decoration */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-rose-200/10 rounded-full blur-xl opacity-60 pointer-events-none"></div>
                    <div className="absolute bottom-0 left-0 w-40 h-40 bg-amber-200/10 rounded-full blur-xl opacity-60 pointer-events-none"></div>
                    
                    {/* Animated background stars/sparkles */}
                    <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
                      <div className="absolute top-1/4 left-10 w-1.5 h-1.5 bg-yellow-300 rounded-full animate-ping"></div>
                      <div className="absolute top-2/3 right-12 w-2 h-2 bg-rose-400 rounded-full animate-ping" style={{ animationDelay: '1s' }}></div>
                      <div className="absolute bottom-1/5 left-1/3 w-1.5 h-1.5 bg-amber-400 rounded-full animate-ping" style={{ animationDelay: '1.5s' }}></div>
                    </div>

                    <div className="relative z-10 space-y-6">
                      <div className="flex items-center justify-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#6a0109] animate-ping" />
                        <Sparkles size={18} className="text-[#6a0109] animate-bounce" />
                        <h2 className="font-montserrat text-xs md:text-sm text-[#6a0109] uppercase tracking-wider font-extrabold">
                          THE BIRTHDAY COUNTDOWN • العد التنازلي المنتظر
                        </h2>
                        <Sparkles size={18} className="text-[#6a0109] animate-bounce" />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#6a0109] animate-ping" />
                      </div>

                      {timeLeft.isCompleted ? (
                        <motion.div
                          initial={{ scale: 0.97, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.8, ease: "easeOut" }}
                          className="py-8 space-y-5"
                        >
                          {/* Celebration SVG when completed */}
                          <div className="w-36 h-36 mx-auto mb-4 relative">
                            <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-xl">
                              <style>{`
                                @keyframes float-balloon {
                                  0%, 100% { transform: translateY(0) rotate(-1deg); }
                                  50% { transform: translateY(-3px) rotate(1deg); }
                                }
                                @keyframes happy-cake {
                                  0%, 100% { transform: scale(1); }
                                  50% { transform: scale(1.01) translateY(-1px); }
                                }
                                .balloon-left { animation: float-balloon 8s infinite ease-in-out; transform-origin: 25px 85px; }
                                .balloon-right { animation: float-balloon 10s infinite ease-in-out 1s; transform-origin: 95px 85px; }
                                .happy-cake-svg { animation: happy-cake 6s infinite ease-in-out; transform-origin: 60px 80px; }
                              `}</style>
                              
                              {/* Swaying Balloons */}
                              <g className="balloon-left">
                                <path d="M 25 50 C 15 50 15 25 25 25 C 35 25 35 50 25 50 Z" fill="#6a0109" />
                                <path d="M 25 50 L 25 80" stroke="#8b716e" strokeWidth="1" strokeDasharray="2,2" />
                              </g>
                              <g className="balloon-right">
                                <path d="M 95 45 C 85 45 85 20 95 20 C 105 20 105 45 95 45 Z" fill="#e9c349" />
                                <path d="M 95 45 L 95 75" stroke="#8b716e" strokeWidth="1" strokeDasharray="2,2" />
                              </g>

                              {/* Bouncing Cake */}
                              <g className="happy-cake-svg">
                                <rect x="35" y="70" width="50" height="20" rx="3" fill="#ffe088" />
                                <rect x="42" y="55" width="36" height="15" rx="3" fill="#fecbcb" />
                                <circle cx="48" cy="55" r="3" fill="#6a0109" />
                                <circle cx="60" cy="55" r="3" fill="#6a0109" />
                                <circle cx="72" cy="55" r="3" fill="#6a0109" />
                                <rect x="58" y="42" width="4" height="13" fill="#e9c349" />
                                <circle cx="60" cy="36" r="3" fill="#ff4d6d" className="animate-pulse" />
                              </g>
                            </svg>
                          </div>

                          <h3 className="font-display text-3.5xl md:text-4.5xl text-[#6a0109] font-amiri font-bold leading-tight drop-shadow-xs">
                            🎉🎂 كل عام وأنتِ أسعد وأجمل يا سامية! 🎂🎉
                          </h3>
                          <p className="font-sans text-sm md:text-base text-[#7b5455] font-semibold max-w-md mx-auto leading-relaxed">
                            يوم ميلادكِ السعيد بدأ الآن.. جعل الله كل أيامكِ فرحة وسروراً بجانبي ونبضات حبنا لا تنتهي أبداً! 💖✨
                          </p>

                          {/* Beautiful Happy Birthday Yasmsma text & Drawn Heart */}
                          <motion.div 
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4, duration: 0.8 }}
                            className="flex flex-col items-center justify-center gap-3 pt-6 border-t border-[#6a0109]/10 mt-6"
                          >
                            <h4 className="font-amiri text-4xl md:text-5xl text-[#8b1d1d] font-bold tracking-wide drop-shadow-sm leading-normal">
                              عيد ميلاد سعيد يا سمسمة 💖
                            </h4>
                            <div className="relative w-28 h-28">
                              <div className="absolute inset-0 bg-rose-500/10 rounded-full blur-xl opacity-40"></div>
                              <svg viewBox="0 0 100 100" className="w-full h-full stroke-rose-600 fill-none stroke-[2.5] drop-shadow-md">
                                <style>{`
                                  @keyframes draw-heart {
                                    to { stroke-dashoffset: 0; }
                                  }
                                  .heart-path-yasmsma {
                                    stroke-dasharray: 300;
                                    stroke-dashoffset: 300;
                                    animation: draw-heart 2s ease-out forwards;
                                  }
                                `}</style>
                                <path 
                                  className="heart-path-yasmsma" 
                                  d="M50 35C50 35 62 17 78 30C93 43 85 70 50 90C15 70 7 43 22 30C38 17 50 35 50 35Z" 
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </div>
                          </motion.div>
                        </motion.div>
                      ) : (
                        <div className="space-y-6">
                          
                          {/* Magnificent Animated 3D-Like Birthday Cake SVG */}
                          <div className="relative w-32 h-32 md:w-40 md:h-40 mx-auto drop-shadow-2xl flex items-center justify-center">
                            <svg viewBox="0 0 120 120" className="w-full h-full">
                              <defs>
                                <radialGradient id="gold-glow" cx="50%" cy="50%" r="50%">
                                  <stop offset="0%" stopColor="#ffe088" stopOpacity="0.8" />
                                  <stop offset="100%" stopColor="#e9c349" stopOpacity="0" />
                                </radialGradient>
                                <linearGradient id="cake-cream" x1="0%" y1="0%" x2="100%" y2="0%">
                                  <stop offset="0%" stopColor="#ffe088" />
                                  <stop offset="50%" stopColor="#ffffff" />
                                  <stop offset="100%" stopColor="#ffe088" />
                                </linearGradient>
                                <linearGradient id="cake-pink" x1="0%" y1="0%" x2="100%" y2="0%">
                                  <stop offset="0%" stopColor="#ffb3ad" />
                                  <stop offset="50%" stopColor="#fecbcb" />
                                  <stop offset="100%" stopColor="#ffb3ad" />
                                </linearGradient>
                                <linearGradient id="cake-burgundy" x1="0%" y1="0%" x2="100%" y2="0%">
                                  <stop offset="0%" stopColor="#6a0109" />
                                  <stop offset="50%" stopColor="#8b1d1d" />
                                  <stop offset="100%" stopColor="#6a0109" />
                                </linearGradient>
                              </defs>
                              
                              <style>{`
                                @keyframes float-up-heart {
                                  0% { transform: translateY(0) scale(0.6); opacity: 0; }
                                  30% { opacity: 0.85; }
                                  100% { transform: translateY(-40px) scale(1.1); opacity: 0; }
                                }
                                @keyframes flicker-flame-grad {
                                  0%, 100% { transform: scale(1) rotate(-1deg); }
                                  50% { transform: scale(1.15) rotate(2deg); filter: drop-shadow(0 0 6px #ffe088); }
                                }
                                @keyframes swing-balloon-left {
                                  0%, 100% { transform: rotate(-5deg) translateY(0); }
                                  50% { transform: rotate(5deg) translateY(-4px); }
                                }
                                @keyframes swing-balloon-right {
                                  0%, 100% { transform: rotate(4deg) translateY(0); }
                                  50% { transform: rotate(-4deg) translateY(-5px); }
                                }
                                @keyframes star-blink {
                                  0%, 100% { opacity: 0.3; transform: scale(0.8); }
                                  50% { opacity: 1; transform: scale(1.2); }
                                }
                                .flame-anim { animation: flicker-flame-grad 0.8s infinite ease-in-out; transform-origin: 50% 25px; }
                                .heart-float-1 { animation: float-up-heart 3s infinite ease-out; }
                                .heart-float-2 { animation: float-up-heart 3.2s infinite ease-out 1s; }
                                .heart-float-3 { animation: float-up-heart 2.8s infinite ease-out 2s; }
                                .balloon-left-sway { animation: swing-balloon-left 4s infinite ease-in-out; transform-origin: 20px 90px; }
                                .balloon-right-sway { animation: swing-balloon-right 4.5s infinite ease-in-out 0.5s; transform-origin: 100px 90px; }
                                .star-svg-1 { animation: star-blink 1.5s infinite alternate; transform-origin: 15px 40px; }
                                .star-svg-2 { animation: star-blink 2s infinite alternate 0.5s; transform-origin: 105px 45px; }
                              `}</style>
                              
                              {/* Golden Glow Behind the Cake */}
                              <circle cx="60" cy="65" r="45" fill="url(#gold-glow)" />

                              {/* Sparkling Stars */}
                              <g className="star-svg-1">
                                <path d="M 15 40 L 17 43 L 20 40 L 17 37 Z" fill="#ffe088" />
                              </g>
                              <g className="star-svg-2">
                                <path d="M 105 45 L 107 48 L 110 45 L 107 42 Z" fill="#ffe088" />
                              </g>

                              {/* Swaying Balloons */}
                              <g className="balloon-left-sway">
                                <path d="M 20 50 C 10 50 8 20 20 20 C 32 20 30 50 20 50 Z" fill="#6a0109" opacity="0.85" />
                                <path d="M 20 50 L 17 53 L 23 53 Z" fill="#6a0109" />
                                <path d="M 20 53 Q 12 70 20 90" stroke="#8b716e" strokeWidth="1" fill="none" opacity="0.6" />
                              </g>
                              
                              <g className="balloon-right-sway">
                                <path d="M 100 55 C 90 55 88 25 100 25 C 112 25 110 55 100 55 Z" fill="#e9c349" opacity="0.85" />
                                <path d="M 100 55 L 97 58 L 103 58 Z" fill="#e9c349" />
                                <path d="M 100 58 Q 108 75 100 95" stroke="#8b716e" strokeWidth="1" fill="none" opacity="0.6" />
                              </g>

                              {/* Gold Plate */}
                              <path d="M 20 92 L 100 92 Q 106 92 106 94 Q 106 96 100 96 L 20 96 Q 14 96 14 94 Q 14 92 20 92 Z" fill="#e9c349" />

                              {/* Cake Tiers */}
                              {/* Bottom Tier (Burgundy/Chocolate) */}
                              <rect x="26" y="72" width="68" height="20" rx="4" fill="url(#cake-burgundy)" />
                              <path d="M 26 72 Q 43 76 60 72 Q 77 68 94 72 L 94 77 Q 77 73 60 77 Q 43 81 26 77 Z" fill="#fecbcb" opacity="0.4" />

                              {/* Middle Tier (Soft Pink) */}
                              <rect x="34" y="52" width="52" height="20" rx="3" fill="url(#cake-pink)" />
                              <path d="M 34 52 Q 47 55 60 52 Q 73 49 86 52 L 86 56 Q 73 53 60 56 Q 47 59 34 56 Z" fill="#ffffff" opacity="0.6" />

                              {/* Top Tier (Cream) */}
                              <rect x="42" y="32" width="36" height="20" rx="3" fill="url(#cake-cream)" />
                              <path d="M 42 32 Q 51 35 60 32 Q 69 29 78 32 L 78 36 Q 69 33 60 36 Q 51 39 42 36 Z" fill="#6a0109" opacity="0.25" />

                              {/* Strawberry Toppings */}
                              <circle cx="47" cy="30" r="2.5" fill="#ff4d6d" />
                              <circle cx="60" cy="30" r="2.5" fill="#ff4d6d" />
                              <circle cx="73" cy="30" r="2.5" fill="#ff4d6d" />

                              {/* Three Candles with Flames */}
                              {/* Left Candle */}
                              <rect x="48" y="16" width="3" height="16" rx="0.5" fill="#e9c349" />
                              <path className="flame-anim" d="M 49.5 5 C 51 9 52 12 49.5 15 C 47 12 48 9 49.5 5 Z" fill="#ff4d6d" style={{ transformOrigin: '49.5px 16px' }} />
                              
                              {/* Center Candle */}
                              <rect x="58.5" y="12" width="3" height="20" rx="0.5" fill="#6a0109" />
                              <path className="flame-anim" d="M 60 1 C 61.5 5 62.5 8 60 11 C 57.5 8 58.5 5 60 1 Z" fill="#ffe088" style={{ transformOrigin: '60px 12px' }} />

                              {/* Right Candle */}
                              <rect x="69" y="16" width="3" height="16" rx="0.5" fill="#e9c349" />
                              <path className="flame-anim" d="M 70.5 5 C 72 9 73 12 70.5 15 C 68 12 69 9 70.5 5 Z" fill="#ff4d6d" style={{ transformOrigin: '70.5px 16px' }} />

                              {/* Floating Hearts */}
                              <path className="heart-float-1 text-rose-500 fill-current" d="M 35 15 C 33 12 29 12 27 15 C 25 18 30 22 35 25 C 40 22 45 18 43 15 C 41 12 37 12 35 15 Z" transform="scale(0.5)" style={{ transformOrigin: '35px 15px' }} />
                              <path className="heart-float-2 text-rose-400 fill-current" d="M 85 10 C 83 7 79 7 77 10 C 75 13 80 17 85 20 C 90 17 95 13 93 10 C 91 7 87 7 85 10 Z" transform="scale(0.4)" style={{ transformOrigin: '85px 10px' }} />
                              <path className="heart-float-3 text-red-500 fill-current" d="M 60 -5 C 58 -8 54 -8 52 -5 C 50 -2 55 2 60 5 C 65 2 70 -2 68 -5 C 66 -8 62 -8 60 -5 Z" transform="scale(0.45)" style={{ transformOrigin: '60px -5px' }} />
                            </svg>
                          </div>

                          <h3 className="font-sans text-lg md:text-2.5xl text-primary font-extrabold leading-relaxed px-4 tracking-normal">
                            الوقت المتبقي على عيد ميلاد اجمل انسانه في الكون 💖
                          </h3>
                          
                          {/* Enhancing time units to gorgeous rounded dials with gold border and shadows */}
                          <div className="flex justify-center gap-1.5 xs:gap-2.5 md:gap-4 max-w-md mx-auto pt-2">
                            {/* Days Card */}
                            <motion.div 
                              whileHover={{ scale: 1.08, y: -4 }}
                              className="w-14 h-18 xs:w-16 xs:h-20 md:w-20 md:h-24 bg-white/95 md:bg-white/70 backdrop-blur-none md:backdrop-blur-md rounded-2xl border border-white/60 shadow-lg flex flex-col items-center justify-center relative group/card overflow-hidden"
                            >
                              <div className="absolute top-0 inset-x-0 h-[3px] bg-[#6a0109]/30"></div>
                              <span className="font-sans font-extrabold text-xl xs:text-2xl md:text-3.5xl text-primary tracking-tighter leading-none">
                                {timeLeft.days}
                              </span>
                              <span className="text-[9px] xs:text-[10px] md:text-xs text-secondary font-bold font-sans mt-1 md:mt-2 tracking-normal">يوم</span>
                            </motion.div>
                            
                            {/* Hours Card */}
                            <motion.div 
                              whileHover={{ scale: 1.08, y: -4 }}
                              className="w-14 h-18 xs:w-16 xs:h-20 md:w-20 md:h-24 bg-white/95 md:bg-white/70 backdrop-blur-none md:backdrop-blur-md rounded-2xl border border-white/60 shadow-lg flex flex-col items-center justify-center relative group/card overflow-hidden"
                            >
                              <div className="absolute top-0 inset-x-0 h-[3px] bg-[#ffe088]"></div>
                              <span className="font-sans font-extrabold text-xl xs:text-2xl md:text-3.5xl text-primary tracking-tighter leading-none">
                                {timeLeft.hours}
                              </span>
                              <span className="text-[9px] xs:text-[10px] md:text-xs text-secondary font-bold font-sans mt-1 md:mt-2 tracking-normal">ساعة</span>
                            </motion.div>
                            
                            {/* Minutes Card */}
                            <motion.div 
                              whileHover={{ scale: 1.08, y: -4 }}
                              className="w-14 h-18 xs:w-16 xs:h-20 md:w-20 md:h-24 bg-white/95 md:bg-white/70 backdrop-blur-none md:backdrop-blur-md rounded-2xl border border-white/60 shadow-lg flex flex-col items-center justify-center relative group/card overflow-hidden"
                            >
                              <div className="absolute top-0 inset-x-0 h-[3px] bg-[#ffe088]"></div>
                              <span className="font-sans font-extrabold text-xl xs:text-2xl md:text-3.5xl text-primary tracking-tighter leading-none">
                                {timeLeft.minutes}
                              </span>
                              <span className="text-[9px] xs:text-[10px] md:text-xs text-secondary font-bold font-sans mt-1 md:mt-2 tracking-normal">دقيقة</span>
                            </motion.div>
                            
                            {/* Seconds Card */}
                            <motion.div 
                              whileHover={{ scale: 1.08, y: -4 }}
                              className="w-14 h-18 xs:w-16 xs:h-20 md:w-20 md:h-24 bg-white/95 md:bg-white/70 backdrop-blur-none md:backdrop-blur-md rounded-2xl border border-[#ffe088] shadow-lg flex flex-col items-center justify-center relative overflow-hidden"
                            >
                              <div className="absolute top-0 inset-x-0 h-[3px] bg-[#6a0109]"></div>
                              <span className="font-sans font-extrabold text-xl xs:text-2xl md:text-3.5xl text-secondary tracking-tighter leading-none animate-[pulse_1s_infinite]">
                                {timeLeft.seconds}
                              </span>
                              <span className="text-[9px] xs:text-[10px] md:text-xs text-secondary font-bold font-sans mt-1 md:mt-2 tracking-normal">ثانية</span>
                            </motion.div>
                          </div>

                          {/* Decorative Date and Target info */}
                          <div className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-[#7b5455] font-semibold pt-6 pb-2 w-full text-center">
                            <span className="inline-block w-2 h-2 rounded-full bg-rose-500 animate-ping shrink-0"></span>
                            <Calendar size={16} className="text-[#6a0109] shrink-0" />
                            <span className="font-sans tracking-wide">الموعد المنتظر: 11 يونيو 2026</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.section>

                  {/* Personal Message Card (Typewriter Display Loop) */}
                  <motion.section 
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                    className="bg-primary text-on-primary rounded-3xl p-5 sm:p-8 md:p-12 shadow-xl relative overflow-hidden group romantic-glow">
                    <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none select-none">
                      <span className="material-symbols-outlined text-[180px] rotate-12">
                        favorite
                      </span>
                    </div>

                    <div className="relative z-10 space-y-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Mail size={16} className="text-tertiary-fixed animate-bounce" />
                          <h2 className="font-montserrat text-xs text-tertiary-fixed uppercase tracking-wider font-semibold">
                            A PERSONAL WISH • أمنية خاصة
                          </h2>
                        </div>
                        
                        <span className="text-[11px] bg-white/12 text-white px-3 py-1.5 rounded-full flex items-center gap-1.5 cursor-default select-none animate-pulse">
                          ✨ أمنية خاصة مهدية لكِ
                        </span>
                      </div>

                      {/* Typing animation block with gold neon glow */}
                      <div className="min-h-[105px] md:min-h-[75px] flex items-center text-right justify-start">
                        <p 
                          className="font-display text-xl md:text-2.5xl leading-relaxed font-amiri text-white typewriter-text px-1 transition-all duration-300"
                          style={{ textShadow: "0 0 12px rgba(255, 224, 136, 0.65)" }}
                        >
                          {typewriterText}
                        </p>
                      </div>

                      {/* Decorative Mood tags */}
                      <div className="pt-4 border-t border-white/10 flex flex-wrap gap-2.5">
                        {wishes[currentWishIndex]?.tags.map((tag, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1.5 text-xs bg-white/8 hover:bg-white/15 px-3 py-1.5 rounded-full text-white transition-colors cursor-default"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.section>

                </motion.div>

                {/* Photo Album Section */}
                <motion.section
                  initial={{ opacity: 0, scale: 0.95, y: 30 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="relative overflow-hidden rounded-3xl p-5 sm:p-8 md:p-12 shadow-2xl border border-white/50 bg-white/95 md:bg-gradient-to-br md:from-white/60 md:via-[#fef8f4]/50 md:to-white/40 backdrop-blur-none md:backdrop-blur-xl group romantic-glow select-none"
                >
                  <div className="relative z-20 w-full flex flex-col items-center space-y-8">
                    <div className="flex items-center justify-center gap-3 w-full">
                      <Camera size={22} className="text-[#6a0109] animate-pulse" />
                      <h2 className="font-montserrat text-lg md:text-xl text-[#6a0109] uppercase tracking-widest font-extrabold text-center">
                        ALBUM OF MEMORIES • ألبوم الذكريات
                      </h2>
                      <Camera size={22} className="text-[#6a0109] animate-pulse" />
                    </div>

                    <p className="font-sans text-xs md:text-sm text-[#7b5455] font-semibold text-center max-w-lg leading-relaxed px-2">
                      صور محفورة في القلب، ولحظات لا تُنسى بتفاصيلها الجميلة. اضغطي على أي صورة لرؤيتها بوضوح وحفظها كذكرى مخلدة 🌹
                    </p>

                    <div className="w-full relative mt-4">
                      <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 w-full px-2 pb-6 pt-6 hide-scrollbar items-center">
                        {ALBUM_PHOTOS.map((photo, index) => (
                          <motion.div
                            key={index}
                            initial={{ opacity: 0, scale: 0.9, rotate: index % 2 === 0 ? -4 : 4 }}
                            whileInView={{ opacity: 1, scale: 1, rotate: index % 2 === 0 ? -2 : 2 }}
                            viewport={{ once: true, margin: "-50px" }}
                            whileHover={{ scale: 1.05, rotate: 0, zIndex: 30 }}
                            transition={{ type: "spring", stiffness: 300, damping: 20 }}
                            className="relative w-44 sm:w-56 aspect-[4/5] snap-center shrink-0 rounded-xl shadow-md cursor-zoom-in group/photo border-2 border-white/90 bg-white p-1.5 flex flex-col sticker-glow"
                            onClick={() => {
                              setSelectedPhoto(photo);
                              setIsPhotoModalOpen(true);
                            }}
                          >
                            <div className="w-full h-full rounded-lg overflow-hidden relative border border-neutral-100">
                              <img
                                src={photo}
                                alt={`صورة رومانسية ${index + 1}`}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover/photo:scale-110"
                              />
                            </div>
                          </motion.div>
                        ))}
                      </div>

                      {/* Swipe Guide Text */}
                      <div className="flex items-center justify-center gap-2 mt-1 text-[#7b5455] font-semibold text-[10px] sm:text-xs opacity-80">
                        <span className="animate-bounce-horizontal text-base">👈</span>
                        <span>مرري للتصفح</span>
                        <span className="animate-bounce-horizontal text-base">👉</span>
                      </div>
                    </div>
                  </div>
                </motion.section>

                {/* Premium Final Love Letter Card */}
                <motion.section
                  initial={{ opacity: 0, scale: 0.95, y: 30 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="relative overflow-hidden rounded-3xl p-4 sm:p-8 md:p-12 text-right shadow-2xl border border-white/50 bg-[#12080a] min-h-[420px] flex items-center justify-center"
                  style={{
                    backgroundImage: `url(${loveLetterBg})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }}
                >
                  {/* Vignette Overlay for readability */}
                  <div className="absolute inset-0 bg-black/55 backdrop-blur-[1px] z-0"></div>

                  {/* Glowing decorative floating hearts */}
                  <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden opacity-80">
                    <span className="absolute text-rose-500/20 text-4xl top-8 left-12 select-none animate-pulse">💖</span>
                    <span className="absolute text-rose-400/25 text-3xl bottom-12 right-20 select-none animate-bounce" style={{ animationDelay: "1s" }}>💗</span>
                    <span className="absolute text-yellow-300/30 text-2xl top-1/3 right-1/4 select-none animate-ping">✦</span>
                  </div>

                  <div className="relative z-20 w-full flex flex-col items-center">
                    <AnimatePresence mode="wait">
                      {!isEnvelopeOpen ? (
                        /* Envelope Closed State */
                        <motion.div
                          key="envelope-closed"
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9, y: -20 }}
                          transition={{ duration: 0.5 }}
                          className="w-full max-w-md bg-gradient-to-b from-[#4a0b12]/95 to-[#1a0205]/98 border-2 border-[#ffe088]/60 p-5 sm:p-8 md:p-10 rounded-3xl text-center shadow-[0_15px_40px_rgba(0,0,0,0.6)] relative overflow-hidden flex flex-col items-center gap-6 group"
                        >
                          {/* Envelope Decorative Flap Lines */}
                          <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-transparent via-[#ffe088]/80 to-transparent"></div>
                          
                          {/* Envelope seal icon/heart */}
                          <div className="w-20 h-20 rounded-full bg-[#120406]/85 border-2 border-[#ffe088]/40 flex items-center justify-center shadow-inner relative mb-2">
                            <motion.button
                              whileHover={{ scale: 1.15 }}
                              whileTap={{ scale: 0.9 }}
                              animate={{ scale: [1, 1.12, 1] }}
                              transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                              onClick={() => {
                                setIsEnvelopeOpen(true);
                                playChimeCascade();
                              }}
                              className="w-14 h-14 rounded-full bg-gradient-to-br from-rose-500 to-rose-700 hover:from-rose-600 hover:to-rose-800 flex items-center justify-center shadow-lg shadow-rose-600/40 border border-rose-400 cursor-pointer focus:outline-none"
                              title="اضغطي لفتح الرسالة"
                            >
                              <Heart size={24} className="text-white fill-white" />
                            </motion.button>
                          </div>

                          <div className="space-y-2 select-none">
                            <h3 className="font-display font-bold text-xl sm:text-2xl text-[#ffe088] font-amiri tracking-wide leading-normal">
                              رسالة حب سرية مخصصة لسمسة 💖
                            </h3>
                            <p className="font-sans text-xs sm:text-sm text-neutral-300 leading-relaxed px-4">
                              اضغطي على الختم في المنتصف لفتح الرسالة الخاصة والاستماع للألحان 💌
                            </p>
                          </div>
                        </motion.div>
                      ) : (
                        /* Envelope Opened (Letter Content) State */
                        <motion.div
                          key="envelope-opened"
                          initial={{ opacity: 0, y: 40, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 20, scale: 0.95 }}
                          transition={{ type: "spring", stiffness: 100, damping: 15 }}
                          className="w-full max-w-xl bg-gradient-to-b from-[#1c070b]/96 to-[#0e0305]/98 border-2 border-[#ffe088]/80 p-5 sm:p-10 md:p-12 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.8)] relative text-right space-y-6 overflow-hidden"
                        >
                          {/* Gold corners */}
                          <div className="absolute top-2.5 left-2.5 sm:top-3.5 sm:left-3.5 w-3.5 h-3.5 sm:w-5 sm:h-5 border-t-2 border-l-2 border-[#ffe088]/80 rounded-tl-sm pointer-events-none"></div>
                          <div className="absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 w-3.5 h-3.5 sm:w-5 sm:h-5 border-t-2 border-r-2 border-[#ffe088]/80 rounded-tr-sm pointer-events-none"></div>
                          <div className="absolute bottom-2.5 left-2.5 sm:bottom-3.5 sm:left-3.5 w-3.5 h-3.5 sm:w-5 sm:h-5 border-b-2 border-l-2 border-[#ffe088]/80 rounded-bl-sm pointer-events-none"></div>
                          <div className="absolute bottom-2.5 right-2.5 sm:bottom-3.5 sm:right-3.5 w-3.5 h-3.5 sm:w-5 sm:h-5 border-b-2 border-r-2 border-[#ffe088]/80 rounded-br-sm pointer-events-none"></div>

                          <div className="flex flex-col-reverse sm:flex-row gap-3 sm:gap-0 justify-between items-center border-b border-[#ffe088]/20 pb-4 mb-2 select-none">
                            <button
                              onClick={() => setIsEnvelopeOpen(false)}
                              className="text-[10px] sm:text-xs text-rose-300/80 hover:text-rose-300 bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-full border border-rose-300/20 transition-all flex items-center gap-1 active:scale-95 cursor-pointer"
                            >
                              <span>إعادة غلق الرسالة ✉️</span>
                            </button>
                            <span className="font-montserrat text-[9px] sm:text-[10px] text-[#ffe088] font-bold tracking-normal sm:tracking-widest uppercase text-center">
                              PRIVATE LETTER • رسالة خاصة
                            </span>
                          </div>

                          <div className="space-y-4 font-display leading-relaxed text-[#fecbcb] text-right font-amiri text-sm sm:text-base md:text-lg">
                            <p className="text-xl sm:text-2.5xl text-transparent bg-clip-text bg-gradient-to-r from-[#ffe088] via-white to-[#ffe088] font-bold text-center leading-normal mb-6" style={{ textShadow: "0 2px 10px rgba(255,224,136,0.3)" }}>
                              عيد ميلاد أحلى وأجمل وأطيب 17 في الدنيا كلها.. 🎂✨
                            </p>
                            
                            <p className="text-neutral-200 indent-4">
                              كل سنة وأنتِ طيبة يا أجمل حاجة حصلتلي في حياتي. النهار ده مش مجرد عيد ميلادك، ده يوم مميز عشان اتولدت فيه أغلى إنسانة في حياتي.
                            </p>
                            
                            <p className="text-neutral-200">
                              كل سنة وأنتِ حبيبتي، وصاحبتي، وبنتي، وأجمل قدر ربنا كتبهولي. كل سنة وأنتِ جنبي، وسندي، وفرحتي. ربنا يديم ضحكتك السكر اللي بموت فيها دي وتفضل تنور أي مكان.
                            </p>
                            
                            <p className="text-neutral-200">
                              ربنا يسعد قلبك زي ما بتسعدي قلبي كل يوم. يا رب أفضل طول العمر أشوف الفرحة في عينيكي وأكون سبب في ابتسامتك. نفسي والله كل أعياد ميلادك نحتفل بيها سوا وإحنا بنحقق أحلامنا، وبإذن الله في يوم من الأيام أكون موجود جنبك ونحتفل بيه مع بعض.
                            </p>
                            
                            <p className="text-neutral-200">
                              يا رب السنة دي تكون مليانة فرحة ونجاح وتحقيق لكل اللي نفسك فيه، وتفضلي دايماً سبب سعادتي وضحكتي. ربنا يخليكي ليا يا رب وميحرمنيش منك أبداً يا أحلى وأطيب سمسة في الدنيا كلها!
                            </p>
                            
                            <div className="pt-6 border-t border-[#ffe088]/20 text-center select-none">
                              <motion.p 
                                animate={{ scale: [1, 1.05, 1] }}
                                transition={{ repeat: Infinity, duration: 2 }}
                                className="text-xl sm:text-3xl text-rose-400 font-extrabold leading-none tracking-normal sm:tracking-widest pt-2 font-display"
                              >
                                بحبكككككككككككككك 💗💗💗
                              </motion.p>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.section>
              </div>
            </main>

            {/* Beautiful footer with copyright and WhatsApp contact */}
            <footer className="w-full py-8 text-center border-t border-[#6a0109]/10 bg-gradient-to-b from-transparent to-[#ffe088]/5 flex flex-col items-center justify-center gap-3 select-none">
              <p className="font-amiri text-base sm:text-lg text-[#6a0109] font-bold">
                شكراً لمشاركتنا لحظاتكم السعيدة 🌹
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-6 text-xs text-[#7b5455] font-semibold font-sans">
                <span className="flex items-center gap-1">
                  <span>حقوق الطبع محفوظة © لـ</span>
                  <span className="font-extrabold text-[#6a0109] tracking-wider">WIL</span>
                </span>
                
                <span className="hidden sm:inline text-neutral-300">|</span>
                
                <a
                  href="https://wa.me/201066787955"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 hover:text-[#25D366] transition-colors active:scale-95 cursor-pointer bg-[#25D366]/10 hover:bg-[#25D366]/15 px-3 py-1.5 rounded-full border border-[#25D366]/20 text-neutral-600 hover:text-green-700"
                >
                  <span className="w-2 h-2 rounded-full bg-[#25D366] animate-pulse shrink-0"></span>
                  <span className="font-mono tracking-wider">01066787955</span>
                  <span className="text-[10px] bg-[#25D366]/20 px-2 py-0.5 rounded-full text-[#1b7e3e] font-bold">مراسلة الصفحة</span>
                </a>
              </div>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- Overlay Modals & Dialogs --- */}
      <AnimatePresence>
        {isPhotoModalOpen && selectedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 cursor-zoom-out"
            onClick={() => setIsPhotoModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative max-w-2xl w-full rounded-2xl overflow-hidden bg-neutral-900 border border-white/10"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setIsPhotoModalOpen(false)}
                className="absolute top-4 right-4 z-10 bg-black/60 hover:bg-black/90 text-white p-2 rounded-full cursor-pointer transition-colors"
              >
                <X size={20} />
              </button>

              <img className="w-full h-auto max-h-[82vh] object-contain mx-auto" src={selectedPhoto} alt="جاري التحميل" />

              <div className="bg-neutral-900/90 text-white p-4 text-center text-xs font-sans tracking-wider border-t border-white/5 flex items-center justify-center gap-3">
                <span>تخليد المودة بالذكرى السعيدة 🌹</span>
                <button
                  onClick={() => {
                    const a = document.createElement("a");
                    a.href = selectedPhoto;
                    a.target = "_blank";
                    a.download = `TarekSamia_Moment_${Date.now()}.png`;
                    a.click();
                    showToast("افتح الصورة في علامة تبويب جديدة لتصفحها وحفظها! 💻📱");
                  }}
                  className="bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-full flex items-center gap-1.5 transition-colors text-[10px]"
                >
                  <Download size={11} />
                  <span>تحميل مباشر</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
