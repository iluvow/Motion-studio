import { continueRender, delayRender, staticFile } from "remotion";

// All SIL OFL (licences in public/fonts). Cyrillic-capable faces only for the Russian layers.
const faces: [string, string, FontFaceDescriptors?][] = [
  ["Pretendard", "fonts/PretendardVariable.ttf", { weight: "45 920" }],
  ["Myeongjo", "fonts/NanumMyeongjo-ExtraBold.ttf"],
  ["Oswald", "fonts/Oswald-Variable.ttf", { weight: "200 700" }],
  ["SerifItalic", "fonts/NotoSerifDisplay-Italic.ttf"],
  ["Mono", "fonts/JetBrainsMono-Variable.ttf", { weight: "100 800" }],
];

let started = false;
export const loadFonts = () => {
  if (started || typeof document === "undefined") return;
  started = true;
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

export const F = {
  kr: "Pretendard, sans-serif",
  krSerif: "Myeongjo, serif",
  ru: "Oswald, sans-serif",
  ruSerif: "SerifItalic, serif",
  mono: "Mono, monospace",
};
