export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 sm:gap-3 min-w-0 max-w-full">
      <svg
        width={compact ? '28' : '34'}
        height={compact ? '28' : '34'}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 ${compact ? 'w-6 h-6 sm:w-7 sm:h-7' : 'w-7 h-7 sm:w-[34px] sm:h-[34px]'}`}
        aria-hidden="true"
      >
        <rect x="1.5" y="1.5" width="33" height="33" stroke="#123B72" strokeWidth="1.5" />
        <path d="M6 23L13 13H24L30 23" stroke="#FFFFFF" strokeWidth="1.75" />
        <path d="M9 26H27" stroke="#D71920" strokeWidth="2.25" />
        <path d="M15 17H22" stroke="#C8D0DA" strokeWidth="1.25" />
      </svg>
      <span className="min-w-0 flex flex-col sm:flex-row sm:items-baseline sm:gap-1.5 leading-tight">
        <span className="font-garamond text-[13px] sm:text-base md:text-lg font-semibold tracking-[0.07em] sm:tracking-[0.14em] text-white uppercase truncate">
          DANGIZ AUTOBODY
        </span>
        <span className="font-garamond text-[9px] sm:text-base md:text-lg font-semibold tracking-[0.18em] sm:tracking-[0.14em] text-[#C8D0DA] sm:text-white uppercase truncate">
          PVT LTD
        </span>
      </span>
    </span>
  );
}
