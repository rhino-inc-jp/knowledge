/**
 * 左上ロゴの案の定義（17案。P06・P16 は検証の結果外した。番号は振り直さない）
 *
 * - render：表示する中身（最終形）。動きは logo.module.css の .play で付く
 * - fit：data-fit を付けた要素は、ロゴの横幅 × その値 に収まるよう文字の大きさを合わせる
 * - after：書体の読み込みと大きさ合わせの後に行う追加処理（SVG の枠合わせなど）
 * - fonts：表示前に読み込みを待つ書体（document.fonts.load に渡す指定）
 * - is3d：本物の3D（Three.js）の案
 */
import type { CSSProperties, ReactNode } from "react";
import styles from "./logo.module.css";
import { LOGO_LETTERS, LOGO_SUB, LOGO_VIEWBOX } from "./logoPaths";
import { alfaSlab, archivoBlack, cinzel, corben, fredoka, playfairItalic, plexMono, yuseiMagic } from "./fonts";

export type LogoContext = {
  uid: string; // SVG の id が重ならないための文字列
  year: number;
  month: number;
  monthColor: string; // サイトの「今月の色」（記事の行にマウスを乗せたときの色）
};

export type LogoPattern = {
  id: string; // p01〜p19（URL の ?logo=p07 で指定できる。p06・p16 は欠番）
  name: string;
  className: string;
  full?: boolean; // true：下の「Case Study Sharing by Rhino inc.」も中身に含む（今のロゴをそのまま使う案）
  fonts?: string[];
  is3d?: "chrome" | "balloon";
  render: (ctx: LogoContext) => ReactNode;
  after?: (root: HTMLElement) => void;
};

// サイトの「月ごとのホバー色」（Article.tsx と同じ12色）
export const MONTH_COLORS: Record<number, string> = {
  1: "#FF948D", 2: "#FFB995", 3: "#FFD384", 4: "#FFF171", 5: "#CCFF6A", 6: "#92FF8D",
  7: "#99FFD8", 8: "#9AF3FF", 9: "#71C4FF", 10: "#8DA9FF", 11: "#CC8DFF", 12: "#FFA5B8",
};

const font = (spec: string, family: string) => `${spec} 100px ${family}`;
const SLAB = font("400", alfaSlab.style.fontFamily);
const BLACK = font("400", archivoBlack.style.fontFamily);
const ROUND = font("700", fredoka.style.fontFamily);
const ITALIC = font("italic 900", playfairItalic.style.fontFamily);
const MONO = font("500", plexMono.style.fontFamily);
const STICKER = font("700", corben.style.fontFamily);
const ROMAN = font("400", cinzel.style.fontFamily);
const KANA = font("400", yuseiMagic.style.fontFamily);

const s = styles as Record<string, string>;
const cx = (...names: string[]) => names.map((n) => s[n] ?? n).join(" ");

// 文字を1字ずつ <span> に分ける（--i は時間差の順番）
const letters = (text: string, start = 0, extra = "") =>
  text.split("").map((c, i) => (
    <span key={i} className={cx("ch", extra)} style={{ "--i": i + start } as CSSProperties}>
      {c}
    </span>
  ));

// 文字のまわりに、円を描くように影を並べて「縁取り」を作る（text-shadow を重ねる）
// radius：縁取りの太さ（em）／dx・dy：全体のずらし（影に使う）
function ring(color: string, radius: number, dx = 0, dy = 0) {
  const out: string[] = [];
  for (const r of [radius, radius * 0.6]) {
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2;
      out.push(`${(dx + Math.cos(a) * r).toFixed(3)}em ${(dy + Math.sin(a) * r).toFixed(3)}em 0 ${color}`);
    }
  }
  return out.join(",");
}
// P17 ステッカー：下から「薄い影」「黒い外周」「白い縁取り」「黒い文字」の4層
// （層を分けるのは、文字どうしの間に黒い線が入らず、白がひと続きのステッカーになるようにするため。
//   影だけ別の層にしているのは、マウスを乗せたときにステッカーだけが沈み、影はその場に残るようにするため）
const STICKER_SHADOW = `0.035em 0.07em 0 #d3ccbd,${ring("#d3ccbd", 0.135, 0.035, 0.07)}`;
const STICKER_OUTER = ring("#121212", 0.135);
const STICKER_WHITE = ring("#ffffff", 0.1);

