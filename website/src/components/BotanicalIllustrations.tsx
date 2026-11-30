import React from 'react'

export function DeskPlantMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Terracotta pot */}
      <path
        d="M9.5 21.5H26.5L24.6 31.2C24.4 32.2 23.5 33 22.5 33H13.5C12.5 33 11.6 32.2 11.4 31.2L9.5 21.5Z"
        fill="#C66547"
      />
      <rect x="8" y="18.5" width="20" height="3.6" rx="1.6" fill="#D57557" />
      {/* Stem */}
      <path
        d="M18 18.5V10.5"
        stroke="#1E3F32"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Left leaf */}
      <path
        d="M18 14.5C13.5 14.5 10.2 11.5 10 7.2C14.2 7.2 17.6 9.8 18 14.5Z"
        fill="#1E3F32"
      />
      {/* Right leaf */}
      <path
        d="M18 12.2C22.4 12.2 25.8 9.2 26 4.8C21.8 4.8 18.4 7.5 18 12.2Z"
        fill="#3B6D57"
      />
      {/* Center tender sprout */}
      <circle cx="18" cy="8.5" r="1.6" fill="#D49B38" />
    </svg>
  )
}

export function BotanicalLineSprig({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 140"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M18 128C32 98 58 64 98 18"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M44 92C26 88 18 76 18 66C32 67 43 76 44 92Z"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M58 72C75 73 88 64 94 52C78 50 65 58 58 72Z"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M72 52C56 46 50 33 52 22C65 26 73 37 72 52Z"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M84 35C97 34 106 27 110 17C98 16 88 23 84 35Z"
        stroke="currentColor"
        strokeWidth="1.15"
      />
    </svg>
  )
}

/**
 * Interactive Blueberry bush in a warm terracotta pot with EXACTLY TWO prominent ripe berries
 * that visually detach and disappear from the branches upon harvest.
 */
