import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Sliders, Droplet, RefreshCw, Blend, Info, CheckCircle2, PaintBucket } from 'lucide-react';

// --- Utility Functions ---

const rgbToHex = (r, g, b) => {
  return "#" + [r, g, b].map(x => {
    const hex = Math.round(x).toString(16);
    return hex.length === 1 ? "0" + hex : hex;
  }).join('');
};

const hexToRgb = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : { r: 0, g: 0, b: 0 };
};

const rgbToHsl = (r, g, b) => {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;

  if (max === min) {
    h = s = 0; // achromatic
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
};

const hslToRgb = (h, s, l) => {
  h /= 360; s /= 100; l /= 100;
  let r, g, b;

  if (s === 0) {
    r = g = b = l; // achromatic
  } else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }
  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
};

const blendColors = (color1, color2, ratio) => {
  const c1 = hexToRgb(color1);
  const c2 = hexToRgb(color2);
  const r = Math.round(c1.r * (1 - ratio) + c2.r * ratio);
  const g = Math.round(c1.g * (1 - ratio) + c2.g * ratio);
  const b = Math.round(c1.b * (1 - ratio) + c2.b * ratio);
  return { r, g, b, hex: rgbToHex(r, g, b) };
};

const getHarmonies = (r, g, b) => {
  const hsl = rgbToHsl(r, g, b);
  return [
    { name: 'Complementary', hex: rgbToHex(...Object.values(hslToRgb((hsl.h + 180) % 360, hsl.s, hsl.l))) },
    { name: 'Analogous (Left)', hex: rgbToHex(...Object.values(hslToRgb((hsl.h + 330) % 360, hsl.s, hsl.l))) },
    { name: 'Analogous (Right)', hex: rgbToHex(...Object.values(hslToRgb((hsl.h + 30) % 360, hsl.s, hsl.l))) },
    { name: 'Triadic (Left)', hex: rgbToHex(...Object.values(hslToRgb((hsl.h + 120) % 360, hsl.s, hsl.l))) },
    { name: 'Triadic (Right)', hex: rgbToHex(...Object.values(hslToRgb((hsl.h + 240) % 360, hsl.s, hsl.l))) }
  ];
};