// P18 INFOBAR：携帯（INFOBAR ZERO の赤）のキーの色。tone＝タイルの色の種類（CSS の .k-red / .k-cream / .k-lilac）
const INFOBAR_KEYS: ("red" | "cream" | "lilac")[] = ["red", "cream", "lilac", "red", "cream", "lilac", "red", "cream"];

// ---- P19 卵 ----
// 割れる前の卵（表示範囲 0 0 100 136。下がふくらんだ卵形）
const EGG_VIEWBOX = "0 0 100 136";
const EGG_PATH = "M50 1C80 1 99 44 99 82C99 113 77 135 50 135C23 135 1 113 1 82C1 44 20 1 50 1Z";
// ひび：上から下へ、細かく不規則に折れる髪の毛のような線（参考映像と同じく、うっすら見える程度）
const EGG_CRACK =
  "50,1 49,6 51,11 49.5,17 52,24 50,30 53,37 51,44 52,51 49,57 50.5,64 48,71 50,78 52,85 50,92 51.5,99 49,106 50,113 48.5,120 50.5,127 50,135";
const EGG_BRANCHES = ["53,37 57,40 59,39", "49,57 45,61", "52,85 56,89 57,92", "48.5,120 45,124"];

// 割れたあとの場面（殻・白身・黄身）の表示範囲：横 480 × 縦 200（黒い板の高さいっぱい。床は y≒186）
const BROKEN_VIEWBOX = "0 0 480 200";

// 卵の陰影：上から光が当たり、下は暗い（参考映像の卵）
const eggShade = (id: string) => (
  <radialGradient id={id} cx="44%" cy="16%" r="92%">
    <stop offset="0" stopColor="#ffffff" />
    <stop offset=".3" stopColor="#f1efec" />
    <stop offset=".55" stopColor="#c8c1bc" />
    <stop offset=".78" stopColor="#6f5d57" />
    <stop offset="1" stopColor="#261a18" />
  </radialGradient>
);

// 殻のざらつき（細かい斑点）。freq：斑点の細かさ（表示範囲の単位あたり）
const shellGrain = (id: string, freq: number) => (
  <filter id={id} x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves={2} seed={4} />
    <feColorMatrix values="0 0 0 0 .32  0 0 0 0 .27  0 0 0 0 .24  0 0 0 .9 -.3" />
    <feComposite in2="SourceGraphic" operator="in" />
  </filter>
);

// 割れる前の、つるっとした1個の卵（陰影＋上のつや＋ざらつき）
function eggWhole(uid: string) {
  return (
    <span className={s.whole}>
      <svg viewBox={EGG_VIEWBOX} aria-hidden="true">
        <defs>
          {eggShade(`shadeW-${uid}`)}
          <radialGradient id={`glossW-${uid}`} cx="38%" cy="20%" r="32%">
            <stop offset="0" stopColor="#fff" stopOpacity=".6" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          {shellGrain(`grainW-${uid}`, 0.45)}
        </defs>
        <path d={EGG_PATH} fill={`url(#shadeW-${uid})`} />
        <path d={EGG_PATH} fill={`url(#glossW-${uid})`} />
        <path d={EGG_PATH} fill="#000" filter={`url(#grainW-${uid})`} opacity=".4" />
      </svg>
    </span>
  );
}

