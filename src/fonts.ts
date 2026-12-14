import {staticFile} from 'remotion';

/**
 * Remotion 需要在首帧前完成字体加载，否则渲染出来的是回退字体。
 * 在组件顶层调用 loadFonts(delayRender, continueRender) 即可。
 */
let started = false;

export const loadFonts = (
  delayRender: (label: string) => number,
  continueRender: (handle: number) => void,
) => {
  if (started || typeof document === 'undefined') return;
  started = true;
  const handle = delayRender('motionface-fonts');
  const specs = [
    {family: 'LXGW Marker Gothic', url: staticFile('fonts/LXGWMarkerGothic-Regular.ttf')},
    {family: 'Kalam', url: staticFile('fonts/Kalam-Regular.ttf')},
  ];
  Promise.all(
    specs.map(
      ({family, url}) =>
        new Promise<void>((resolve) => {
          const face = new FontFace(family, `url(${url})`);
          face
            .load()
            .then((loaded) => {
              (document.fonts as FontFaceSet & {add: (face: FontFace) => void}).add(loaded);
              resolve();
            })
            .catch(() => resolve());
        }),
    ),
  ).then(() => continueRender(handle));
};
