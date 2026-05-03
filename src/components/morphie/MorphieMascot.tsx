import { motion } from 'motion/react';

export function MorphieMascot() {
  return (
    <motion.div 
      className="relative w-32 h-36 drop-shadow-2xl"
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <svg viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
        {/* CSS for animations */}
        <style dangerouslySetInnerHTML={{ __html: `
          @keyframes ear-twitch {
            0%, 100% { transform: rotate(0deg); }
            50% { transform: rotate(-5deg); }
          }
          @keyframes glasses-glint {
            0%, 90%, 100% { opacity: 0.7; }
            95% { opacity: 0; }
          }
          .ear-left { 
            animation: ear-twitch 4s ease-in-out infinite; 
            transform-origin: 40px 50px;
          }
          .ear-right { 
            animation: ear-twitch 4s ease-in-out infinite 0.3s; 
            transform-origin: 80px 50px;
          }
          .glasses-glint { 
            animation: glasses-glint 7s ease-in-out infinite; 
          }
        `}} />

        {/* Ears */}
        <ellipse cx="40" cy="25" rx="12" ry="30" fill="#E8EDE7" className="ear-left" />
        <ellipse cx="80" cy="25" rx="12" ry="30" fill="#E8EDE7" className="ear-right" />
        <ellipse cx="40" cy="25" rx="7" ry="22" fill="#D9E2D8" className="ear-left" />
        <ellipse cx="80" cy="25" rx="7" ry="22" fill="#D9E2D8" className="ear-right" />

        {/* Head */}
        <circle cx="60" cy="70" r="38" fill="#E8EDE7" />

        {/* Glasses */}
        <circle cx="47" cy="68" r="13" fill="none" stroke="#2C3330" strokeWidth="2.5" />
        <circle cx="73" cy="68" r="13" fill="none" stroke="#2C3330" strokeWidth="2.5" />
        <line x1="60" y1="68" x2="60" y2="68" stroke="#2C3330" strokeWidth="2" />

        {/* Lens glint */}
        <ellipse cx="51" cy="63" rx="3" ry="2" fill="white" className="glasses-glint" />

        {/* Eyes */}
        <circle cx="47" cy="68" r="5" fill="#4A675E" />
        <circle cx="73" cy="68" r="5" fill="#4A675E" />

        {/* Nose + Mouth */}
        <ellipse cx="60" cy="80" rx="3" ry="2" fill="#D9E2D8" />
        <path d="M54,85 Q60,90 66,85" fill="none" stroke="#4A675E" strokeWidth="1.5" />

        {/* Lab coat body */}
        <rect x="25" y="105" width="70" height="35" rx="8" fill="white" stroke="#D9E2D8" strokeWidth="1.5" />

        {/* Logo badge */}
        <rect x="30" y="110" width="20" height="12" rx="3" fill="#4A675E" />
        <text x="40" y="120" textAnchor="middle" fill="white" fontSize="5" fontFamily="monospace">MM</text>
      </svg>
    </motion.div>
  );
}
