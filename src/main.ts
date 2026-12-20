import '@fontsource-variable/archivo';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/sora';
import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/400-italic.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import '@fontsource/opendyslexic/400.css';
import '@fontsource/opendyslexic/700.css';
import 'katex/dist/katex.min.css';
import { startApp } from './app';
import { initSettings } from './lib/settings';
import './styles/global.css';
import './styles/dashboard.css';
import './styles/didattica-main.css';

initSettings();
startApp();
