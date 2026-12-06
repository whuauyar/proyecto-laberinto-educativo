import { useEffect, useRef, useState } from 'react';
import { CUADERNO_HTML } from './cuadernoHtml';
import { CuadernoCmd, CuadernoViewProps, loadCmd, parseMsg } from './types';

/** Web (para probar en el navegador): la misma página en un iframe, con postMessage. */
export function CuadernoView({ op, solveToken, onResult }: CuadernoViewProps) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const resultRef = useRef(onResult);
  resultRef.current = onResult;

  const send = (cmd: CuadernoCmd) => ref.current?.contentWindow?.postMessage(JSON.stringify(cmd), '*');

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.source !== ref.current?.contentWindow) return;
      const m = parseMsg(e.data);
      if (!m) return;
      if (m.type === 'listo') setReady(true);
      else resultRef.current(m.kind);
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  useEffect(() => {
    if (ready) send(loadCmd(op));
  }, [ready, op]);

  useEffect(() => {
    if (ready && solveToken > 0) send({ lab: true, type: 'solucion' });
  }, [solveToken]);

  return <iframe ref={ref} srcDoc={CUADERNO_HTML} title="Cuaderno" style={{ flex: 1, border: 'none', width: '100%', height: '100%' }} />;
}
