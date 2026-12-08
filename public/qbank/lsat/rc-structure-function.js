// LSAT · Reading Comprehension · structure and function of parts of a passage. Original passage written for fibub.
import { place } from './_util.js';
import sf_default_pensions from './_rc/sf-default-pensions.js';
import sf_rock_art from './_rc/sf-rock-art.js';
import sf_class_actions from './_rc/sf-class-actions.js';
import sf_time_banks from './_rc/sf-time-banks.js';
import sf_mapmaking from './_rc/sf-mapmaking.js';
import sf_eyewitness_memory from './_rc/sf-eyewitness-memory.js';
import sf_crater_counting from './_rc/sf-crater-counting.js';
import sf_oral_history from './_rc/sf-oral-history.js';
import sf_dialect_levelling from './_rc/sf-dialect-levelling.js';
import sf_sediment_dna from './_rc/sf-sediment-dna.js';
import sf_glacier_surges from './_rc/sf-glacier-surges.js';
import sf_regulatory_sandboxes from './_rc/sf-regulatory-sandboxes.js';
import sf_aquifer_recharge from './_rc/sf-aquifer-recharge.js';
import sf_census_undercount from './_rc/sf-census-undercount.js';
import sf_folk_song_collecting from './_rc/sf-folk-song-collecting.js';
import sf_footnotes from './_rc/sf-footnotes.js';
import sf_parking from './_rc/sf-parking.js';
import sf_restorative_justice from './_rc/sf-restorative-justice.js';
import sf_butterfly_mimicry from './_rc/sf-butterfly-mimicry.js';
import sf_commons_governance from './_rc/sf-commons-governance.js';
import sf_arbitration_clauses from './_rc/sf-arbitration-clauses.js';
import sf_language_nests from './_rc/sf-language-nests.js';
import sf_res_ipsa from './_rc/sf-res-ipsa.js';
import sf_school_start_times from './_rc/sf-school-start-times.js';
import sf_oral_formulae from './_rc/sf-oral-formulae.js';
import sf_judicial_notice from './_rc/sf-judicial-notice.js';
import sf_history_of_the_index from './_rc/sf-history-of-the-index.js';
import sf_precedent from './_rc/sf-precedent.js';
import sf_varnish_cleaning from './_rc/sf-varnish-cleaning.js';
import sf_coastal_fog from './_rc/sf-coastal-fog.js';
import sf_attractive_nuisance from './_rc/sf-attractive-nuisance.js';
import sf_linear_perspective from './_rc/sf-linear-perspective.js';
import sf_public_libraries from './_rc/sf-public-libraries.js';
import sf_survivorship_bias from './_rc/sf-survivorship-bias.js';
import sf_decipherment from './_rc/sf-decipherment.js';
import sf_origin_of_trust from './_rc/sf-origin-of-trust.js';
import sf_island_biogeography from './_rc/sf-island-biogeography.js';
import sf_moot_cases from './_rc/sf-moot-cases.js';
import sf_peppered_moths from './_rc/sf-peppered-moths.js';
import sf_tides_and_day_length from './_rc/sf-tides-and-day-length.js';
import sf_peer_review from './_rc/sf-peer-review.js';
import sf_palimpsests from './_rc/sf-palimpsests.js';
import sf_rogue_waves from './_rc/sf-rogue-waves.js';
import sf_double_jeopardy from './_rc/sf-double-jeopardy.js';
import sf_living_fossils from './_rc/sf-living-fossils.js';
import sf_public_comment from './_rc/sf-public-comment.js';
import sf_panel_studies from './_rc/sf-panel-studies.js';
import sf_bank_runs from './_rc/sf-bank-runs.js';
import sf_cave_climate_records from './_rc/sf-cave-climate-records.js';
import sf_cy_pres from './_rc/sf-cy-pres.js';
import sf_hot_spring_microbes from './_rc/sf-hot-spring-microbes.js';
import sf_autumn_leaves from './_rc/sf-autumn-leaves.js';
import sf_reasonable_person from './_rc/sf-reasonable-person.js';
import sf_radio_drama from './_rc/sf-radio-drama.js';
import sf_riparian_rights from './_rc/sf-riparian-rights.js';
import sf_aurora from './_rc/sf-aurora.js';
import sf_street_vending from './_rc/sf-street-vending.js';
import sf_free_indirect_style from './_rc/sf-free-indirect-style.js';
import sf_starling_flocks from './_rc/sf-starling-flocks.js';
import sf_insect_metamorphosis from './_rc/sf-insect-metamorphosis.js';
import sf_severability_clauses from './_rc/sf-severability-clauses.js';
import sf_salt_marshes from './_rc/sf-salt-marshes.js';
import sf_calligraphy from './_rc/sf-calligraphy.js';
import sf_staff_notation from './_rc/sf-staff-notation.js';
import sf_frost_patterns from './_rc/sf-frost-patterns.js';
import sf_lithographic_poster from './_rc/sf-lithographic-poster.js';
import sf_lighthouse_dues from './_rc/sf-lighthouse-dues.js';
import sf_stage_lighting from './_rc/sf-stage-lighting.js';
import sf_price_index from './_rc/sf-price-index.js';
import sf_gossip from './_rc/sf-gossip.js';
import sf_earthworms from './_rc/sf-earthworms.js';
import sf_mangroves from './_rc/sf-mangroves.js';
import sf_archival_silence from './_rc/sf-archival-silence.js';
import sf_sinkholes from './_rc/sf-sinkholes.js';
import sf_jury_instructions from './_rc/sf-jury-instructions.js';
const extra = [sf_default_pensions, sf_rock_art, sf_class_actions, sf_time_banks, sf_mapmaking, sf_eyewitness_memory, sf_crater_counting, sf_oral_history, sf_dialect_levelling, sf_sediment_dna, sf_glacier_surges, sf_regulatory_sandboxes, sf_aquifer_recharge, sf_census_undercount, sf_folk_song_collecting, sf_footnotes, sf_parking, sf_restorative_justice, sf_butterfly_mimicry, sf_commons_governance, sf_arbitration_clauses, sf_language_nests, sf_res_ipsa, sf_school_start_times, sf_oral_formulae, sf_judicial_notice, sf_history_of_the_index, sf_precedent, sf_varnish_cleaning, sf_coastal_fog, sf_attractive_nuisance, sf_linear_perspective, sf_public_libraries, sf_survivorship_bias, sf_decipherment, sf_origin_of_trust, sf_island_biogeography, sf_moot_cases, sf_peppered_moths, sf_tides_and_day_length, sf_peer_review, sf_palimpsests, sf_rogue_waves, sf_double_jeopardy, sf_living_fossils, sf_public_comment, sf_panel_studies, sf_bank_runs, sf_cave_climate_records, sf_cy_pres, sf_hot_spring_microbes, sf_autumn_leaves, sf_reasonable_person, sf_radio_drama, sf_riparian_rights, sf_aurora, sf_street_vending, sf_free_indirect_style, sf_starling_flocks, sf_insect_metamorphosis, sf_severability_clauses, sf_salt_marshes, sf_calligraphy, sf_staff_notation, sf_frost_patterns, sf_lithographic_poster, sf_lighthouse_dues, sf_stage_lighting, sf_price_index, sf_gossip, sf_earthworms, sf_mangroves, sf_archival_silence, sf_sinkholes, sf_jury_instructions]; // more original passages, one per file in _rc/
const F = { section: 'rc', qtype: 'rc' };
const it = (id, level, sub, q, options, sol, trap) => place({ id, type: 'mcq', marks: 1, level, exams: ['lsat'], sub, facets: F, format: 'passage', group: 'p1', q: `<p>${q}</p>`, options, answer: 0, sol, trap });
export default {
  topic: 'rc-structure-function',
  groups: {
    p1: { title: 'Passage: precedent and the problem of new technology', passage: `<p>Courts in common-law countries decide new cases partly by reasoning from old ones. A judge facing an unfamiliar dispute asks which earlier decisions it most resembles, and applies the principle those decisions established. This method, called reasoning by precedent, gives the law stability: people can predict how courts will rule by looking at how they have ruled before.</p>
<p>New technologies strain the method because they rarely resemble anything exactly. When telephones spread in the early twentieth century, courts had to decide whether listening in on a call was like opening a letter, which required a warrant, or like overhearing a conversation in a public street, which did not. Different courts chose different analogies, and for decades the answer depended on where one lived.</p>
<p>Some legal scholars conclude that precedent is simply the wrong tool for technological change and that legislatures, which can write rules from scratch, should take the lead. But this conclusion overlooks what the telephone cases eventually achieved. The competing analogies forced judges to say what, exactly, made a letter private: not the envelope itself, but the sender's reasonable expectation that no one else would read it. Once that principle was stated, it applied to telephones, and later to email, without any need for new analogies. Precedent, in other words, is slow to adapt, but the very struggle to find the right comparison can uncover principles general enough to outlast the technology that prompted them.</p>` },
    ...Object.fromEntries(extra.map((x) => [x.group, x.passage])),
  },
  items: [
    it('lsat-rsf-001', 3, 'function of a paragraph', 'The second paragraph functions primarily to',
      ['give an example of the difficulty that new technology creates for reasoning by precedent', 'present the author\'s main conclusion', 'argue that legislatures should regulate telephones', 'explain why precedent gives the law stability', 'reject the view stated in the first paragraph'],
      '<p>"New technologies strain the method" is the claim, and the telephone story illustrates it. The author\'s conclusion comes in paragraph 3.</p>'),
    it('lsat-rsf-002', 4, 'function of a sentence', 'The author mentions email in the third paragraph most likely in order to',
      ['show that a principle drawn from the telephone cases applied to later technology as well', 'argue that email is less private than letters', 'give an example of a technology that legislatures regulated', 'suggest that courts still disagree about email', 'show that analogies to letters are always wrong'],
      '<p>The principle ("reasonable expectation that no one else would read it") "applied to telephones, and later to email, without any need for new analogies". Email shows the principle outlasting the technology that produced it.</p>'),
    it('lsat-rsf-003', 4, 'structure', 'Which one of the following best describes the structure of the third paragraph?',
      ['It reports a conclusion some scholars draw, then argues that the conclusion overlooks a benefit of the method they criticise.', 'It states a principle and then lists exceptions to it.', 'It compares two technologies and concludes that they are alike.', 'It summarises the first two paragraphs without adding anything new.', 'It presents two opposing views and declines to choose between them.'],
      '<p>"Some legal scholars conclude..." then "But this conclusion overlooks..." and the telephone cases\' hidden benefit. The author does choose a side.</p>'),
    it('lsat-rsf-004', 5, 'main point', 'Which one of the following most accurately states the main point of the passage?',
      ['Although reasoning by precedent adapts slowly to new technology, the search for apt comparisons can produce principles general enough to cover later technologies.', 'Courts should stop reasoning by precedent when deciding cases about new technology.', 'Telephone calls deserve the same privacy as letters.', 'Legislatures are better than courts at protecting privacy.', 'Precedent makes the law stable and predictable.'],
      '<p>The final sentence sums up the passage: slow, but able to uncover lasting principles. {E} is true according to paragraph 1 but is background, not the main point.</p>'),
    ...extra.flatMap((x) => x.items),
  ],
};
