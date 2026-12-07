// MIME types by file extension. Source: IANA media types registry (iana.org/assignments/media-types), plus common
// types browsers and servers use that are not registered (marked in the note). Checked 2026-12-07.
// Each row: extension | media type | what the file is.
const RAW = `
html|text/html|Web page
htm|text/html|Web page
css|text/css|Style sheet
js|text/javascript|JavaScript code
mjs|text/javascript|JavaScript module
cjs|text/javascript|JavaScript (CommonJS) module
json|application/json|JSON data
jsonld|application/ld+json|JSON-LD linked data
map|application/json|Source map
webmanifest|application/manifest+json|Web app manifest
xml|application/xml|XML data
xsl|application/xslt+xml|XSL style sheet
xslt|application/xslt+xml|XSLT transform
xhtml|application/xhtml+xml|XHTML page
rss|application/rss+xml|RSS feed
atom|application/atom+xml|Atom feed
txt|text/plain|Plain text
text|text/plain|Plain text
log|text/plain|Log file
conf|text/plain|Config file
ini|text/plain|Settings file
md|text/markdown|Markdown text
markdown|text/markdown|Markdown text
csv|text/csv|Comma-separated table
tsv|text/tab-separated-values|Tab-separated table
ics|text/calendar|Calendar event
ical|text/calendar|Calendar event
vcf|text/vcard|Contact card
vcard|text/vcard|Contact card
rtf|application/rtf|Rich text document
yaml|application/yaml|YAML data
yml|application/yaml|YAML data
toml|application/toml|TOML settings
sql|application/sql|SQL script
graphql|application/graphql|GraphQL query
wasm|application/wasm|WebAssembly module
sh|application/x-sh|Shell script
bash|application/x-sh|Shell script
py|text/x-python|Python code
java|text/x-java-source|Java code
c|text/x-c|C code
h|text/x-c|C header
cpp|text/x-c++src|C++ code
cs|text/x-csharp|C# code
go|text/x-go|Go code
rs|text/rust|Rust code
rb|text/x-ruby|Ruby code
php|application/x-httpd-php|PHP script
pl|text/x-perl|Perl code
swift|text/x-swift|Swift code
kt|text/x-kotlin|Kotlin code
ts|video/mp2t|MPEG transport stream video (a TypeScript file also ends in .ts)
tsx|text/tsx|TypeScript JSX code
jsx|text/jsx|JavaScript JSX code
vue|text/x-vue|Vue component
svelte|text/x-svelte|Svelte component
astro|text/x-astro|Astro component
scss|text/x-scss|Sass style sheet
less|text/x-less|Less style sheet
diff|text/x-diff|Text differences
patch|text/x-diff|Patch file
tex|application/x-tex|LaTeX document
srt|application/x-subrip|Subtitles
vtt|text/vtt|Web video subtitles
png|image/png|PNG image
jpg|image/jpeg|JPEG photo
jpeg|image/jpeg|JPEG photo
jpe|image/jpeg|JPEG photo
gif|image/gif|GIF image
webp|image/webp|WebP image
avif|image/avif|AVIF image
heic|image/heic|HEIC photo (iPhone)
heif|image/heif|HEIF photo
bmp|image/bmp|Bitmap image
ico|image/vnd.microsoft.icon|Icon file
cur|image/x-icon|Cursor file
svg|image/svg+xml|SVG vector image
svgz|image/svg+xml|Compressed SVG image
tif|image/tiff|TIFF image
tiff|image/tiff|TIFF image
jxl|image/jxl|JPEG XL image
jp2|image/jp2|JPEG 2000 image
apng|image/apng|Animated PNG
psd|image/vnd.adobe.photoshop|Photoshop file
dng|image/x-adobe-dng|Raw photo (Adobe DNG)
cr2|image/x-canon-cr2|Raw photo (Canon)
nef|image/x-nikon-nef|Raw photo (Nikon)
arw|image/x-sony-arw|Raw photo (Sony)
dwg|image/vnd.dwg|AutoCAD drawing
dxf|image/vnd.dxf|CAD drawing exchange
exr|image/aces|OpenEXR image
mp3|audio/mpeg|MP3 audio
wav|audio/wav|WAV audio
wave|audio/wav|WAV audio
ogg|audio/ogg|Ogg audio
oga|audio/ogg|Ogg audio
opus|audio/opus|Opus audio
flac|audio/flac|FLAC audio
aac|audio/aac|AAC audio
m4a|audio/mp4|MP4 audio (iTunes)
weba|audio/webm|WebM audio
mid|audio/midi|MIDI music
midi|audio/midi|MIDI music
aif|audio/aiff|AIFF audio
aiff|audio/aiff|AIFF audio
amr|audio/amr|AMR voice audio
wma|audio/x-ms-wma|Windows Media audio
m3u|audio/x-mpegurl|Playlist
m3u8|application/vnd.apple.mpegurl|HLS streaming playlist
pls|audio/x-scpls|Playlist
mp4|video/mp4|MP4 video
m4v|video/mp4|MP4 video
webm|video/webm|WebM video
ogv|video/ogg|Ogg video
mov|video/quicktime|QuickTime video
avi|video/x-msvideo|AVI video
mkv|video/x-matroska|Matroska video
mpeg|video/mpeg|MPEG video
mpg|video/mpeg|MPEG video
3gp|video/3gpp|3GPP phone video
3g2|video/3gpp2|3GPP2 phone video
wmv|video/x-ms-wmv|Windows Media video
flv|video/x-flv|Flash video
m2ts|video/mp2t|Blu-ray video stream
pdf|application/pdf|PDF document
doc|application/msword|Word document (old)
docx|application/vnd.openxmlformats-officedocument.wordprocessingml.document|Word document
dot|application/msword|Word template (old)
dotx|application/vnd.openxmlformats-officedocument.wordprocessingml.template|Word template
docm|application/vnd.ms-word.document.macroEnabled.12|Word document with macros
xls|application/vnd.ms-excel|Excel workbook (old)
xlsx|application/vnd.openxmlformats-officedocument.spreadsheetml.sheet|Excel workbook
xlsm|application/vnd.ms-excel.sheet.macroEnabled.12|Excel workbook with macros
xlsb|application/vnd.ms-excel.sheet.binary.macroEnabled.12|Excel binary workbook
xlt|application/vnd.ms-excel|Excel template (old)
xltx|application/vnd.openxmlformats-officedocument.spreadsheetml.template|Excel template
ppt|application/vnd.ms-powerpoint|PowerPoint slides (old)
pptx|application/vnd.openxmlformats-officedocument.presentationml.presentation|PowerPoint slides
pps|application/vnd.ms-powerpoint|PowerPoint show (old)
ppsx|application/vnd.openxmlformats-officedocument.presentationml.slideshow|PowerPoint show
potx|application/vnd.openxmlformats-officedocument.presentationml.template|PowerPoint template
pptm|application/vnd.ms-powerpoint.presentation.macroEnabled.12|PowerPoint with macros
mdb|application/x-msaccess|Access database (old)
accdb|application/msaccess|Access database
pub|application/vnd.ms-publisher|Publisher document
vsd|application/vnd.visio|Visio drawing
vsdx|application/vnd.ms-visio.drawing|Visio drawing
one|application/onenote|OneNote notebook
msg|application/vnd.ms-outlook|Outlook message
eml|message/rfc822|Email message
mht|message/rfc822|Web page archive
mhtml|message/rfc822|Web page archive
odt|application/vnd.oasis.opendocument.text|OpenDocument text
ods|application/vnd.oasis.opendocument.spreadsheet|OpenDocument spreadsheet
odp|application/vnd.oasis.opendocument.presentation|OpenDocument slides
odg|application/vnd.oasis.opendocument.graphics|OpenDocument drawing
odf|application/vnd.oasis.opendocument.formula|OpenDocument formula
ott|application/vnd.oasis.opendocument.text-template|OpenDocument text template
pages|application/vnd.apple.pages|Apple Pages document
numbers|application/vnd.apple.numbers|Apple Numbers sheet
key|application/vnd.apple.keynote|Apple Keynote slides
epub|application/epub+zip|E-book
mobi|application/x-mobipocket-ebook|Kindle e-book (old)
azw3|application/vnd.amazon.ebook|Kindle e-book
djvu|image/vnd.djvu|DjVu scanned document
xps|application/vnd.ms-xpsdocument|XPS document
oxps|application/oxps|Open XPS document
ps|application/postscript|PostScript file
eps|application/postscript|Encapsulated PostScript
ai|application/postscript|Adobe Illustrator file
indd|application/x-indesign|InDesign document
zip|application/zip|ZIP archive
gz|application/gzip|Gzip archive
gzip|application/gzip|Gzip archive
tgz|application/gzip|Gzipped tar archive
tar|application/x-tar|Tar archive
bz2|application/x-bzip2|Bzip2 archive
xz|application/x-xz|XZ archive
zst|application/zstd|Zstandard archive
lz|application/x-lzip|Lzip archive
7z|application/x-7z-compressed|7-Zip archive
rar|application/vnd.rar|RAR archive
cab|application/vnd.ms-cab-compressed|Windows cabinet
arj|application/x-arj|ARJ archive
jar|application/java-archive|Java archive
war|application/java-archive|Java web archive
ear|application/java-archive|Java enterprise archive
iso|application/x-iso9660-image|Disc image
dmg|application/x-apple-diskimage|Mac disk image
img|application/octet-stream|Disk image
bin|application/octet-stream|Binary data
exe|application/vnd.microsoft.portable-executable|Windows program
dll|application/vnd.microsoft.portable-executable|Windows library
msi|application/x-msi|Windows installer
apk|application/vnd.android.package-archive|Android app
aab|application/octet-stream|Android app bundle
ipa|application/octet-stream|iPhone app
deb|application/vnd.debian.binary-package|Debian package
rpm|application/x-rpm|RPM package
appimage|application/octet-stream|Linux app
pkg|application/octet-stream|Installer package
torrent|application/x-bittorrent|BitTorrent file
swf|application/x-shockwave-flash|Flash file (retired)
woff|font/woff|Web font
woff2|font/woff2|Web font
ttf|font/ttf|TrueType font
otf|font/otf|OpenType font
ttc|font/collection|Font collection
eot|application/vnd.ms-fontobject|Embedded font (old IE)
sfnt|font/sfnt|Font container
pfx|application/x-pkcs12|Certificate and key bundle
p12|application/x-pkcs12|Certificate and key bundle
p7b|application/x-pkcs7-certificates|Certificate chain
p7c|application/pkcs7-mime|Signed or encrypted mail
p7s|application/pkcs7-signature|Mail signature
p8|application/pkcs8|Private key
p10|application/pkcs10|Certificate request
csr|application/pkcs10|Certificate request
cer|application/pkix-cert|Certificate
crt|application/x-x509-ca-cert|Certificate
der|application/x-x509-ca-cert|Certificate (binary)
pem|application/x-pem-file|Certificate or key (text)
crl|application/pkix-crl|Certificate revocation list
asc|application/pgp-signature|PGP signature
pgp|application/pgp-encrypted|PGP encrypted data
gpx|application/gpx+xml|GPS track
kml|application/vnd.google-earth.kml+xml|Google Earth place
kmz|application/vnd.google-earth.kmz|Google Earth place (zipped)
geojson|application/geo+json|GeoJSON map data
shp|application/vnd.shp|Shapefile
gml|application/gml+xml|Geography markup
fit|application/vnd.ant.fit|Fitness activity
tcx|application/vnd.garmin.tcx+xml|Garmin training data
stl|model/stl|3D model (printing)
obj|model/obj|3D model
glb|model/gltf-binary|3D model (glTF binary)
gltf|model/gltf+json|3D model (glTF)
3mf|model/3mf|3D print model
usdz|model/vnd.usdz+zip|3D model (Apple AR)
step|model/step|CAD model
stp|model/step|CAD model
iges|model/iges|CAD model
wrl|model/vrml|3D scene (VRML)
dae|model/vnd.collada+xml|3D model (COLLADA)
ply|model/ply|3D point cloud
gcode|text/x.gcode|3D printer instructions
sqlite|application/vnd.sqlite3|SQLite database
sqlite3|application/vnd.sqlite3|SQLite database
db|application/vnd.sqlite3|Database file
parquet|application/vnd.apache.parquet|Parquet data table
avro|application/avro|Avro data
arrow|application/vnd.apache.arrow.file|Arrow data table
hdf5|application/x-hdf5|HDF5 science data
h5|application/x-hdf5|HDF5 science data
nc|application/x-netcdf|NetCDF science data
fits|application/fits|Astronomy image
mat|application/x-matlab-data|MATLAB data
ipynb|application/x-ipynb+json|Jupyter notebook
pkl|application/octet-stream|Python pickle
npy|application/octet-stream|NumPy array
onnx|application/octet-stream|ONNX AI model
gguf|application/octet-stream|GGUF AI model
safetensors|application/octet-stream|Safetensors AI model
dicom|application/dicom|Medical image
dcm|application/dicom|Medical image
bib|application/x-bibtex|BibTeX references
ris|application/x-research-info-systems|Citation file
enw|application/x-endnote-refer|EndNote citation
cml|chemical/x-cml|Chemical markup
pdb|chemical/x-pdb|Protein structure
mol|chemical/x-mdl-molfile|Molecule file
sdf|chemical/x-mdl-sdfile|Molecule set
xyz|chemical/x-xyz|Molecule coordinates
cif|chemical/x-cif|Crystal structure
sgf|application/x-go-sgf|Go game record
pgn|application/x-chess-pgn|Chess game
mpd|application/dash+xml|DASH streaming manifest
f4v|video/mp4|Flash MP4 video
ogx|application/ogg|Ogg container
spx|audio/ogg|Speex audio
mka|audio/x-matroska|Matroska audio
jfif|image/jpeg|JPEG photo
pjpeg|image/jpeg|JPEG photo (progressive)
pjp|image/jpeg|JPEG photo (progressive)
tga|image/x-tga|Targa image
pcx|image/x-pcx|PCX image
pnm|image/x-portable-anymap|Portable image
ppm|image/x-portable-pixmap|Portable pixmap
pgm|image/x-portable-graymap|Portable graymap
pbm|image/x-portable-bitmap|Portable bitmap
xbm|image/x-xbitmap|X bitmap
xpm|image/x-xpixmap|X pixmap
emf|image/emf|Windows metafile
wmf|image/wmf|Windows metafile
heics|image/heic-sequence|HEIC image sequence
ktx|image/ktx|Texture image
ktx2|image/ktx2|Texture image
hdr|image/vnd.radiance|HDR image
xd|application/vnd.adobe.xd|Adobe XD design
blend|application/x-blender|Blender project
psb|application/x-photoshop|Large Photoshop file
swc|application/x-shockwave-flash|Flash component
crx|application/x-chrome-extension|Chrome extension
xpi|application/x-xpinstall|Firefox extension
vsix|application/vsix|VS Code extension
nupkg|application/octet-stream|NuGet package
gem|application/octet-stream|Ruby gem
whl|application/zip|Python wheel
manifest|text/cache-manifest|Cache manifest (old)
appcache|text/cache-manifest|Cache manifest (old)
bat|application/x-msdos-program|Windows batch script
cmd|application/x-msdos-program|Windows command script
ps1|application/x-powershell|PowerShell script
vbs|text/vbscript|VBScript
lua|text/x-lua|Lua code
r|text/x-r|R code
m|text/x-objectivec|Objective-C or MATLAB code
scala|text/x-scala|Scala code
dart|application/vnd.dart|Dart code
hs|text/x-haskell|Haskell code
ex|text/x-elixir|Elixir code
clj|text/x-clojure|Clojure code
jl|text/x-julia|Julia code
asm|text/x-asm|Assembly code
dockerfile|text/x-dockerfile|Docker build file
tf|text/x-terraform|Terraform config
proto|text/x-protobuf|Protocol buffers
wsdl|application/wsdl+xml|Web service description
xsd|application/xml|XML schema
dtd|application/xml-dtd|XML document type
rdf|application/rdf+xml|RDF data
ttl|text/turtle|Turtle linked data
owl|application/rdf+xml|Ontology
mml|application/mathml+xml|Maths markup
smil|application/smil+xml|Multimedia timing
ogm|video/ogg|Ogg video
qt|video/quicktime|QuickTime video
asf|video/x-ms-asf|Windows Media container
vob|video/mpeg|DVD video
mts|video/mp2t|AVCHD video
divx|video/x-msvideo|DivX video
rm|application/vnd.rn-realmedia|RealMedia file
ra|audio/x-realaudio|RealAudio
caf|audio/x-caf|Core Audio file
au|audio/basic|Sun audio
snd|audio/basic|Sun audio
mod|audio/x-mod|Tracker music
xm|audio/x-xm|Tracker music
it|audio/x-it|Tracker music
sf2|audio/x-soundfont|Soundfont
musicxml|application/vnd.recordare.musicxml+xml|Sheet music
mxl|application/vnd.recordare.musicxml|Sheet music (zipped)
`;
export type MimeRow = { ext: string; mime: string; what: string };
const seen = new Set<string>();
export const ROWS: MimeRow[] = RAW.trim().split('\n').map((l) => { const [ext, mime, what] = l.split('|'); return { ext, mime, what }; }).filter((r) => { if (!r.ext || !r.mime || seen.has(r.ext)) return false; seen.add(r.ext); return true; });

