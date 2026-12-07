/**
 * The preset for a surface with no framework-specific dev chrome (a static
 * site, or a framework that adds nothing to the served page): nothing hidden,
 * nothing stripped, no island tag, no framework notes.
 */
export default {
  name: 'none',
  devToolbarCss: '',
  devOnlyStrips: [],
  islandTag: null,
  notes: [],
};