export function BlueberryInteractivePot({
  hasRipeBerries,
  isHarvesting,
  className = 'w-40 h-52',
}: {
  hasRipeBerries: boolean
  isHarvesting: boolean
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 220 280"
      fill="none"
      role="img"
      aria-label={
        hasRipeBerries
          ? '果园蓝莓盆栽，枝头挂着两颗饱满的成熟蓝莓'
          : '果园蓝莓盆栽，枝头的两颗熟果已采摘入库'
      }
      className={className}
    >
      <defs>
        <linearGradient id="bb-pot-body" x1="56" y1="186" x2="164" y2="266" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D77C59" />
          <stop offset="48%" stopColor="#C46546" />
          <stop offset="100%" stopColor="#9A4930" />
        </linearGradient>
        <linearGradient id="bb-pot-rim" x1="50" y1="176" x2="170" y2="196" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E18D6B" />
          <stop offset="55%" stopColor="#CB6D4D" />
          <stop offset="100%" stopColor="#A65237" />
        </linearGradient>
        <linearGradient id="bb-leaf-dark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3B6E54" />
          <stop offset="100%" stopColor="#1D4031" />
        </linearGradient>
        <linearGradient id="bb-leaf-light" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#5D926F" />
          <stop offset="100%" stopColor="#2D5A45" />
        </linearGradient>
        <radialGradient id="bb-berry-grad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#85A2D6" />
          <stop offset="42%" stopColor="#445F97" />
          <stop offset="85%" stopColor="#263963" />
          <stop offset="100%" stopColor="#192647" />
        </radialGradient>
      </defs>

      {/* Soft grounded shadow */}
      <ellipse cx="110" cy="268" rx="46" ry="7" fill="#1A2B23" fillOpacity="0.16" />

      {/* Soil */}
      <ellipse cx="110" cy="183" rx="47" ry="9" fill="#593F2D" />
      <ellipse cx="104" cy="182" rx="34" ry="5" fill="#6F513B" />

      {/* Woody branches */}
      <path
        d="M110 184C110 156 112 126 111 72"
        stroke="#6B4D36"
        strokeWidth="5.2"
        strokeLinecap="round"
      />
      <path
        d="M110 162C96 146 80 128 66 106"
        stroke="#74543B"
        strokeWidth="3.8"
        strokeLinecap="round"
      />
      <path
        d="M111 146C128 134 144 118 158 98"
        stroke="#6D4F38"
        strokeWidth="3.8"
        strokeLinecap="round"
      />
      <path
        d="M111 114C96 102 84 86 76 66"
        stroke="#78583E"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M111 98C124 84 136 70 144 52"
        stroke="#78583E"
        strokeWidth="2.8"
        strokeLinecap="round"
      />

      {/* Back leaves */}
      <path d="M111 66C101 50 105 30 116 20C125 34 123 53 111 66Z" fill="url(#bb-leaf-light)" />
      <path d="M108 78C88 70 76 54 74 38C92 43 106 58 108 78Z" fill="url(#bb-leaf-dark)" />
      <path d="M115 80C132 68 148 56 154 40C135 45 120 60 115 80Z" fill="url(#bb-leaf-dark)" />

      {/* Mid-left foliage */}
      <path d="M84 126C60 124 42 112 34 94C56 93 76 106 84 126Z" fill="url(#bb-leaf-dark)" />
      <path d="M74 108C54 96 44 80 44 62C63 69 75 86 74 108Z" fill="url(#bb-leaf-light)" />
      <path d="M96 146C74 152 54 146 42 134C62 126 83 130 96 146Z" fill="url(#bb-leaf-light)" />
      <path d="M102 166C84 174 66 170 55 160C73 151 90 153 102 166Z" fill="url(#bb-leaf-dark)" />

      {/* Mid-right foliage */}
      <path d="M134 126C158 122 176 110 185 90C162 91 142 104 134 126Z" fill="url(#bb-leaf-dark)" />
      <path d="M142 104C160 92 172 76 174 58C154 66 141 82 142 104Z" fill="url(#bb-leaf-light)" />
      <path d="M126 148C148 152 168 146 180 132C159 125 138 130 126 148Z" fill="url(#bb-leaf-light)" />
      <path d="M118 166C136 174 154 171 166 160C148 151 130 154 118 166Z" fill="url(#bb-leaf-dark)" />

      {/* Center crisp leaves with subtle veins */}
      <path d="M110 116C96 102 96 84 109 70C121 84 122 102 110 116Z" fill="url(#bb-leaf-light)" />
      <path d="M110 112V76" stroke="#85B394" strokeWidth="1" strokeOpacity="0.65" />
      <path d="M84 124L45 100" stroke="#7AA98A" strokeWidth="0.9" strokeOpacity="0.55" />
      <path d="M134 124L174 98" stroke="#7AA98A" strokeWidth="0.9" strokeOpacity="0.55" />

      {/* Delicate tiny cream blueberry blossoms (always stay on plant) */}
      <g>
        <path d="M136 66C139 60 146 61 147 67C145 72 138 73 136 66Z" fill="#FAF4E6" />
        <path d="M139 69L142 74L145 69" stroke="#D5C8A9" strokeWidth="1.1" />
        <path d="M74 84C71 78 64 79 63 85C65 90 72 91 74 84Z" fill="#FAF4E6" />
        <path d="M66 87L69 92L72 87" stroke="#D5C8A9" strokeWidth="1.1" />
      </g>

      {/* Subtle empty stem tips visible after the 2 ripe berries are picked */}
      <path d="M88 104C85 110 82 115 79 120" stroke="#6B523A" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M132 106C136 112 139 117 142 122" stroke="#6B523A" strokeWidth="1.6" strokeLinecap="round" />

      {/* EXACTLY TWO RIPE BLUEBERRIES — vanish cleanly when harvested */}
      {(hasRipeBerries || isHarvesting) && (
        <g className={isHarvesting ? 'animate-dp-berry-pick' : ''}>
          {!isHarvesting && (
            <>
              <circle cx="78" cy="126" r="16.5" fill="#4E6EAE" fillOpacity="0.16" />
              <circle cx="143" cy="128" r="16.5" fill="#4E6EAE" fillOpacity="0.16" />
            </>
          )}

          {/* Ripe Berry #1 (left branch) */}
          <g>
            <circle cx="78" cy="126" r="11.5" fill="url(#bb-berry-grad)" />
            <ellipse cx="74" cy="121.5" rx="4.2" ry="2.7" transform="rotate(-24 74 121.5)" fill="#C9DCF7" fillOpacity="0.58" />
            <path
              d="M74.5 135.2L76.4 132.4L78 134.5L79.8 132.4L81.5 135.2"
              stroke="#192746"
              strokeWidth="1.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* Ripe Berry #2 (right branch) */}
          <g>
            <circle cx="143" cy="128" r="11.5" fill="url(#bb-berry-grad)" />
            <ellipse cx="139" cy="123.5" rx="4.2" ry="2.7" transform="rotate(-24 139 123.5)" fill="#C9DCF7" fillOpacity="0.58" />
            <path
              d="M139.5 137.2L141.4 134.4L143 136.5L144.8 134.4L146.5 137.2"
              stroke="#192746"
              strokeWidth="1.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </g>
      )}

      {/* Terracotta pot body */}
      <path
        d="M65 196H155L144.5 260C143.6 264.6 139.6 268 134.9 268H85.1C80.4 268 76.4 264.6 75.5 260L65 196Z"
        fill="url(#bb-pot-body)"
      />
      <path
        d="M78 206C81 224 85 244 88 261"
        stroke="#E49674"
        strokeWidth="5"
        strokeLinecap="round"
        strokeOpacity="0.28"
      />
      <path
        d="M144 205C141 225 137 245 134 261"
        stroke="#7D3721"
        strokeWidth="4"
        strokeLinecap="round"
        strokeOpacity="0.22"
      />
      {/* Terracotta pot rim */}
      <rect x="57" y="180" width="106" height="17" rx="5.5" fill="url(#bb-pot-rim)" />
      <path d="M62 197H158" stroke="#8F432B" strokeWidth="1.6" strokeOpacity="0.35" />
    </svg>
  )
}

