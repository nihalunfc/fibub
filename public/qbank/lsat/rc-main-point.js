// LSAT · Reading Comprehension · main point and passage mapping. Original passage written for fibub.
import { place } from './_util.js';
import mp_adverse_possession from './_rc/mp-adverse-possession.js';
import mp_fruit_fly_sleep from './_rc/mp-fruit-fly-sleep.js';
import mp_translator from './_rc/mp-translator.js';
import mp_duty_to_rescue from './_rc/mp-duty-to-rescue.js';
import mp_coral_symbionts from './_rc/mp-coral-symbionts.js';
import mp_thin_skull from './_rc/mp-thin-skull.js';
import mp_whale_falls from './_rc/mp-whale-falls.js';
import mp_counter_monuments from './_rc/mp-counter-monuments.js';
import mp_mailbox_rule from './_rc/mp-mailbox-rule.js';
import mp_bird_compass from './_rc/mp-bird-compass.js';
import mp_serial_novels from './_rc/mp-serial-novels.js';
import mp_gift_economies from './_rc/mp-gift-economies.js';
import mp_cuneiform_letters from './_rc/mp-cuneiform-letters.js';
import mp_lunar_calendars from './_rc/mp-lunar-calendars.js';
import mp_plain_meaning_rule from './_rc/mp-plain-meaning-rule.js';
import mp_genericide from './_rc/mp-genericide.js';
import mp_weekend from './_rc/mp-weekend.js';
import mp_oxygenation from './_rc/mp-oxygenation.js';
import mp_limitation_periods from './_rc/mp-limitation-periods.js';
import mp_lake_turnover from './_rc/mp-lake-turnover.js';
import mp_river_personhood from './_rc/mp-river-personhood.js';
import mp_orbital_cycles from './_rc/mp-orbital-cycles.js';
import mp_found_property from './_rc/mp-found-property.js';
import mp_sea_salt_balance from './_rc/mp-sea-salt-balance.js';
import mp_buzz_pollination from './_rc/mp-buzz-pollination.js';
import mp_punctuation from './_rc/mp-punctuation.js';
import mp_promissory_estoppel from './_rc/mp-promissory-estoppel.js';
import mp_sealed_cave_life from './_rc/mp-sealed-cave-life.js';
import mp_kelp_otters from './_rc/mp-kelp-otters.js';
import mp_used_car_markets from './_rc/mp-used-car-markets.js';
import mp_ozone_recovery from './_rc/mp-ozone-recovery.js';
import mp_recipe_books from './_rc/mp-recipe-books.js';
import mp_airspace_ownership from './_rc/mp-airspace-ownership.js';
import mp_deep_sea_light from './_rc/mp-deep-sea-light.js';
import mp_force_majeure from './_rc/mp-force-majeure.js';
import mp_seed_dormancy from './_rc/mp-seed-dormancy.js';
import mp_nominal_damages from './_rc/mp-nominal-damages.js';
import mp_bacterial_persisters from './_rc/mp-bacterial-persisters.js';
import mp_unconscionable_contracts from './_rc/mp-unconscionable-contracts.js';
import mp_plant_signals from './_rc/mp-plant-signals.js';
import mp_survey_wording from './_rc/mp-survey-wording.js';
import mp_leafcutter_ants from './_rc/mp-leafcutter-ants.js';
import mp_tally_sticks from './_rc/mp-tally-sticks.js';
import mp_contra_proferentem from './_rc/mp-contra-proferentem.js';
import mp_soil_crusts from './_rc/mp-soil-crusts.js';
import mp_kintsugi from './_rc/mp-kintsugi.js';
import mp_laches from './_rc/mp-laches.js';
import mp_tidal_zones from './_rc/mp-tidal-zones.js';
import mp_replication_psychology from './_rc/mp-replication-psychology.js';
import mp_juvenile_courts from './_rc/mp-juvenile-courts.js';
import mp_island_chains from './_rc/mp-island-chains.js';
import mp_museum_labels from './_rc/mp-museum-labels.js';
import mp_birth_order from './_rc/mp-birth-order.js';
import mp_dolphin_sleep from './_rc/mp-dolphin-sleep.js';
import mp_planning_fallacy from './_rc/mp-planning-fallacy.js';
import mp_standing from './_rc/mp-standing.js';
import mp_cepheid_distances from './_rc/mp-cepheid-distances.js';
import mp_flynn_effect from './_rc/mp-flynn-effect.js';
import mp_fair_comment from './_rc/mp-fair-comment.js';
import mp_caveat_emptor from './_rc/mp-caveat-emptor.js';
import mp_anchoring from './_rc/mp-anchoring.js';
import mp_jacquard_loom from './_rc/mp-jacquard-loom.js';
import mp_liquidated_damages from './_rc/mp-liquidated-damages.js';
import mp_wood_frogs from './_rc/mp-wood-frogs.js';
import mp_counterfactual_history from './_rc/mp-counterfactual-history.js';
import mp_sovereign_immunity from './_rc/mp-sovereign-immunity.js';
import mp_hydrothermal_vents from './_rc/mp-hydrothermal-vents.js';
import mp_friendship_networks from './_rc/mp-friendship-networks.js';
import mp_timing_mismatch from './_rc/mp-timing-mismatch.js';
import mp_comparative_fault from './_rc/mp-comparative-fault.js';
import mp_bailments from './_rc/mp-bailments.js';
import mp_alpine_treelines from './_rc/mp-alpine-treelines.js';
import mp_coastal_upwelling from './_rc/mp-coastal-upwelling.js';
import mp_unjust_enrichment from './_rc/mp-unjust-enrichment.js';
import mp_shop_displays from './_rc/mp-shop-displays.js';
import mp_ocean_acidification from './_rc/mp-ocean-acidification.js';
import mp_measures_as_targets from './_rc/mp-measures-as-targets.js';
import mp_public_trust_shore from './_rc/mp-public-trust-shore.js';
import mp_name_fashions from './_rc/mp-name-fashions.js';
import mp_street_layouts from './_rc/mp-street-layouts.js';
import mp_pulsar_timing from './_rc/mp-pulsar-timing.js';
import mp_entrapment from './_rc/mp-entrapment.js';
import mp_strict_liability from './_rc/mp-strict-liability.js';
import mp_mirages from './_rc/mp-mirages.js';
import mp_private_nuisance from './_rc/mp-private-nuisance.js';
import mp_paradox_of_choice from './_rc/mp-paradox-of-choice.js';
import mp_geysers from './_rc/mp-geysers.js';
import mp_vernacular_building from './_rc/mp-vernacular-building.js';
const extra = [mp_adverse_possession, mp_fruit_fly_sleep, mp_translator, mp_duty_to_rescue, mp_coral_symbionts, mp_thin_skull, mp_whale_falls, mp_counter_monuments, mp_mailbox_rule, mp_bird_compass, mp_serial_novels, mp_gift_economies, mp_cuneiform_letters, mp_lunar_calendars, mp_plain_meaning_rule, mp_genericide, mp_weekend, mp_oxygenation, mp_limitation_periods, mp_lake_turnover, mp_river_personhood, mp_orbital_cycles, mp_found_property, mp_sea_salt_balance, mp_buzz_pollination, mp_punctuation, mp_promissory_estoppel, mp_sealed_cave_life, mp_kelp_otters, mp_used_car_markets, mp_ozone_recovery, mp_recipe_books, mp_airspace_ownership, mp_deep_sea_light, mp_force_majeure, mp_seed_dormancy, mp_nominal_damages, mp_bacterial_persisters, mp_unconscionable_contracts, mp_plant_signals, mp_survey_wording, mp_leafcutter_ants, mp_tally_sticks, mp_contra_proferentem, mp_soil_crusts, mp_kintsugi, mp_laches, mp_tidal_zones, mp_replication_psychology, mp_juvenile_courts, mp_island_chains, mp_museum_labels, mp_birth_order, mp_dolphin_sleep, mp_planning_fallacy, mp_standing, mp_cepheid_distances, mp_flynn_effect, mp_fair_comment, mp_caveat_emptor, mp_anchoring, mp_jacquard_loom, mp_liquidated_damages, mp_wood_frogs, mp_counterfactual_history, mp_sovereign_immunity, mp_hydrothermal_vents, mp_friendship_networks, mp_timing_mismatch, mp_comparative_fault, mp_bailments, mp_alpine_treelines, mp_coastal_upwelling, mp_unjust_enrichment, mp_shop_displays, mp_ocean_acidification, mp_measures_as_targets, mp_public_trust_shore, mp_name_fashions, mp_street_layouts, mp_pulsar_timing, mp_entrapment, mp_strict_liability, mp_mirages, mp_private_nuisance, mp_paradox_of_choice, mp_geysers, mp_vernacular_building]; // more original passages, one per file in _rc/
const F = { section: 'rc', qtype: 'rc' };
const it = (id, level, sub, q, options, sol, trap) => place({ id, type: 'mcq', marks: 1, level, exams: ['lsat'], sub, facets: F, format: 'passage', group: 'p1', q: `<p>${q}</p>`, options, answer: 0, sol, trap });
export default {
  topic: 'rc-main-point',
  groups: {
    p1: { title: 'Passage: night markets and the law of public space', passage: `<p>For most of the twentieth century, city planners treated the street as a channel for movement. Sidewalks existed to carry pedestrians from one door to another; anything that slowed that flow, from a vendor's cart to a group of chess players, was an obstruction to be cleared. Municipal codes reflected this view. In many cities, selling food on the sidewalk required a permit that was nearly impossible to obtain, and informal gatherings could be dispersed simply because they were in the way.</p>
<p>Night markets challenge this model. In cities across Southeast Asia, and increasingly in North America, streets that carry traffic by day are closed in the evening and filled with stalls selling food, clothing and crafts. Supporters describe these markets as a return to an older idea of the street as a place to stay rather than a place to pass through. They point to measurable benefits: small vendors gain customers without paying shop rents, and residents who once avoided a district after dark begin to visit it.</p>
<p>Critics raise two objections. The first is practical: markets bring noise, litter and crowds that nearby residents never agreed to. The second is legal. If a city closes a public street for the benefit of particular sellers, it seems to grant private parties a special right to land that belongs to everyone. On this view, night markets privatize public space under the banner of community.</p>
<p>The legal objection is less forceful than it first appears. Cities have long allowed temporary uses of streets, from parades to film shoots, without anyone concluding that the street has ceased to be public. What makes such uses legitimate is not that everyone participates, but that access remains open: anyone may walk through a parade route, and anyone may browse a night market without buying. The practical objection is more serious, but it argues for careful management (limited hours, waste collection, consultation with residents) rather than for prohibition. The real lesson of the night market is that a street can do more than one job, and that codes written for a single purpose should be rewritten to allow for others.</p>` },
    ...Object.fromEntries(extra.map((x) => [x.group, x.passage])),
  },
  items: [
    it('lsat-rcm-001', 3, 'main point', 'Which one of the following most accurately expresses the main point of the passage?',
      ['Night markets show that streets can serve more than one purpose, and the objections to them argue for good management rather than prohibition.', 'Night markets have reduced crime in the districts where they operate.', 'City codes from the twentieth century were designed to protect small vendors.', 'The legal objection to night markets shows that they privatize public space.', 'Parades and film shoots should be regulated in the same way as night markets.'],
      '<p>The final paragraph gives the author\'s own view: the legal objection is weak, the practical one calls for management, and streets can do more than one job. {A} states that. {D} is the critics\' view, which the author rejects.</p>', 'Choosing a view the passage reports but the author rejects.'),
    it('lsat-rcm-002', 3, 'organisation', 'Which one of the following best describes the organisation of the passage?',
      ['An old view is described, a practice that challenges it is introduced, objections to that practice are given, and the author evaluates the objections.', 'A problem is described, and several solutions are compared and all rejected.', 'Two practices are compared, and the author argues that both should be prohibited.', 'A legal rule is stated and then applied to a series of examples.', 'A historical account is given, followed by a prediction about the future of cities.'],
      '<p>Paragraph 1: the old "street as channel" view. Paragraph 2: night markets challenge it. Paragraph 3: two objections. Paragraph 4: the author weighs them. {A} maps all four paragraphs.</p>'),
    it('lsat-rcm-003', 4, 'function of a paragraph', 'The primary function of the first paragraph is to',
      ['describe a view of streets that the rest of the passage calls into question', 'argue that permits for street vending should be abolished', 'give evidence that night markets reduce traffic', 'present the author\'s main conclusion', 'explain why critics object to night markets'],
      '<p>The first paragraph sets out the twentieth-century "channel" model, which night markets "challenge" in paragraph 2. It is background for the debate, not the author\'s conclusion.</p>'),
    it('lsat-rcm-004', 4, 'author\'s attitude', 'The author\'s attitude toward the practical objection to night markets is best described as',
      ['acceptance that it raises real problems, combined with a belief that those problems can be managed', 'complete agreement that night markets should be banned', 'dismissal of it as irrelevant', 'uncertainty about whether noise is a problem at all', 'hostility toward the residents who raise it'],
      '<p>The author calls it "more serious" than the legal objection but says it argues "for careful management ... rather than for prohibition". That is partial acceptance with a proposed remedy.</p>'),
    it('lsat-rcm-005', 5, 'inference', 'The author would be most likely to agree with which one of the following statements?',
      ['A temporary use of a street can be legitimate even if only some people take part in it, as long as others are not shut out.', 'A street stops being public whenever it is closed to traffic.', 'Night markets should be allowed only in Southeast Asia.', 'Residents\' complaints about noise are always exaggerated.', 'City codes should never limit what happens on sidewalks.'],
      '<p>The author says temporary uses are legitimate "not [because] everyone participates, but [because] access remains open". {A} restates that. {E} is far too strong: the author wants codes rewritten, not removed.</p>'),
    ...extra.flatMap((x) => x.items),
  ],
};
