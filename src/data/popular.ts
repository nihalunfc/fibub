// What people look for most, and the 20 categories they look under (nihal, 2026-12-30). The home page
// (src/home/v3) and the search suggestions (src/lib/searchdata.ts, src/scripts/find.ts) read from here.
// The build fails on a tool id that is not live (src/lib/categories.ts).
import type { IconName } from '../lib/icons';

/**
 * The 20 most needed everyday tools. fibub's own counts are still small and lean to niche science tools, so
 * the order comes from how often people search for the job each month, not from our counter.
 * `term`, `volume`, `where`: the search and its monthly volume as published by `source`, read on POPULAR_CHECKED.
 * Volumes for one country are not worldwide totals, so the order is a guide, not an exact ranking.
 */
export const POPULAR_CHECKED = '2026-12-30';
export type Popular = { id: string; label: string; term: string; volume: number; where: 'World' | 'India' | 'USA'; source: string };
export const POPULAR: Popular[] = [
  { id: 'internet-speed-test', label: 'Internet speed test', term: 'speed test', volume: 49_574_000, where: 'World', source: 'https://ahrefs.com/blog/top-google-searches/' },
  { id: 'scientific-calculator', label: 'Calculator', term: 'calculator', volume: 34_333_000, where: 'World', source: 'https://ahrefs.com/blog/top-google-searches/' },
  { id: 'ai-background-remover', label: 'Remove background', term: 'remove bg', volume: 5_800_000, where: 'India', source: 'https://ahrefstop.com/websites/remove.bg' },
  { id: 'file-converter', label: 'JPG to PDF', term: 'jpg to pdf', volume: 4_800_000, where: 'India', source: 'https://ahrefstop.com/websites/iLovePDF.com' },
  { id: 'password-generator', label: 'Password generator', term: 'password generator', volume: 2_740_000, where: 'USA', source: 'https://www.semrush.com/website/passwordsgenerator.net/overview/' },
  { id: 'merge-documents', label: 'Merge PDF', term: 'merge pdf', volume: 1_700_000, where: 'India', source: 'https://ahrefstop.com/websites/pdf24.org' },
  { id: 'compress-file', label: 'Compress PDF', term: 'compress pdf', volume: 1_600_000, where: 'India', source: 'https://ahrefstop.com/websites/pdf24.org' },
  { id: 'unit-converter', label: 'Unit converter', term: 'cm to inches', volume: 1_200_000, where: 'USA', source: 'https://ahrefstop.com/websites/rapidtables.com' },
  { id: 'currency-converter', label: 'Currency converter', term: 'yen to usd', volume: 866_000, where: 'USA', source: 'https://ahrefstop.com/websites/xe.com' },
  { id: 'word-counter', label: 'Word counter', term: 'word counter', volume: 792_000, where: 'USA', source: 'https://ahrefstop.com/websites/wordcounter.net' },
  { id: 'image-resizer', label: 'Resize image', term: 'resize image', volume: 719_000, where: 'India', source: 'https://ahrefstop.com/websites/iloveimg.com' },
  { id: 'emi-calculator', label: 'Loan calculator', term: 'loan calculator', volume: 616_000, where: 'USA', source: 'https://ahrefstop.com/websites/calculator.net' },
  { id: 'qr-code-generator', label: 'QR code generator', term: 'qr code generator', volume: 538_000, where: 'USA', source: 'https://ahrefstop.com/websites/qr-code-generator.com' },
  { id: 'percentage-calculator', label: 'Percentage calculator', term: 'percentage calculator', volume: 468_000, where: 'USA', source: 'https://ahrefstop.com/websites/percentagecalculator.net' },
  { id: 'weighted-grade-calculator', label: 'Grade calculator', term: 'grade calculator', volume: 448_000, where: 'USA', source: 'https://ahrefstop.com/websites/calculator.net' },
  { id: 'organise-pdf', label: 'Split PDF', term: 'split pdf', volume: 336_000, where: 'India', source: 'https://ahrefstop.com/websites/pdf24.org' },
  { id: 'audio-converter', label: 'MP3 converter', term: 'mp3 converter', volume: 172_000, where: 'USA', source: 'https://ahrefstop.com/websites/freeconvert.com' },
  { id: 'ocr', label: 'Image to text', term: 'image to text', volume: 160_000, where: 'India', source: 'https://ahrefstop.com/websites/imagetotext.info' },
  { id: 'extract-audio', label: 'MP4 to MP3', term: 'mp4 to mp3', volume: 145_000, where: 'USA', source: 'https://ahrefstop.com/websites/freeconvert.com' },
  { id: 'calorie-calculator', label: 'Calorie calculator', term: 'calorie deficit calculator', volume: 123_000, where: 'USA', source: 'https://ahrefstop.com/websites/omnicalculator.com' },
];