export default function App() {
  const [theme, setTheme] = useState('dark');
  const [mode, setMode] = useState('sliders'); // 'sliders' or 'blender'
  
  // Sliders State
  const [rgb, setRgb] = useState({ r: 108, g: 92, b: 231 });
  
  // Blender State
  const [blender, setBlender] = useState({
    colorA: '#FF3366',
    colorB: '#00C9FF',
    ratio: 50
  });

  const [copiedKey, setCopiedKey] = useState(null);
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Derived Values
  const currentColor = useMemo(() => {
    if (mode === 'sliders') {
      return { ...rgb, hex: rgbToHex(rgb.r, rgb.g, rgb.b) };
    } else {
      return blendColors(blender.colorA, blender.colorB, blender.ratio / 100);
    }
  }, [mode, rgb, blender]);

  const hsl = useMemo(() => rgbToHsl(currentColor.r, currentColor.g, currentColor.b), [currentColor]);
  const harmonies = useMemo(() => getHarmonies(currentColor.r, currentColor.g, currentColor.b), [currentColor]);

  const handleCopy = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleRandomize = () => {
    setPulse(true);
    setTimeout(() => setPulse(false), 500);

    if (mode === 'sliders') {
      setRgb({
        r: Math.floor(Math.random() * 256),
        g: Math.floor(Math.random() * 256),
        b: Math.floor(Math.random() * 256)
      });
    } else {
      setBlender(prev => ({
        ...prev,
        colorA: rgbToHex(Math.floor(Math.random() * 256), Math.floor(Math.random() * 256), Math.floor(Math.random() * 256)),
        colorB: rgbToHex(Math.floor(Math.random() * 256), Math.floor(Math.random() * 256), Math.floor(Math.random() * 256)),
        ratio: Math.floor(Math.random() * 101)
      }));
    }
  };

  const CopyButton = ({ value, labelKey }) => (
    <button
      onClick={() => handleCopy(value, labelKey)}
      className="p-2 rounded-lg bg-[var(--border-color)] hover:bg-[var(--border-hover)] transition-colors flex items-center justify-center min-w-[40px] h-[40px]"
      title={`Copy ${labelKey}`}
    >
      <AnimatePresence mode="wait">
        {copiedKey === labelKey ? (
          <motion.div
            key="check"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
          >
            <CheckCircle2 size={18} className="text-green-400" />
          </motion.div>
        ) : (
          <motion.div
            key="copy"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
          >
            <Copy size={18} className="text-[var(--text-secondary)]" />
          </motion.div>
        )}
      </AnimatePresence>
    </button>
  );

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center justify-center font-sans overflow-hidden relative">
      {/* Dynamic Background Glow */}
      <motion.div 
        className="absolute inset-0 opacity-20 pointer-events-none transition-colors duration-1000 ease-in-out"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${currentColor.hex} 0%, transparent 70%)`
        }}
        animate={{ scale: [1, 1.05, 1], opacity: [0.15, 0.25, 0.15] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="w-full max-w-6xl z-10">
        <header className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-[var(--accent)] to-purple-600 shadow-lg shadow-[var(--accent-glow)]">
              <PaintBucket size={20} className="text-white" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-[var(--text-secondary)] drop-shadow-sm">
              Color Lab
            </h1>
          </div>
          
          <button 
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="px-4 py-2 rounded-full glass-card text-sm font-medium hover:bg-[var(--border-color)] transition-colors flex items-center gap-2"
          >
            {theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode'}
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
          {/* LEFT: Controls Panel */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            
            {/* Mode Selector */}
            <div className="glass-card p-2 flex rounded-2xl relative overflow-hidden">
              <div 
                className="absolute inset-y-2 rounded-xl bg-[var(--border-color)] transition-all duration-300 ease-out"
                style={{
                  left: mode === 'sliders' ? '0.5rem' : 'calc(50% + 0.25rem)',
                  width: 'calc(50% - 0.75rem)'
                }}
              />
              <button
                className={`flex-1 py-3 px-4 rounded-xl flex items-center justify-center gap-2 font-medium z-10 transition-colors ${mode === 'sliders' ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
                onClick={() => setMode('sliders')}
              >
                <Sliders size={18} /> RGB Sliders
              </button>
              <button
                className={`flex-1 py-3 px-4 rounded-xl flex items-center justify-center gap-2 font-medium z-10 transition-colors ${mode === 'blender' ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
                onClick={() => setMode('blender')}
              >
                <Blend size={18} /> Two-Color Blend
              </button>
            </div>

            {/* Main Controls Card */}
            <div className="glass-card p-6 rounded-3xl flex flex-col gap-8">
              
              <AnimatePresence mode="wait">
                {mode === 'sliders' ? (
                  <motion.div
                    key="sliders"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col gap-6"
                  >
                    {[
                      { label: 'Red', value: rgb.r, key: 'r', color: '#ff4757', trackFrom: '#000000', trackTo: '#ff0000' },
                      { label: 'Green', value: rgb.g, key: 'g', color: '#2ed573', trackFrom: '#000000', trackTo: '#00ff00' },
                      { label: 'Blue', value: rgb.b, key: 'b', color: '#1e90ff', trackFrom: '#000000', trackTo: '#0000ff' }
                    ].map((channel) => (
                      <div key={channel.key} className="flex flex-col gap-3">
                        <div className="flex justify-between items-center">
                          <span className="font-medium text-sm tracking-wide text-[var(--text-secondary)] uppercase">{channel.label}</span>
                          <span className="mono bg-[var(--border-color)] px-3 py-1 rounded-lg text-sm font-semibold min-w-[48px] text-center">
                            {channel.value}
                          </span>
                        </div>
                        <div className="relative h-4 rounded-full" style={{ background: `linear-gradient(to right, ${channel.trackFrom}, ${channel.trackTo})` }}>
                          <input
                            type="range"
                            min="0"
                            max="255"
                            value={channel.value}
                            onChange={(e) => setRgb(prev => ({ ...prev, [channel.key]: parseInt(e.target.value) }))}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                          />
                          <motion.div 
                            className="absolute top-1/2 -mt-3 w-6 h-6 bg-white rounded-full border-4 shadow-md pointer-events-none z-10"
                            style={{ 
                              left: `calc(${channel.value / 255 * 100}% - 12px)`,
                              borderColor: channel.color,
                              boxShadow: `0 0 10px ${channel.color}40`
                            }}
                            layout
                          />
                        </div>
                      </div>
                    ))}
                  </motion.div>
                ) : (
                  <motion.div
                    key="blender"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col gap-8"
                  >
                    <div className="flex justify-between items-center gap-4">
                      <div className="flex flex-col items-center gap-2">
                        <span className="text-xs font-semibold tracking-wider text-[var(--text-secondary)] uppercase">Color A</span>
                        <div className="relative w-16 h-16 rounded-2xl overflow-hidden shadow-lg border-2 border-[var(--border-color)] hover:border-[var(--accent)] transition-colors">
                          <input 
                            type="color" 
                            value={blender.colorA}
                            onChange={(e) => setBlender(prev => ({ ...prev, colorA: e.target.value }))}
                            className="absolute -inset-4 w-24 h-24 cursor-pointer"
                          />
                        </div>
                        <span className="mono text-xs text-[var(--text-muted)] mt-1">{blender.colorA.toUpperCase()}</span>
                      </div>

                      <Blend size={24} className="text-[var(--text-muted)]" />

                      <div className="flex flex-col items-center gap-2">
                        <span className="text-xs font-semibold tracking-wider text-[var(--text-secondary)] uppercase">Color B</span>
                        <div className="relative w-16 h-16 rounded-2xl overflow-hidden shadow-lg border-2 border-[var(--border-color)] hover:border-[var(--accent)] transition-colors">
                          <input 
                            type="color" 
                            value={blender.colorB}
                            onChange={(e) => setBlender(prev => ({ ...prev, colorB: e.target.value }))}
                            className="absolute -inset-4 w-24 h-24 cursor-pointer"
                          />
                        </div>
                        <span className="mono text-xs text-[var(--text-muted)] mt-1">{blender.colorB.toUpperCase()}</span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-3">
                      <div className="flex justify-between items-center">
                        <span className="font-medium text-sm tracking-wide text-[var(--text-secondary)] uppercase">Mix Ratio</span>
                        <span className="mono bg-[var(--border-color)] px-3 py-1 rounded-lg text-sm font-semibold">
                          {blender.ratio}% A / {100 - blender.ratio}% B
                        </span>
                      </div>
                      <div 
                        className="relative h-6 rounded-full overflow-hidden shadow-inner" 
                        style={{ background: `linear-gradient(to right, ${blender.colorA}, ${blender.colorB})` }}
                      >
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={100 - blender.ratio} // Invert so left is A, right is B
                          onChange={(e) => setBlender(prev => ({ ...prev, ratio: 100 - parseInt(e.target.value) }))}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                        />
                        <div className="absolute inset-y-0 w-1 bg-white/80 shadow-[0_0_8px_rgba(0,0,0,0.5)] z-10 pointer-events-none" style={{ left: `${100 - blender.ratio}%` }} />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                onClick={handleRandomize}
                className="mt-2 w-full py-3.5 rounded-xl bg-[var(--border-color)] hover:bg-[var(--border-hover)] text-[var(--text-primary)] font-semibold flex justify-center items-center gap-2 transition-all active:scale-95"
              >
                <RefreshCw size={18} className={pulse ? "animate-spin" : ""} />
                Randomize
              </button>

            </div>
          </div>

          {/* RIGHT: Display Panel */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            
            {/* The Lab (Preview Area) */}
            <motion.div 
              className="glass-card rounded-3xl overflow-hidden flex flex-col h-[300px] md:h-[400px] shadow-[var(--shadow-card)] relative group"
              animate={pulse ? { scale: [1, 0.98, 1.02, 1] } : {}}
              transition={{ duration: 0.4 }}
            >
              <motion.div 
                className="flex-1 w-full h-full"
                animate={{ backgroundColor: currentColor.hex }}
                transition={{ duration: 0.3, ease: "easeOut" }}
              />
              
              {/* Overlay Glass Info */}
              <div className="absolute bottom-4 left-4 right-4 bg-black/30 backdrop-blur-md border border-white/10 rounded-2xl p-4 flex flex-wrap gap-4 items-center justify-between text-white shadow-xl opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                <div className="flex items-center gap-2">
                  <Droplet size={18} className="text-white/70" />
                  <span className="font-medium tracking-wider">PREVIEW</span>
                </div>
              </div>
            </motion.div>

            {/* Data & Codes */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { label: 'HEX', value: currentColor.hex.toUpperCase() },
                { label: 'RGB', value: `${currentColor.r}, ${currentColor.g}, ${currentColor.b}` },
                { label: 'HSL', value: `${hsl.h}°, ${hsl.s}%, ${hsl.l}%` }
              ].map((format) => (
                <div key={format.label} className="glass-card p-4 rounded-2xl flex flex-col gap-2">
                  <div className="flex justify-between items-center text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                    <span>{format.label}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="mono text-lg font-semibold truncate mr-2">{format.value}</span>
                    <CopyButton value={format.value} labelKey={format.label} />
                  </div>
                </div>
              ))}
            </div>

            {/* Harmonies */}
            <div className="glass-card p-6 rounded-3xl">
              <div className="flex items-center gap-2 mb-4 text-[var(--text-secondary)]">
                <Info size={18} />
                <h3 className="font-semibold text-sm uppercase tracking-wider">Color Harmony</h3>
              </div>
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                {harmonies.map((harmony, i) => (
                  <div key={i} className="flex-1 min-w-[80px] flex flex-col gap-2 group cursor-pointer" onClick={() => handleCopy(harmony.hex.toUpperCase(), `harmony-${i}`)}>
                    <motion.div 
                      className="w-full aspect-square rounded-xl shadow-md border border-[var(--border-color)] relative overflow-hidden"
                      animate={{ backgroundColor: harmony.hex }}
                      transition={{ duration: 0.3, delay: i * 0.05 }}
                    >
                       <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity backdrop-blur-[2px]">
                         {copiedKey === `harmony-${i}` ? <CheckCircle2 size={24} className="text-white" /> : <Copy size={24} className="text-white" />}
                       </div>
                    </motion.div>
                    <div className="text-center">
                      <div className="text-[10px] uppercase font-bold text-[var(--text-muted)] truncate px-1" title={harmony.name}>{harmony.name}</div>
                      <div className="mono text-xs font-medium text-[var(--text-primary)] mt-0.5">{harmony.hex.toUpperCase()}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
