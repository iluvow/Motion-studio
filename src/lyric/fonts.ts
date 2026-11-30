import { continueRender, delayRender, staticFile } from "remotion";

// All OFL — files and licences live in public/fonts.
const faces: [string, string, FontFaceDescriptors?][] = [
  ["Pretendard", "fonts/PretendardVariable.ttf", { weight: "45 920" }],
  ["Myeongjo", "fonts/NanumMyeongjo-ExtraBold.ttf"],
  ["Mono", "fonts/JetBrainsMono-Variable.ttf", { weight: "100 800" }],
  ["SerifItalic", "fonts/InstrumentSerif-Italic.ttf"],
  ["Archivo", "fonts/Archivo-Variable.ttf", { weight: "100 900", stretch: "62% 125%" }],
];

let loaded = false;
export const loadFonts = () => {
  if (loaded || typeof document === "undefined") return;
  loaded = true;
  const handle = delayRender("fonts");
  Promise.all(
    faces.map(async ([family, path, desc]) => {
      const f = new FontFace(family, `url(${staticFile(path)})`, desc);
      await f.load();
      document.fonts.add(f);
    }),
  )
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
};

export const FONT = {
  sans: "Pretendard, sans-serif",
  serifKo: "Myeongjo, serif",
  mono: "Mono, monospace",
  serifIt: "SerifItalic, serif",
};