/**
 * The categories on the home page. `href` is the page the category opens: an existing subject page where one
 * covers it, or its own page at /tools/<id>/ when `sections` or `extra` gather tools from several places.
 * `extra` on a category with an href adds "More ... tools" to that subject page (PDF jobs that sit elsewhere).
 * `top`: the four jobs shown under its name. `words`: what people type for it, for search suggestions.
 */
export type Category = { id: string; name: string; icon: IconName; blurb: string; href?: string; sections?: string[]; extra?: string[]; top: [label: string, id: string][]; words: string[] };
export const CATEGORIES: Category[] = [
  { id: 'pdf', name: 'PDF tools', icon: 'file', href: '/documents/pdf/', blurb: 'Merge, split, compress, sign and fill PDFs.', words: ['pdf', 'pdfs'],
    extra: ['compress-file', 'file-converter', 'scan-to-pdf', 'extract-pdf-images', 'redact-pdf', 'markdown-to-pdf', 'ocr', 'compare-documents'],
    top: [['Merge PDF', 'merge-documents'], ['Compress PDF', 'compress-file'], ['Split PDF', 'organise-pdf'], ['Sign PDF', 'sign-pdf']] },
  { id: 'image', name: 'Image tools', icon: 'image', blurb: 'Resize, crop, convert, retouch and cut out photos and pictures.', words: ['image', 'photo', 'picture', 'jpg', 'jpeg', 'png', 'webp', 'heic'],
    sections: ['images-scans', 'images-icons', 'ai-photo', 'creator-images'], extra: ['compress-file', 'favicon-maker', 'image-colour-picker', 'photo-palette', 'blur-faces'],
    top: [['Remove background', 'ai-background-remover'], ['Resize image', 'image-resizer'], ['HEIC to JPG', 'heic-to-jpg'], ['Passport photo', 'passport-photo']] },
  { id: 'video', name: 'Video tools', icon: 'play', blurb: 'Trim, compress, convert, caption and record video.', words: ['video', 'mp4', 'mov', 'reel', 'reels', 'shorts', 'gif'],
    sections: ['short-video'], extra: ['video-compressor', 'video-converter', 'video-trimmer', 'video-joiner', 'video-to-gif', 'gif-to-mp4', 'mute-video', 'rotate-video', 'crop-video', 'video-speed', 'add-audio-to-video', 'extract-audio', 'frame-grabber', 'screen-recorder', 'subtitle-fixer', 'video-info', 'video-file-size', 'video-background-remover', 'blur-faces-video', 'teleprompter'],
    top: [['Compress video', 'video-compressor'], ['Trim video', 'video-trimmer'], ['Video to GIF', 'video-to-gif'], ['Screen recorder', 'screen-recorder']] },
  { id: 'audio', name: 'Audio tools', icon: 'wave', blurb: 'Convert, cut, record, clean up and tune sound.', words: ['audio', 'mp3', 'wav', 'm4a', 'sound', 'music', 'voice', 'song'],
    sections: ['production', 'dj-library'], extra: ['audio-converter', 'audio-trimmer', 'audio-joiner', 'extract-audio', 'voice-recorder', 'speech-to-text', 'read-aloud', 'audio-speed', 'pitch-shifter', 'loudness-normaliser', 'studio-voice', 'voice-changer', 'ai-noise-removal', 'instrument-tuner', 'metronome', 'tone-generator', 'noise-generator', 'virtual-piano', 'mic-test', 'speaker-test', 'mp3-to-ulaw', 'wav-to-ulaw', 'ulaw-to-wav', 'bpm-shifter', 'sound-effects-pad'],
    top: [['MP3 converter', 'audio-converter'], ['Cut audio', 'audio-trimmer'], ['MP4 to MP3', 'extract-audio'], ['Voice recorder', 'voice-recorder']] },
  { id: 'csv', name: 'CSV and Excel', icon: 'table', blurb: 'Open, clean, merge, compare and chart spreadsheets and CSV files.', words: ['csv', 'excel', 'xlsx', 'spreadsheet', 'sheet', 'table', 'data'],
    sections: ['spreadsheets'], extra: ['excel-viewer', 'merge-csv', 'data-cleaner', 'statement-to-csv', 'pivot-table', 'spreadsheet-compare', 'csv-profiler', 'table-converter', 'markdown-table-maker', 'list-converter', 'file-converter', 'plot-maker', 'sql-playground', 'kpi-dashboard'],
    top: [['Merge CSV', 'merge-csv'], ['Open Excel', 'excel-viewer'], ['Clean data', 'data-cleaner'], ['CSV to SQL', 'csv-to-sql']] },
  { id: 'convert', name: 'Convert and compress', icon: 'convert', href: '/documents/convert/', blurb: 'Change formats and shrink files.', words: ['convert', 'converter', 'compress', 'zip', 'file'],
    top: [['File converter', 'file-converter'], ['File compressor', 'compress-file'], ['ZIP maker', 'zip-maker'], ['Scan to PDF', 'scan-to-pdf']] },
  { id: 'documents', name: 'Documents and templates', icon: 'pencil', href: '/documents/writing/', blurb: 'Invoices, letters, certificates and more.', words: ['document', 'template', 'invoice', 'letter', 'form', 'certificate'],
    top: [['Invoice maker', 'invoice-maker'], ['Letter builder', 'letter-builder'], ['Certificate maker', 'certificate-maker'], ['Citation generator', 'citation-generator']] },
  { id: 'text', name: 'Text tools', icon: 'text', href: '/documents/writing/#text-tools', blurb: 'Count, clean and change text.', words: ['text', 'word', 'words', 'letters', 'characters'],
    top: [['Word counter', 'word-counter'], ['Case converter', 'case-converter'], ['Text cleaner', 'text-cleaner'], ['Find and replace', 'find-replace']] },
  { id: 'jobs', name: 'Resume and jobs', icon: 'resume', href: '/documents/career/', blurb: 'Resumes, cover letters and applications.', words: ['resume', 'cv', 'job', 'jobs', 'career', 'cover'],
    top: [['Resume builder', 'resume-builder'], ['ATS checker', 'ats-resume-checker'], ['Cover letter', 'cover-letter'], ['GPA converter', 'gpa-converter']] },
  { id: 'calculators', name: 'Calculators and maths', icon: 'calculator', href: '/everyday/study/#maths-calcs', blurb: 'Percentages, fractions, grades and more.', words: ['calculator', 'calc', 'maths', 'math', 'grade', 'grades'],
    top: [['Scientific', 'scientific-calculator'], ['Percentage', 'percentage-calculator'], ['Fractions', 'fraction-calculator'], ['Grades', 'weighted-grade-calculator']] },
  { id: 'loans', name: 'Loans and mortgages', icon: 'bank', href: '/money/borrowing/', blurb: 'Payments, interest and paying off debt.', words: ['loan', 'loans', 'mortgage', 'emi', 'debt', 'interest', 'credit'],
    top: [['Loan payment', 'emi-calculator'], ['Mortgage', 'mortgage-calculator'], ['Pay off faster', 'loan-payoff-planner'], ['Credit card', 'credit-card-payoff']] },
  { id: 'tax', name: 'Tax and salary', icon: 'percent', href: '/money/tax/', blurb: 'Income tax and take-home pay.', words: ['tax', 'salary', 'pay', 'paycheck', 'wage', 'income'],
    top: [['US paycheck', 'us-paycheck'], ['India tax', 'india-income-tax'], ['Canada tax', 'canada-income-tax'], ['UK tax', 'uk-income-tax']] },
  { id: 'budget', name: 'Budget and bills', icon: 'wallet', href: '/money/everyday-money/', blurb: 'Budgets, bills, prices and currency.', words: ['budget', 'bill', 'bills', 'money', 'currency', 'expense', 'tip', 'discount'],
    top: [['Currency', 'currency-converter'], ['Budget', 'budget-calculator'], ['Split a bill', 'bill-splitter'], ['Discount', 'discount-calculator']] },
  { id: 'developer', name: 'Developer tools', icon: 'code', href: '/everyday/developer/', blurb: 'Format, encode and check code and data.', words: ['developer', 'code', 'json', 'base64', 'regex', 'sql', 'css', 'html', 'colour', 'color'],
    top: [['JSON formatter', 'json-formatter'], ['Base64', 'base64-converter'], ['Regex tester', 'regex-tester'], ['UUID generator', 'uuid-generator']] },
  { id: 'security', name: 'Passwords and security', icon: 'lock', href: '/everyday/security/', blurb: 'Strong passwords and locked files.', words: ['password', 'passwords', 'security', 'encrypt', 'encryption', 'secure'],
    top: [['Password generator', 'password-generator'], ['Strength check', 'password-strength'], ['Lock a file', 'file-encryption'], ['Lock a PDF', 'password-protect-pdf']] },
  { id: 'planning', name: 'QR codes, time and lists', icon: 'qr', href: '/everyday/planning/', blurb: 'QR codes, timers, planners and random picks.', words: ['qr', 'code', 'time', 'timer', 'planner', 'list', 'random', 'clock', 'schedule'],
    top: [['QR code', 'qr-code-generator'], ['Weekly planner', 'planner'], ['Time zones', 'time-zone-planner'], ['Spin the wheel', 'spin-the-wheel']] },
  { id: 'fitness', name: 'Health and fitness', icon: 'heart', href: '/everyday/fitness/', blurb: 'Calories, sleep, running and pregnancy.', words: ['health', 'fitness', 'calorie', 'calories', 'sleep', 'pregnancy', 'running', 'body', 'baby'],
    top: [['Calories', 'calorie-calculator'], ['Sleep times', 'sleep-calculator'], ['Due date', 'due-date-calculator'], ['Running pace', 'pace-calculator']] },
  { id: 'devices', name: 'Speed and device tests', icon: 'phone', href: '/everyday/devices/', blurb: 'Test your internet, camera, mic and screen.', words: ['test', 'speed', 'internet', 'wifi', 'device', 'mic', 'camera', 'webcam', 'keyboard', 'screen'],
    extra: ['internet-speed-test', 'wifi-spot-finder', 'typing-test'],
    top: [['Internet speed', 'internet-speed-test'], ['Webcam test', 'webcam-test'], ['Mic test', 'mic-test'], ['Keyboard test', 'keyboard-test']] },
  { id: 'vehicles', name: 'Cars and fuel', icon: 'car', href: '/vehicles/', blurb: 'Buying, fuel, tyres and running costs.', words: ['car', 'cars', 'vehicle', 'fuel', 'petrol', 'gas', 'tyre', 'tire', 'bike', 'ev'],
    top: [['Fuel cost', 'fuel-cost'], ['Car loan', 'car-loan'], ['Tyre size', 'tyre-size'], ['VIN check', 'vin-check']] },
  { id: 'home', name: 'Home and DIY', icon: 'home', href: '/everyday/home-diy/', blurb: 'Paint, tiles, concrete, heating and garden.', words: ['home', 'house', 'diy', 'paint', 'tile', 'concrete', 'garden', 'floor', 'wall'],
    top: [['Paint', 'paint-calculator'], ['Tiles', 'tile-calculator'], ['Concrete', 'concrete-calculator'], ['AC size', 'ac-size-calculator']] },
];

