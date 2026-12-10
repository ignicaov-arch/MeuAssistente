interface SyringeRulerSvgProps {
  oneMlScale: '1by1' | '2by2';
  onChangeScale: (scale: '1by1' | '2by2') => void;
}

export function SyringeRulerSvg({ oneMlScale, onChangeScale }: SyringeRulerSvgProps) {
  const ticks = oneMlScale === '2by2' ? 25 : 50;

  return (
    <div className="mt-3 rounded-2xl border border-black/[0.08] bg-[#F5F5F7] p-3.5 space-y-3">
      <svg
        width={320}
        height={64}
        viewBox="0 0 320 64"
        className="w-full max-w-md h-auto"
        aria-label="Escala visual da seringa de 1 mL"
      >
        <rect x="16" y="18" width="288" height="22" rx="6" fill="#FFFFFF" stroke="#1D1D1F" strokeWidth="1.2" />
        <rect x="16" y="18" width="84" height="22" rx="4" fill="#0071E3" fillOpacity="0.14" />
        {Array.from({ length: ticks + 1 }).map((_, idx) => {
          const x = 22 + (idx / ticks) * 276;
          const isMajor = idx % (ticks / 5) === 0;
          return (
            <line
              key={idx}
              x1={x}
              y1={18}
              x2={x}
              y2={isMajor ? 33 : 27}
              stroke="#1D1D1F"
              strokeWidth={isMajor ? 1.4 : 0.7}
            />
          );
        })}
        {['0', '0,2', '0,4', '0,6', '0,8', '1,0 mL'].map((label, idx) => (
          <text
            key={label}
            x={22 + (idx / 5) * 276}
            y={54}
            textAnchor={idx === 5 ? 'end' : 'middle'}
            fill="#1D1D1F"
            fontSize="9"
            fontWeight="600"
          >
            {label}
          </text>
        ))}
      </svg>

      <div className="space-y-2">
        <p className="text-xs font-medium text-[#1D1D1F]">
          Sua seringa de 1 mL é marcada de 2 em 2?
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onChangeScale('2by2')}
            className={`min-h-[38px] rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
              oneMlScale === '2by2'
                ? 'border-[#1D1D1F] bg-[#1D1D1F] text-white'
                : 'border-black/[0.12] bg-white text-[#1D1D1F] hover:bg-black/[0.03]'
            }`}
          >
            Sim, de 2 em 2
          </button>
          <button
            type="button"
            onClick={() => onChangeScale('1by1')}
            className={`min-h-[38px] rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
              oneMlScale === '1by1'
                ? 'border-[#1D1D1F] bg-[#1D1D1F] text-white'
                : 'border-black/[0.12] bg-white text-[#1D1D1F] hover:bg-black/[0.03]'
            }`}
          >
            Não, é de 1 em 1
          </button>
        </div>
      </div>
    </div>
  );
}
