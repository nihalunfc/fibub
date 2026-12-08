// LSAT · Reading Comprehension · comparative reading (two passages). Original passages written for fibub.
import { place } from './_util.js';
import cr_urban_trees from './_rc/cr-urban-trees.js';
import cr_author_intent from './_rc/cr-author-intent.js';
import cr_ranked_voting from './_rc/cr-ranked-voting.js';
import cr_body_cameras from './_rc/cr-body-cameras.js';
import cr_rewilding from './_rc/cr-rewilding.js';
import cr_right_to_erasure from './_rc/cr-right-to-erasure.js';
import cr_modern_adaptations from './_rc/cr-modern-adaptations.js';
import cr_service_charges from './_rc/cr-service-charges.js';
import cr_dissenting_opinions from './_rc/cr-dissenting-opinions.js';
import cr_bench_trials from './_rc/cr-bench-trials.js';
import cr_tourism_caps from './_rc/cr-tourism-caps.js';
import cr_plea_bargaining from './_rc/cr-plea-bargaining.js';
import cr_cloud_seeding from './_rc/cr-cloud-seeding.js';
import cr_noncompete from './_rc/cr-noncompete.js';
import cr_gene_drives from './_rc/cr-gene-drives.js';
import cr_naming_rights from './_rc/cr-naming-rights.js';
import cr_ruin_reconstruction from './_rc/cr-ruin-reconstruction.js';
import cr_sentencing_guidelines from './_rc/cr-sentencing-guidelines.js';
import cr_dictionaries from './_rc/cr-dictionaries.js';
import cr_jury_size from './_rc/cr-jury-size.js';
import cr_prescribed_burning from './_rc/cr-prescribed-burning.js';
import cr_legal_aid from './_rc/cr-legal-aid.js';
import cr_assisted_migration from './_rc/cr-assisted-migration.js';
import cr_apprenticeships from './_rc/cr-apprenticeships.js';
import cr_living_shorelines from './_rc/cr-living-shorelines.js';
import cr_product_liability from './_rc/cr-product-liability.js';
import cr_mass_timber from './_rc/cr-mass-timber.js';
import cr_expert_witnesses from './_rc/cr-expert-witnesses.js';
import cr_iron_fertilisation from './_rc/cr-iron-fertilisation.js';
import cr_video_testimony from './_rc/cr-video-testimony.js';
import cr_dam_removal from './_rc/cr-dam-removal.js';
import cr_exclusionary_rule from './_rc/cr-exclusionary-rule.js';
import cr_captive_breeding from './_rc/cr-captive-breeding.js';
import cr_cash_bail from './_rc/cr-cash-bail.js';
import cr_earthquake_readiness from './_rc/cr-earthquake-readiness.js';
import cr_eminent_domain from './_rc/cr-eminent-domain.js';
import cr_deep_sea_mining from './_rc/cr-deep-sea-mining.js';
import cr_four_day_week from './_rc/cr-four-day-week.js';
import cr_prenuptial_agreements from './_rc/cr-prenuptial-agreements.js';
import cr_whole_body_scans from './_rc/cr-whole-body-scans.js';
import cr_selling_museum_art from './_rc/cr-selling-museum-art.js';
import cr_judge_age_limits from './_rc/cr-judge-age-limits.js';
import cr_night_lighting from './_rc/cr-night-lighting.js';
import cr_wrongful_conviction from './_rc/cr-wrongful-conviction.js';
import cr_seed_conservation from './_rc/cr-seed-conservation.js';
import cr_anonymous_witnesses from './_rc/cr-anonymous-witnesses.js';
import cr_colourising_films from './_rc/cr-colourising-films.js';
import cr_fee_shifting from './_rc/cr-fee-shifting.js';
import cr_sound_restoration from './_rc/cr-sound-restoration.js';
import cr_judicial_elections from './_rc/cr-judicial-elections.js';
import cr_paying_blood_donors from './_rc/cr-paying-blood-donors.js';
import cr_voting_age from './_rc/cr-voting-age.js';
import cr_marine_reserves from './_rc/cr-marine-reserves.js';
import cr_expungement from './_rc/cr-expungement.js';
import cr_winter_bird_feeding from './_rc/cr-winter-bird-feeding.js';
import cr_speed_cameras from './_rc/cr-speed-cameras.js';
import cr_urban_beekeeping from './_rc/cr-urban-beekeeping.js';
import cr_compulsory_voting from './_rc/cr-compulsory-voting.js';
import cr_invasive_species from './_rc/cr-invasive-species.js';
import cr_revising_old_books from './_rc/cr-revising-old-books.js';
import cr_jury_nullification from './_rc/cr-jury-nullification.js';
import cr_wildlife_corridors from './_rc/cr-wildlife-corridors.js';
import cr_school_meals from './_rc/cr-school-meals.js';
import cr_right_to_repair from './_rc/cr-right-to-repair.js';
import cr_deaf_bilingual_education from './_rc/cr-deaf-bilingual-education.js';
import cr_telescope_designs from './_rc/cr-telescope-designs.js';
import cr_prior_record from './_rc/cr-prior-record.js';
import cr_air_sensors from './_rc/cr-air-sensors.js';
import cr_verse_translation from './_rc/cr-verse-translation.js';
import cr_lay_judges from './_rc/cr-lay-judges.js';
import cr_peatland_carbon from './_rc/cr-peatland-carbon.js';
import cr_anthologies from './_rc/cr-anthologies.js';
import cr_online_courts from './_rc/cr-online-courts.js';
import cr_volcano_alerts from './_rc/cr-volcano-alerts.js';
import cr_authorised_biography from './_rc/cr-authorised-biography.js';
import cr_written_contracts from './_rc/cr-written-contracts.js';
import cr_no_till_farming from './_rc/cr-no-till-farming.js';
import cr_map_projections from './_rc/cr-map-projections.js';
import cr_spousal_privilege from './_rc/cr-spousal-privilege.js';
import cr_dark_matter from './_rc/cr-dark-matter.js';
import cr_cash_or_goods from './_rc/cr-cash-or-goods.js';
import cr_crewed_probes from './_rc/cr-crewed-probes.js';
import cr_secret_settlements from './_rc/cr-secret-settlements.js';
import cr_homework from './_rc/cr-homework.js';
const extra = [cr_urban_trees, cr_author_intent, cr_ranked_voting, cr_body_cameras, cr_rewilding, cr_right_to_erasure, cr_modern_adaptations, cr_service_charges, cr_dissenting_opinions, cr_bench_trials, cr_tourism_caps, cr_plea_bargaining, cr_cloud_seeding, cr_noncompete, cr_gene_drives, cr_naming_rights, cr_ruin_reconstruction, cr_sentencing_guidelines, cr_dictionaries, cr_jury_size, cr_prescribed_burning, cr_legal_aid, cr_assisted_migration, cr_apprenticeships, cr_living_shorelines, cr_product_liability, cr_mass_timber, cr_expert_witnesses, cr_iron_fertilisation, cr_video_testimony, cr_dam_removal, cr_exclusionary_rule, cr_captive_breeding, cr_cash_bail, cr_earthquake_readiness, cr_eminent_domain, cr_deep_sea_mining, cr_four_day_week, cr_prenuptial_agreements, cr_whole_body_scans, cr_selling_museum_art, cr_judge_age_limits, cr_night_lighting, cr_wrongful_conviction, cr_seed_conservation, cr_anonymous_witnesses, cr_colourising_films, cr_fee_shifting, cr_sound_restoration, cr_judicial_elections, cr_paying_blood_donors, cr_voting_age, cr_marine_reserves, cr_expungement, cr_winter_bird_feeding, cr_speed_cameras, cr_urban_beekeeping, cr_compulsory_voting, cr_invasive_species, cr_revising_old_books, cr_jury_nullification, cr_wildlife_corridors, cr_school_meals, cr_right_to_repair, cr_deaf_bilingual_education, cr_telescope_designs, cr_prior_record, cr_air_sensors, cr_verse_translation, cr_lay_judges, cr_peatland_carbon, cr_anthologies, cr_online_courts, cr_volcano_alerts, cr_authorised_biography, cr_written_contracts, cr_no_till_farming, cr_map_projections, cr_spousal_privilege, cr_dark_matter, cr_cash_or_goods, cr_crewed_probes, cr_secret_settlements, cr_homework]; // more original passages, one per file in _rc/
const F = { section: 'rc', qtype: 'rc' };
const it = (id, level, sub, q, options, sol, trap) => place({ id, type: 'mcq', marks: 1, level, exams: ['lsat'], sub, facets: F, format: 'passage', group: 'p1', q: `<p>${q}</p>`, options, answer: 0, sol, trap });
export default {
  topic: 'rc-comparative',
  groups: {
    p1: { title: 'Comparative reading: Passage A and Passage B on museum repatriation', passage: `<p><b>Passage A</b></p>
<p>Museums in former colonial powers hold thousands of objects taken from other countries during periods of conquest. Requests to return these objects are often met with the argument that the museums preserve them better and make them available to a global audience. That argument confuses custody with ownership. A borrowed book does not become the borrower's because it is kept on a clean shelf. Where an object was taken by force or under clear duress, the default should be return, and the burden should fall on the museum to show why it should keep what it never fairly acquired.</p>
<p><b>Passage B</b></p>
<p>Calls to return museum objects to their countries of origin rest on a simple picture: an object was taken from a people, and justice requires giving it back. Real cases are rarely so simple. Many objects changed hands several times, sometimes through sales that were legal at the time; the modern state that requests an object may not represent the community that made it; and some communities of origin have asked museums to keep objects they cannot yet house safely. None of this means that museums should keep everything. It means that each claim must be judged on its own history, by a process both sides trust, rather than settled by a general rule.</p>` },
    ...Object.fromEntries(extra.map((x) => [x.group, x.passage])),
  },
  items: [
    it('lsat-rcc-001', 3, 'disagreement', 'The authors of the two passages would be most likely to disagree about whether',
      ['there should be a general presumption in favour of returning objects taken by force', 'some museum objects were taken during conquest', 'museums sometimes preserve objects well', 'some objects should be returned to their countries of origin', 'the history of an object matters at all'],
      '<p>Passage A wants a default of return, with the burden on museums. Passage B rejects any general rule in favour of case-by-case judgment. Both accept that some objects should go back ("None of this means that museums should keep everything").</p>', 'Choosing a point both authors accept.'),
    it('lsat-rcc-002', 4, 'agreement', 'Both passages express which one of the following views?',
      ['Museums should not simply keep every object whose return is requested.', 'Every object taken during colonial periods should be returned at once.', 'Good preservation gives a museum the right to keep an object.', 'Modern states always represent the communities that made the objects.', 'Sales of objects were always illegal.'],
      '<p>Passage A puts the burden on museums to justify keeping objects; Passage B says "None of this means that museums should keep everything". So both reject keeping everything by default.</p>'),
    it('lsat-rcc-003', 4, 'relationship', 'Which one of the following best describes how Passage B relates to the argument in Passage A?',
      ['Passage B raises complications that count against settling claims by a general rule such as the one Passage A proposes.', 'Passage B gives further evidence for the default that Passage A proposes.', 'Passage B argues that the analogy in Passage A is accurate.', 'Passage B rejects the idea that any object was taken unfairly.', 'Passage B restates Passage A\'s conclusion in different words.'],
      '<p>Passage B lists complications (several owners, legal sales, states versus communities, communities asking museums to keep objects) and concludes that claims need case-by-case judgment, which works against a general default.</p>'),
    it('lsat-rcc-004', 5, 'analogy', 'The author of Passage A uses the example of a borrowed book primarily to',
      ['illustrate the claim that keeping something well does not make it yours', 'show that museums are like libraries', 'argue that museums should lend objects to other museums', 'suggest that colonial powers paid for most objects', 'show that preservation is unimportant'],
      '<p>The book example follows "That argument confuses custody with ownership" and illustrates it: good care (a clean shelf) does not transfer ownership.</p>'),
    ...extra.flatMap((x) => x.items),
  ],
};