// 割れた殻の口：楕円のまわりに細かいぎざぎざ（ときどき大きな欠け）を付けた点の並び
// near：手前側の半周（殻の厚みの白い縁を描く）／far：奥側の半周
type Rim = { all: string; near: string; far: string };
function shellRim(cx: number, cy: number, rx: number, ry: number, rotDeg: number, seed: number): Rim {
  const n = 56;
  const rot = (rotDeg * Math.PI) / 180;
  let r = seed;
  const rand = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  const pts: { x: number; y: number; t: number }[] = [];
  for (let k = 0; k < n; k++) {
    const t = (k / n) * Math.PI * 2;
    const j = 1 + (k % 2 ? 0.035 : -0.025) * (0.6 + rand()) - (rand() < 0.12 ? 0.07 : 0);
    const x = rx * Math.cos(t) * j;
    const y = ry * Math.sin(t) * j;
    pts.push({ x: cx + x * Math.cos(rot) - y * Math.sin(rot), y: cy + x * Math.sin(rot) + y * Math.cos(rot), t });
  }
  const f = (q: { x: number; y: number }) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`;
  return {
    all: pts.map(f).join(" "),
    near: pts.filter((q) => q.t <= Math.PI).map(f).join(" "),
    far: [...pts.filter((q) => q.t >= Math.PI), pts[0]].map(f).join(" "),
  };
}

// 割れたあとの殻（参考映像の向き）：左は横に寝て口が右上、右は斜めに立って口が左上を向く
// body：殻の外側の形／inside：内側の陰影の向き（奥→手前）／outside：外側の陰影の向き（上→下）／shadow：床の影
type ShellSpec = {
  rim: Rim; body: string;
  inside: [number, number, number, number]; outside: [number, number, number, number];
  shadow: [number, number, number, number];
};
const EGG_SHELLS: Record<"L" | "R", ShellSpec> = {
  L: {
    rim: shellRim(165, 130, 76, 21, 14, 7),
    body: "M92,112C86,152 120,186 164,186C208,186 244,172 240,150C236,126 140,98 92,112Z",
    inside: [170, 110, 160, 151], outside: [150, 108, 158, 186], shadow: [162, 187, 72, 4.5],
  },
  R: {
    rim: shellRim(322, 110, 74, 23, -62, 11),
    body: "M356.7,44.7C394,58 408,112 386,150C368,180 320,192 287.3,175.3C262,150 322,30 356.7,44.7Z",
    inside: [302, 99, 342, 121], outside: [330, 46, 372, 184], shadow: [336, 187, 50, 4],
  },
};
function brokenShell(uid: string, side: "L" | "R") {
  const sp = EGG_SHELLS[side];
  const id = (name: string) => `${name}${side}-${uid}`;
  const [ix1, iy1, ix2, iy2] = sp.inside;
  const [ox1, oy1, ox2, oy2] = sp.outside;
  const [sx, sy, srx, sry] = sp.shadow;
  return (
    <span className={cx("layer", side === "L" ? "bl" : "br")}>
      <svg viewBox={BROKEN_VIEWBOX} aria-hidden="true">
        <defs>
          <linearGradient id={id("out")} gradientUnits="userSpaceOnUse" x1={ox1} y1={oy1} x2={ox2} y2={oy2}>
            <stop offset="0" stopColor="#fbfaf7" />
            <stop offset=".45" stopColor="#ddd7cf" />
            <stop offset=".8" stopColor="#8f827b" />
            <stop offset="1" stopColor="#4a3d38" />
          </linearGradient>
          <linearGradient id={id("in")} gradientUnits="userSpaceOnUse" x1={ix1} y1={iy1} x2={ix2} y2={iy2}>
            <stop offset="0" stopColor="#f4ebdb" />
            <stop offset=".5" stopColor="#cdbda7" />
            <stop offset="1" stopColor="#8f7d6a" />
          </linearGradient>
          <filter id={id("blur")}><feGaussianBlur stdDeviation="2" /></filter>
          {shellGrain(id("grain"), 0.3)}
        </defs>
        <ellipse cx={sx} cy={sy} rx={srx} ry={sry} fill="#000" opacity=".7" filter={`url(#${id("blur")})`} />
        <path d={sp.body} fill={`url(#${id("out")})`} />
        <polygon points={sp.rim.all} fill={`url(#${id("in")})`} />
        <g fill="#000" filter={`url(#${id("grain")})`} opacity=".25">
          <path d={sp.body} />
          <polygon points={sp.rim.all} />
        </g>
        {/* 殻の厚み：手前の縁は白く光り、その下に細い影。奥の縁は細い光 */}
        <polyline points={sp.rim.near} fill="none" stroke="#3a241a" strokeOpacity=".35" strokeWidth="1.6" transform="translate(0 1.6)" />
        <polyline points={sp.rim.near} fill="none" stroke="#fffaf0" strokeOpacity=".85" strokeWidth="1.8" strokeLinejoin="round" />
        <polyline points={sp.rim.far} fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth=".9" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

// 黄身：重みでつぶれた、つやのある濃い金色のかたまり（下側は暗い琥珀色）
const YOLK_PATH = "M176,185C176,160 200,132 240,129C284,126 312,152 314,185C288,193 204,193 176,185Z";
const YOLK_GLOSS = "M196,160C204,143 226,134 254,134C266,134 276,137 283,141C262,138 234,142 210,160C204,165 195,166 196,160Z";
function brokenYolk(uid: string) {
  const id = (name: string) => `${name}Y-${uid}`;
  return (
    <span className={cx("layer", "yk")}>
      <svg viewBox={BROKEN_VIEWBOX} aria-hidden="true">
        <defs>
          <radialGradient id={id("body")} cx="42%" cy="18%" r="88%">
            <stop offset="0" stopColor="#fff1a6" />
            <stop offset=".14" stopColor="#ffcf33" />
            <stop offset=".38" stopColor="#f5a000" />
            <stop offset=".62" stopColor="#d06a00" />
            <stop offset=".85" stopColor="#8a3a00" />
            <stop offset="1" stopColor="#4a1a00" />
          </radialGradient>
          <linearGradient id={id("under")} x1="0" y1="0" x2="0" y2="1">
            <stop offset=".45" stopColor="#461900" stopOpacity="0" />
            <stop offset="1" stopColor="#2a0c00" stopOpacity=".72" />
          </linearGradient>
          <filter id={id("soft")}><feGaussianBlur stdDeviation="1.2" /></filter>
        </defs>
        <ellipse cx="245" cy="188" rx="72" ry="5" fill="#000" opacity=".65" filter={`url(#${id("soft")})`} />
        <path d={YOLK_PATH} fill={`url(#${id("body")})`} />
        <path d={YOLK_PATH} fill={`url(#${id("under")})`} />
        {/* つや：上の太い光の帯・鋭い小さな光・右側のにぶい光。縁の照り返し */}
        <path d={YOLK_GLOSS} fill="#fff" opacity=".7" filter={`url(#${id("soft")})`} />
        <ellipse cx="226" cy="139" rx="8" ry="2.5" fill="#fff" opacity=".95" />
        <ellipse cx="292" cy="156" rx="7" ry="3.5" fill="#fff" opacity=".28" filter={`url(#${id("soft")})`} />
        <path d="M298,160C307,168 313,176 314,185" fill="none" stroke="#ffcf55" strokeWidth="1.3" opacity=".55" />
      </svg>
    </span>
  );
}

// 白身：黄身のまわりの床に広がる、透明でとろっとした水たまり（ふちが光る）と、殻のふちからたれる白身
const WHITE_PATH = "M104,188C114,176 150,170 178,175C200,165 290,165 316,173C342,169 372,177 382,188C324,196 162,196 104,188Z";
const DRIP_PATH = "M150,146C154,156 148,166 151,178C152,184 143,186 142,180C141,169 147,158 145,148Z";
function brokenWhite(uid: string) {
  const id = `whiteW-${uid}`;
  return (
    <>
      <span className={cx("layer", "wt")}>
        <svg viewBox={BROKEN_VIEWBOX} aria-hidden="true">
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fffaec" stopOpacity=".42" />
              <stop offset="1" stopColor="#fffaec" stopOpacity=".1" />
            </linearGradient>
          </defs>
          <path d={WHITE_PATH} fill={`url(#${id})`} stroke="#fff" strokeOpacity=".6" strokeWidth="1.2" />
          {/* 表面の照り（ふちに沿った細い光） */}
          <g fill="none" stroke="#fff" strokeLinecap="round">
            <path d="M120,183C140,176 162,174 176,176" strokeOpacity=".7" strokeWidth="1.2" />
            <path d="M322,175C340,174 360,179 372,184" strokeOpacity=".55" strokeWidth="1.1" />
          </g>
          <ellipse cx="134" cy="182" rx="6" ry="1.4" fill="#fff" opacity=".7" />
          <ellipse cx="350" cy="182" rx="7" ry="1.5" fill="#fff" opacity=".55" />
        </svg>
      </span>
      <span className={cx("layer", "drip")}>
        <svg viewBox={BROKEN_VIEWBOX} aria-hidden="true">
          <path d={DRIP_PATH} fill="#fffaec" fillOpacity=".38" stroke="#fff" strokeOpacity=".55" strokeWidth=".8" />
        </svg>
      </span>
    </>
  );
}

// SVG の文字の大きさを測って、表示枠をぴったりに合わせる
function fitSvg(svg: SVGSVGElement) {
  const t = svg.querySelector("text");
  if (!t) return null;
  const b = t.getBBox();
  const pad = b.height * 0.04;
  svg.setAttribute("viewBox", [b.x - pad, b.y - pad, b.width + pad * 2, b.height + pad * 2].join(" "));
  return b;
}

// 今のロゴを SVG で組み立てる（edge：文字がどちらの境界から出てくるか／perLetter：1文字ずつ動かすか）
function currentLogo(uid: string, edge: "top" | "bottom", perLetter: boolean) {
  const wmClip =
    edge === "top"
      ? <rect x="-10" y="0" width="365" height={perLetter ? 80 : 110} />
      : <rect x="-10" y="-80" width="365" height="154" />;
  const slClip = edge === "top" ? <rect x="-10" y="78" width="365" height="30" /> : <rect x="-10" y="60" width="365" height="41" />;
  const wm = perLetter
    ? LOGO_LETTERS.map((d, i) => <path key={i} className={s.ch} style={{ "--i": i } as CSSProperties} d={d} />)
    : <path className={s.ln} d={LOGO_LETTERS.join(" ")} />;
  const sub = <path className={s.ln} d={LOGO_SUB} />;
  return (
    <svg viewBox={LOGO_VIEWBOX} aria-hidden="true">
      <defs>
        <clipPath id={`wm-${uid}`}>{wmClip}</clipPath>
        <clipPath id={`sl-${uid}`}>{slClip}</clipPath>
      </defs>
      {edge === "top" && !perLetter ? (
        <g clipPath={`url(#wm-${uid})`}>
          <g className={s.wm} fill="#000">{wm}</g>
          <g className={s.sl} fill="#000">{sub}</g>
        </g>
      ) : (
        <>
          <g clipPath={`url(#wm-${uid})`}><g className={s.wm} fill="#000">{wm}</g></g>
          <g clipPath={`url(#sl-${uid})`}><g className={s.sl} fill="#000">{sub}</g></g>
        </>
      )}
    </svg>
  );
}

export const LOGO_PATTERNS: LogoPattern[] = [
  {
    id: "p01", name: "赤いN", className: cx("p01"), fonts: [SLAB],
    render: () => (
      <div className={s.word} data-fit="1">
        <span className={cx("ch", "red")} style={{ "--i": 0 } as CSSProperties}>N</span>
        {letters("owledge", 1)}
      </div>
    ),
  },
  {
    id: "p02", name: "太い斜体", className: cx("p02"), fonts: [ITALIC],
    render: () => <div className={s.word} data-fit="1">nowledge</div>,
  },
  {
    id: "p03", name: "罫線と紙", className: cx("p03"), fonts: [SLAB, MONO],
    render: ({ year, month }) => (
      <div className={s.paper}>
        <i className={s.rh} />
        <i className={s.rv} />
        <span className={s.no}>No.{month}<br />{year}</span>
        <div className={s.word} data-fit=".56">nowledge</div>
      </div>
    ),
  },
  {
    id: "p04", name: "はみ出す極太", className: cx("p04"), fonts: [BLACK],
    render: () => <div className={s.block} data-fit="1"><span className={s.word}>NOWLEDGE</span></div>,
  },
  {
    id: "p05", name: "黒いNと水色", className: cx("p05"), fonts: [BLACK],
    render: () => (
      <div className={s.word} data-fit="1">
        <span className={cx("ch", "n")} style={{ "--i": 0 } as CSSProperties}>N</span>
        {letters("owledge", 1)}
      </div>
    ),
  },
  {
    id: "p07", name: "目", className: cx("p07"),
    render: ({ uid }) => (
      <div className={s.word} data-fit="1">
        N
        <svg className={s.eye} viewBox="0 0 100 100" aria-hidden="true">
          <defs><clipPath id={`eye-${uid}`}><circle cx="50" cy="50" r="48" /></clipPath></defs>
          <circle cx="50" cy="50" r="48" fill="#111" />
          <g className={s.iris}>
            <circle cx="50" cy="50" r="27" fill="#1FA67A" />
            <circle cx="50" cy="50" r="11" fill="#111" />
            <circle cx="43" cy="42" r="4" fill="#fff" />
          </g>
          <g clipPath={`url(#eye-${uid})`}><rect className={s.lid} x="0" y="0" width="100" height="100" fill="#111" /></g>
        </svg>
        wledge
      </div>
    ),
  },
  {
    id: "p08", name: "ビー玉", className: cx("p08"), fonts: [BLACK],
    render: ({ uid }) => (
      <svg aria-hidden="true">
        <defs><clipPath id={`mb-${uid}`}><text x="0" y="0">Nowledge</text></clipPath></defs>
        <text className={s.fill} x="0" y="0">Nowledge</text>
        <g className={s.marbles} clipPath={`url(#mb-${uid})`} />
      </svg>
    ),
    // 文字の大きさに合わせて、黒い玉を敷き詰める（降ってくる時間差もここで決める）
    after: (root) => {
      const svg = root.querySelector("svg");
      const group = root.querySelector(`.${s.marbles}`);
      if (!svg || !group || svg.dataset.done) return;
      const b = fitSvg(svg);
      if (!b) return;
      const r = b.height * 0.05;
      const step = r * 2.25;
      let out = "";
      for (let y = b.y + r; y < b.y + b.height; y += step) {
        for (let x = b.x + r; x < b.x + b.width; x += step) {
          const cx = x + (Math.random() - 0.5) * r * 0.6;
          const cy = y + (Math.random() - 0.5) * r * 0.6;
          const d = (0.25 + ((cx - b.x) / b.width) * 0.45 + Math.random() * 0.3).toFixed(2);
          out += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" style="--d:${d}s;--fy:${(-(b.height * 1.4)).toFixed(0)}px"/>`;
        }
      }
      group.innerHTML = out;
      svg.dataset.done = "1";
    },
  },
  {
    id: "p09", name: "版ズレ", className: cx("p09"), fonts: [BLACK],
    render: () => (
      <svg aria-hidden="true">
        <text className={s.c} x="0" y="0">Nowledge</text>
        <text className={s.m} x="0" y="0">Nowledge</text>
        <text className={s.y} x="0" y="0">Nowledge</text>
      </svg>
    ),
    after: (root) => {
      const svg = root.querySelector("svg");
      if (!svg) return;
      const b = fitSvg(svg);
      if (!b) return;
      svg.querySelectorAll("text").forEach((t) => t.setAttribute("stroke-width", (b.height * 0.028).toFixed(2)));
    },
  },
  {
    id: "p10", name: "押し出し", className: cx("p10"),
    render: () => <div className={s.word} data-fit=".96">Nowledge</div>,
  },
  {
    id: "p11", name: "棚", className: cx("p11"),
    render: () => (
      <div className={s.word} data-fit=".96">
        {letters("Nowledge")}
        <i className={s.shelf} />
        <i className={cx("bracket", "b1")} />
        <i className={cx("bracket", "b2")} />
      </div>
    ),
  },
  {
    id: "p12", name: "クローム", className: cx("p12"), is3d: "chrome",
    render: () => <div className={s.mark3d} />,
  },
  {
    id: "p13", name: "緑の風船", className: cx("p13"), is3d: "balloon", fonts: [ROUND],
    render: () => <div className={s.mark3d} />,
  },
  {
    id: "p14", name: "降りてくる", className: cx("p14", "ex"), full: true,
    render: ({ uid }) => currentLogo(uid, "top", false),
  },
  {
    id: "p15", name: "1文字ずつせり上がる", className: cx("p15", "ex"), full: true,
    render: ({ uid }) => currentLogo(uid, "bottom", true),
  },
  {
    // P18 INFOBAR：銀色の袋の上部が左から右へ裂けて開き、袋が下へ抜けると、携帯（INFOBAR ZERO の赤）のようなバーが残る
    id: "p18", name: "INFOBAR", className: cx("p18"), fonts: [MONO],
    render: () => (
      <div className={s.scene}>
        {/* 携帯のようなバー（左に黒い画面、右に「Nowledge」のキー）。開くまでは袋の内側だけに隠れている */}
        <div className={s.bar}>
          <span className={s.screen} />
          <span className={s.keys}>
            {"Nowledge".split("").map((ch, i) => (
              <span key={i} className={cx("key", `k-${INFOBAR_KEYS[i]}`)}>
                {ch}
              </span>
            ))}
          </span>
        </div>
        {/* 銀色の袋：上部（flap）と下部（lower）の2枚で1つの袋に見せる。両端はギザギザの留め口 */}
        {/* 上部は留め口ごと、左から右へ裂けて開く */}
        <div className={s.pack} aria-hidden="true">
          <span className={s.lower}>
            <span className={s.print}>Case Study Sharing by Rhino inc.</span>
          </span>
          <span className={s.inside} />
          <span className={s.flap} />
          <span className={s.curl} />
        </div>
      </div>
    ),
  },
  {
    id: "p17", name: "ステッカー", className: cx("p17"), fonts: [STICKER],
    render: () => (
      <div className={s.word} data-fit=".9">
        <span className={s.stk}>
          <span className={cx("lay", "shadow")} style={{ textShadow: STICKER_SHADOW }} aria-hidden="true">{letters("Nowledge")}</span>
          {/* マウスを乗せると、この中（ステッカー本体）だけが下に沈む */}
          <span className={s.press}>
            <span className={cx("lay", "outer")} style={{ textShadow: STICKER_OUTER }} aria-hidden="true">{letters("Nowledge")}</span>
            <span className={cx("lay", "white")} style={{ textShadow: STICKER_WHITE }} aria-hidden="true">{letters("Nowledge")}</span>
            <span className={s.fillText}>{letters("Nowledge")}</span>
          </span>
        </span>
      </div>
    ),
  },
  {
    // P19 卵（ドラマのオープニング映像とタイトルロゴを参考）：黒い台の上の白い卵に、上から少しずつ薄いひびが入る（卵は動かない）
    // → 一瞬で割れて殻が左右に倒れ、黄身と白身がどろっと出る → ロゴが中央から左右へ広がって現れ、最後に赤い「ナレッジ」が押される（約2.6秒）
    // 最終形：縦長の白い大文字「NOWLEDGƎ」（最後の E は左右反転）と赤い「ナレッジ」
    id: "p19", name: "卵", className: cx("p19"), fonts: [ROMAN, KANA],
    render: ({ uid }) => (
      <div className={s.scene}>
        <span className={s.floor} />
        {/* 割れる前の卵（最終形では見えない） */}
        <div className={s.egg} aria-hidden="true">
          {eggWhole(uid)}
          <span className={s.crack}>
            <svg viewBox={EGG_VIEWBOX} aria-hidden="true">
              <g fill="none" strokeLinejoin="round" strokeLinecap="round">
                {/* ひびの溝の明るい側（うっすら） */}
                <polyline points={EGG_CRACK} stroke="#fff" strokeOpacity=".45" strokeWidth=".7" transform="translate(.8 0)" />
                <g stroke="#7d736d" strokeOpacity=".75">
                  <polyline points={EGG_CRACK} strokeWidth=".9" />
                  {EGG_BRANCHES.map((pts) => <polyline key={pts} points={pts} strokeWidth=".6" />)}
                </g>
              </g>
            </svg>
          </span>
        </div>
        {/* 割れたあと（最終形では見えない）。奥から「左の殻」「白身」「たれる白身」「黄身」「右の殻」 */}
        <div className={s.broken} aria-hidden="true">
          {brokenShell(uid, "L")}
          {brokenWhite(uid)}
          {brokenYolk(uid)}
          {brokenShell(uid, "R")}
        </div>
        {/* 最終形：黒い板に、縦長の白い大文字と赤い小さなカタカナ */}
        <div className={s.title}>
          <span className={s.word} data-fit=".9">
            <span className={s.tall}>
              <span className={s.g}>NOWLEDG</span>
              <span className={s.kana}>ナレッジ</span>
              <span className={cx("g", "rev")}>E</span>
            </span>
          </span>
        </div>
      </div>
    ),
  },
];
