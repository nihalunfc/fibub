// Flight time and carbon. Airport positions are approximate (public data, 2 decimals); zones are IANA names.
// Emission factors: UK DESNZ/DEFRA GHG conversion factors 2025, kg CO2e per passenger-km, radiative forcing included (see the guide's sources).
const RAW = `
YYZ|Toronto Pearson, Canada|43.68|-79.63|America/Toronto
YTZ|Toronto Billy Bishop, Canada|43.63|-79.40|America/Toronto
YUL|Montreal Trudeau, Canada|45.47|-73.74|America/Toronto
YOW|Ottawa, Canada|45.32|-75.67|America/Toronto
YQB|Quebec City, Canada|46.79|-71.39|America/Toronto
YHZ|Halifax, Canada|44.88|-63.51|America/Halifax
YYT|St. John's, Canada|47.62|-52.75|America/St_Johns
YWG|Winnipeg, Canada|49.91|-97.24|America/Winnipeg
YYC|Calgary, Canada|51.11|-114.02|America/Edmonton
YEG|Edmonton, Canada|53.31|-113.58|America/Edmonton
YVR|Vancouver, Canada|49.19|-123.18|America/Vancouver
YYJ|Victoria, Canada|48.65|-123.43|America/Vancouver
YXE|Saskatoon, Canada|52.17|-106.70|America/Regina
JFK|New York JFK, USA|40.64|-73.78|America/New_York
EWR|Newark, USA|40.69|-74.17|America/New_York
LGA|New York LaGuardia, USA|40.78|-73.87|America/New_York
BOS|Boston, USA|42.36|-71.01|America/New_York
PHL|Philadelphia, USA|39.87|-75.24|America/New_York
IAD|Washington Dulles, USA|38.95|-77.46|America/New_York
DCA|Washington Reagan, USA|38.85|-77.04|America/New_York
BWI|Baltimore, USA|39.18|-76.67|America/New_York
CLT|Charlotte, USA|35.21|-80.94|America/New_York
ATL|Atlanta, USA|33.64|-84.43|America/New_York
MCO|Orlando, USA|28.43|-81.31|America/New_York
MIA|Miami, USA|25.80|-80.29|America/New_York
FLL|Fort Lauderdale, USA|26.07|-80.15|America/New_York
TPA|Tampa, USA|27.98|-82.53|America/New_York
DTW|Detroit, USA|42.21|-83.35|America/Detroit
CLE|Cleveland, USA|41.41|-81.85|America/New_York
PIT|Pittsburgh, USA|40.49|-80.23|America/New_York
ORD|Chicago O'Hare, USA|41.98|-87.90|America/Chicago
MDW|Chicago Midway, USA|41.79|-87.75|America/Chicago
MSP|Minneapolis, USA|44.88|-93.22|America/Chicago
STL|St. Louis, USA|38.75|-90.37|America/Chicago
MSY|New Orleans, USA|29.99|-90.26|America/Chicago
DFW|Dallas Fort Worth, USA|32.90|-97.04|America/Chicago
IAH|Houston Bush, USA|29.98|-95.34|America/Chicago
AUS|Austin, USA|30.20|-97.67|America/Chicago
BNA|Nashville, USA|36.12|-86.68|America/Chicago
DEN|Denver, USA|39.86|-104.67|America/Denver
SLC|Salt Lake City, USA|40.79|-111.98|America/Denver
PHX|Phoenix, USA|33.43|-112.01|America/Phoenix
LAS|Las Vegas, USA|36.08|-115.15|America/Los_Angeles
LAX|Los Angeles, USA|33.94|-118.41|America/Los_Angeles
SAN|San Diego, USA|32.73|-117.19|America/Los_Angeles
SFO|San Francisco, USA|37.62|-122.38|America/Los_Angeles
SJC|San Jose, USA|37.36|-121.93|America/Los_Angeles
SEA|Seattle, USA|47.45|-122.31|America/Los_Angeles
PDX|Portland, USA|45.59|-122.60|America/Los_Angeles
ANC|Anchorage, USA|61.17|-150.00|America/Anchorage
HNL|Honolulu, USA|21.32|-157.92|Pacific/Honolulu
MEX|Mexico City, Mexico|19.44|-99.07|America/Mexico_City
CUN|Cancun, Mexico|21.04|-86.87|America/Cancun
GDL|Guadalajara, Mexico|20.52|-103.31|America/Mexico_City
PTY|Panama City, Panama|9.07|-79.38|America/Panama
SJO|San Jose, Costa Rica|9.99|-84.21|America/Costa_Rica
HAV|Havana, Cuba|22.99|-82.41|America/Havana
SDQ|Santo Domingo, Dominican Republic|18.43|-69.67|America/Santo_Domingo
KIN|Kingston, Jamaica|17.94|-76.79|America/Jamaica
NAS|Nassau, Bahamas|25.04|-77.47|America/Nassau
BGI|Bridgetown, Barbados|13.07|-59.49|America/Barbados
BOG|Bogota, Colombia|4.70|-74.15|America/Bogota
MDE|Medellin, Colombia|6.17|-75.43|America/Bogota
LIM|Lima, Peru|-12.02|-77.11|America/Lima
UIO|Quito, Ecuador|-0.14|-78.36|America/Guayaquil
CCS|Caracas, Venezuela|10.60|-66.99|America/Caracas
GRU|Sao Paulo Guarulhos, Brazil|-23.43|-46.47|America/Sao_Paulo
GIG|Rio de Janeiro Galeao, Brazil|-22.81|-43.25|America/Sao_Paulo
BSB|Brasilia, Brazil|-15.87|-47.92|America/Sao_Paulo
SCL|Santiago, Chile|-33.39|-70.79|America/Santiago
EZE|Buenos Aires Ezeiza, Argentina|-34.82|-58.54|America/Argentina/Buenos_Aires
MVD|Montevideo, Uruguay|-34.84|-56.03|America/Montevideo
LHR|London Heathrow, UK|51.47|-0.45|Europe/London
LGW|London Gatwick, UK|51.15|-0.18|Europe/London
STN|London Stansted, UK|51.89|0.26|Europe/London
LTN|London Luton, UK|51.87|-0.37|Europe/London
MAN|Manchester, UK|53.35|-2.27|Europe/London
BHX|Birmingham, UK|52.45|-1.75|Europe/London
EDI|Edinburgh, UK|55.95|-3.37|Europe/London
GLA|Glasgow, UK|55.87|-4.43|Europe/London
BRS|Bristol, UK|51.38|-2.72|Europe/London
NCL|Newcastle, UK|55.04|-1.69|Europe/London
BFS|Belfast International, UK|54.66|-6.22|Europe/London
DUB|Dublin, Ireland|53.42|-6.27|Europe/Dublin
SNN|Shannon, Ireland|52.70|-8.92|Europe/Dublin
CDG|Paris Charles de Gaulle, France|49.01|2.55|Europe/Paris
ORY|Paris Orly, France|48.72|2.38|Europe/Paris
NCE|Nice, France|43.66|7.22|Europe/Paris
LYS|Lyon, France|45.73|5.08|Europe/Paris
MRS|Marseille, France|43.44|5.22|Europe/Paris
TLS|Toulouse, France|43.63|1.37|Europe/Paris
AMS|Amsterdam, Netherlands|52.31|4.76|Europe/Amsterdam
BRU|Brussels, Belgium|50.90|4.48|Europe/Brussels
LUX|Luxembourg|49.63|6.21|Europe/Luxembourg
FRA|Frankfurt, Germany|50.04|8.56|Europe/Berlin
MUC|Munich, Germany|48.35|11.79|Europe/Berlin
BER|Berlin Brandenburg, Germany|52.36|13.50|Europe/Berlin
HAM|Hamburg, Germany|53.63|9.99|Europe/Berlin
DUS|Dusseldorf, Germany|51.29|6.77|Europe/Berlin
CGN|Cologne Bonn, Germany|50.87|7.14|Europe/Berlin
STR|Stuttgart, Germany|48.69|9.22|Europe/Berlin
ZRH|Zurich, Switzerland|47.46|8.55|Europe/Zurich
GVA|Geneva, Switzerland|46.24|6.11|Europe/Zurich
VIE|Vienna, Austria|48.11|16.57|Europe/Vienna
PRG|Prague, Czechia|50.10|14.26|Europe/Prague
WAW|Warsaw Chopin, Poland|52.17|20.97|Europe/Warsaw
KRK|Krakow, Poland|50.08|19.78|Europe/Warsaw
BUD|Budapest, Hungary|47.44|19.26|Europe/Budapest
OTP|Bucharest, Romania|44.57|26.08|Europe/Bucharest
SOF|Sofia, Bulgaria|42.70|23.41|Europe/Sofia
ATH|Athens, Greece|37.94|23.94|Europe/Athens
SKG|Thessaloniki, Greece|40.52|22.97|Europe/Athens
IST|Istanbul, Turkey|41.26|28.74|Europe/Istanbul
SAW|Istanbul Sabiha Gokcen, Turkey|40.90|29.31|Europe/Istanbul
AYT|Antalya, Turkey|36.90|30.80|Europe/Istanbul
ESB|Ankara Esenboga, Turkey|40.13|32.99|Europe/Istanbul
MAD|Madrid, Spain|40.47|-3.56|Europe/Madrid
BCN|Barcelona, Spain|41.30|2.08|Europe/Madrid
AGP|Malaga, Spain|36.68|-4.50|Europe/Madrid
PMI|Palma de Mallorca, Spain|39.55|2.74|Europe/Madrid
VLC|Valencia, Spain|39.49|-0.48|Europe/Madrid
LPA|Gran Canaria, Spain|27.93|-15.39|Atlantic/Canary
TFS|Tenerife South, Spain|28.04|-16.57|Atlantic/Canary
LIS|Lisbon, Portugal|38.77|-9.13|Europe/Lisbon
OPO|Porto, Portugal|41.24|-8.68|Europe/Lisbon
FAO|Faro, Portugal|37.01|-7.97|Europe/Lisbon
FCO|Rome Fiumicino, Italy|41.80|12.25|Europe/Rome
MXP|Milan Malpensa, Italy|45.63|8.72|Europe/Rome
LIN|Milan Linate, Italy|45.45|9.28|Europe/Rome
VCE|Venice, Italy|45.51|12.35|Europe/Rome
NAP|Naples, Italy|40.89|14.29|Europe/Rome
MLA|Malta|35.86|14.48|Europe/Malta
CPH|Copenhagen, Denmark|55.62|12.65|Europe/Copenhagen
ARN|Stockholm Arlanda, Sweden|59.65|17.92|Europe/Stockholm
GOT|Gothenburg, Sweden|57.66|12.28|Europe/Stockholm
OSL|Oslo, Norway|60.19|11.10|Europe/Oslo
BGO|Bergen, Norway|60.29|5.22|Europe/Oslo
HEL|Helsinki, Finland|60.32|24.96|Europe/Helsinki
KEF|Reykjavik Keflavik, Iceland|63.99|-22.62|Atlantic/Reykjavik
RIX|Riga, Latvia|56.92|23.97|Europe/Riga
VNO|Vilnius, Lithuania|54.63|25.29|Europe/Vilnius
TLL|Tallinn, Estonia|59.41|24.83|Europe/Tallinn
KBP|Kyiv Boryspil, Ukraine|50.34|30.89|Europe/Kyiv
LED|St Petersburg Pulkovo, Russia|59.80|30.26|Europe/Moscow
SVO|Moscow Sheremetyevo, Russia|55.97|37.41|Europe/Moscow
BEG|Belgrade, Serbia|44.82|20.29|Europe/Belgrade
ZAG|Zagreb, Croatia|45.74|16.07|Europe/Zagreb
DXB|Dubai, UAE|25.25|55.36|Asia/Dubai
DWC|Dubai Al Maktoum, UAE|24.90|55.16|Asia/Dubai
AUH|Abu Dhabi, UAE|24.43|54.65|Asia/Dubai
SHJ|Sharjah, UAE|25.33|55.52|Asia/Dubai
DOH|Doha, Qatar|25.27|51.61|Asia/Qatar
BAH|Bahrain|26.27|50.63|Asia/Bahrain
KWI|Kuwait|29.23|47.97|Asia/Kuwait
MCT|Muscat, Oman|23.59|58.28|Asia/Muscat
RUH|Riyadh, Saudi Arabia|24.96|46.70|Asia/Riyadh
JED|Jeddah, Saudi Arabia|21.68|39.16|Asia/Riyadh
DMM|Dammam, Saudi Arabia|26.47|49.80|Asia/Riyadh
MED|Madinah, Saudi Arabia|24.55|39.70|Asia/Riyadh
TLV|Tel Aviv, Israel|32.01|34.89|Asia/Jerusalem
AMM|Amman, Jordan|31.72|35.99|Asia/Amman
BEY|Beirut, Lebanon|33.82|35.49|Asia/Beirut
IKA|Tehran Imam Khomeini, Iran|35.42|51.15|Asia/Tehran
BGW|Baghdad, Iraq|33.26|44.23|Asia/Baghdad
CAI|Cairo, Egypt|30.12|31.41|Africa/Cairo
HRG|Hurghada, Egypt|27.18|33.80|Africa/Cairo
CMN|Casablanca, Morocco|33.37|-7.59|Africa/Casablanca
RAK|Marrakesh, Morocco|31.61|-8.04|Africa/Casablanca
ALG|Algiers, Algeria|36.69|3.22|Africa/Algiers
TUN|Tunis, Tunisia|36.85|10.23|Africa/Tunis
LOS|Lagos, Nigeria|6.58|3.32|Africa/Lagos
ABV|Abuja, Nigeria|9.01|7.26|Africa/Lagos
ACC|Accra, Ghana|5.61|-0.17|Africa/Accra
DKR|Dakar, Senegal|14.67|-17.07|Africa/Dakar
ADD|Addis Ababa, Ethiopia|8.98|38.80|Africa/Addis_Ababa
NBO|Nairobi, Kenya|-1.32|36.93|Africa/Nairobi
MBA|Mombasa, Kenya|-4.03|39.59|Africa/Nairobi
DAR|Dar es Salaam, Tanzania|-6.88|39.20|Africa/Dar_es_Salaam
EBB|Entebbe, Uganda|0.04|32.44|Africa/Kampala
KGL|Kigali, Rwanda|-1.97|30.14|Africa/Kigali
JNB|Johannesburg, South Africa|-26.14|28.25|Africa/Johannesburg
CPT|Cape Town, South Africa|-33.97|18.60|Africa/Johannesburg
DUR|Durban, South Africa|-29.61|31.12|Africa/Johannesburg
MRU|Mauritius|-20.43|57.68|Indian/Mauritius
DEL|Delhi, India|28.56|77.10|Asia/Kolkata
BOM|Mumbai, India|19.09|72.87|Asia/Kolkata
BLR|Bengaluru, India|13.20|77.71|Asia/Kolkata
MAA|Chennai, India|12.99|80.17|Asia/Kolkata
HYD|Hyderabad, India|17.24|78.43|Asia/Kolkata
CCU|Kolkata, India|22.65|88.45|Asia/Kolkata
COK|Kochi, India|10.15|76.40|Asia/Kolkata
TRV|Thiruvananthapuram, India|8.48|76.92|Asia/Kolkata
CCJ|Kozhikode, India|11.14|75.95|Asia/Kolkata
AMD|Ahmedabad, India|23.08|72.63|Asia/Kolkata
PNQ|Pune, India|18.58|73.92|Asia/Kolkata
GOI|Goa Dabolim, India|15.38|73.83|Asia/Kolkata
JAI|Jaipur, India|26.82|75.81|Asia/Kolkata
LKO|Lucknow, India|26.76|80.88|Asia/Kolkata
GAU|Guwahati, India|26.11|91.59|Asia/Kolkata
ATQ|Amritsar, India|31.71|74.80|Asia/Kolkata
ISB|Islamabad, Pakistan|33.55|72.83|Asia/Karachi
KHI|Karachi, Pakistan|24.91|67.16|Asia/Karachi
LHE|Lahore, Pakistan|31.52|74.40|Asia/Karachi
DAC|Dhaka, Bangladesh|23.84|90.40|Asia/Dhaka
CMB|Colombo, Sri Lanka|7.18|79.88|Asia/Colombo
MLE|Male, Maldives|4.19|73.53|Indian/Maldives
KTM|Kathmandu, Nepal|27.70|85.36|Asia/Kathmandu
KBL|Kabul, Afghanistan|34.57|69.21|Asia/Kabul
SIN|Singapore Changi|1.36|103.99|Asia/Singapore
KUL|Kuala Lumpur, Malaysia|2.75|101.71|Asia/Kuala_Lumpur
BKK|Bangkok Suvarnabhumi, Thailand|13.69|100.75|Asia/Bangkok
DMK|Bangkok Don Mueang, Thailand|13.91|100.61|Asia/Bangkok
HKT|Phuket, Thailand|8.11|98.32|Asia/Bangkok
CGK|Jakarta, Indonesia|-6.13|106.66|Asia/Jakarta
DPS|Bali Denpasar, Indonesia|-8.75|115.17|Asia/Makassar
MNL|Manila, Philippines|14.51|121.02|Asia/Manila
SGN|Ho Chi Minh City, Vietnam|10.82|106.65|Asia/Ho_Chi_Minh
HAN|Hanoi, Vietnam|21.22|105.81|Asia/Ho_Chi_Minh
PNH|Phnom Penh, Cambodia|11.55|104.84|Asia/Phnom_Penh
RGN|Yangon, Myanmar|16.91|96.13|Asia/Yangon
HKG|Hong Kong|22.31|113.91|Asia/Hong_Kong
PEK|Beijing Capital, China|40.08|116.58|Asia/Shanghai
PKX|Beijing Daxing, China|39.51|116.41|Asia/Shanghai
PVG|Shanghai Pudong, China|31.14|121.81|Asia/Shanghai
CAN|Guangzhou, China|23.39|113.30|Asia/Shanghai
SZX|Shenzhen, China|22.64|113.81|Asia/Shanghai
CTU|Chengdu Shuangliu, China|30.58|103.95|Asia/Shanghai
TPE|Taipei Taoyuan, Taiwan|25.08|121.23|Asia/Taipei
ICN|Seoul Incheon, South Korea|37.46|126.44|Asia/Seoul
GMP|Seoul Gimpo, South Korea|37.56|126.80|Asia/Seoul
NRT|Tokyo Narita, Japan|35.77|140.39|Asia/Tokyo
HND|Tokyo Haneda, Japan|35.55|139.78|Asia/Tokyo
KIX|Osaka Kansai, Japan|34.43|135.24|Asia/Tokyo
NGO|Nagoya Chubu, Japan|34.86|136.81|Asia/Tokyo
FUK|Fukuoka, Japan|33.59|130.45|Asia/Tokyo
CTS|Sapporo New Chitose, Japan|42.78|141.69|Asia/Tokyo
ULN|Ulaanbaatar, Mongolia|47.84|106.77|Asia/Ulaanbaatar
TAS|Tashkent, Uzbekistan|41.26|69.28|Asia/Tashkent
ALA|Almaty, Kazakhstan|43.35|77.04|Asia/Almaty
GYD|Baku, Azerbaijan|40.47|50.05|Asia/Baku
SYD|Sydney, Australia|-33.95|151.18|Australia/Sydney
MEL|Melbourne, Australia|-37.67|144.84|Australia/Melbourne
BNE|Brisbane, Australia|-27.38|153.12|Australia/Brisbane
PER|Perth, Australia|-31.94|115.97|Australia/Perth
ADL|Adelaide, Australia|-34.95|138.53|Australia/Adelaide
CBR|Canberra, Australia|-35.31|149.19|Australia/Sydney
DRW|Darwin, Australia|-12.41|130.88|Australia/Darwin
AKL|Auckland, New Zealand|-37.01|174.79|Pacific/Auckland
WLG|Wellington, New Zealand|-41.33|174.81|Pacific/Auckland
CHC|Christchurch, New Zealand|-43.49|172.53|Pacific/Auckland
NAN|Nadi, Fiji|-17.76|177.44|Pacific/Fiji
PPT|Papeete Tahiti, French Polynesia|-17.56|-149.61|Pacific/Tahiti
`;
export type Airport = { code: string; name: string; lat: number; lon: number; tz: string };
export const AIRPORTS: Airport[] = RAW.trim().split('\n').map((l) => { const [code, name, lat, lon, tz] = l.split('|'); return { code, name, lat: +lat, lon: +lon, tz }; });