/**
 * What people type, and the tool that does it, most wanted first within a subject. Typing "pdf" suggests the
 * phrases that hold it, and a phrase finds its tool even when the tool's own name has other words
 * ("merge pdf" finds Merge Documents). Only list a phrase the tool really does.
 */
export const SEARCHES: [phrase: string, id: string][] = [
  ['jpg to pdf', 'file-converter'], ['merge pdf', 'merge-documents'], ['compress pdf', 'compress-file'], ['split pdf', 'organise-pdf'], ['pdf to jpg', 'file-converter'], ['sign pdf', 'sign-pdf'], ['fill pdf form', 'fill-pdf'],
  ['image to pdf', 'file-converter'], ['pdf to text', 'file-converter'], ['rotate pdf', 'organise-pdf'], ['delete pdf pages', 'organise-pdf'], ['edit pdf pages', 'organise-pdf'], ['add text to pdf', 'fill-pdf'], ['combine pdf', 'merge-documents'], ['password protect pdf', 'password-protect-pdf'], ['redact pdf', 'redact-pdf'], ['crop pdf', 'pdf-crop'], ['scan to pdf', 'scan-to-pdf'], ['add page numbers to pdf', 'page-numbers'], ['watermark pdf', 'watermark-pdf'], ['extract images from pdf', 'extract-pdf-images'],
  ['remove background', 'ai-background-remover'], ['resize image', 'image-resizer'], ['compress image', 'compress-file'], ['crop image', 'image-resizer'], ['heic to jpg', 'heic-to-jpg'], ['png to jpg', 'image-resizer'], ['webp to jpg', 'image-resizer'], ['image to text', 'ocr'], ['passport photo', 'passport-photo'], ['upscale image', 'photo-upscaler'], ['blur faces', 'blur-faces'], ['remove object from photo', 'object-eraser'], ['photo collage', 'collage-maker'], ['meme maker', 'meme-maker'], ['png to svg', 'image-to-svg'], ['svg to png', 'svg-to-png'], ['favicon', 'favicon-maker'],
  ['compress video', 'video-compressor'], ['trim video', 'video-trimmer'], ['cut mp4', 'video-trimmer'], ['video to gif', 'video-to-gif'], ['mp4 to mp3', 'extract-audio'], ['video to mp3', 'extract-audio'], ['screen recorder', 'screen-recorder'], ['merge videos', 'video-joiner'], ['mov to mp4', 'video-converter'], ['crop video', 'crop-video'], ['add captions to video', 'auto-captions'], ['remove sound from video', 'mute-video'],
  ['mp3 converter', 'audio-converter'], ['cut mp3', 'audio-trimmer'], ['wav to mp3', 'audio-converter'], ['m4a to mp3', 'audio-converter'], ['voice recorder', 'voice-recorder'], ['speech to text', 'speech-to-text'], ['text to speech', 'read-aloud'], ['remove noise from audio', 'ai-noise-removal'], ['vocal remover', 'stem-splitter'], ['guitar tuner', 'instrument-tuner'], ['bpm finder', 'bpm-key-finder'],
  ['excel to csv', 'file-converter'], ['merge csv', 'merge-csv'], ['open excel file', 'excel-viewer'], ['clean csv', 'data-cleaner'], ['compare excel files', 'spreadsheet-compare'], ['pivot table', 'pivot-table'], ['csv to sql', 'csv-to-sql'], ['csv to json', 'file-converter'], ['json to csv', 'file-converter'], ['bank statement to csv', 'statement-to-csv'],
  ['speed test', 'internet-speed-test'], ['wifi speed test', 'internet-speed-test'], ['typing speed test', 'typing-test'], ['mic test', 'mic-test'], ['webcam test', 'webcam-test'], ['keyboard test', 'keyboard-test'],
  ['calculator', 'scientific-calculator'], ['percentage calculator', 'percentage-calculator'], ['age calculator', 'date-calculator'], ['loan calculator', 'emi-calculator'], ['mortgage calculator', 'mortgage-calculator'], ['grade calculator', 'weighted-grade-calculator'], ['gpa calculator', 'gpa-calculator'], ['calorie calculator', 'calorie-calculator'], ['compound interest calculator', 'compound-interest'], ['tip calculator', 'tip-calculator'], ['split a bill', 'bill-splitter'], ['paycheck calculator', 'us-paycheck'], ['sip calculator', 'sip-calculator'], ['fraction calculator', 'fraction-calculator'], ['gst calculator', 'gst-calculator-india'], ['bmr calculator', 'calorie-calculator'], ['days between dates', 'date-calculator'],
  ['currency converter', 'currency-converter'], ['unit converter', 'unit-converter'], ['cm to inches', 'unit-converter'], ['kg to lbs', 'unit-converter'], ['cups to grams', 'cups-to-grams'],
  ['qr code generator', 'qr-code-generator'], ['scan qr code', 'qr-code-reader'], ['barcode generator', 'barcode-generator'], ['password generator', 'password-generator'], ['random number generator', 'random-number-generator'], ['dice roller', 'dice-roller'], ['spin the wheel', 'spin-the-wheel'], ['world clock', 'world-clock'], ['timer', 'timer-alarm'],
  ['word counter', 'word-counter'], ['character counter', 'word-counter'], ['uppercase to lowercase', 'case-converter'], ['invoice', 'invoice-maker'], ['resume builder', 'resume-builder'], ['cv maker', 'resume-builder'], ['resume checker', 'ats-resume-checker'], ['cover letter', 'cover-letter'], ['citation generator', 'citation-generator'], ['notepad', 'online-notepad'],
  ['json formatter', 'json-formatter'], ['base64 decode', 'base64-converter'], ['colour picker', 'image-colour-picker'], ['uuid generator', 'uuid-generator'], ['regex tester', 'regex-tester'], ['zip files', 'zip-maker'],
];
