"use client";

/**
 * Custom architectural light-table SVG motif for the Prologue:
 * Depicts (1) a ~2 mm oxygen-limited tissue cluster emitting two-lobed VEGF-A signals,
 * (2) an endothelial vascular ribbon with VEGFR-2 receivers below, and
 * (3) a precision Y-shaped Bevacizumab intercept plane blocking one VEGF-A ligand mid-flight.
 * Colorblind-safe: combines distinct shapes, dashed/solid lines, and mono labels.
 */
export function PrologueMotif() {
  return (
    <figure className="relative overflow-hidden rounded-xl border border-[var(--bg-hairline-dark)] bg-[var(--bg-slate-glass)] p-4 sm:p-6">
      {/* Optical instrument corner registration ticks */}
      <span
        aria-hidden="true"
        className="font-mono-specimen pointer-events-none absolute left-3 top-2.5 text-[10px] text-[var(--text-mist)]"
      >
        + PLATE 00
      </span>
      <span
        aria-hidden="true"
        className="font-mono-specimen pointer-events-none absolute right-3 top-2.5 text-[10px] text-[var(--text-mist)]"
      >
        SCALE: CONCEPTUAL · 2 MM THRESHOLD
      </span>

      <svg
        viewBox="0 0 640 440"
        className="mt-3 h-auto w-full"
        role="img"
        aria-labelledby="prologue-motif-title prologue-motif-desc"
      >
        <title id="prologue-motif-title">
          Architectural schematic of VEGF-A signalling, blood vessel receivers, and Bevacizumab interception
        </title>
        <desc id="prologue-motif-desc">
          An expanding 2 millimetre cell cluster releases two-lobed VEGF-A beacons toward an endothelial blood vessel wall below. A Y-shaped Bevacizumab antibody intercepts and caps one VEGF-A molecule before it can bridge two VEGFR-2 receivers.
        </desc>

        <defs>
          <radialGradient id="hypoxiaCore" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#D95D39" stopOpacity="0.48" />
            <stop offset="65%" stopColor="#E59F3C" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#080B10" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="vesselWall" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2EC4B6" stopOpacity="0.14" />
            <stop offset="50%" stopColor="#2EC4B6" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#2EC4B6" stopOpacity="0.14" />
          </linearGradient>
        </defs>

        {/* Subtle optical grid hairlines */}
        <g stroke="rgba(226,232,240,0.07)" strokeWidth="1">
          <line x1="40" y1="80" x2="600" y2="80" />
          <line x1="40" y1="220" x2="600" y2="220" />
          <line x1="40" y1="350" x2="600" y2="350" />
          <line x1="180" y1="30" x2="180" y2="410" />
          <line x1="320" y1="30" x2="320" y2="410" />
          <line x1="460" y1="30" x2="460" y2="410" />
        </g>

        {/* 1. Hypoxic 2mm Cell Cluster */}
        <circle cx="190" cy="118" r="78" fill="url(#hypoxiaCore)" />
        <circle
          cx="190"
          cy="118"
          r="58"
          fill="none"
          stroke="rgba(229,159,60,0.45)"
          strokeDasharray="4 4"
          strokeWidth="1.2"
          className="animate-signal-pulse"
        />
        <circle
          cx="190"
          cy="118"
          r="34"
          fill="rgba(217,93,57,0.22)"
          stroke="#E59F3C"
          strokeWidth="1.5"
        />
        {/* Calibrated 2mm dimension bar */}
        <g stroke="#A7B4C4" strokeWidth="1">
          <line x1="132" y1="48" x2="248" y2="48" />
          <line x1="132" y1="43" x2="132" y2="53" />
          <line x1="248" y1="43" x2="248" y2="53" />
        </g>
        <text
          x="190"
          y="40"
          textAnchor="middle"
          fill="#A7B4C4"
          fontSize="10"
          fontFamily="var(--font-mono)"
        >
          ~1–2 MM DIFFUSION LIMIT
        </text>
        <text
          x="190"
          y="122"
          textAnchor="middle"
          fill="#F4F1EA"
          fontSize="11"
          fontFamily="var(--font-mono)"
        >
          HYPOXIC CORE
        </text>

        {/* 2. Unblocked VEGF-A trajectory (left path) */}
        <path
          d="M 185 162 C 185 210, 185 255, 185 304"
          fill="none"
          stroke="#E59F3C"
          strokeWidth="1.5"
          strokeDasharray="5 4"
        />
        {/* Free two-lobed VEGF-A homodimer */}
        <g transform="translate(185, 228)">
          <rect
            x="-18"
            y="-7"
            width="16"
            height="14"
            rx="7"
            fill="#E59F3C"
            fillOpacity="0.88"
            stroke="#F4F1EA"
            strokeWidth="0.8"
          />
          <rect
            x="2"
            y="-7"
            width="16"
            height="14"
            rx="7"
            fill="#E59F3C"
            fillOpacity="0.88"
            stroke="#F4F1EA"
            strokeWidth="0.8"
          />
          <text
            x="28"
            y="4"
            fill="#E59F3C"
            fontSize="10"
            fontFamily="var(--font-mono)"
          >
            VEGF-A SIGNAL
          </text>
        </g>

        {/* 3. Intercepted VEGF-A trajectory (right path) */}
        <path
          d="M 248 136 C 325 152, 415 170, 446 218"
          fill="none"
          stroke="rgba(229,159,60,0.6)"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        {/* Deflected dotted line showing prevented receptor arrival */}
        <path
          d="M 455 246 L 455 298"
          fill="none"
          stroke="rgba(76,201,240,0.45)"
          strokeWidth="1.4"
          strokeDasharray="2 5"
        />
        <line
          x1="444"
          y1="274"
          x2="466"
          y2="274"
          stroke="#4CC9F0"
          strokeWidth="2"
        />

        {/* Intercepted VEGF-A capped by Y-shaped Bevacizumab */}
        <g transform="translate(455, 225)">
          {/* Capped two-lobed VEGF-A */}
          <rect
            x="-16"
            y="-6"
            width="14"
            height="12"
            rx="6"
            fill="#E59F3C"
            fillOpacity="0.55"
            stroke="#E59F3C"
            strokeWidth="1"
          />
          <rect
            x="2"
            y="-6"
            width="14"
            height="12"
            rx="6"
            fill="#E59F3C"
            fillOpacity="0.55"
            stroke="#E59F3C"
            strokeWidth="1"
          />
          {/* Y-shaped Bevacizumab IgG1 clamp (Silver frame + Cyan CDR tips) */}
          <line
            x1="0"
            y1="-54"
            x2="0"
            y2="-24"
            stroke="#CBD5E1"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <line
            x1="0"
            y1="-24"
            x2="-16"
            y2="-8"
            stroke="#CBD5E1"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <line
            x1="0"
            y1="-24"
            x2="16"
            y2="-8"
            stroke="#CBD5E1"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          {/* 7% Murine CDR gripping fingertips */}
          <circle cx="-17" cy="-6" r="4.5" fill="#4CC9F0" />
          <circle cx="17" cy="-6" r="4.5" fill="#4CC9F0" />

          <text
            x="30"
            y="-28"
            fill="#4CC9F0"
            fontSize="10"
            fontFamily="var(--font-mono)"
          >
            BEVACIZUMAB
          </text>
          <text
            x="30"
            y="-14"
            fill="#A7B4C4"
            fontSize="9.5"
            fontFamily="var(--font-mono)"
          >
            STERIC INTERCEPT
          </text>
        </g>

        {/* 4. Endothelial Vessel Wall & VEGFR-2 Receivers (Lower Plane) */}
        <rect
          x="50"
          y="336"
          width="540"
          height="54"
          rx="8"
          fill="url(#vesselWall)"
          stroke="#2EC4B6"
          strokeWidth="1.4"
        />
        <text
          x="320"
          y="368"
          textAnchor="middle"
          fill="#F4F1EA"
          fontSize="10.5"
          fontFamily="var(--font-mono)"
          letterSpacing="1.4"
        >
          ENDOTHELIAL VESSEL WALL · LUMEN FLOW
        </text>

        {/* Left VEGFR-2 Twin Receivers (receiving signal) */}
        <g transform="translate(185, 336)" stroke="#2EC4B6" strokeWidth="2.2" fill="none">
          <path d="M -10 0 L -10 -24 C -10 -30, -16 -32, -16 -32" />
          <path d="M 10 0 L 10 -24 C 10 -30, 16 -32, 16 -32" />
          <circle cx="-10" cy="-26" r="3" fill="#2EC4B6" />
          <circle cx="10" cy="-26" r="3" fill="#2EC4B6" />
        </g>
        <text
          x="185"
          y="408"
          textAnchor="middle"
          fill="#2EC4B6"
          fontSize="9.5"
          fontFamily="var(--font-mono)"
        >
          VEGFR-2 RECEIVERS
        </text>

        {/* Right VEGFR-2 Twin Receivers (unactivated) */}
        <g transform="translate(455, 336)" stroke="rgba(46,196,182,0.65)" strokeWidth="2" fill="none">
          <path d="M -12 0 L -12 -22" />
          <path d="M 12 0 L 12 -22" />
          <circle cx="-12" cy="-24" r="2.8" fill="rgba(46,196,182,0.65)" />
          <circle cx="12" cy="-24" r="2.8" fill="rgba(46,196,182,0.65)" />
        </g>
        <text
          x="455"
          y="408"
          textAnchor="middle"
          fill="#A7B4C4"
          fontSize="9.5"
          fontFamily="var(--font-mono)"
        >
          SIGNAL BLOCKED AT WALL
        </text>
      </svg>

      <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--bg-hairline-dark)] pt-3 text-xs text-[var(--text-mist)]">
        <span>
          <strong className="font-medium text-[var(--text-ivory)]">
            Visual key:
          </strong>{" "}
          Amber double-capsules (VEGF-A) · Jade receivers (VEGFR-2) · Ice-blue Y-clamp (Bevacizumab)
        </span>
        <span className="font-mono-specimen text-[10px] uppercase tracking-[0.08em]">
          Not direct tumour-cell killing
        </span>
      </figcaption>
    </figure>
  );
}
