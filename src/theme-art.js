import {themeAssetCandidates} from './asset-source.js';
import {THEME_IDS} from './themes.js';

export function mapAccentCandidates(theme){
  if(!THEME_IDS.includes(theme))return [];
  return themeAssetCandidates(`assets/map-accents/${theme}.webp`);
}

const artUrl=path=>themeAssetCandidates(`assets/${path}.webp`)[0];
// Shared explicit image interfaces, independent of author markup or CSS parsing.
export const THEME_ART=Object.freeze({
  mascot:artUrl('brand/theme-mascots'),
  themeMascots:artUrl('brand/theme-mascots'),
  icons:artUrl('theme-icons'),
  schoolIcon:artUrl('theme-icon-school'),
  schoolOrnament:artUrl('theme-ornament-school'),
  ornaments:artUrl('theme-ornaments'),
  openings:artUrl('tab-openings'),
  worldbooks:artUrl('tab-worldbooks'),
  bgm:artUrl('tab-bgm'),
  diagnostics:artUrl('tab-diagnostics'),
  updates:artUrl('tab-updates'),
});
