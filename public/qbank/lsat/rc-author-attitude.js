// LSAT · Reading Comprehension · author's attitude and tone. Original passage written for fibub.
import { place } from './_util.js';
import aa_microfinance from './_rc/aa-microfinance.js';
import aa_jazz_recordings from './_rc/aa-jazz-recordings.js';
import aa_de_extinction from './_rc/aa-de-extinction.js';
import aa_open_plan_offices from './_rc/aa-open-plan-offices.js';
import aa_photo_archives from './_rc/aa-photo-archives.js';
import aa_student_samples from './_rc/aa-student-samples.js';
import aa_bird_counts from './_rc/aa-bird-counts.js';
import aa_congestion_charging from './_rc/aa-congestion-charging.js';
import aa_brutalist_buildings from './_rc/aa-brutalist-buildings.js';
import aa_tidal_lagoons from './_rc/aa-tidal-lagoons.js';
import aa_silent_film_scores from './_rc/aa-silent-film-scores.js';
import aa_tulip_mania from './_rc/aa-tulip-mania.js';
import aa_polygraph from './_rc/aa-polygraph.js';
import aa_wood_firing from './_rc/aa-wood-firing.js';
import aa_ancestry_tests from './_rc/aa-ancestry-tests.js';
import aa_legal_fictions from './_rc/aa-legal-fictions.js';
import aa_hot_hand from './_rc/aa-hot-hand.js';
import aa_graphic_novels from './_rc/aa-graphic-novels.js';
import aa_marginalia from './_rc/aa-marginalia.js';
import aa_league_tables from './_rc/aa-league-tables.js';
import aa_reenactment from './_rc/aa-reenactment.js';
import aa_time_use_diaries from './_rc/aa-time-use-diaries.js';
import aa_queues from './_rc/aa-queues.js';
import aa_standards_of_proof from './_rc/aa-standards-of-proof.js';
import aa_rising_test_scores from './_rc/aa-rising-test-scores.js';
import aa_unfinished_manuscripts from './_rc/aa-unfinished-manuscripts.js';
import aa_sunset_clauses from './_rc/aa-sunset-clauses.js';
import aa_hawthorne_effect from './_rc/aa-hawthorne-effect.js';
import aa_delayed_gratification from './_rc/aa-delayed-gratification.js';
import aa_hearsay_rule from './_rc/aa-hearsay-rule.js';
import aa_ten_thousand_hours from './_rc/aa-ten-thousand-hours.js';
import aa_early_instruments from './_rc/aa-early-instruments.js';
import aa_rule_of_lenity from './_rc/aa-rule-of-lenity.js';
import aa_hedonic_adaptation from './_rc/aa-hedonic-adaptation.js';
import aa_cover_versions from './_rc/aa-cover-versions.js';
import aa_audiobooks from './_rc/aa-audiobooks.js';
import aa_prediction_markets from './_rc/aa-prediction-markets.js';
import aa_copyright_term from './_rc/aa-copyright-term.js';
import aa_participatory_budgeting from './_rc/aa-participatory-budgeting.js';
import aa_historical_fiction from './_rc/aa-historical-fiction.js';
import aa_crowdfunding from './_rc/aa-crowdfunding.js';
import aa_subtitles_and_dubbing from './_rc/aa-subtitles-and-dubbing.js';
import aa_school_uniforms from './_rc/aa-school-uniforms.js';
import aa_concrete_poetry from './_rc/aa-concrete-poetry.js';
import aa_handwriting from './_rc/aa-handwriting.js';
import aa_superfoods from './_rc/aa-superfoods.js';
import aa_statute_of_frauds from './_rc/aa-statute-of-frauds.js';
import aa_rain_forecasts from './_rc/aa-rain-forecasts.js';
import aa_pen_names from './_rc/aa-pen-names.js';
import aa_sea_level_records from './_rc/aa-sea-level-records.js';
import aa_painted_statues from './_rc/aa-painted-statues.js';
import aa_antarctic_meteorites from './_rc/aa-antarctic-meteorites.js';
import aa_microplastics from './_rc/aa-microplastics.js';
import aa_ancient_board_games from './_rc/aa-ancient-board-games.js';
import aa_daylight_saving from './_rc/aa-daylight-saving.js';
import aa_book_prizes from './_rc/aa-book-prizes.js';
import aa_architecture_competitions from './_rc/aa-architecture-competitions.js';
import aa_citizen_assemblies from './_rc/aa-citizen-assemblies.js';
import aa_personal_essay from './_rc/aa-personal-essay.js';
import aa_voluntourism from './_rc/aa-voluntourism.js';
import aa_street_names from './_rc/aa-street-names.js';
import aa_damage_caps from './_rc/aa-damage-caps.js';
import aa_public_murals from './_rc/aa-public-murals.js';
import aa_rent_control from './_rc/aa-rent-control.js';
import aa_epistolary_novels from './_rc/aa-epistolary-novels.js';
import aa_open_encyclopaedias from './_rc/aa-open-encyclopaedias.js';
import aa_typewriter_prose from './_rc/aa-typewriter-prose.js';
import aa_saharan_dust from './_rc/aa-saharan-dust.js';
import aa_unbuilt_architecture from './_rc/aa-unbuilt-architecture.js';
import aa_wellbeing_indices from './_rc/aa-wellbeing-indices.js';
import aa_unreliable_narrators from './_rc/aa-unreliable-narrators.js';
import aa_social_loafing from './_rc/aa-social-loafing.js';
import aa_non_finito from './_rc/aa-non-finito.js';
import aa_sunk_costs from './_rc/aa-sunk-costs.js';
import aa_ghostwriting from './_rc/aa-ghostwriting.js';
import aa_neighbourhood_watch from './_rc/aa-neighbourhood-watch.js';
const extra = [aa_microfinance, aa_jazz_recordings, aa_de_extinction, aa_open_plan_offices, aa_photo_archives, aa_student_samples, aa_bird_counts, aa_congestion_charging, aa_brutalist_buildings, aa_tidal_lagoons, aa_silent_film_scores, aa_tulip_mania, aa_polygraph, aa_wood_firing, aa_ancestry_tests, aa_legal_fictions, aa_hot_hand, aa_graphic_novels, aa_marginalia, aa_league_tables, aa_reenactment, aa_time_use_diaries, aa_queues, aa_standards_of_proof, aa_rising_test_scores, aa_unfinished_manuscripts, aa_sunset_clauses, aa_hawthorne_effect, aa_delayed_gratification, aa_hearsay_rule, aa_ten_thousand_hours, aa_early_instruments, aa_rule_of_lenity, aa_hedonic_adaptation, aa_cover_versions, aa_audiobooks, aa_prediction_markets, aa_copyright_term, aa_participatory_budgeting, aa_historical_fiction, aa_crowdfunding, aa_subtitles_and_dubbing, aa_school_uniforms, aa_concrete_poetry, aa_handwriting, aa_superfoods, aa_statute_of_frauds, aa_rain_forecasts, aa_pen_names, aa_sea_level_records, aa_painted_statues, aa_antarctic_meteorites, aa_microplastics, aa_ancient_board_games, aa_daylight_saving, aa_book_prizes, aa_architecture_competitions, aa_citizen_assemblies, aa_personal_essay, aa_voluntourism, aa_street_names, aa_damage_caps, aa_public_murals, aa_rent_control, aa_epistolary_novels, aa_open_encyclopaedias, aa_typewriter_prose, aa_saharan_dust, aa_unbuilt_architecture, aa_wellbeing_indices, aa_unreliable_narrators, aa_social_loafing, aa_non_finito, aa_sunk_costs, aa_ghostwriting, aa_neighbourhood_watch]; // more original passages, one per file in _rc/
const F = { section: 'rc', qtype: 'rc' };
const it = (id, level, sub, q, options, sol, trap) => place({ id, type: 'mcq', marks: 1, level, exams: ['lsat'], sub, facets: F, format: 'passage', group: 'p1', q: `<p>${q}</p>`, options, answer: 0, sol, trap });
export default {
  topic: 'rc-author-attitude',
  groups: {
    p1: { title: 'Passage: a reconsideration of the "self-taught" painter', passage: `<p>Art historians have long described the nineteenth-century landscape painter Teodora Vass as self-taught, a label that has done much to shape her reputation. Vass, the story goes, learned to paint alone in a remote mountain village, and the strange flatness of her skies and the absence of conventional perspective in her valleys are the marks of a gifted outsider who never absorbed the rules of the academy.</p>
<p>This account is not exactly false, but it is badly incomplete. Letters recently found in a regional archive show that Vass spent two winters in the capital copying paintings in the national gallery, and that she corresponded for a decade with a teacher at the academy who sent her prints and detailed criticism. Her "outsider" flatness, seen in this light, looks less like ignorance than choice. Several of her letters discuss Japanese woodblock prints, then newly fashionable among academy painters, and praise exactly the qualities critics later treated as her limitations.</p>
<p>None of this diminishes Vass's achievement; if anything, it enlarges it. A painter who breaks rules she has never learned shows talent, but a painter who learns the rules and then sets them aside for a purpose shows judgment. The self-taught label, for all its romance, has made Vass seem a happy accident rather than an artist making deliberate decisions. It is time historians described her as what the letters show she was: a well-informed painter who knew the conventions of her day and chose, with care, which of them to keep.</p>` },
    ...Object.fromEntries(extra.map((x) => [x.group, x.passage])),
  },
  items: [
    it('lsat-raa-001', 3, 'attitude to a view', 'The author\'s attitude toward the description of Vass as "self-taught" is best described as',
      ['critical of it as misleadingly incomplete, though not entirely false', 'fully supportive of it', 'indifferent to whether it is accurate', 'convinced that it was invented deliberately to harm Vass', 'uncertain whether the letters bear on it'],
      '<p>The author says the account "is not exactly false, but it is badly incomplete". That is criticism with a concession. Nothing suggests the label was made up to harm her.</p>'),
    it('lsat-raa-002', 4, 'attitude to the subject', 'The author\'s attitude toward Vass\'s work can most accurately be described as',
      ['admiring, with the view that the new evidence makes her achievement greater', 'disappointed that she was not truly self-taught', 'neutral, avoiding any judgment of her painting', 'sceptical that her paintings have any lasting value', 'amused by the flatness of her skies'],
      '<p>"None of this diminishes Vass\'s achievement; if anything, it enlarges it." The author admires her and thinks the letters raise her standing.</p>'),
    it('lsat-raa-003', 4, 'meaning of a phrase', 'In the third paragraph, the author contrasts "talent" with "judgment" primarily in order to',
      ['explain why deliberate rule-breaking deserves more credit than rule-breaking from ignorance', 'argue that talent cannot be taught', 'suggest that academy painters lacked talent', 'show that Vass never broke any rules', 'claim that judgment is a form of talent'],
      '<p>The contrast supports the claim that the letters "enlarge" Vass\'s achievement: a painter who knows the rules and sets them aside for a purpose shows something more than one who never learned them.</p>'),
    it('lsat-raa-004', 5, 'strengthen the author', 'Which one of the following, if true, would most strengthen the author\'s view of Vass?',
      ['An early painting by Vass, made before her winters in the capital, uses conventional perspective that her later paintings abandon.', 'Many other nineteenth-century painters were self-taught.', 'Vass\'s letters were written in an unusual dialect.', 'Japanese woodblock prints were difficult to obtain in the mountains.', 'Some critics still praise the flatness of Vass\'s skies.'],
      '<p>If Vass once painted conventional perspective and later dropped it, her flatness was a choice, not a lack of skill, exactly the author\'s claim. The other facts do not bear on whether her style was deliberate.</p>'),
    ...extra.flatMap((x) => x.items),
  ],
};
