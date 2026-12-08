// LSAT RC passage (humanities): medieval stained glass. Original, written for fibub.
import { rc } from './h.js';
const it = rc('p57');
export default {
  group: 'p57',
  passage: { title: 'Passage: light made solid', passage: `<p>The coloured windows of medieval churches are often described as paintings in light, but a more accurate description is that they are mosaics of coloured glass held together with strips of lead. Each piece of glass was coloured throughout its thickness while it was molten, by adding metal compounds to the batch: cobalt for blue, copper for a red that is nearly opaque unless the glass is made in very thin layers, and manganese for purples. Details such as faces, folds of cloth and lettering were then painted onto the glass with an iron-based pigment mixed with ground glass and fired in a kiln so that it fused to the surface. The painter’s line is therefore not a layer of paint in any ordinary sense but a part of the glass.</p>
<p>The craft rested on a division of labour. A designer made a full-size drawing, called a cartoon, which was laid on a bench and used as a guide by the glaziers who cut each piece of glass to shape. Because glass in that period could not be cut cleanly along a curve, workers heated an iron and drew it along a line to start a crack, then refined the edge with a notched tool. The curves of a face thus had to be built from many small pieces, and their edges contributed to the design: lead lines are visibly part of the drawing in any window of the period.</p>
<p>Changes in technique followed changes in glass. The earliest windows, which were small and set in thick walls, used deeply coloured glass that admitted little light and produced jewel-like effects. Later builders, who made walls thinner and openings larger, wanted more light in the interior, and glassmakers responded with paler glass and with the use of silver compounds applied to the surface, which turned a clear glass yellow on firing. A painter could add a golden detail, such as hair or a crown, to a piece of otherwise clear glass without inserting a new lead line. This invention is often credited with the shift toward larger figures and more naturalistic scenes, since the painter was freer from the constraint of the lead.</p>
<p>Survival has been uneven. Glass itself is highly durable, but the lead that binds it has to be replaced every few centuries, and wars, fires and the removal of old windows for fashion have destroyed a great many. Surviving windows have often been releaded and rearranged, and panels have been moved from one building to another, so that the story told by a window today may not be the one its makers designed. Restorers therefore compare surviving fragments with written records of the commissions and, where possible, with cartoons and drawings.</p>
<p>Studies of the glass have also shown a surprising feature. Some pieces, especially those from the late period, have clouded and pitted on the outside, because the potash used to make glass in northern regions made it more vulnerable to moisture than the soda used in the south. Weathering, in short, depends on recipes as much as on climate, and a window’s condition can reveal where, and with what materials, it was made.</p>` },
  items: [
    it('lsat-rdi-971', 2, 'detail', 'According to the passage, the painted details on stained glass were',
      ['fused to the glass surface by firing in a kiln', 'applied after the glass was installed', 'made of lead', 'mixed into the molten batch', 'drawn with chalk'],
      '<p>Paragraph 1: the iron-based pigment was “fired in a kiln so that it fused to the surface”. {A}.</p>'),
    it('lsat-rdi-972', 3, 'detail', 'According to the passage, red glass was made by adding',
      ['copper, in very thin layers if the glass was to be translucent', 'cobalt', 'manganese', 'silver compounds', 'lead'],
      '<p>Copper for a red that is “nearly opaque unless the glass is made in very thin layers”. {A}. Cobalt gives blue, manganese purple, silver yellow.</p>'),
    it('lsat-rdi-973', 3, 'inference', 'It can be inferred that the lead lines in medieval windows were visible parts of the design because',
      ['glass could not be cut cleanly along curves, so many small pieces had to be joined', 'lead was cheaper than glass', 'painters disliked using colour', 'the glass was too thick to paint', 'the walls were too thin'],
      '<p>Paragraph 2: curves had to be built from many small pieces, and their edges “contributed to the design”. {A}.</p>'),
    it('lsat-rdi-974', 4, 'inference', 'The passage suggests that the introduction of silver-based yellow made it possible for painters to',
      ['add golden details to a piece of clear glass without an additional lead line', 'avoid firing glass', 'make all glass transparent', 'replace lead in windows', 'colour whole windows in a single firing'],
      '<p>Paragraph 3 says a painter could add a golden detail “without inserting a new lead line”. {A}.</p>'),
    it('lsat-rdi-975', 4, 'inference', 'Which one of the following is most strongly supported by the passage?',
      ['A window now in a church may tell a story different from the one its makers designed.', 'All surviving windows remain in their original buildings.', 'Lead outlasts glass.', 'Glassmakers in the south used potash.', 'The earliest windows admitted more light than later ones.'],
      '<p>Paragraph 4: windows have been “releaded and rearranged” and moved. {A}. {E} is the reverse of paragraph 3; {D} reverses paragraph 5.</p>'),
    it('lsat-rdi-976', 5, 'application', 'A researcher finds two windows from the same decade, one with heavy pitting and the other with almost none. Based on the passage, which of the following is the most likely explanation she should consider first?',
      ['The windows were made with different glass recipes, such as potash versus soda.', 'One window used more lead.', 'One was painted with iron pigment.', 'One was designed from a cartoon.', 'One window was larger.'],
      '<p>Paragraph 5: weathering “depends on recipes as much as on climate”. {A}. The other features are not linked to weathering in the passage.</p>'),
    it('lsat-rdi-977', 5, 'inference', 'Which one of the following, if true, would be most consistent with the passage’s account of why windows became larger and lighter?',
      ['Builders who made thinner walls and wider openings commissioned paler glass to brighten interiors.', 'Glassmakers stopped using metal compounds.', 'Patrons preferred smaller windows.', 'Painters stopped using iron pigment.', 'Cartoons were abandoned.'],
      '<p>Paragraph 3 ties paler glass to the wish for more light in thinner-walled buildings. {A}.</p>'),
  ],
};
