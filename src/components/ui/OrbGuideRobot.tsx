"use client";
import {useId,useRef} from "react";
import {motion,useMotionValue,useReducedMotion,useSpring,useTransform,type MotionValue} from "framer-motion";
interface MascotBotProps {
  uid: string;
  accentHex: string;
  accentLightHex: string;
  eyeX: ReturnType<typeof useSpring>;
  eyeY: ReturnType<typeof useSpring>;
  tiltX: ReturnType<typeof useSpring>;
  tiltY: ReturnType<typeof useSpring>;
  reducedMotion: boolean;
  speechLevel: MotionValue<number>;
  speaking: boolean;
  name: string;
}

function MascotBot({
  uid,
  accentHex,
  accentLightHex,
  eyeX,
  eyeY,
  tiltX,
  tiltY,
  reducedMotion,
  speechLevel,
  speaking,
  name,
}: MascotBotProps) {
  const mouthOpen=useTransform(speechLevel,[0,1],[.15,1.12]);
  const armLeft=useSpring(useTransform(speechLevel,[0,1],[-1,-17]),{stiffness:105,damping:14});
  const armRight=useSpring(useTransform(speechLevel,[0,1],[0,12]),{stiffness:95,damping:15});

  // Keep the eye geometry steady; no periodic collapsing/drooping blink.
  return (
    <motion.div
      className="pointer-events-auto relative select-none"
      initial={
        reducedMotion
          ? { opacity: 1 }
          : { opacity: 0, scale: 0.58, y: 18, rotate: -4 }
      }
      animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
      transition={{ duration: 0.78, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
      style={
        reducedMotion
          ? undefined
          : {
              rotateX: tiltX,
              rotateY: tiltY,
              transformPerspective: 1000,
            }
      }
    >
      <motion.div
        animate={
          reducedMotion
            ? undefined
            : {
                y: [-3, 3, -3],
                rotate: [-1.2, 1.2, -1.2],
              }
        }
        transition={
          reducedMotion
            ? undefined
            : {
                duration: 5.0,
                repeat: Infinity,
                ease: "easeInOut",
              }
        }
      >
        <svg
          viewBox="0 0 540 480"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-auto w-full drop-shadow-[0_5px_8px_rgba(9,12,24,0.18)]"
          role="img"
          aria-label={name}
        >
          <defs>
            <radialGradient id={`${uid}-shell-main`} cx="34%" cy="26%" r="74%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="44%" stopColor="#F9F5EC" />
              <stop offset="76%" stopColor="#DAD0C0" />
              <stop offset="94%" stopColor="#B7AC9B" />
              <stop offset="100%" stopColor="#84786C" />
            </radialGradient>

            <radialGradient id={`${uid}-glass-dome`} cx="30%" cy="22%" r="78%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
              <stop offset="55%" stopColor="#F1EADF" stopOpacity="0.18" />
              <stop offset="86%" stopColor="#FF6D43" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.72" />
            </radialGradient>

            <radialGradient id={`${uid}-mint-rim`} cx="86%" cy="62%" r="54%">
              <stop offset="0%" stopColor="#FF6D43" stopOpacity="0.75" />
              <stop offset="48%" stopColor="#FFAF80" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#FF6D43" stopOpacity="0" />
            </radialGradient>

            <radialGradient id={`${uid}-pink-bounce`} cx="45%" cy="94%" r="42%">
              <stop offset="0%" stopColor={accentHex} stopOpacity="0.4" />
              <stop offset="100%" stopColor={accentHex} stopOpacity="0" />
            </radialGradient>

            <linearGradient
              id={`${uid}-glass-sheen`}
              x1="150"
              y1="96"
              x2="335"
              y2="295"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
              <stop offset="38%" stopColor="#FFFFFF" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>

            <linearGradient
              id={`${uid}-visor`}
              x1="172"
              y1="162"
              x2="316"
              y2="312"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#2A2522" />
              <stop offset="36%" stopColor="#11100F" />
              <stop offset="100%" stopColor="#080706" />
            </linearGradient>

            <radialGradient id={`${uid}-antenna-orb`} cx="32%" cy="28%" r="70%">
              <stop offset="0%" stopColor="#FFF7E9" />
              <stop offset="30%" stopColor="#FFD3AE" />
              <stop offset="70%" stopColor="#FF613E" />
              <stop offset="100%" stopColor="#A7351D" />
            </radialGradient>

            <linearGradient id={`${uid}-chrome`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#84786C" />
              <stop offset="38%" stopColor="#FFFCF6" />
              <stop offset="68%" stopColor="#DAD0C0" />
              <stop offset="100%" stopColor="#605A50" />
            </linearGradient>

            <linearGradient
              id={`${uid}-accent-ring`}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor={accentLightHex} />
              <stop offset="48%" stopColor={accentHex} />
              <stop offset="100%" stopColor="#A63C27" />
            </linearGradient>

            <linearGradient
              id={`${uid}-dark-joint`}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#52525B" />
              <stop offset="35%" stopColor="#27272A" />
              <stop offset="78%" stopColor="#121216" />
              <stop offset="100%" stopColor="#09090B" />
            </linearGradient>

            <filter
              id={`${uid}-eye-glow`}
              x="-45%"
              y="-45%"
              width="190%"
              height="190%"
            >
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <filter
              id={`${uid}-mint-glow`}
              x="-40%"
              y="-40%"
              width="180%"
              height="180%"
            >
              <feGaussianBlur stdDeviation="6.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <ellipse
            cx="260"
            cy="450"
            rx="92"
            ry="14"
            fill="#09090B"
            fillOpacity="0.11"
          />

          {/* LEFT ARM (Welcoming Open Hand) */}
          <g transform="translate(10, 8) rotate(-8 135 280)">
            <motion.g data-testid="orb-left-arm" style={reducedMotion?undefined:{rotate:armLeft,transformOrigin:"148px 266px"}}>
            <ellipse
              cx="148"
              cy="266"
              rx="22"
              ry="28"
              fill={`url(#${uid}-dark-joint)`}
              stroke="#71717A"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
            <path
              d="M148 258 C120 268 100 282 94 297 C88 310 107 323 124 312 C139 301 151 289 158 276 Z"
              fill={`url(#${uid}-shell-main)`}
              stroke="#F1EADF"
              strokeWidth="1.5"
            />
            <ellipse
              cx="101"
              cy="297"
              rx="14"
              ry="21"
              transform="rotate(-24 101 297)"
              fill={`url(#${uid}-accent-ring)`}
            />
            <g>
              <ellipse
                cx="80"
                cy="293"
                rx="19"
                ry="15"
                transform="rotate(-14 80 293)"
                fill={`url(#${uid}-dark-joint)`}
                stroke="#71717A"
                strokeOpacity="0.55"
                strokeWidth="1.2"
              />
              <rect
                x="66"
                y="258"
                width="10.5"
                height="27"
                rx="5.25"
                transform="rotate(-38 66 258)"
                fill={`url(#${uid}-dark-joint)`}
                stroke="#A1A1AA"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
              <rect
                x="41"
                y="273"
                width="30"
                height="9.5"
                rx="4.75"
                transform="rotate(-14 41 273)"
                fill={`url(#${uid}-dark-joint)`}
                stroke="#A1A1AA"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
              <rect
                x="37"
                y="286"
                width="33"
                height="9.5"
                rx="4.75"
                transform="rotate(-4 37 286)"
                fill={`url(#${uid}-dark-joint)`}
                stroke="#A1A1AA"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
              <rect
                x="45"
                y="299"
                width="27"
                height="9"
                rx="4.5"
                transform="rotate(8 45 299)"
                fill={`url(#${uid}-dark-joint)`}
                stroke="#A1A1AA"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
              <path
                d="M47 289H64"
                stroke="#FF6D43"
                strokeOpacity="0.8"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </g>
          </motion.g>
          </g>

          {/* RIGHT ARM (Friendly Thumbs-Up) */}
          <g transform="translate(10, 8)">
            <motion.g data-testid="orb-right-arm" style={reducedMotion?undefined:{rotate:armRight,transformOrigin:"366px 266px"}}>
            <ellipse
              cx="366"
              cy="266"
              rx="24"
              ry="30"
              transform="rotate(14 366 266)"
              fill={`url(#${uid}-dark-joint)`}
              stroke="#71717A"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
            <path
              d="M350 238 C368 236 385 252 383 279 C381 298 366 310 352 306"
              stroke={`url(#${uid}-accent-ring)`}
              strokeWidth="10"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M374 268 C395 279 420 285 433 270 C445 257 446 235 429 224 C415 216 401 226 395 245 C391 256 382 262 374 268 Z"
              fill={`url(#${uid}-shell-main)`}
              stroke="#DAD0C0"
              strokeWidth="1.5"
            />
            <ellipse
              cx="424"
              cy="236"
              rx="19"
              ry="10.5"
              transform="rotate(-24 424 236)"
              fill={`url(#${uid}-accent-ring)`}
            />
            <g>
              <rect
                x="416"
                y="166"
                width="14"
                height="46"
                rx="7"
                transform="rotate(8 416 166)"
                fill={`url(#${uid}-dark-joint)`}
                stroke="#A1A1AA"
                strokeOpacity="0.5"
                strokeWidth="1.1"
              />
              <path
                d="M422 177L421 194"
                stroke="#FF6D43"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeOpacity="0.88"
              />
              <rect
                x="395"
                y="196"
                width="30"
                height="11.5"
                rx="5.75"
                fill={`url(#${uid}-dark-joint)`}
                stroke="#A1A1AA"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
              <rect
                x="393"
                y="209"
                width="32"
                height="11.5"
                rx="5.75"
                fill={`url(#${uid}-dark-joint)`}
                stroke="#A1A1AA"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
              <rect
                x="395"
                y="222"
                width="29"
                height="11"
                rx="5.5"
                fill={`url(#${uid}-dark-joint)`}
                stroke="#A1A1AA"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
              <path
                d="M401 200.5H416"
                stroke="#FFFFFF"
                strokeOpacity="0.5"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </g>
          </motion.g>
          </g>

          {/* LOWER THRUSTER BASE */}
          <g transform="translate(10, 8) rotate(11 248 360)">
            <path
              d="M194 340 C208 329 284 329 298 340 L288 378 C269 388 223 388 204 378 Z"
              fill={`url(#${uid}-dark-joint)`}
              stroke="#52525B"
              strokeOpacity="0.55"
              strokeWidth="1.2"
            />
            <circle cx="228" cy="356" r="4.5" fill={accentHex} />
            <circle cx="244" cy="356" r="4.5" fill="#FFB78D" />
            <circle
              cx="260"
              cy="356"
              r="4.5"
              fill="#FF6D43"
              filter={`url(#${uid}-eye-glow)`}
            />
            <ellipse
              cx="246"
              cy="382"
              rx="50"
              ry="15"
              fill={`url(#${uid}-accent-ring)`}
            />
            <ellipse
              cx="246"
              cy="396"
              rx="38"
              ry="10.5"
              fill="#A7F3D0"
              stroke="#FF6D43"
              strokeWidth="4.2"
              filter={`url(#${uid}-mint-glow)`}
            />
            <ellipse cx="246" cy="396" rx="23" ry="5.5" fill="#0F172A" />
          </g>

          {/* ANTENNA */}
          <g transform="translate(10, 8) rotate(11 268 106)">
            <ellipse
              cx="268"
              cy="108"
              rx="38"
              ry="12"
              fill={`url(#${uid}-accent-ring)`}
            />
            <rect
              x="261"
              y="64"
              width="14"
              height="42"
              rx="5"
              fill={`url(#${uid}-chrome)`}
            />
            <motion.g
              animate={
                reducedMotion
                  ? undefined
                  : {
                      scale: [1, 1.06, 1],
                    }
              }
              transition={{
                duration: 2.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              style={{ transformOrigin: "268px 48px" }}
            >
              <circle
                cx="268"
                cy="48"
                r="25"
                fill={`url(#${uid}-antenna-orb)`}
                stroke="#FFEDDA"
                strokeWidth="1.6"
              />
              <ellipse
                cx="259"
                cy="39"
                rx="8"
                ry="4.8"
                transform="rotate(-28 259 39)"
                fill="#FFFFFF"
                fillOpacity="0.86"
              />
            </motion.g>
          </g>

          {/* MAIN SPHERICAL CHASSIS */}
          <g transform="translate(10, 8)">
            <circle
              cx="256"
              cy="232"
              r="132"
              fill={`url(#${uid}-glass-dome)`}
              stroke="#FFFFFF"
              strokeOpacity="0.88"
              strokeWidth="2.6"
            />
            <circle
              cx="256"
              cy="232"
              r="118"
              fill={`url(#${uid}-shell-main)`}
            />
            <circle
              cx="256"
              cy="232"
              r="118"
              fill={`url(#${uid}-mint-rim)`}
            />
            <circle
              cx="256"
              cy="232"
              r="118"
              fill={`url(#${uid}-pink-bounce)`}
            />
            <path
              d="M360 176 C377 216 371 270 339 309"
              stroke="#FF6D43"
              strokeOpacity="0.78"
              strokeWidth="6.5"
              strokeLinecap="round"
              filter={`url(#${uid}-mint-glow)`}
            />
            <path
              d="M148 258 C154 294 177 325 213 339"
              stroke="#FF6D43"
              strokeOpacity="0.52"
              strokeWidth="4.8"
              strokeLinecap="round"
            />

            {/* OBSIDIAN FACE VISOR */}
            <g transform="rotate(9 242 232)">
              <rect
                x="164"
                y="160"
                width="152"
                height="140"
                rx="60"
                fill="#F1EADF"
                stroke="#B7AC9B"
                strokeWidth="2.8"
              />
              <rect
                x="170"
                y="166"
                width="140"
                height="128"
                rx="54"
                fill={`url(#${uid}-visor)`}
              />
              <path
                d="M196 182 C218 172 262 172 284 182"
                stroke="#FFFFFF"
                strokeOpacity="0.25"
                strokeWidth="3.5"
                strokeLinecap="round"
              />

              <motion.g
                style={
                  reducedMotion
                    ? undefined
                    : {
                        x: eyeX,
                        y: eyeY,
                      }
                }
              >
                <rect
                  data-axon-eye="left"
                  x="200"
                  y="204"
                  width="24"
                  height="40"
                  rx="12"
                  fill="#FF6D43"
                  filter={`url(#${uid}-eye-glow)`}
                />
                <rect
                  data-axon-eye="right"
                  x="256"
                  y="204"
                  width="24"
                  height="40"
                  rx="12"
                  fill="#FF6D43"
                  filter={`url(#${uid}-eye-glow)`}
                />
                {speaking ? <motion.ellipse data-testid="orb-mouth-active" cx="240" cy="264" rx="14" ry="10" fill="#FF6D43" filter={`url(#${uid}-eye-glow)`} style={{scaleY:reducedMotion?0.65:mouthOpen,transformOrigin:"240px 264px"}}/> : <path d="M224 261 C233 271 247 271 256 261" stroke="#FF6D43" strokeWidth="5.2" strokeLinecap="round" filter={`url(#${uid}-eye-glow)`} />}
              </motion.g>
            </g>

            <path
              d="M164 152 C192 118 242 108 286 118 C246 119 204 134 176 168 Z"
              fill={`url(#${uid}-glass-sheen)`}
            />
          </g>
        </svg>
      </motion.div>
    </motion.div>
  );
}

export interface OrbGuideRobotProps {
  label:string; name:string; female:boolean; open:boolean; speaking:boolean;
  speechLevel:MotionValue<number>; onOpenChange:(v:boolean)=>void;
}
export default function OrbGuideRobot({label,name,female,open,speaking,speechLevel,onOpenChange}:OrbGuideRobotProps){
 const uid=useId().replace(/[^a-zA-Z0-9-]/g,'');
 const reducedMotion=Boolean(useReducedMotion());
 const eyeX=useSpring(useMotionValue(0),{stiffness:140,damping:17});
 const eyeY=useSpring(useMotionValue(0),{stiffness:140,damping:17});
 const tiltX=useSpring(useMotionValue(0),{stiffness:90,damping:18});
 const tiltY=useSpring(useMotionValue(0),{stiffness:90,damping:18});
 const root=useRef<HTMLButtonElement>(null);
 const reset=()=>{eyeX.set(0);eyeY.set(0);tiltX.set(0);tiltY.set(0)};
 return <button ref={root} type="button" data-slot="companion-robot" data-testid="orb-guide-robot" aria-label={label} aria-expanded={open} className="orb-guide-robot relative block w-full cursor-pointer border-0 bg-transparent p-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff5639]" onClick={()=>onOpenChange(!open)} onPointerMove={e=>{if(reducedMotion)return;const r=e.currentTarget.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;eyeX.set(x*13);eyeY.set(y*9);tiltX.set(-y*12);tiltY.set(x*14)}} onPointerLeave={reset} onKeyDown={e=>{if(e.key==="Escape"&&open)onOpenChange(false)}}>
  <MascotBot uid={uid} accentHex={female?"#F36D55":"#FF4930"} accentLightHex={female?"#FFC4A8":"#FFAB88"} eyeX={eyeX} eyeY={eyeY} tiltX={tiltX} tiltY={tiltY} reducedMotion={reducedMotion} speechLevel={speechLevel} speaking={speaking} name={name} />
 </button>
}
