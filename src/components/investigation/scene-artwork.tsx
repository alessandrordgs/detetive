type SceneArtworkProps = { sceneTemplate: string };

const commonProps = {
  className: "scene-svg",
  viewBox: "0 0 900 520",
  "aria-hidden": true,
  preserveAspectRatio: "xMidYMid slice",
} as const;

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <>
      <rect width="900" height="520" className="scene-svg__wall" />
      <path d="M0 365H900V520H0Z" className="scene-svg__floor" />
      <path d="M0 365H900" className="scene-svg__line" />
      {children}
    </>
  );
}

function Library() {
  return (
    <svg {...commonProps}>
      <Frame>
        <path d="M35 82H190V348H35ZM710 82H865V348H710Z" className="scene-svg__object" />
        <path d="M55 125H170M55 177H170M55 229H170M55 281H170M730 125H845M730 177H845M730 229H845M730 281H845" className="scene-svg__detail" />
        <path d="M275 250H625V365H275ZM315 365V465M585 365V465" className="scene-svg__object" />
        <circle cx="450" cy="124" r="52" className="scene-svg__accent" />
        <path d="M450 92V126L475 141" className="scene-svg__accent-line" />
        <path d="M211 365l34 72h-68Z" className="scene-svg__clue" />
      </Frame>
    </svg>
  );
}

function HotelRoom() {
  return (
    <svg {...commonProps}>
      <Frame>
        <path d="M160 235H630V397H160ZM195 190H400V278H195Z" className="scene-svg__object" />
        <path d="M160 315H630M205 397V466M585 397V466" className="scene-svg__detail" />
        <path d="M675 75H850V305H675Z" className="scene-svg__window" />
        <path d="M762 75V305M675 190H850" className="scene-svg__accent-line" />
        <path d="M85 195H135V365H85ZM70 195h80l-20-55H90Z" className="scene-svg__object" />
        <path d="M675 395h135v70H675Z" className="scene-svg__clue" />
      </Frame>
    </svg>
  );
}

function Office() {
  return (
    <svg {...commonProps}>
      <Frame>
        <path d="M250 242H680V372H250ZM300 372V468M630 372V468" className="scene-svg__object" />
        <path d="M385 142H545V262H385Z" className="scene-svg__screen" />
        <path d="M420 262V292M380 292H550" className="scene-svg__detail" />
        <path d="M65 105H210V365H65ZM90 145H185M90 205H185M90 265H185" className="scene-svg__object" />
        <path d="M720 160H842V365H720ZM745 205H817M745 260H817" className="scene-svg__safe" />
        <circle cx="782" cy="317" r="13" className="scene-svg__accent" />
      </Frame>
    </svg>
  );
}

function Lobby() {
  return (
    <svg {...commonProps}>
      <Frame>
        <path d="M80 220H460V365H80ZM120 180H420V220H120" className="scene-svg__object" />
        <path d="M550 252h230v113H550l-42-56Z" className="scene-svg__object" />
        <path d="M610 252V365M720 252V365" className="scene-svg__detail" />
        <path d="M675 58H850V220H675Z" className="scene-svg__elevator" />
        <path d="M762 58V220" className="scene-svg__accent-line" />
        <path d="M170 112h170v52H170Z" className="scene-svg__screen" />
        <circle cx="780" cy="38" r="9" className="scene-svg__clue" />
      </Frame>
    </svg>
  );
}

function Hallway() {
  return (
    <svg {...commonProps}>
      <Frame>
        <path d="M0 365 310 120H590L900 365ZM310 120V365M590 120V365" className="scene-svg__perspective" />
        <path d="M65 160H245V365H65ZM655 160H835V365H655Z" className="scene-svg__door" />
        <circle cx="214" cy="270" r="8" className="scene-svg__accent" />
        <circle cx="686" cy="270" r="8" className="scene-svg__accent" />
        <path d="M390 275H510V390H390ZM410 250H490V275M420 390V440M480 390V440" className="scene-svg__object" />
        <path d="M325 365H575L625 520H275Z" className="scene-svg__carpet" />
      </Frame>
    </svg>
  );
}

export function SceneArtwork({ sceneTemplate }: SceneArtworkProps) {
  if (sceneTemplate === "hotel-room") return <HotelRoom />;
  if (sceneTemplate === "office") return <Office />;
  if (sceneTemplate === "lobby") return <Lobby />;
  if (sceneTemplate === "hallway") return <Hallway />;
  return <Library />;
}
