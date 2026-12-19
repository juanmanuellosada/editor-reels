import {Config} from '@remotion/cli/config';
// Usa el Chrome del sistema (lo define herramientas/activar.sh en CHROME / REMOTION_CHROME).
if (process.env.REMOTION_CHROME) Config.setBrowserExecutable(process.env.REMOTION_CHROME);
Config.setChromiumOpenGlRenderer('swangle');
