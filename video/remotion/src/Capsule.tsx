// Càpsula «Fonaments» (45 s): com es desmunta una paraula mèdica. Mateixos colors i tipografia que l'app.
import React from 'react';
import { AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig, staticFile, Easing } from 'remotion';

const C = { bg: '#10242b', ink: '#e8f0f1', mute: '#9fb6bb', p: '#b3a3ff', r: '#5fdcc9', s: '#ff86b0', l: '#7d9196', paper: '#eef3f1' };
type Lang = 'ca' | 'es';
const T = (lang: Lang, ca: string, es: string) => (lang === 'es' ? es : ca);
const fonts = `
@font-face { font-family: 'Bricolage'; src: url('${staticFile('bricolage-grotesque-latin-wght-normal.woff2')}') format('woff2'); font-weight: 200 800; }
@font-face { font-family: 'Lexend'; src: url('${staticFile('lexend-latin-wght-normal.woff2')}') format('woff2'); font-weight: 100 900; }`;

const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(.16, 1, .3, 1) });

/** Paraula que es desmunta: les peces se separen i apareix el significat a sota. */
const Word: React.FC<{ segs: [string, keyof typeof C][]; means: string[]; at: number; size?: number }> = ({ segs, means, at, size = 150 }) => {
  const f = useCurrentFrame();
  const split = ease(f, at, at + 24);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'center', gap: 0 }}>
      {segs.map(([s, k], i) => {
        const show = ease(f, at + 26 + i * 14, at + 44 + i * 14);
        return (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginLeft: i ? split * 34 : 0 }}>
            <span style={{ fontFamily: 'Bricolage', fontWeight: k === 'l' ? 400 : 800, fontSize: size, lineHeight: 1, color: C[k], letterSpacing: -3 }}>{s}</span>
            <span style={{ height: 10, width: '100%', borderRadius: 9, background: C[k], opacity: k === 'l' ? .3 : 1, transform: `scaleX(${split})`, transformOrigin: 'left', marginTop: 10 }} />
            <span style={{ fontFamily: 'Lexend', fontSize: 30, color: C.ink, marginTop: 18, opacity: show, transform: `translateY(${(1 - show) * 16}px)`, whiteSpace: 'nowrap' }}>{means[i]}</span>
          </div>
        );
      })}
    </div>
  );
};
const Title: React.FC<{ children: React.ReactNode; at?: number }> = ({ children, at = 0 }) => {
  const f = useCurrentFrame(), o = ease(f, at, at + 18);
  return <div style={{ fontFamily: 'Bricolage', fontWeight: 700, fontSize: 54, color: C.ink, opacity: o, transform: `translateY(${(1 - o) * 20}px)`, textAlign: 'center' }}>{children}</div>;
};
const Sub: React.FC<{ children: React.ReactNode; at: number; color?: string }> = ({ children, at, color = C.mute }) => {
  const f = useCurrentFrame(), o = ease(f, at, at + 18);
  return <div style={{ fontFamily: 'Lexend', fontSize: 34, color, opacity: o, textAlign: 'center', maxWidth: 1000 }}>{children}</div>;
};
const Scene: React.FC<{ children: React.ReactNode; dur: number }> = ({ children, dur }) => {
  const f = useCurrentFrame(), out = interpolate(f, [dur - 12, dur], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', gap: 44, opacity: out, padding: 60 }}>{children}</AbsoluteFill>;
};
const Chip: React.FC<{ k: 'p' | 'r' | 's'; label: string; desc: string; i: number }> = ({ k, label, desc, i }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig();
  const sc = spring({ frame: f - 30 - i * 16, fps, config: { damping: 14 } });
  return (
    <div style={{ transform: `scale(${sc})`, display: 'flex', flexDirection: 'column', gap: 10, width: 320, padding: '26px 28px', borderRadius: 26, border: `4px solid ${C[k]}`, background: 'rgba(255,255,255,.04)' }}>
      <span style={{ fontFamily: 'Bricolage', fontWeight: 800, fontSize: 50, color: C[k] }}>{label}</span>
      <span style={{ fontFamily: 'Lexend', fontSize: 28, color: C.ink, lineHeight: 1.3 }}>{desc}</span>
    </div>
  );
};

export const Capsule: React.FC<{ lang: Lang }> = ({ lang }) => {
  const f = useCurrentFrame();
  const S = 30;
  const families = [
    ['-itis', T(lang, 'inflamació', 'inflamación'), 's'], ['-àlgia', 'dolor', 's'], ['-ectomia', T(lang, 'extirpar', 'extirpar'), 's'], ['-scòpia', T(lang, 'mirar per dins', 'mirar por dentro'), 's'],
  ].map(([a, b, k]) => [lang === 'es' ? a.replace('àlgia', 'algia').replace('ectomia', 'ectomía').replace('scòpia', 'scopia') : a, b, k]);
  const steps = [T(lang, 'Separa la paraula en peces', 'Separa la palabra en piezas'), T(lang, "Busca l'arrel: on passa?", 'Busca la raíz: ¿dónde pasa?'), T(lang, 'Mira el sufix: què li passa?', 'Mira el sufijo: ¿qué le pasa?'), T(lang, 'Afegeix el matís del prefix', 'Añade el matiz del prefijo'), T(lang, 'Comprova que encaixa', 'Comprueba que encaja')];
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 90% at 15% 0%, #1b3a43 0%, ${C.bg} 62%)` }}>
      <style>{fonts}</style>
      <Sequence durationInFrames={7 * S}>
        <Scene dur={7 * S}>
          <Title>{T(lang, 'Com es desxifra una paraula mèdica?', '¿Cómo se descifra una palabra médica?')}</Title>
          <div style={{ display: 'flex', gap: 28 }}>
            <Chip k="p" i={0} label={T(lang, 'prefix', 'prefijo')} desc={T(lang, 'al davant · el matís', 'delante · el matiz')} />
            <Chip k="r" i={1} label={T(lang, 'arrel', 'raíz')} desc={T(lang, "on · l'òrgan", 'dónde · el órgano')} />
            <Chip k="s" i={2} label={T(lang, 'sufix', 'sufijo')} desc={T(lang, 'al final · què passa', 'al final · qué pasa')} />
          </div>
        </Scene>
      </Sequence>
      <Sequence from={7 * S} durationInFrames={11 * S}>
        <Scene dur={11 * S}>
          <Sub at={0}>{T(lang, 'El metge escriu…', 'El médico escribe…')}</Sub>
          <Word at={30} segs={[['gastr', 'r'], ['o', 'l'], ['enter', 'r'], ['itis', 's']]} means={[T(lang, 'estómac', 'estómago'), '', T(lang, 'intestí', 'intestino'), T(lang, 'inflamació', 'inflamación')]} size={132} />
          <Sub at={150} color={C.ink}>= {T(lang, "inflamació de l'estómac i de l'intestí", 'inflamación del estómago y del intestino')}</Sub>
        </Scene>
      </Sequence>
      <Sequence from={18 * S} durationInFrames={9 * S}>
        <Scene dur={9 * S}>
          <Sub at={0}>{T(lang, 'I si porta prefix?', '¿Y si lleva prefijo?')}</Sub>
          <Word at={24} segs={[['taqui', 'p'], [T(lang, 'càrdia', 'cardia'), 'r']]} means={[T(lang, 'ràpid', 'rápido'), T(lang, 'cor', 'corazón')]} size={150} />
          <Sub at={120} color={C.ink}>= {T(lang, 'el cor batega ràpid', 'el corazón late rápido')}</Sub>
        </Scene>
      </Sequence>
      <Sequence from={27 * S} durationInFrames={9 * S}>
        <Scene dur={9 * S}>
          <Title>{T(lang, 'Els sufixos més habituals', 'Los sufijos más habituales')}</Title>
          <div style={{ display: 'grid', gridTemplateColumns: 'auto auto', gap: '22px 70px' }}>
            {families.map(([a, b], i) => {
              const o = ease(f - 27 * S, 20 + i * 18, 40 + i * 18);
              return <div key={i} style={{ display: 'flex', gap: 22, alignItems: 'baseline', opacity: o, transform: `translateX(${(1 - o) * -30}px)` }}>
                <span style={{ fontFamily: 'Bricolage', fontWeight: 800, fontSize: 58, color: C.s, minWidth: 230 }}>{a}</span>
                <span style={{ fontFamily: 'Lexend', fontSize: 34, color: C.ink }}>{b}</span></div>;
            })}
          </div>
        </Scene>
      </Sequence>
      <Sequence from={36 * S} durationInFrames={9 * S}>
        <Scene dur={9 * S + 12}>
          <Title>{T(lang, 'Desxifra sense endevinar', 'Descifra sin adivinar')}</Title>
          <div style={{ display: 'grid', gap: 14 }}>
            {steps.map((s, i) => {
              const o = ease(f - 36 * S, 14 + i * 14, 30 + i * 14);
              return <div key={i} style={{ display: 'flex', gap: 20, alignItems: 'center', opacity: o, fontFamily: 'Lexend', fontSize: 36, color: C.ink }}>
                <span style={{ display: 'grid', placeItems: 'center', width: 54, height: 54, borderRadius: 16, background: [C.p, C.r, C.s, C.p, C.r][i], color: C.bg, fontFamily: 'Bricolage', fontWeight: 800 }}>{i + 1}</span>{s}</div>;
            })}
          </div>
        </Scene>
      </Sequence>
    </AbsoluteFill>
  );
};
