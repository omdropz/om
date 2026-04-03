import React, { useState, useEffect, useRef } from 'react';

// === Custom Hooks & Utility Components ===

// Yeh hook check karta hai ki element screen par dikh raha hai ya nahi (Scroll Animation ke liye)
const useOnScreen = (options) => {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setIsVisible(true);
    }, options);
    if (ref.current) observer.observe(ref.current);
    return () => {
      if (ref.current) observer.unobserve(ref.current);
    };
  }, [ref, options]);

  return [ref, isVisible];
};

// FadeIn component jo scroll karne par elements ko animate karta hai
const FadeIn = ({ children, delay = 0, direction = 'up', className = '' }) => {
  const [ref, isVisible] = useOnScreen({ threshold: 0.1 });

  let translateClass = 'translate-y-10';
  if (direction === 'left') translateClass = '-translate-x-10';
  if (direction === 'right') translateClass = 'translate-x-10';
  if (direction === 'none') translateClass = 'scale-95';

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-1000 ease-out will-change-transform ${isVisible ? 'opacity-100 translate-y-0 translate-x-0 scale-100' : `opacity-0 ${translateClass}`
        } ${className}`}
    >
      {children}
    </div>
  );
};

// 3D Tilt Card Effect with Dynamic Spotlight Glow (NEW!)
const TiltCard = ({ children, className = '' }) => {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [mousePos, setMousePos] = useState({ x: -1000, y: -1000 });
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Tilt Calculation
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -10; // Slightly reduced for smoothness
    const rotateY = ((x - centerX) / centerX) * 10;

    setTilt({ x: rotateX, y: rotateY });
    setMousePos({ x, y }); // Spotlight calculation
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
    setMousePos({ x: -1000, y: -1000 }); // Hide spotlight
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale3d(1, 1, 1)`,
        transition: 'transform 0.2s ease-out'
      }}
      className={`will-change-transform transform-style-3d relative overflow-hidden group ${className}`}
    >
      {/* Dynamic Spotlight Effect Background */}
      <div
        className="absolute inset-0 z-0 transition-opacity duration-300 opacity-0 group-hover:opacity-100 pointer-events-none"
        style={{
          background: `radial-gradient(500px circle at ${mousePos.x}px ${mousePos.y}px, rgba(236, 72, 153, 0.15), transparent 40%)`
        }}
      />
      {children}
    </div>
  );
};

// === Cute Animated Mascot Component ===
const CuteMascot = ({ cursorPos, cursorHover }) => {
  const mascotRef = useRef(null);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!mascotRef.current) return;
    const rect = mascotRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const deltaX = cursorPos.x - centerX;
    const deltaY = cursorPos.y - centerY;

    const angle = Math.atan2(deltaY, deltaX);
    const distance = Math.min(Math.sqrt(deltaX * deltaX + deltaY * deltaY) * 0.04, 6);

    setEyeOffset({
      x: Math.cos(angle) * distance,
      y: Math.sin(angle) * distance
    });
  }, [cursorPos]);

  return (
    <div className="fixed bottom-10 right-10 z-[100] pointer-events-none hidden md:block">
      <div className={`absolute -top-12 -left-16 bg-white text-pink-600 font-bold px-4 py-2 rounded-2xl rounded-br-none shadow-[0_0_20px_rgba(236,72,153,0.4)] text-sm transition-all duration-300 transform ${cursorHover ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-50 translate-y-4'}`}>
        Let's Connect! ✨
      </div>

      <div
        ref={mascotRef}
        className="w-24 h-24 bg-gradient-to-tr from-pink-500 to-purple-500 rounded-[40%] animate-float shadow-[0_10px_40px_rgba(236,72,153,0.5)] flex flex-col items-center justify-center border-4 border-[#050505] relative overflow-hidden pointer-events-auto cursor-none group transition-transform duration-300 hover:scale-110 hover:shadow-[0_10px_50px_rgba(236,72,153,0.8)]"
      >
        <div className="absolute top-2 left-2 w-6 h-6 bg-white/30 rounded-full blur-[2px]"></div>

        <div className="flex gap-4 relative top-[-4px] animate-blink">
          <div className="w-5 h-7 bg-white rounded-full flex justify-center items-center shadow-inner overflow-hidden">
            {cursorHover ? (
              <span className="text-[12px] animate-pulse">❤️</span>
            ) : (
              <div
                className="w-3 h-3 bg-[#050505] rounded-full transition-transform duration-75"
                style={{ transform: `translate(${eyeOffset.x}px, ${eyeOffset.y}px)` }}
              />
            )}
          </div>
          <div className="w-5 h-7 bg-white rounded-full flex justify-center items-center shadow-inner overflow-hidden">
            {cursorHover ? (
              <span className="text-[12px] animate-pulse">❤️</span>
            ) : (
              <div
                className="w-3 h-3 bg-[#050505] rounded-full transition-transform duration-75"
                style={{ transform: `translate(${eyeOffset.x}px, ${eyeOffset.y}px)` }}
              />
            )}
          </div>
        </div>

        <div className={`absolute bottom-5 transition-all duration-300 ${cursorHover ? 'w-6 h-5 bg-[#050505] rounded-b-full rounded-t-sm' : 'w-4 h-1.5 bg-[#050505] rounded-full'
          }`}>
          {cursorHover && (
            <div className="absolute bottom-0 left-1 w-4 h-2.5 bg-pink-400 rounded-t-full"></div>
          )}
        </div>
      </div>
    </div>
  );
};

