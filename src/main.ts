import './styles.css';
import { mount } from './ui/app';
import { trackExhibitStrip } from './ui/strip';

const root = document.getElementById('app');
if (root) {
  mount(root as HTMLElement);
  trackExhibitStrip();
}