const R = 6371.0088;
/** Great-circle (haversine) distance in km. */
export const gcKm = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) => {
  const p = Math.PI / 180, dLat = (b.lat - a.lat) * p, dLon = (b.lon - a.lon) * p;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * p) * Math.cos(b.lat * p) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
};
/** Typical block time in hours: 30 min for taxi, climb and descent plus the distance at 800 km/h. A rule of thumb. */
export const flightHours = (km: number) => 0.5 + km / 800;

/** Offset (minutes east of UTC) of a zone at a UTC instant. */
export const offsetMin = (tz: string, utc: number) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date(utc)).map((x) => [x.type, x.value]));
  return (Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - Math.floor(utc / 1000) * 1000) / 60000;
};
/** UTC instant (ms) for a wall-clock time "YYYY-MM-DDTHH:MM" in a zone. */
export const localToUtc = (s: string, tz: string) => {
  const [d, t] = s.split('T'); const [y, mo, da] = d.split('-').map(Number); const [h, mi] = t.split(':').map(Number);
  const guess = Date.UTC(y, mo - 1, da, h, mi);
  let u = guess - offsetMin(tz, guess) * 60000;
  u = guess - offsetMin(tz, u) * 60000;
  return u;
};
export const showLocal = (utc: number, tz: string) => new Intl.DateTimeFormat('en-GB', { timeZone: tz, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(utc));

export const CABINS = ['Economy', 'Premium economy', 'Business', 'First'] as const;
/** DEFRA 2025 kg CO2e per passenger-km with radiative forcing: [short-haul (under 3,700 km), long-haul]. See guide sources for what is unconfirmed. */
export const FACTORS: Record<string, [number, number]> = {
  Economy: [0.126, 0.117], 'Premium economy': [0.126, 0.187], Business: [0.189, 0.339], First: [0.189, 0.468],
};
export const RF = 1.7;
export const SHORT_KM = 3700;
export const co2kg = (km: number, cabin: string, withRf: boolean) => km * FACTORS[cabin][km < SHORT_KM ? 0 : 1] / (withRf ? 1 : RF);
