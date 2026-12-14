export default function TruckLoader({ message }: { message: string }) {
  return (
    <div className="truck-loading" role="status" aria-live="polite">
      <div className="truck-scene" aria-hidden="true">
        <svg viewBox="0 0 460 270" fill="none">
          <defs>
            <linearGradient id="truck-body-paint" x1="112" y1="76" x2="277" y2="183" gradientUnits="userSpaceOnUse"><stop stopColor="#c4ff60" /><stop offset=".5" stopColor="#73c944" /><stop offset="1" stopColor="#2d8240" /></linearGradient>
            <linearGradient id="truck-cab-paint" x1="292" y1="104" x2="386" y2="192" gradientUnits="userSpaceOnUse"><stop stopColor="#e3ffbd" /><stop offset=".4" stopColor="#a2e85b" /><stop offset="1" stopColor="#5daf43" /></linearGradient>
            <linearGradient id="truck-window" x1="313" y1="110" x2="357" y2="146" gradientUnits="userSpaceOnUse"><stop stopColor="#bddfd7" /><stop offset="1" stopColor="#284b48" /></linearGradient>
            <radialGradient id="truck-halo"><stop stopColor="#b8ff64" stopOpacity=".18" /><stop offset="1" stopColor="#b8ff64" stopOpacity="0" /></radialGradient>
          </defs>
          <ellipse cx="230" cy="143" rx="216" ry="121" fill="url(#truck-halo)" />
          <g className="truck-scenery" stroke="#b1d7b7" strokeOpacity=".18" strokeWidth="2"><path d="M24 174V110m-18 35 18-35 18 35H6m8 15 10-21 10 21H14M410 174V95m-21 39 21-39 21 39h-42m6 16 15-30 15 30h-30" /></g>
          <ellipse cx="231" cy="211" rx="158" ry="10" fill="#031e19" fillOpacity=".5" />
          <g className="truck-road" stroke="#d2ecc2" strokeOpacity=".5" strokeWidth="3" strokeLinecap="round"><path d="M-80 220h38m40 0h38m40 0h38m40 0h38m40 0h38m40 0h38m40 0h38m40 0h38m40 0h38" /></g>
          <g className="truck-speed" stroke="#b8ee9c" strokeWidth="3" strokeLinecap="round"><path d="M32 109h31m-45 21h38m-16 22h23" /></g>
          <g className="truck-body">
            <path d="m73 110 20-25h28v93H76l-14-20v-35z" fill="#366044" stroke="#a6d68d" strokeWidth="2" />
            <path d="M76 121h22v42H75l-8-12v-20z" fill="#173e31" />
            <rect x="99" y="77" width="193" height="107" rx="12" fill="url(#truck-body-paint)" stroke="#dfffaf" strokeWidth="2" />
            <path d="M116 86h156M112 174h168" stroke="#e3ffb2" strokeOpacity=".5" strokeWidth="2" />
            <path d="M270 87v84" stroke="#2f783e" strokeWidth="5" />
            <path d="M282 87v83" stroke="#c5f995" strokeWidth="3" />
            <path d="M111 184h265v12H106z" fill="#24493a" />
            <path d="M293 105h42c8 0 15 5 19 12l18 33 20 8v30H293z" fill="url(#truck-cab-paint)" stroke="#dcffa4" strokeWidth="2" />
            <path d="M306 114h25c5 0 8 3 11 7l14 26h-50z" fill="url(#truck-window)" stroke="#335846" strokeWidth="2" />
            <path d="M311 117h13l18 27h-13z" fill="#effff6" fillOpacity=".35" />
            <path d="M302 155v29m31-34v34" stroke="#4a9142" strokeWidth="2" />
            <rect x="310" y="157" width="13" height="4" rx="2" fill="#244f37" />
            <rect x="375" y="163" width="15" height="10" rx="3" fill="#ffefab" />
            <rect x="386" y="180" width="13" height="9" rx="2" fill="#b6cfb6" />
            <rect x="76" y="167" width="9" height="10" rx="2" fill="#ffb681" />
            <rect x="307" y="98" width="19" height="7" rx="3.5" fill="#f5bc5f" />
            <path d="m115 179 8-10m4 10 8-10m4 10 8-10" stroke="#1e5435" strokeWidth="4" />
            <image className="truck-brand-emblem" href="/brand/greenkid-emblem.svg" x="163" y="88" width="58" height="58" />
            <image className="truck-wordmark" href="/brand/greenkid-wordmark.svg" x="118" y="147" width="154" height="24" />
            <g className="truck-wheel" style={{ transformOrigin: '133px 193px' }}><circle cx="133" cy="193" r="22" fill="#112b26" /><circle cx="133" cy="193" r="13" fill="#849a8c" /><circle cx="133" cy="193" r="6" fill="#c1d1c1" /><path d="M133 182v5m0 12v5m-11-11h5m12 0h5" stroke="#40594d" strokeWidth="3" /></g>
            <g className="truck-wheel" style={{ transformOrigin: '206px 193px' }}><circle cx="206" cy="193" r="22" fill="#112b26" /><circle cx="206" cy="193" r="13" fill="#849a8c" /><circle cx="206" cy="193" r="6" fill="#c1d1c1" /><path d="M206 182v5m0 12v5m-11-11h5m12 0h5" stroke="#40594d" strokeWidth="3" /></g>
            <g className="truck-wheel" style={{ transformOrigin: '348px 193px' }}><circle cx="348" cy="193" r="22" fill="#112b26" /><circle cx="348" cy="193" r="13" fill="#849a8c" /><circle cx="348" cy="193" r="6" fill="#c1d1c1" /><path d="M348 182v5m0 12v5m-11-11h5m12 0h5" stroke="#40594d" strokeWidth="3" /></g>
          </g>
        </svg>
      </div>
      <p className="truck-loading-title">{message}</p>
      <p className="truck-loading-copy">Connecting to your GreenKidSA workspace.</p>
      <span className="truck-loading-dots" aria-hidden="true"><i /><i /><i /></span>
    </div>
  )
}