export function WaterDropletsOverlay({ active }: { active: boolean }) {
  if (!active) return null
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-1 bottom-14 z-20 flex justify-center overflow-visible"
    >
      <svg viewBox="0 0 140 120" className="h-32 w-36 overflow-visible">
        <g className="animate-dp-drop-1">
          <path
            d="M44 16C44 16 37 26.5 37 31C37 34.9 40.1 38 44 38C47.9 38 51 34.9 51 31C51 26.5 44 16 44 16Z"
            fill="#56A5C7"
          />
          <circle cx="42" cy="30" r="1.8" fill="#E6F6FC" />
        </g>
        <g className="animate-dp-drop-2">
          <path
            d="M72 8C72 8 64 20 64 25C64 29.4 67.6 33 72 33C76.4 33 80 29.4 80 25C80 20 72 8 72 8Z"
            fill="#3F93B8"
          />
          <circle cx="69.5" cy="24" r="2.1" fill="#E6F6FC" />
        </g>
        <g className="animate-dp-drop-3">
          <path
            d="M98 18C98 18 92 27.5 92 31.5C92 34.8 94.7 37.5 98 37.5C101.3 37.5 104 34.8 104 31.5C104 27.5 98 18 98 18Z"
            fill="#69B3D1"
          />
          <circle cx="96" cy="30.5" r="1.5" fill="#E6F6FC" />
        </g>
        <ellipse
          cx="70"
          cy="76"
          rx="18"
          ry="5.5"
          stroke="#56A5C7"
          strokeWidth="1.6"
          fill="none"
          className="animate-dp-ripple"
          style={{ transformOrigin: '70px 76px' }}
        />
      </svg>
    </div>
  )
}