/** Clean what was typed: "*.PNG", ".png", "photo.final.png" -> "png". */
export function cleanExt(s: string): string {
  const t = s.trim().toLowerCase().replace(/^\*/, '');
  const i = t.lastIndexOf('.');
  return (i >= 0 ? t.slice(i + 1) : t).replace(/[^a-z0-9+-]/g, '');
}
/** Clean a media type: drops parameters like "; charset=utf-8", lower-cases. */
export function cleanMime(s: string): string {
  return s.split(';')[0].trim().toLowerCase();
}
export function byExtension(ext: string): MimeRow | undefined {
  const e = cleanExt(ext);
  return ROWS.find((r) => r.ext === e);
}
export function byMime(mime: string): MimeRow[] {
  const m = cleanMime(mime);
  return ROWS.filter((r) => r.mime === m);
}
/** Search any part of the extension, media type or description. Exact extension matches come first. */
export function search(q: string, group = ''): MimeRow[] {
  const t = q.trim().toLowerCase().replace(/^\*?\./, '');
  let list = group ? ROWS.filter((r) => r.mime.startsWith(group + '/')) : ROWS;
  if (!t) return list;
  const words = t.split(/\s+/);
  const hit = (r: MimeRow) => words.every((w) => r.ext.includes(w) || r.mime.includes(w) || r.what.toLowerCase().includes(w));
  list = list.filter(hit);
  const rank = (r: MimeRow) => (r.ext === t ? 0 : r.ext.startsWith(t) ? 1 : r.mime === t ? 2 : 3);
  return list.map((r, i) => ({ r, i })).sort((a, b) => rank(a.r) - rank(b.r) || a.i - b.i).map((x) => x.r);
}
export const GROUPS = ['application', 'audio', 'chemical', 'font', 'image', 'message', 'model', 'text', 'video'];
/** The Content-Type header line a server should send for this extension. */
export function header(row: MimeRow): string {
  const textual = row.mime.startsWith('text/') || /(json|xml|javascript|yaml|toml|sql|graphql)/.test(row.mime);
  return `Content-Type: ${row.mime}${textual ? '; charset=utf-8' : ''}`;
}
