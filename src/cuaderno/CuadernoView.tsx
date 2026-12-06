import { ComponentType, Ref, useEffect, useRef, useState } from 'react';
import { StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { WebView } from 'react-native-webview';
import { CUADERNO_HTML } from './cuadernoHtml';
import { CuadernoCmd, CuadernoViewProps, loadCmd, parseMsg } from './types';

/* Los tipos de react-native-webview 14 se resuelven a never con TypeScript 6 + React 19.3
   (intersección de props de iOS, Android y Windows). Se tipan aquí solo las props que se usan. */
type WebViewHandle = { injectJavaScript: (js: string) => void };
type WebViewLite = {
  ref?: Ref<WebViewHandle>;
  style?: StyleProp<ViewStyle>;
  originWhitelist?: string[];
  source: { html: string };
  keyboardDisplayRequiresUserAction?: boolean;
  onMessage?: (e: { nativeEvent: { data: string } }) => void;
};
const WV = WebView as unknown as ComponentType<WebViewLite>;

/** iOS y Android: las plantillas de PROYECTO_CALCULOS dentro de un WebView, sin internet. */
export function CuadernoView({ op, solveToken, onResult }: CuadernoViewProps) {
  const ref = useRef<WebViewHandle>(null);
  const [ready, setReady] = useState(false);

  const send = (cmd: CuadernoCmd) => ref.current?.injectJavaScript(`window.labCmd && window.labCmd(${JSON.stringify(cmd)}); true;`);

  useEffect(() => {
    if (ready) send(loadCmd(op));
  }, [ready, op]);

  useEffect(() => {
    if (ready && solveToken > 0) send({ lab: true, type: 'solucion' });
  }, [solveToken]);

  return (
    <WV
      ref={ref}
      style={styles.web}
      originWhitelist={['*']}
      source={{ html: CUADERNO_HTML }}
      keyboardDisplayRequiresUserAction={false}
      onMessage={(e) => {
        const m = parseMsg(e.nativeEvent.data);
        if (!m) return;
        if (m.type === 'listo') setReady(true);
        else onResult(m.kind);
      }}
    />
  );
}

const styles = StyleSheet.create({ web: { flex: 1, backgroundColor: 'transparent' } });
