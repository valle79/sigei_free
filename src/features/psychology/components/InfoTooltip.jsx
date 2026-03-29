import { useState, useRef, useEffect } from "react";

export default function InfoTooltip({ children, title, content }) {
     const [pos, setPos] = useState(null);
     const ref = useRef(null);

     function handleMouseEnter() {
          if (!ref.current) return;
          const r = ref.current.getBoundingClientRect();
          setPos({ x: r.left + r.width / 2, y: r.top });
     }

     useEffect(() => () => setPos(null), []);

     return (
          <>
               <span ref={ref} onMouseEnter={handleMouseEnter} onMouseLeave={() => setPos(null)} className="inline-flex">
                    {children}
               </span>

               {pos && (
                    <FixedTooltip x={pos.x} y={pos.y} onClose={() => setPos(null)}>
                         {title && <p className="text-xs font-semibold text-gray-300 mb-1">{title}</p>}
                         <p className="text-xs text-gray-100 leading-relaxed font-normal">{content}</p>
                    </FixedTooltip>
               )}
          </>
     );
}

function FixedTooltip({ x, y, children, onClose }) {
     const ref = useRef(null);
     const [style, setStyle] = useState({ opacity: 0 });

     useEffect(() => {
          if (!ref.current) return;
          const w = ref.current.offsetWidth;
          const h = ref.current.offsetHeight;
          const left = Math.max(8, Math.min(x - w / 2, window.innerWidth - w - 8));
          const top  = y - h - 10;
          setStyle({ left, top: top < 8 ? y + 24 : top, opacity: 1 });
     }, [x, y]);

     return (
          <div
               ref={ref}
               onMouseLeave={onClose}
               style={{ position: "fixed", zIndex: 9999, pointerEvents: "none", ...style }}
               className="w-52 bg-gray-900 rounded-xl px-3 py-2.5 shadow-2xl transition-opacity duration-100"
          >
               {children}
               <div className="absolute left-1/2 -translate-x-1/2 bottom-[-5px] w-2.5 h-2.5 bg-gray-900 rotate-45 rounded-sm" />
          </div>
     );
}
