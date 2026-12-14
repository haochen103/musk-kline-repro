import {staticFile} from 'remotion';

let loaded = false;

export const loadFonts = async () => {
  if (typeof document === 'undefined' || loaded) return;
  loaded = true;
  const faces = [
    ['Noto SC', 400, 'fonts/noto-sc-regular.otf'],
    ['Noto SC', 500, 'fonts/noto-sc-medium.otf'],
    ['Noto SC', 700, 'fonts/noto-sc-bold.otf'],
  ] as const;
  await Promise.all(faces.map(async ([family, weight, path]) => {
    const font = new FontFace(family, `url("${staticFile(path)}")`, {weight: String(weight) as any});
    const f = await font.load();
    (document.fonts as any).add(f);
  }));
  await (document.fonts as any).ready;
};
