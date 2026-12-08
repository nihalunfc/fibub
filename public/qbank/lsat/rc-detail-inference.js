// LSAT · Reading Comprehension · detail and inference questions. Original passage written for fibub.
import { place } from './_util.js';
import di_tardigrades from './_rc/di-tardigrades.js';
import di_plain_language from './_rc/di-plain-language.js';
import di_guild_marks from './_rc/di-guild-marks.js';
import di_lichen_symbiosis from './_rc/di-lichen-symbiosis.js';
import di_trade_secrets from './_rc/di-trade-secrets.js';
import di_tree_rings_volcanoes from './_rc/di-tree-rings-volcanoes.js';
import di_railway_time from './_rc/di-railway-time.js';
import di_termite_mounds from './_rc/di-termite-mounds.js';
import di_maritime_salvage from './_rc/di-maritime-salvage.js';
import di_tuning_temperament from './_rc/di-tuning-temperament.js';
import di_bat_moths from './_rc/di-bat-moths.js';
import di_moral_rights from './_rc/di-moral-rights.js';
import di_firefly_flashes from './_rc/di-firefly-flashes.js';
import di_easements from './_rc/di-easements.js';
import di_woodblock_prints from './_rc/di-woodblock-prints.js';
import di_permafrost from './_rc/di-permafrost.js';
import di_stained_glass from './_rc/di-stained-glass.js';
import di_slime_moulds from './_rc/di-slime-moulds.js';
import di_ultramarine from './_rc/di-ultramarine.js';
import di_mycorrhizal_networks from './_rc/di-mycorrhizal-networks.js';
import di_scribal_errors from './_rc/di-scribal-errors.js';
import di_soft_body_fossils from './_rc/di-soft-body-fossils.js';
import di_fresnel_lenses from './_rc/di-fresnel-lenses.js';
import di_necessity_defence from './_rc/di-necessity-defence.js';
import di_singing_dunes from './_rc/di-singing-dunes.js';
import di_mantis_shrimp_vision from './_rc/di-mantis-shrimp-vision.js';
import di_surnames from './_rc/di-surnames.js';
import di_lightning_paths from './_rc/di-lightning-paths.js';
import di_sonnet_travels from './_rc/di-sonnet-travels.js';
import di_haiku_season_words from './_rc/di-haiku-season-words.js';
import di_remittances from './_rc/di-remittances.js';
import di_eel_migration from './_rc/di-eel-migration.js';
import di_savings_circles from './_rc/di-savings-circles.js';
import di_placebo from './_rc/di-placebo.js';
import di_continental_drift from './_rc/di-continental-drift.js';
import di_bystander_effect from './_rc/di-bystander-effect.js';
import di_octopus_nervous_system from './_rc/di-octopus-nervous-system.js';
import di_city_sizes from './_rc/di-city-sizes.js';
import di_pidgins_creoles from './_rc/di-pidgins-creoles.js';
import di_song_learning from './_rc/di-song-learning.js';
import di_typeface_legibility from './_rc/di-typeface-legibility.js';
import di_waggle_dance from './_rc/di-waggle-dance.js';
import di_limited_liability from './_rc/di-limited-liability.js';
import di_vampire_bats from './_rc/di-vampire-bats.js';
import di_house_numbers from './_rc/di-house-numbers.js';
import di_bankruptcy_discharge from './_rc/di-bankruptcy-discharge.js';
import di_territorial_seas from './_rc/di-territorial-seas.js';
import di_pollen_records from './_rc/di-pollen-records.js';
import di_eyeglasses from './_rc/di-eyeglasses.js';
import di_penny_post from './_rc/di-penny-post.js';
import di_owl_hearing from './_rc/di-owl-hearing.js';
import di_party_lines from './_rc/di-party-lines.js';
import di_gecko_feet from './_rc/di-gecko-feet.js';
import di_witnessing_wills from './_rc/di-witnessing-wills.js';
import di_marine_chronometers from './_rc/di-marine-chronometers.js';
import di_bear_hibernation from './_rc/di-bear-hibernation.js';
import di_fertility_transition from './_rc/di-fertility-transition.js';
import di_mosaics from './_rc/di-mosaics.js';
import di_salmon_homing from './_rc/di-salmon-homing.js';
import di_shipping_containers from './_rc/di-shipping-containers.js';
import di_habeas_corpus from './_rc/di-habeas-corpus.js';
import di_hummingbird_torpor from './_rc/di-hummingbird-torpor.js';
import di_parol_evidence from './_rc/di-parol-evidence.js';
import di_colour_terms from './_rc/di-colour-terms.js';
import di_bamboo_flowering from './_rc/di-bamboo-flowering.js';
import di_paper_money from './_rc/di-paper-money.js';
import di_notaries from './_rc/di-notaries.js';
import di_pitcher_plants from './_rc/di-pitcher-plants.js';
import di_metric_system from './_rc/di-metric-system.js';
import di_patent_bargain from './_rc/di-patent-bargain.js';
import di_puppet_theatre from './_rc/di-puppet-theatre.js';
import di_feather_colour from './_rc/di-feather-colour.js';
import di_postal_codes from './_rc/di-postal-codes.js';
import di_tsunami_waves from './_rc/di-tsunami-waves.js';
import di_sundials from './_rc/di-sundials.js';
import di_mediation from './_rc/di-mediation.js';
import di_moonlight_behaviour from './_rc/di-moonlight-behaviour.js';
import di_service_of_process from './_rc/di-service-of-process.js';
import di_dropped_wallets from './_rc/di-dropped-wallets.js';
import di_spoliation from './_rc/di-spoliation.js';
import di_radiocarbon_curve from './_rc/di-radiocarbon-curve.js';
import di_egg_shapes from './_rc/di-egg-shapes.js';
import di_ejusdem_generis from './_rc/di-ejusdem-generis.js';
import di_comet_tails from './_rc/di-comet-tails.js';
import di_nonconforming_uses from './_rc/di-nonconforming-uses.js';
import di_fresco_painting from './_rc/di-fresco-painting.js';
import di_earth_core from './_rc/di-earth-core.js';
import di_lost_wax from './_rc/di-lost-wax.js';
import di_grand_jury from './_rc/di-grand-jury.js';
import di_shark_electric_sense from './_rc/di-shark-electric-sense.js';
import di_vicarious_liability from './_rc/di-vicarious-liability.js';
import di_bookbinding from './_rc/di-bookbinding.js';
const extra = [di_tardigrades, di_plain_language, di_guild_marks, di_lichen_symbiosis, di_trade_secrets, di_tree_rings_volcanoes, di_railway_time, di_termite_mounds, di_maritime_salvage, di_tuning_temperament, di_bat_moths, di_moral_rights, di_firefly_flashes, di_easements, di_woodblock_prints, di_permafrost, di_stained_glass, di_slime_moulds, di_ultramarine, di_mycorrhizal_networks, di_scribal_errors, di_soft_body_fossils, di_fresnel_lenses, di_necessity_defence, di_singing_dunes, di_mantis_shrimp_vision, di_surnames, di_lightning_paths, di_sonnet_travels, di_haiku_season_words, di_remittances, di_eel_migration, di_savings_circles, di_placebo, di_continental_drift, di_bystander_effect, di_octopus_nervous_system, di_city_sizes, di_pidgins_creoles, di_song_learning, di_typeface_legibility, di_waggle_dance, di_limited_liability, di_vampire_bats, di_house_numbers, di_bankruptcy_discharge, di_territorial_seas, di_pollen_records, di_eyeglasses, di_penny_post, di_owl_hearing, di_party_lines, di_gecko_feet, di_witnessing_wills, di_marine_chronometers, di_bear_hibernation, di_fertility_transition, di_mosaics, di_salmon_homing, di_shipping_containers, di_habeas_corpus, di_hummingbird_torpor, di_parol_evidence, di_colour_terms, di_bamboo_flowering, di_paper_money, di_notaries, di_pitcher_plants, di_metric_system, di_patent_bargain, di_puppet_theatre, di_feather_colour, di_postal_codes, di_tsunami_waves, di_sundials, di_mediation, di_moonlight_behaviour, di_service_of_process, di_dropped_wallets, di_spoliation, di_radiocarbon_curve, di_egg_shapes, di_ejusdem_generis, di_comet_tails, di_nonconforming_uses, di_fresco_painting, di_earth_core, di_lost_wax, di_grand_jury, di_shark_electric_sense, di_vicarious_liability, di_bookbinding]; // more original passages, one per file in _rc/
const F = { section: 'rc', qtype: 'rc' };
const it = (id, level, sub, q, options, sol, trap) => place({ id, type: 'mcq', marks: 1, level, exams: ['lsat'], sub, facets: F, format: 'passage', group: 'p1', q: `<p>${q}</p>`, options, answer: 0, sol, trap });
export default {
  topic: 'rc-detail-inference',
  groups: {
    p1: { title: 'Passage: how forests talk underground', passage: `<p>Beneath most forests runs a network of fungal threads, called mycorrhizae, that wrap around tree roots or grow into them. The relationship is an exchange. The fungi, which cannot make their own food, receive sugars that trees produce through photosynthesis. In return, their threads, far thinner and more numerous than roots, gather water and minerals such as phosphorus from a volume of soil the tree could never reach alone.</p>
<p>Because a single fungus can connect to many trees at once, researchers in the 1990s began to ask whether these networks also carry resources between trees. Experiments using carbon isotopes as tracers showed that they can: carbon fixed by one tree turned up in the roots of its neighbours. Popular accounts soon described a "wood-wide web" through which mother trees feed their seedlings and warn neighbours of insect attacks.</p>
<p>More recent reviews have urged caution. The amount of carbon moved between trees in most field studies is small, often a few percent of what a seedling needs, and it is not always clear whether it travels through fungal threads or through the soil. Moreover, the fungi are not neutral carriers. They move resources along whichever paths benefit the fungi themselves, which may or may not coincide with the needs of any tree. The underground network is real, and it is important to forest health, but the image of trees deliberately caring for one another goes well beyond the evidence.</p>` },
    ...Object.fromEntries(extra.map((x) => [x.group, x.passage])),
  },
  items: [
    it('lsat-rdi-001', 2, 'detail', 'According to the passage, what do the fungi receive from trees?',
      ['sugars produced by photosynthesis', 'water gathered by the roots', 'phosphorus from deep soil', 'carbon isotopes', 'protection from insects'],
      '<p>Paragraph 1: the fungi "receive sugars that trees produce through photosynthesis". Water and phosphorus go the other way, from fungi to trees.</p>', 'Reversing which partner gives what.'),
    it('lsat-rdi-002', 3, 'detail', 'The passage states that the experiments of the 1990s used carbon isotopes in order to',
      ['trace whether carbon fixed by one tree reached other trees', 'measure how fast trees grow', 'kill harmful fungi', 'count the fungal threads in a forest', 'show that seedlings make no carbon of their own'],
      '<p>The isotopes were "tracers": carbon fixed by one tree "turned up in the roots of its neighbours". That is tracing movement between trees.</p>'),
    it('lsat-rdi-003', 4, 'inference', 'It can be inferred from the passage that the authors of the "more recent reviews" would most likely agree that',
      ['some carbon may reach seedlings by routes other than fungal threads', 'mycorrhizal networks do not exist', 'trees deliberately send carbon to their offspring', 'seedlings get most of their carbon from neighbouring trees', 'fungi always act in the interest of the oldest tree'],
      '<p>The reviews say "it is not always clear whether it travels through fungal threads or through the soil", so they would accept that some may travel through soil. They do not deny the network exists ("The underground network is real").</p>'),
    it('lsat-rdi-004', 4, 'inference', 'The passage suggests that the popular "wood-wide web" accounts are flawed mainly because they',
      ['attribute purposes to trees that the evidence does not support', 'deny that fungi connect to more than one tree', 'are based on experiments without tracers', 'claim that fungi make their own food', 'ignore the role of phosphorus'],
      '<p>The last sentence says the image of trees "deliberately caring for one another goes well beyond the evidence". The flaw is reading intention into the network.</p>'),
    it('lsat-rdi-005', 5, 'application', 'Which one of the following findings would most clearly support the reviews\' point that the fungi are "not neutral carriers"?',
      ['Fungi send more carbon toward trees that supply them with more sugar, regardless of which trees most need it.', 'Seedlings in shade grow more slowly than seedlings in sun.', 'Fungal threads are thinner than tree roots.', 'Carbon isotopes are present in all living things.', 'Some forests have more fungal species than others.'],
      '<p>"Not neutral" means the fungi move resources to suit themselves. A finding that they favour the trees that feed them best, whatever the trees\' needs, shows exactly that.</p>'),
    ...extra.flatMap((x) => x.items),
  ],
};