// === 3D Physics Bouncing Tech Stack Component ===
const InteractiveTechStack = () => {
  const canvasRef = useRef(null);

  const techList = [
    { text: 'React.js', color: '#61DAFB' },
    { text: 'Node.js', color: '#68A063' },
    { text: 'Python', color: '#FFD43B' },
    { text: 'Java', color: '#f89820' },
    { text: 'JavaScript', color: '#F7DF1E' },
    { text: 'HTML', color: '#E34F26' },
    { text: 'CSS', color: '#1572B6' },
    { text: 'MongoDB', color: '#4DB33D' },
    { text: 'SQL', color: '#00758F' },
    { text: 'Tailwind', color: '#06B6D4' }
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Canvas dimensions setup
    let width = canvas.parentElement.clientWidth;
    let height = 500;
    canvas.width = width;
    canvas.height = height;

    const resize = () => {
      width = canvas.parentElement.clientWidth;
      canvas.width = width;
    };
    window.addEventListener('resize', resize);

    // Ball Class Physics
    class Ball {
      constructor(x, y, radius, text, color) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.text = text;
        this.color = color;
        this.vx = (Math.random() - 0.5) * 20;
        this.vy = (Math.random() - 0.5) * 20;
        this.mass = radius;
      }

      update(mouse) {
        this.vy += 0.4;
        this.vx *= 0.98;
        this.vy *= 0.98;

        if (mouse.x !== null && mouse.y !== null) {
          let dx = this.x - mouse.x;
          let dy = this.y - mouse.y;
          let dist = Math.sqrt(dx * dx + dy * dy);
          let minDist = this.radius + 150;

          if (dist < minDist) {
            let force = (minDist - dist) / minDist;
            this.vx += (dx / dist) * force * 3;
            this.vy += (dy / dist) * force * 3;
          }
        }

        this.x += this.vx;
        this.y += this.vy;

        if (this.x + this.radius > width) {
          this.x = width - this.radius;
          this.vx *= -0.7;
        } else if (this.x - this.radius < 0) {
          this.x = this.radius;
          this.vx *= -0.7;
        }

        if (this.y + this.radius > height) {
          this.y = height - this.radius;
          this.vy *= -0.7;
        } else if (this.y - this.radius < 0) {
          this.y = this.radius;
          this.vy *= -0.7;
        }
      }

      draw(ctx) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);

        let gradient = ctx.createRadialGradient(
          this.x - this.radius / 3,
          this.y - this.radius / 3,
          this.radius / 10,
          this.x,
          this.y,
          this.radius
        );
        gradient.addColorStop(0, '#ffffff');
        gradient.addColorStop(0.8, '#e0e0e0');
        gradient.addColorStop(1, '#909090');

        ctx.fillStyle = gradient;
        ctx.fill();

        ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
        ctx.shadowBlur = 15;
        ctx.shadowOffsetX = 5;
        ctx.shadowOffsetY = 10;
        ctx.fill();
        ctx.shadowColor = 'transparent';

        ctx.fillStyle = this.color;
        let fontSize = this.radius * 0.35;
        ctx.font = `bold ${fontSize}px Anton, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        ctx.shadowColor = 'rgba(0,0,0,0.2)';
        ctx.shadowBlur = 4;
        ctx.fillText(this.text, this.x, this.y);

        ctx.closePath();
        ctx.restore();
      }
    }

    let balls = [];
    const isMobile = window.innerWidth < 768;
    const baseRadius = isMobile ? 40 : 65;

    techList.forEach((tech) => {
      let radius = baseRadius + Math.random() * 10;
      let x = Math.random() * (width - radius * 2) + radius;
      let y = Math.random() * (height / 2) + radius;
      balls.push(new Ball(x, y, radius, tech.text, tech.color));
    });

    const resolveCollisions = () => {
      for (let i = 0; i < balls.length; i++) {
        for (let j = i + 1; j < balls.length; j++) {
          let dx = balls[j].x - balls[i].x;
          let dy = balls[j].y - balls[i].y;
          let dist = Math.sqrt(dx * dx + dy * dy);
          let minDist = balls[i].radius + balls[j].radius;

          if (dist < minDist) {
            let angle = Math.atan2(dy, dx);
            let overlap = minDist - dist;

            let moveX = Math.cos(angle) * (overlap / 2);
            let moveY = Math.sin(angle) * (overlap / 2);

            balls[i].x -= moveX;
            balls[i].y -= moveY;
            balls[j].x += moveX;
            balls[j].y += moveY;

            let nx = Math.cos(angle);
            let ny = Math.sin(angle);

            let kx = balls[i].vx - balls[j].vx;
            let ky = balls[i].vy - balls[j].vy;

            let p = 2 * (nx * kx + ny * ky) / (balls[i].mass + balls[j].mass);

            balls[i].vx -= p * balls[j].mass * nx;
            balls[i].vy -= p * balls[j].mass * ny;
            balls[j].vx += p * balls[i].mass * nx;
            balls[j].vy += p * balls[i].mass * ny;

            balls[i].vx *= 0.9;
            balls[i].vy *= 0.9;
            balls[j].vx *= 0.9;
            balls[j].vy *= 0.9;
          }
        }
      }
    };

    let mouse = { x: null, y: null };
    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };
    const handleMouseLeave = () => {
      mouse.x = null;
      mouse.y = null;
    };

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', handleMouseLeave);

    const handleTouchMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.touches[0].clientX - rect.left;
      mouse.y = e.touches[0].clientY - rect.top;
    };
    canvas.addEventListener('touchmove', handleTouchMove);
    canvas.addEventListener('touchend', handleMouseLeave);

    let animationFrameId;
    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      resolveCollisions();
      resolveCollisions();

      balls.forEach((ball) => {
        ball.update(mouse);
        ball.draw(ctx);
      });
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseleave', handleMouseLeave);
      canvas.removeEventListener('touchmove', handleTouchMove);
      canvas.removeEventListener('touchend', handleMouseLeave);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="w-full relative rounded-[2.5rem] overflow-hidden border border-white/10 bg-gradient-to-b from-white/5 to-transparent cursor-crosshair">
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.05)_0%,transparent_70%)]"></div>
      <canvas ref={canvasRef} className="block w-full touch-none" />
      <div className="absolute top-4 left-0 w-full text-center pointer-events-none opacity-50">
        <p className="text-sm tracking-[0.2em] font-bold text-gray-400">PLAY WITH THE BALLS</p>
      </div>
    </div>
  );
};


// === Main Application Component ===
export default function App() {
  const [cursorPos, setCursorPos] = useState({ x: -100, y: -100 });
  const [cursorHover, setCursorHover] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  // --- NEW: Preloader States ---
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hidePreloader, setHidePreloader] = useState(false);

  // --- NEW: Loading Animation Logic ---
  useEffect(() => {
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += Math.random() * 15; // Randomly number badhega
      if (currentProgress >= 100) {
        currentProgress = 100;
        clearInterval(interval);
        setTimeout(() => setIsLoaded(true), 500); // 100% par ruk kar animation
        setTimeout(() => setHidePreloader(true), 1500); // Slide up ke baad DOM se hatana
      }
      setLoadingProgress(Math.floor(currentProgress));
    }, 150); // Speed of loading
    return () => clearInterval(interval);
  }, []);

  // Scroll Progress logic
  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollTop;
      const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scroll = `${totalScroll / windowHeight}`;
      setScrollProgress(scroll);
    }
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Cursor logic
  useEffect(() => {
    const updateCursor = (e) => {
      setCursorPos({ x: e.clientX, y: e.clientY });
    };
    const handleMouseOver = (e) => {
      if (['A', 'BUTTON', 'INPUT', 'TEXTAREA'].includes(e.target.tagName)) {
        setCursorHover(true);
      } else {
        setCursorHover(false);
      }
    };

    window.addEventListener('mousemove', updateCursor);
    window.addEventListener('mouseover', handleMouseOver);
    return () => {
      window.removeEventListener('mousemove', updateCursor);
      window.removeEventListener('mouseover', handleMouseOver);
    };
  }, []);

  return (
    <div className={`bg-[#050505] text-white font-sans overflow-x-hidden no-cursor cursor-none selection:bg-pink-500 selection:text-white relative ${!isLoaded ? 'h-screen overflow-hidden' : ''}`}>

      {/* --- PRELOADER (NEW!) --- */}
      {!hidePreloader && (
        <div
          className={`fixed inset-0 z-[99999] bg-[#050505] flex flex-col items-center justify-center transition-transform duration-1000 ease-[cubic-bezier(0.76,0,0.24,1)] ${isLoaded ? '-translate-y-full' : 'translate-y-0'}`}
        >
          <div className="flex flex-col items-center relative z-10">
            {/* 0 to 100 Text */}
            <div className="relative font-anton text-[30vw] md:text-[18vw] leading-none text-transparent [-webkit-text-stroke:2px_rgba(255,255,255,0.2)]">
              {loadingProgress}
              <span className="text-[12vw] md:text-[6vw] absolute top-[10%] -right-[15%] md:-right-[10%] text-pink-500 [-webkit-text-stroke:0px] opacity-80">%</span>

              {/* Glowing text overlay jab 100 par pahuche */}
              <div
                className="absolute inset-0 text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-pink-500 [-webkit-text-stroke:0px] transition-opacity duration-500"
                style={{ opacity: loadingProgress === 100 ? 1 : 0 }}
              >
                {loadingProgress}
              </div>
            </div>

            {/* Glow Progress Bar */}
            <div className="w-[70vw] md:w-96 h-1.5 bg-white/10 mt-8 rounded-full overflow-hidden shadow-[0_0_15px_rgba(255,255,255,0.05)]">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-200 ease-out shadow-[0_0_20px_rgba(236,72,153,0.8)]"
                style={{ width: `${loadingProgress}%` }}
              />
            </div>

            {/* Dynamic Status Text */}
            <div className="mt-6 font-outfit text-xs md:text-sm tracking-[0.4em] text-gray-500 uppercase animate-pulse text-center">
              {loadingProgress < 30 ? 'Initializing Space...' : loadingProgress < 70 ? 'Loading 3D Assets...' : loadingProgress < 100 ? 'Rendering Physics...' : 'Ready for Launch 🚀'}
            </div>
          </div>

          {/* Background ambient glow in preloader */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[50vw] h-[50vw] bg-pink-600/10 blur-[150px] rounded-full pointer-events-none"></div>
        </div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Anton&family=Outfit:wght@300;400;600;800&display=swap');
        
        body, a, button, input, textarea { cursor: none !important; }
        
        .font-anton { font-family: 'Anton', sans-serif; }
        .font-outfit { font-family: 'Outfit', sans-serif; }

        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-scroll {
          animation: scroll 25s linear infinite;
        }

        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0deg) scale(1); }
          50% { transform: translateY(-30px) rotate(15deg) scale(1.05); }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        .animate-float-delay {
          animation: float 7s ease-in-out 3s infinite;
        }

        @keyframes bg-glow {
          0%, 100% { transform: scale(1) translate(0, 0); opacity: 0.5; }
          50% { transform: scale(1.5) translate(10%, -10%); opacity: 0.8; }
        }
        .bg-glow-1 {
          animation: bg-glow 15s ease-in-out infinite;
        }
        .bg-glow-2 {
          animation: bg-glow 20s ease-in-out 5s infinite;
        }

        @keyframes blink {
          0%, 94%, 98%, 100% { transform: scaleY(1); }
          96% { transform: scaleY(0.1); }
        }
        .animate-blink {
          animation: blink 4s infinite;
        }

        /* NEW: Shimmer Text Animation */
        @keyframes text-shimmer {
          0% { background-position: 0% 50%; }
          100% { background-position: 100% 50%; }
        }
        .animate-text-shimmer {
          background-size: 200% auto;
          animation: text-shimmer 4s linear infinite;
        }
        
        /* NEW: Twinkle Stars Background */
        @keyframes twinkle {
          0%, 100% { opacity: 0.2; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.2); }
        }
        .star-twinkle {
          animation: twinkle 3s ease-in-out infinite;
        }

        .transform-style-3d {
          transform-style: preserve-3d;
        }
        .translate-z-50 {
          transform: translateZ(50px);
        }
      `}</style>

      {/* --- NEW: Neon Scroll Progress Bar --- */}
      <div
        className="fixed top-0 left-0 h-1.5 bg-gradient-to-r from-purple-500 via-pink-500 to-yellow-500 z-[1000] rounded-r-full shadow-[0_0_15px_rgba(236,72,153,0.8)] transition-all duration-150 ease-out"
        style={{ width: `${scrollProgress * 100}%` }}
      />

      {/* --- Custom Cursor Render --- */}
      <div
        className="fixed top-0 left-0 w-4 h-4 bg-white rounded-full pointer-events-none z-[999999] mix-blend-difference transition-all duration-75 ease-out"
        style={{ transform: `translate(${cursorPos.x - 8}px, ${cursorPos.y - 8}px) scale(${cursorHover ? 0 : 1})` }}
      />
      <div
        className={`fixed top-0 left-0 w-12 h-12 border-2 rounded-full pointer-events-none z-[999999] transition-all duration-300 ease-out flex items-center justify-center ${cursorHover ? 'border-pink-500 bg-pink-500/20 backdrop-blur-sm shadow-[0_0_20px_rgba(236,72,153,0.5)]' : 'border-purple-500'}`}
        style={{ transform: `translate(${cursorPos.x - 24}px, ${cursorPos.y - 24}px) scale(${cursorHover ? 1.5 : 1})` }}
      />

      {/* --- Animated Background & Particles --- */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-20%] left-[-10%] w-[50vw] h-[50vw] bg-purple-600/20 blur-[120px] rounded-full bg-glow-1"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[60vw] h-[60vw] bg-pink-600/20 blur-[150px] rounded-full bg-glow-2"></div>

        {/* Decorative Floating Stars */}
        <div className="absolute top-[10%] left-[20%] text-white/30 text-xs star-twinkle">✦</div>
        <div className="absolute top-[30%] right-[15%] text-pink-400/40 text-sm star-twinkle" style={{ animationDelay: '1s' }}>✦</div>
        <div className="absolute top-[70%] left-[10%] text-purple-400/40 text-lg star-twinkle" style={{ animationDelay: '2s' }}>✦</div>
        <div className="absolute bottom-[20%] right-[30%] text-white/20 text-xs star-twinkle" style={{ animationDelay: '0.5s' }}>✦</div>
      </div>

      {/* --- Cute Animated Mascot --- */}
      <CuteMascot cursorPos={cursorPos} cursorHover={cursorHover} />

      {/* --- Content Wrap --- */}
      <div className="relative z-10 font-outfit">

        {/* Navbar */}
        <nav className="fixed top-0 w-full p-6 flex justify-between items-center z-50 bg-[#050505]/60 backdrop-blur-xl border-b border-white/5">
          <FadeIn direction="left">
            <div className="font-anton text-3xl tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 hover:text-white transition-colors cursor-pointer">OM.</div>
          </FadeIn>
          <FadeIn delay={200}>
            <div className="hidden md:flex gap-10 text-sm font-semibold tracking-wider uppercase text-gray-400">
              <a href="#about" className="hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-purple-400 hover:to-pink-500 hover:scale-110 transition-all duration-300">About</a>
              <a href="#services" className="hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-purple-400 hover:to-pink-500 hover:scale-110 transition-all duration-300">Services</a>
              <a href="#projects" className="hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-purple-400 hover:to-pink-500 hover:scale-110 transition-all duration-300">Projects</a>
            </div>
          </FadeIn>
          <FadeIn direction="right" delay={400}>
            <a href="#contact" className="relative inline-flex group items-center justify-center px-6 py-2.5 overflow-hidden font-bold rounded-full bg-white text-black transition-all duration-300 hover:shadow-[0_0_20px_rgba(236,72,153,0.5)]">
              <span className="absolute w-0 h-0 transition-all duration-500 ease-out bg-gradient-to-r from-purple-600 to-pink-500 rounded-full group-hover:w-56 group-hover:h-56"></span>
              <span className="relative uppercase text-sm tracking-wider group-hover:text-white transition-colors duration-300">Contact Me</span>
            </a>
          </FadeIn>
        </nav>

        {/* Hero Section */}
        <section id="hero" className="relative min-h-screen flex flex-col items-center justify-center pt-24 pb-10">

          <div className="w-full max-w-7xl px-8 flex justify-between items-start absolute top-32 z-20">
            <FadeIn direction="left" delay={500}>
              <p className="max-w-[300px] text-sm text-gray-400 uppercase tracking-widest leading-relaxed border-l-2 border-pink-500 pl-4 shadow-[-10px_0_15px_-10px_rgba(236,72,153,0.3)]">
                A Creative Developer & Entrepreneur passionate about building digital income streams, smart investments, and modern online businesses.
              </p>
            </FadeIn>
          </div>

          {/* Main 3D Text & Avatar */}
          <div className="relative w-full flex flex-col justify-center items-center mt-10 md:mt-0 z-10 px-4 transform-style-3d">
            <FadeIn delay={600} className="relative z-0">
              <h1 className="font-anton text-[15vw] md:text-[14vw] leading-[0.85] text-center tracking-tighter uppercase whitespace-nowrap drop-shadow-[0_0_50px_rgba(255,255,255,0.1)] text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-300 to-white animate-text-shimmer">
                HI, I'M<br />OM
              </h1>
            </FadeIn>

            <FadeIn delay={800} className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none">
              <div className="relative animate-float">
                {/* Extra glowing ring around avatar */}
                <div className="absolute inset-[-10px] bg-gradient-to-tr from-purple-600 via-pink-500 to-yellow-500 rounded-full blur-2xl opacity-60 animate-pulse"></div>
                <img
                  src="https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?q=80&w=800&auto=format&fit=crop"
                  alt="Avatar"
                  className="w-48 h-48 md:w-80 md:h-80 object-cover rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.5)] border-[5px] border-[#050505] relative z-10"
                />
              </div>
            </FadeIn>
          </div>

          {/* Scrolling Marquee Text */}
          <div className="absolute bottom-0 w-full overflow-hidden z-20 py-5 bg-gradient-to-r from-transparent via-white/5 to-transparent border-y border-white/10 backdrop-blur-sm">
            <FadeIn delay={1000}>
              <div className="flex w-max animate-scroll hover:[animation-play-state:paused] transition-all items-center">
                <div className="flex shrink-0 items-center gap-8 md:gap-16 px-4 md:px-8">
                  {[
                    "REACT.JS", "UI/UX DESIGN", "AI AUTOMATION", "GROWTH HACKING", "DIGITAL MARKETING", "ENTREPRENEUR"
                  ].map((text, idx) => (
                    <div key={idx} className="flex items-center gap-8 md:gap-16 whitespace-nowrap group">
                      <span className="font-anton text-4xl md:text-5xl lg:text-6xl text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.4)] group-hover:[-webkit-text-stroke:0px] group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-purple-400 group-hover:to-pink-500 transition-all duration-300 cursor-default tracking-widest drop-shadow-md">
                        {text}
                      </span>
                      <span className="text-pink-500 text-2xl md:text-4xl animate-pulse opacity-70">✦</span>
                    </div>
                  ))}
                </div>
                {/* Duplicate for seamless loop */}
                <div className="flex shrink-0 items-center gap-8 md:gap-16 px-4 md:px-8">
                  {[
                    "REACT.JS", "UI/UX DESIGN", "AI AUTOMATION", "GROWTH HACKING", "DIGITAL MARKETING", "ENTREPRENEUR"
                  ].map((text, idx) => (
                    <div key={idx + 6} className="flex items-center gap-8 md:gap-16 whitespace-nowrap group">
                      <span className="font-anton text-4xl md:text-5xl lg:text-6xl text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.4)] group-hover:[-webkit-text-stroke:0px] group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-purple-400 group-hover:to-pink-500 transition-all duration-300 cursor-default tracking-widest drop-shadow-md">
                        {text}
                      </span>
                      <span className="text-pink-500 text-2xl md:text-4xl animate-pulse opacity-70">✦</span>
                    </div>
                  ))}
                </div>
              </div>
            </FadeIn>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="py-40 relative flex flex-col items-center text-center px-6">
          <div className="absolute top-20 left-[10%] text-6xl animate-float drop-shadow-[0_0_20px_rgba(255,255,255,0.3)]">💸</div>
          <div className="absolute bottom-20 right-[10%] text-7xl animate-float-delay drop-shadow-[0_0_20px_rgba(255,255,255,0.3)]">📈</div>

          <FadeIn>
            <h2 className="font-anton text-[10vw] md:text-[8vw] text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-500 uppercase leading-none mb-8 animate-text-shimmer">
              ABOUT ME
            </h2>
          </FadeIn>
          <FadeIn delay={200}>
            <p className="text-gray-400 max-w-4xl text-lg md:text-2xl leading-relaxed font-light">
              I’m Om, a B.Tech student and aspiring entrepreneur from India. I specialize in <span className="text-white font-semibold drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">web development, digital marketing,</span> and online business models like <span className="text-white font-semibold drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">dropshipping, content creation, and investing.</span> I love building multiple income sources and helping people grow financially through smart strategies.
            </p>
          </FadeIn>

          {/* Glowing Skills Section */}
          <FadeIn delay={400} className="mt-16 flex flex-wrap justify-center gap-4 max-w-4xl">
            {['React.js', 'JavaScript', 'UI/UX Design', 'Digital Marketing', 'Content Creation', 'AI Tools & Automation', 'Prompt Engineering'].map((skill, index) => (
              <span key={index} className="px-6 py-3 rounded-full border border-pink-500/30 bg-pink-500/10 text-sm md:text-base font-bold uppercase tracking-widest text-pink-100 hover:bg-gradient-to-r hover:from-purple-500 hover:to-pink-500 hover:text-white hover:scale-110 hover:shadow-[0_0_25px_rgba(236,72,153,0.6)] transition-all duration-300 transform">
                {skill}
              </span>
            ))}
          </FadeIn>
        </section>

        {/* Services Section */}
        <section id="services" className="py-32 bg-[#fafafa] text-black px-6 md:px-20 relative rounded-t-[3rem] md:rounded-t-[5rem] z-20 shadow-[0_-20px_50px_rgba(0,0,0,0.5)]">
          <FadeIn>
            <h2 className="font-anton text-[10vw] md:text-[7vw] mb-20 text-center uppercase tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-gray-900 via-gray-600 to-gray-900 animate-text-shimmer">MY SERVICES</h2>
          </FadeIn>

          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { num: "01", title: "WEB DEVELOPMENT", desc: "Modern, responsive websites using React and latest technologies to establish your strong digital footprint." },
              { num: "02", title: "DIGITAL MARKETING", desc: "Helping brands grow rapidly using Instagram, strategic content planning, and viral content formulas." },
              { num: "03", title: "ONLINE BUSINESS", desc: "Building scalable income streams through dropshipping, affiliate marketing, and premium digital products." }
            ].map((service, index) => (
              <FadeIn key={index} delay={index * 200}>
                {/* Used the updated TiltCard with Spotlight here! */}
                <TiltCard className="bg-white rounded-3xl p-10 h-full border border-gray-100 shadow-[0_10px_30px_rgba(0,0,0,0.05)] hover:shadow-[0_20px_40px_rgba(236,72,153,0.15)] flex flex-col justify-between">
                  <div className="translate-z-50 relative z-10">
                    <span className="font-anton text-6xl text-gray-200 group-hover:text-pink-500 transition-colors duration-500 drop-shadow-sm">{service.num}</span>
                    <h3 className="font-anton text-3xl md:text-4xl uppercase mt-6 mb-4">{service.title}</h3>
                    <p className="text-gray-600 text-lg leading-relaxed">{service.desc}</p>
                  </div>
                  <div className="mt-8 translate-z-50 relative z-10">
                    <div className="w-12 h-12 rounded-full border border-black flex items-center justify-center group-hover:bg-black group-hover:text-white group-hover:shadow-[0_0_15px_rgba(0,0,0,0.3)] transition-all duration-300 transform group-hover:translate-x-2">
                      →
                    </div>
                  </div>
                </TiltCard>
              </FadeIn>
            ))}
          </div>
        </section>

        {/* Projects Section */}
        <section id="projects" className="py-40 bg-[#050505] text-white px-6 md:px-20 relative">
          <FadeIn>
            <h2 className="font-anton text-[10vw] md:text-[7vw] mb-20 text-center uppercase text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-600 animate-text-shimmer">FEATURED PROJECTS</h2>
          </FadeIn>

          <div className="max-w-7xl mx-auto space-y-24">
            {/* Project 1 */}
            <FadeIn>
              <TiltCard className="relative rounded-[2.5rem] p-6 md:p-12 bg-white/5 border border-white/10 hover:border-pink-500/30 transition-colors duration-500">
                <div className="translate-z-50 relative z-10">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-white/10 pb-8 mb-8 gap-6">
                    <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-6">
                      <span className="font-anton text-4xl text-transparent bg-clip-text bg-gradient-to-b from-gray-400 to-gray-700 drop-shadow-lg">01</span>
                      <h3 className="font-anton text-4xl md:text-5xl uppercase tracking-wide">AI STUDY ASSISTANT</h3>
                      <span className="text-pink-400 font-bold tracking-widest uppercase text-sm border border-pink-400/30 bg-pink-400/10 px-4 py-1.5 rounded-full shadow-[0_0_10px_rgba(236,72,153,0.2)]">(Smart Learning)</span>
                    </div>
                    <button className="relative group overflow-hidden border border-white/30 rounded-full px-8 py-3 text-sm font-bold uppercase tracking-widest hover:border-pink-500 transition-all duration-300">
                      <span className="absolute inset-0 bg-pink-500 transform scale-x-0 origin-left group-hover:scale-x-100 transition-transform duration-300 ease-out"></span>
                      <span className="relative group-hover:text-white transition-colors duration-300">VIEW PROJECT</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="overflow-hidden rounded-2xl md:col-span-2 shadow-2xl">
                      <img src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1000" className="w-full h-64 md:h-[400px] object-cover transform group-hover:scale-105 transition duration-700" alt="Tech Dashboard" />
                    </div>
                    <div className="grid grid-rows-2 gap-6">
                      <div className="overflow-hidden rounded-2xl shadow-xl">
                        <img src="https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=600" className="w-full h-full object-cover transform group-hover:scale-110 transition duration-700 delay-100" alt="Study Desk" />
                      </div>
                      <div className="overflow-hidden rounded-2xl shadow-xl">
                        <img src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=600" className="w-full h-full object-cover transform group-hover:scale-110 transition duration-700 delay-200" alt="Books and Learning" />
                      </div>
                    </div>
                  </div>
                </div>
              </TiltCard>
            </FadeIn>

            {/* Project 2 */}
            <FadeIn delay={200}>
              <TiltCard className="relative rounded-[2.5rem] p-6 md:p-12 bg-white/5 border border-white/10 hover:border-purple-500/30 transition-colors duration-500">
                <div className="translate-z-50 relative z-10">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-white/10 pb-8 mb-8 gap-6">
                    <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-6">
                      <span className="font-anton text-4xl text-transparent bg-clip-text bg-gradient-to-b from-gray-400 to-gray-700 drop-shadow-lg">02</span>
                      <h3 className="font-anton text-4xl md:text-5xl uppercase tracking-wide">AI RESUME BUILDER</h3>
                      <span className="text-purple-400 font-bold tracking-widest uppercase text-sm border border-purple-400/30 bg-purple-400/10 px-4 py-1.5 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.2)]">(Career Tool)</span>
                    </div>
                    <button className="relative group overflow-hidden border border-white/30 rounded-full px-8 py-3 text-sm font-bold uppercase tracking-widest hover:border-purple-500 transition-all duration-300">
                      <span className="absolute inset-0 bg-purple-500 transform scale-x-0 origin-left group-hover:scale-x-100 transition-transform duration-300 ease-out"></span>
                      <span className="relative group-hover:text-white transition-colors duration-300">VIEW PROJECT</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="overflow-hidden rounded-2xl shadow-2xl">
                      <img src="https://images.unsplash.com/photo-1586281380117-5a60ae2050cc?q=80&w=800" className="w-full h-64 md:h-[400px] object-cover transform group-hover:scale-105 transition duration-700" alt="Resume on Desk" />
                    </div>
                    <div className="overflow-hidden rounded-2xl shadow-2xl">
                      <img src="https://images.unsplash.com/photo-1521791136064-7986c2920216?q=80&w=800" className="w-full h-64 md:h-[400px] object-cover transform group-hover:scale-105 transition duration-700 delay-100" alt="Career Interview" />
                    </div>
                  </div>
                </div>
              </TiltCard>
            </FadeIn>

            {/* Project 3 */}
            <FadeIn delay={300}>
              <TiltCard className="relative rounded-[2.5rem] p-6 md:p-12 bg-white/5 border border-white/10 hover:border-blue-500/30 transition-colors duration-500">
                <div className="translate-z-50 relative z-10">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-white/10 pb-8 mb-8 gap-6">
                    <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-6">
                      <span className="font-anton text-4xl text-transparent bg-clip-text bg-gradient-to-b from-gray-400 to-gray-700 drop-shadow-lg">03</span>
                      <h3 className="font-anton text-4xl md:text-5xl uppercase tracking-wide">SOCIAL MEDIA CONTENT PLANNER</h3>
                      <span className="text-blue-400 font-bold tracking-widest uppercase text-sm border border-blue-400/30 bg-blue-400/10 px-4 py-1.5 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.2)]">(Growth Tool)</span>
                    </div>
                    <button className="relative group overflow-hidden border border-white/30 rounded-full px-8 py-3 text-sm font-bold uppercase tracking-widest hover:border-blue-500 transition-all duration-300">
                      <span className="absolute inset-0 bg-blue-500 transform scale-x-0 origin-left group-hover:scale-x-100 transition-transform duration-300 ease-out"></span>
                      <span className="relative group-hover:text-white transition-colors duration-300">VIEW PROJECT</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="overflow-hidden rounded-2xl shadow-2xl">
                      <img src="https://images.unsplash.com/photo-1611162617474-5b21e879e113?q=80&w=800" className="w-full h-64 md:h-[300px] object-cover transform group-hover:scale-105 transition duration-700" alt="Social Media Phone" />
                    </div>
                    <div className="overflow-hidden rounded-2xl shadow-2xl">
                      <img src="https://images.unsplash.com/photo-1507925921958-8a62f3d1a50d?q=80&w=800" className="w-full h-64 md:h-[300px] object-cover transform group-hover:scale-105 transition duration-700 delay-100" alt="Planning Board" />
                    </div>
                  </div>
                </div>
              </TiltCard>
            </FadeIn>
          </div>
        </section>

        {/* --- 3D PHYSICS TECH STACK --- */}
        <section className="py-32 bg-[#050505] text-white px-6 md:px-20 relative border-t border-white/5 overflow-hidden">
          <div className="absolute top-10 right-[15%] text-6xl animate-float drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]">⚛️</div>
          <div className="absolute bottom-10 left-[10%] text-5xl animate-float-delay drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]">🚀</div>

          <FadeIn>
            <h2 className="font-anton text-[8vw] md:text-[6vw] mb-16 text-center uppercase text-transparent bg-clip-text bg-gradient-to-r from-gray-500 to-white animate-text-shimmer">
              MY TECH STACK
            </h2>
          </FadeIn>

          <FadeIn delay={200} className="max-w-7xl mx-auto flex justify-center">
            <InteractiveTechStack />
          </FadeIn>
        </section>

        {/* Contact Section */}
        <section id="contact" className="py-32 bg-white text-black px-6 md:px-20 relative rounded-t-[3rem] md:rounded-t-[5rem] overflow-hidden shadow-[0_-20px_50px_rgba(0,0,0,0.5)] z-20">
          <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-20 items-center">

            <div className="flex-1 relative w-full z-10">
              <FadeIn direction="left">
                <div className="absolute -top-20 -left-10 text-9xl animate-float opacity-20 pointer-events-none drop-shadow-xl">📬</div>
                <h2 className="font-anton text-[12vw] md:text-[8vw] leading-[0.9] mb-8 uppercase text-transparent bg-clip-text bg-gradient-to-b from-gray-900 to-gray-500 animate-text-shimmer">
                  LET'S<br />GET IN<br />TOUCH
                </h2>
                <a href="mailto:ompalbareth1@gmail.com" className="inline-block font-outfit text-xl md:text-3xl lg:text-4xl text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-500 font-bold hover:scale-110 transition-transform origin-left drop-shadow-md">
                  ompalbareth1@gmail.com
                </a>
              </FadeIn>
            </div>

            <div className="flex-1 w-full relative z-10">
              <FadeIn direction="right">
                <div className="bg-[#050505] p-10 md:p-14 rounded-[2.5rem] shadow-2xl text-white transform-style-3d hover:shadow-[0_20px_60px_rgba(236,72,153,0.4)] transition-shadow duration-500 border border-white/10 relative overflow-hidden group">
                  {/* Form Inner Glow */}
                  <div className="absolute -inset-10 bg-gradient-to-r from-purple-500/20 to-pink-500/20 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>

                  <form className="space-y-10 translate-z-50 relative z-10" onSubmit={(e) => { e.preventDefault(); alert('Message sent successfully!'); }}>

                    <div className="relative group/input">
                      <input type="text" id="name" className="peer w-full border-b-2 border-gray-700 py-3 text-xl outline-none focus:border-pink-500 bg-transparent transition-colors placeholder-transparent" placeholder="Your Name" required />
                      <label htmlFor="name" className="absolute left-0 -top-5 text-gray-500 text-sm font-bold uppercase tracking-widest transition-all peer-placeholder-shown:text-xl peer-placeholder-shown:text-gray-600 peer-placeholder-shown:top-3 peer-focus:-top-5 peer-focus:text-sm peer-focus:text-pink-500">
                        Your Name
                      </label>
                    </div>

                    <div className="relative group/input">
                      <input type="email" id="email" className="peer w-full border-b-2 border-gray-700 py-3 text-xl outline-none focus:border-pink-500 bg-transparent transition-colors placeholder-transparent" placeholder="Your Email" required />
                      <label htmlFor="email" className="absolute left-0 -top-5 text-gray-500 text-sm font-bold uppercase tracking-widest transition-all peer-placeholder-shown:text-xl peer-placeholder-shown:text-gray-600 peer-placeholder-shown:top-3 peer-focus:-top-5 peer-focus:text-sm peer-focus:text-pink-500">
                        Your Email
                      </label>
                    </div>

                    <div className="relative group/input mt-10">
                      <textarea id="message" rows="4" className="peer w-full border-b-2 border-gray-700 py-3 text-xl outline-none focus:border-pink-500 bg-transparent transition-colors placeholder-transparent resize-none" placeholder="Your Message" required></textarea>
                      <label htmlFor="message" className="absolute left-0 -top-5 text-gray-500 text-sm font-bold uppercase tracking-widest transition-all peer-placeholder-shown:text-xl peer-placeholder-shown:text-gray-600 peer-placeholder-shown:top-3 peer-focus:-top-5 peer-focus:text-sm peer-focus:text-pink-500">
                        Your Message
                      </label>
                    </div>

                    <button type="submit" className="relative overflow-hidden w-full py-5 mt-4 rounded-full bg-white text-black font-extrabold uppercase tracking-widest transition-all duration-300 hover:scale-[1.02] shadow-[0_0_15px_rgba(255,255,255,0.3)] hover:shadow-[0_0_30px_rgba(236,72,153,0.6)] hover:text-white border-2 border-transparent hover:border-pink-500 group/btn">
                      <span className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-500 opacity-0 group-hover/btn:opacity-100 transition-opacity duration-300"></span>
                      <span className="relative z-10">SEND MESSAGE</span>
                    </button>
                  </form>
                </div>
              </FadeIn>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-[#050505] text-white py-20 px-6 md:px-20 border-t border-white/10 relative overflow-hidden z-10">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-10 text-center md:text-left">
            <FadeIn>
              <h2 className="font-anton text-5xl md:text-6xl tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-600 animate-text-shimmer">OM.</h2>
            </FadeIn>

            <FadeIn delay={200}>
              <div className="flex gap-10 text-sm font-bold uppercase tracking-widest">
                <a href="#" className="hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-purple-400 hover:to-pink-500 hover:-translate-y-1 transition-all duration-300">Instagram</a>
                <a href="#" className="hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-purple-400 hover:to-pink-500 hover:-translate-y-1 transition-all duration-300">YouTube</a>
                <a href="#" className="hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-purple-400 hover:to-pink-500 hover:-translate-y-1 transition-all duration-300">LinkedIn</a>
              </div>
            </FadeIn>

            <FadeIn delay={400}>
              <p className="text-sm text-gray-500 uppercase tracking-wider font-semibold">
                &copy; {new Date().getFullYear()} Om. All Rights Reserved.
              </p>
            </FadeIn>
          </div>

          {/* Abstract 3D Shapes at Bottom */}
          <div className="mt-20 flex justify-center gap-12 text-4xl md:text-6xl opacity-30 pointer-events-none select-none">
            <span className="animate-float">✦</span>
            <span className="animate-float-delay text-purple-500 drop-shadow-lg">●</span>
            <span className="animate-float text-pink-500 drop-shadow-lg">▲</span>
            <span className="animate-float-delay drop-shadow-lg" style={{ animationDelay: '1s' }}>◼</span>
          </div>
        </footer>

      </div>
    </div>
  );
}