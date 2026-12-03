/* 737 STATION — chapter summaries ("take away") and simplified system diagrams.
   Summaries are condensed study notes; diagrams are simplified block diagrams for training,
   not Boeing schematics. Each topic links to the original manual section, opened only on demand. */
(function(){
const box=(x,y,w,h,t,sub,c)=>`<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="var(--panel2)" stroke="${c||'#3a4a5e'}" stroke-width="1.5"/><text x="${x+w/2}" y="${y+h/2+(sub?-3:5)}" text-anchor="middle" font-size="13" font-weight="600" fill="var(--text)">${t}</text>${sub?`<text x="${x+w/2}" y="${y+h/2+13}" text-anchor="middle" font-size="10.5" fill="var(--muted)">${sub}</text>`:""}</g>`;
const line=(x1,y1,x2,y2,c,d)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c||'#5b6b80'}" stroke-width="2" ${d?'stroke-dasharray="5 4"':''} marker-end="url(#ar)"/>`;
const svg=(h,body)=>`<svg viewBox="0 0 640 ${h}" class="diag" role="img"><defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L10,5L0,10z" fill="#5b6b80"/></marker></defs>${body}</svg>`;
const A="#4cc2ff",G="#3ddc84",Y="#ffb340",M="#e07cff",R="#ff5f56";
const D={
elec:svg(360,
 box(20,15,110,44,"IDG 1","115 V AC",G)+box(265,15,110,44,"APU GEN","both sides",Y)+box(510,15,110,44,"IDG 2","115 V AC",G)+box(265,75,110,30,"EXT PWR","ground",Y)+
 line(75,59,75,118,G)+line(565,59,565,118,G)+line(300,105,140,130,Y,1)+line(340,105,500,130,Y,1)+
 box(20,120,200,40,"AC TRANSFER BUS 1","",A)+box(420,120,200,40,"AC TRANSFER BUS 2","",A)+
 `<line x1="220" y1="140" x2="420" y2="140" stroke="${Y}" stroke-width="2" stroke-dasharray="6 5"/><text x="320" y="135" text-anchor="middle" font-size="10.5" fill="var(--muted)">BTBs · tie bus (no paralleling)</text>`+
 line(70,160,70,190)+line(570,160,570,190)+box(10,190,140,36,"Main · Galley","Gnd service")+box(490,190,140,36,"Main · Galley","Gnd service")+
 line(170,160,170,190)+box(160,190,80,36,"TR1")+line(470,160,470,190)+box(400,190,80,36,"TR2")+box(280,190,80,36,"TR3")+
 line(200,226,200,262)+line(440,226,440,262)+line(320,226,320,262)+box(140,262,130,36,"DC BUS 1","28 V DC")+box(370,262,130,36,"DC BUS 2","28 V DC")+box(275,262,90,36,"DC STBY")+
 box(20,262,100,36,"AC STBY","XFR 1 / INV",M)+box(520,262,100,36,"BATT 24V","main + aux",M)+line(520,280,500,280,M,1)+
 `<text x="320" y="330" text-anchor="middle" font-size="11.5" fill="var(--muted)">Loss of all AC: batteries + static inverter keep AC/DC standby busses ≥ 60 min</text>`),
hyd:svg(330,
 box(20,15,180,48,"SYSTEM A","EDP eng 1 + elec pump",A)+box(230,15,180,48,"STANDBY","1 elec pump",M)+box(440,15,180,48,"SYSTEM B","EDP eng 2 + elec pump",G)+
 `<path d="M200 39 H440" stroke="${Y}" stroke-width="2" stroke-dasharray="6 5" fill="none"/><text x="320" y="85" text-anchor="middle" font-size="10.5" fill="var(--muted)"></text>`+
 box(250,74,140,30,"PTU","A drives B autoslats/LE",Y)+
 line(110,63,110,120,A)+line(530,63,530,120,G)+line(320,63,320,120,M)+
 box(10,120,200,190,"","",A)+box(430,120,200,190,"","",G)+box(225,120,190,120,"","",M)+
 `<g font-size="12" fill="var(--text)"><text x="22" y="142">• Ailerons · Rudder · Elevator</text><text x="22" y="162">• Flight + ground spoilers</text><text x="22" y="182">• Landing gear · NWS</text><text x="22" y="202">• Alternate brakes</text><text x="22" y="222">• No.1 reverser · A/P A</text><text x="22" y="242">• PTU (power source)</text>
 <text x="442" y="142">• Ailerons · Rudder · Elevator</text><text x="442" y="162">• Flight spoilers</text><text x="442" y="182">• LE flaps/slats · TE flaps</text><text x="442" y="202">• Normal brakes · Alt NWS</text><text x="442" y="222">• No.2 reverser · A/P B</text><text x="442" y="242">• Yaw damper · Autoslats</text><text x="442" y="262">• Gear transfer unit</text>
 <text x="237" y="142">• Rudder</text><text x="237" y="162">• Both reversers</text><text x="237" y="182">• LE devices (extend only)</text><text x="237" y="202">• Standby yaw damper</text></g>`+
 `<text x="320" y="300" text-anchor="middle" font-size="11.5" fill="var(--muted)">Either A or B alone controls the airplane · 3,000 psi</text>`),
fuel:svg(300,
 box(20,40,170,60,"MAIN TANK 1","2 AC pumps · 4,876 L",A)+box(235,30,170,80,"CENTER TANK","2 AC pumps (higher press.)",Y)+box(450,40,170,60,"MAIN TANK 2","2 AC pumps · 4,876 L",A)+
 `<text x="320" y="100" text-anchor="middle" font-size="10.5" fill="var(--muted)">16,273 L · used first</text>`+
 line(105,100,105,170,A)+line(535,100,535,170,A)+line(300,110,140,170,Y)+line(340,110,500,170,Y)+
 box(40,170,140,40,"ENGINE 1",""," ")+box(460,170,140,40,"ENGINE 2","")+
 `<line x1="180" y1="190" x2="460" y2="190" stroke="${M}" stroke-width="2" stroke-dasharray="6 5"/><text x="320" y="183" text-anchor="middle" font-size="11" fill="${M}">CROSSFEED valve</text>`+
 line(110,210,110,245,A,1)+box(40,245,140,34,"APU","left manifold / tank 1")+
 `<text x="420" y="265" text-anchor="middle" font-size="11.5" fill="var(--muted)">Total usable ≈ 26,045 L · NGS inerts center tank</text>`),
bleed:svg(310,
 box(20,15,150,44,"ENG 1 BLEED","5th / 9th stage",A)+box(245,15,150,44,"APU BLEED","ground: 2 packs",Y)+box(470,15,150,44,"ENG 2 BLEED","5th / 9th stage",A)+
 line(95,59,95,110,A)+line(545,59,545,110,A)+line(320,59,240,110,Y)+
 `<line x1="20" y1="120" x2="620" y2="120" stroke="#5b6b80" stroke-width="3"/><rect x="300" y="108" width="40" height="24" rx="5" fill="var(--panel2)" stroke="${M}"/><text x="320" y="125" text-anchor="middle" font-size="10" fill="${M}">ISOL</text><text x="160" y="112" font-size="10.5" fill="var(--muted)">left duct</text><text x="440" y="112" font-size="10.5" fill="var(--muted)">right duct</text>`+
 line(120,120,120,160)+line(520,120,520,160)+box(50,160,140,40,"L PACK","",G)+box(450,160,140,40,"R PACK","",G)+
 line(190,180,260,220,G)+line(450,180,380,220,G)+box(240,210,160,40,"MIX MANIFOLD","+ recirc fan(s)")+line(320,250,320,272)+
 box(200,272,240,30,"CABIN → OUTFLOW VALVE","max ΔP 9.1 psi")+
 `<g font-size="11" fill="var(--muted)"><text x="20" y="245">Also feeds: engine & wing anti-ice,</text><text x="20" y="260">engine start, hyd reservoirs, water, NGS</text></g>`),
fltctl:svg(260,
 box(20,15,180,44,"Hyd A + Hyd B","primary PCUs",A)+box(230,15,180,44,"Manual reversion","ailerons + elevators",Y)+box(440,15,180,44,"Standby hyd","rudder backup",M)+
 line(110,59,110,100,A)+line(320,59,320,100,Y)+line(530,59,530,100,M)+
 box(20,100,180,40,"Ailerons · Elevators","Rudder · Spoilers")+box(230,100,180,40,"TE flaps","Hyd B · alt electric",G)+box(440,100,180,40,"LE flaps & slats","Hyd B · PTU · stby",G)+
 box(20,170,290,44,"Stabilizer trim","main elec · A/P · manual wheel")+box(330,170,290,44,"Speedbrakes / spoilers","flight + ground spoilers")+
 `<text x="320" y="245" text-anchor="middle" font-size="11.5" fill="var(--muted)">Rudder effective 40–60 kt · no flap extension above 20,000 ft</text>`),
gear:svg(250,
 box(20,15,180,44,"Hyd A","gear + NWS (normal)",A)+box(230,15,180,44,"Hyd B","normal brakes + autobrake",G)+box(440,15,180,44,"Manual extension","uplock release",Y)+
 line(110,59,110,100,A)+line(320,59,320,100,G)+line(530,59,530,100,Y)+
 box(20,100,180,44,"Retract / extend","lever lock on ground")+box(230,100,180,44,"Normal brakes","antiskid + autobrake")+box(440,100,180,44,"Gear down","free fall")+
 box(130,170,380,40,"Alternate brakes: Hyd A (antiskid, no autobrake)","",M)+
 `<text x="320" y="235" text-anchor="middle" font-size="11.5" fill="var(--muted)">RTO: max braking if rejected ≥ 90 kt · brake temps on lower DU</text>`)
};
const sec=(s)=>s; // section id e.g. "6.20"
window.ATLAS={
diagrams:D,
fcom:{
 "6":{diagram:"elec",topics:[
  {t:"Power sources",s:"6.20",p:["Two engine IDGs give 115 V, 400 Hz AC; each normally powers its own side","APU generator can power both transfer busses on the ground or in flight","External power can feed both transfer busses on the ground","AC sources are never paralleled: connecting a new source to a transfer bus drops the old one"]},
  {t:"AC distribution",s:"6.20",p:["Each side: transfer bus → main bus, two galley busses, ground service bus","Transfer bus 1 also feeds the AC standby bus","If a generator drops off, the bus tie breakers close so the other source feeds both sides","If you take off on APU power, the engine generators come on line automatically once if the APU stops"]},
  {t:"DC power",s:"6.20",p:["Three TR units convert 115 V AC to 28 V DC (TR1, TR2, TR3)","DC bus 1, DC bus 2, DC standby bus and battery busses","Main battery charger keeps the main battery charged"]},
  {t:"Batteries & standby",s:"6.20",p:["Two 24 V NiCd batteries (main + auxiliary), range 22–30 V","Fully charged: at least 60 minutes of standby power","Static inverter turns battery DC into 115 V AC for the AC standby bus"]},
  {t:"Controls & indications",s:"6.10",p:["Electrical panel, AC/DC metering panel, generator drive and standby power panel","Ground power and bus switching panel; ground service switch at the forward attendant panel"]}]},
 "13":{diagram:"hyd",topics:[
  {t:"Three systems",s:"13.20",p:["Systems A, B and standby; standby is used if A and/or B pressure is lost","Either A or B alone can power all flight controls with no loss of controllability","A and B reservoirs are pressurized with bleed air; standby reservoir is connected to B"]},
  {t:"Pumps",s:"13.20",p:["A: engine-driven pump on engine 1 + AC electric pump; B: engine-driven pump on engine 2 + AC electric pump","An engine-driven pump gives about 6× the flow of the electric pump","Ground use of the electric pumps needs ≥ 760 kg in the related main tank"]},
  {t:"Who uses what",s:"13.20",p:["A: gear, normal NWS, alternate brakes, ground spoilers, No.1 reverser, A/P A, PTU","B: normal brakes, LE devices, TE flaps, No.2 reverser, A/P B, yaw damper, autoslats, alternate NWS","Both: ailerons, rudder, elevator & feel, flight spoilers"]},
  {t:"PTU & standby",s:"13.20",p:["PTU uses A pressure to drive B fluid for autoslats/LE devices if B engine pump pressure is lost","Standby pump powers rudder, both reversers, LE devices (extend only) and standby yaw damper"]},
  {t:"Controls & indications",s:"13.10",p:["Hydraulic panel pump switches and LOW PRESSURE/OVERHEAT lights","Quantity and pressure on the systems display; normal pressure 3,000 psi"]}]},
 "12":{diagram:"fuel",topics:[
  {t:"Tanks & capacity",s:"12.20",p:["Three tanks: main 1, main 2 (wings) and center (wing center section)","Usable (W&B): mains ≈ 4,876 L each, center ≈ 16,273 L, total ≈ 26,045 L","Fuel density allowed 0.7549–0.8507 kg/L"]},
  {t:"Feed logic",s:"12.20",p:["Two AC pumps per tank; center pumps make higher pressure, so center fuel is used first","Engines then feed from their own main tanks; crossfeed valve links both sides","APU takes fuel from the left manifold, or suction from tank 1 with pumps off"]},
  {t:"Limits to keep",s:"12.20",p:["Mains must be full if center holds more than 453 kg","Random lateral imbalance max 453 kg","Never dry-run a center pump; fuel temp max 49 °C, min −43 °C or freeze +3 °C"]},
  {t:"NGS",s:"12.20",p:["Nitrogen Generation System makes nitrogen-enriched air from bleed and sends it to the center tank","Automatic, no crew action; dispatch with NGS inop is allowed under the MEL"]},
  {t:"Controls & indications",s:"12.10",p:["Fuel control panel: pump switches, crossfeed selector, VALVE OPEN light","Quantity and alert indications on the displays"]}]},
 "2":{diagram:"bleed",topics:[
  {t:"Bleed air",s:"2.20",p:["Sources: engines (5th stage, 9th stage via high-stage valve), APU or ground cart","Engine bleed valve regulates pressure and shuts off; BLEED TRIP OFF closes it on overtemp/overpressure","Bleed feeds packs, anti-ice, engine start, hydraulic and water tank pressurization, NGS"]},
  {t:"Air conditioning",s:"2.31",p:["Two packs feed a mix manifold; recirculation reduces bleed demand","Temperature selector range about 18–30 °C","No packs in HIGH for takeoff, approach or landing with engine bleeds on (except smoke/fire checklists)"]},
  {t:"Pressurization",s:"2.40",p:["Modes AUTO and ALTN (two automatic controllers) and MAN; all drive the outflow valve","Relief valves limit ΔP to 9.1 psi; a negative relief valve protects against negative pressure","Cabin is about 8,000 ft at the 41,000 ft ceiling; cruise mode starts within 0.25 psi of FLT ALT"]},
  {t:"Controls & indications",s:"2.10",p:["Bleed, air conditioning, equipment cooling, cabin altitude and pressurization panels","Cabin altitude warning above 10,000 ft"]}]},
 "7":{topics:[
  {t:"Engine indications",s:"7.11",p:["Primary indications N1, EGT; secondary N2, fuel flow, oil, vibration","ENG FAIL shown below 50% N2 with start lever at IDLE","Red = limit, amber = caution"]},
  {t:"Engine system & EEC",s:"7.20",p:["EEC powered above 15% N2; controls thrust and protects limits","Starter cutout about 56% N2; on the ground a wet start is stopped 15 s after IDLE","Ignition must be on for takeoff, landing, heavy rain and anti-ice"]},
  {t:"Thrust reversers",s:"7.20",p:["Deploy only with radio altitude below 10 ft or air/ground in ground mode","REVERSER light more than about 12 s means a fault","No reverse thrust in flight"]},
  {t:"APU",s:"7.30",p:["Starts and runs up to the maximum certified altitude","Bleed for both packs on the ground, one pack in flight; generator can power both transfer busses","Fuel from left manifold or suction from tank 1; start up to 120 s; 60 s cooldown before shutdown","Limits: bleed 17,000 ft, bleed+electrical 10,000 ft in flight, electrical 41,000 ft"]}]},
 "9":{diagram:"fltctl",topics:[
  {t:"Primary controls",s:"9.20",p:["Mechanical control runs to hydraulic PCUs powered by A and B; either can fly the airplane","Ailerons and elevators can be flown manually (manual reversion)","Rudder backed up by the standby hydraulic system"]},
  {t:"High-lift devices",s:"9.20",p:["TE flaps on system B, alternate electric drive if B fails","LE flaps/slats on B; PTU backup; standby hydraulic can extend them","Autoslats move slats to full extend near the stall (flaps 1–25)"]},
  {t:"Speedbrakes & trim",s:"9.20",p:["Flight and ground spoilers; auto speedbrake on landing when armed","Stabilizer trim: main electric, autopilot, manual trim wheel; cutout switches","Flaps 40 load relief: to 30 above 163 kt, back below 158 kt"]},
  {t:"Controls & indications",s:"9.10",p:["Flight control panel: FLT CONTROL, spoiler, yaw damper, alternate flaps switches","Speed brake lever, flap lever, stab trim cutout"]}]},
 "14":{diagram:"gear",topics:[
  {t:"Landing gear",s:"14.20",p:["Two main gear (two wheels each) and a steerable two-wheel nose gear","Retraction/extension and nose wheel steering on system A","Lever lock on the ground; override trigger available","Manual extension releases the uplocks and gear falls down and locks"]},
  {t:"Brakes",s:"14.20",p:["Normal brakes on system B; alternate brakes on system A","Antiskid on both; autobrake only with normal brakes","Brake temperatures shown on the lower DU"]},
  {t:"Autobrake",s:"14.20",p:["RTO: below 90 kt no autobraking; at or above 90 kt max braking when thrust levers to IDLE","Landing modes can be set after touchdown before 30 kt","Disarms with speed brake lever down, forward thrust (after 3 s) or manual braking"]},
  {t:"Controls & indications",s:"14.10",p:["Gear panel and lights, manual extension handles, autobrake selector, parking brake"]}]},
 "3":{topics:[
  {t:"Icing definition",s:"3.20",p:["Icing: OAT/TAT 10 °C or below with visible moisture, or contaminated ramps/taxiways/runways"]},
  {t:"Engine & wing anti-ice",s:"3.20",p:["Engine anti-ice ON on the ground and in flight in icing; ignition on with anti-ice","Wing anti-ice uses bleed air; ground and flight use per SP.16"]},
  {t:"Window & probe heat",s:"3.20",p:["Window heat protects against ice and bird strike; probe heat for pitot, AOA, TAT","Windshield wipers and rain repellent (if installed)"]},
  {t:"Controls & indications",s:"3.10",p:["Window heat, probe heat, engine and wing anti-ice panels; COWL/WING valve lights"]}]},
 "4":{topics:[
  {t:"Mode control panel",s:"4.10",p:["Speed, vertical (VNAV, LVL CHG, V/S, ALT HOLD) and lateral (LNAV, HDG SEL, VOR/LOC, APP) modes","Altitude window sets the level-off target"]},
  {t:"Autopilot & flight director",s:"4.20",p:["A/P engages in CMD or CWS; not below 400 ft AGL after takeoff","Two autopilots for autoland (approach with both engaged)","Single channel: disengage by 50 ft AGL"]},
  {t:"Autothrottle",s:"4.20",p:["Speed/thrust modes shown on FMA; disengage switch push twice to clear lights","Recommended in takeoff and climb"]}]},
 "5":{topics:[{t:"Radios & audio",s:"5.10",p:["Radio tuning panels, audio control panels, PA and interphone","Primary ATC on the ground: VHF on the top antenna","No HF during refueling"]},{t:"Datalink & recorders",s:"5.20",p:["ACARS for non-critical messages (PDC, D-ATIS, W&B, takeoff data when verified)","CVR and flight recorder"]}]},
 "8":{topics:[{t:"Engine & APU fire",s:"8.20",p:["Overheat and fire detection loops; fire switch pulls to isolate","Two engine bottles, either or both can go to either engine; the APU has one bottle of its own"]},{t:"Cargo & other",s:"8.20",p:["Forward and aft cargo smoke detection and extinguishing","Wheel well fire detection (WHEEL WELL light)"]},{t:"Controls & indications",s:"8.10",p:["Overheat/fire protection panel, cargo fire panel, master fire warning, test switches"]}]},
 "10":{topics:[{t:"Display system",s:"10.11",p:["Six display units: PFDs, NDs, upper and lower centre display","Display source and EFIS control panels for reconfiguration"]},{t:"Standby & air data",s:"10.16",p:["Standby instruments don't meet RVSM accuracy","RVSM: max in-flight CAPT/F/O altitude difference 200 ft"]}]},
 "11":{topics:[{t:"FMC & CDU",s:"11.10",p:["FMC computes LNAV/VNAV, performance and thrust limits; CDU pages for entry","Changes are verified by the other pilot before EXEC"]},{t:"Navigation sensors",s:"11.20",p:["ADIRUs (alignment not above 78°15′), GPS, radio navigation","Terrain display is not for navigation"]}]},
 "15":{topics:[{t:"Aural & visual warnings",s:"15.10",p:["Master fire warning, master caution, takeoff configuration and cabin altitude warnings","Cabin altitude warning above 10,000 ft"]},{t:"Configuration warnings",s:"15.20",p:["Gear warning: gear not down, thrust idle, below 800 ft; can't silence below 200 ft RA","Altitude alert 900 ft before; deviation alert at 200 ft"]},{t:"GPWS & windshear",s:"15.20",p:["Look-ahead terrain, obstacle alerts, RAAS","Predictive windshear alerts below 1,200 ft RA"]}]},
 "L":{topics:[{t:"Airplane general",s:"L.10",p:["Tailwind 10 kt · slope ±2% · 41,000 ft · takeoff/landing 8,400 ft"]},{t:"Weights",s:"L.10",p:["Taxi 79,242 · takeoff 79,015 · landing 65,317 · ZFW 62,731 kg"]},{t:"Systems limits",s:"L.10",p:["ΔP 9.1 psi · autoland 25/20/10 kt · APU 17,000/10,000/41,000 ft · flaps 20,000 ft · fuel 453 kg rules"]}]},
 "NP":{topics:[{t:"Philosophy",s:"NP.11",p:["Flows by area of responsibility, then the checklist verifies","Full use of automation assumed; coordinate with ground crew before hydraulics, controls or airplane movement"]},{t:"Procedures by phase",s:"NP.21",p:["Preflight → before start → pushback → before taxi → takeoff → climb/cruise → descent → approach → landing → shutdown → secure"]}]},
 "SP":{topics:[{t:"Adverse weather",s:"SP.16",p:["Icing definition and cold-weather procedures","Severe turbulence in cruise"]},{t:"Other procedures",s:"SP.1",p:["System tests, alternate engine starts, non-routine operations"]}]},
 "PD":{topics:[{t:"Dispatch tables",s:"PD.10",p:["Takeoff field, climb and obstacle limit weights; corrections for slope, wind, wet runway"]}]},
 "PI":{topics:[{t:"In-flight tables",s:"PI.10",p:["Takeoff speeds, VREF, flap maneuver speeds, cruise, holding, engine-out, non-normal landing distance"]}]},
 "1":{topics:[{t:"Dimensions & panels",s:"1.10",p:["Principal dimensions and turning radius","Flight deck panel arrangement"]},{t:"Emergency equipment",s:"1.40",p:["Oxygen, emergency lighting and portable equipment","Overwing exit handle covers installed before carrying passengers"]}]}
},
afm:[
 {m:/Front/i,t:"Front matter",keys:["Revision record, list of pages and applicability (737-600/-700/-800/-900)"]},
 {m:/Section 1/i,t:"Limitations",keys:["The certified limits; where the FCOM and AFM differ, the AFM governs","Weights, speeds, CG, powerplant, systems and kinds-of-operation limits"]},
 {m:/Section 2/i,t:"Normal Procedures",keys:["Certified normal procedures, e.g. operation on standby electrical power and IRS MagVar procedures"]},
 {m:/Section 3/i,t:"Non-Normal Procedures",keys:["Certified non-normal procedures; QRH checklists are built from these"]},
 {m:/Section 4/i,t:"Performance",keys:["Certified takeoff and landing performance; source data for dispatch tools"]},
 {m:/Appendix 11/i,t:"Landing gear extended operation",keys:["Appendix for flights with the landing gear extended (limits and performance)"]},
 {m:/Appendix 26/i,t:"CFM56-7B27 derated to 7B26",keys:["Appendix for engines operated at the 7B26 derated rating"]}],
wb:[
 {m:/Introduction|737-800|Highlights|Table Of Contents|Airplane Configuration|Interior Effectivity/i,t:"Introduction & configuration",keys:["Revision highlights, effectivity and the airplane configuration covered"]},
 {m:/General Information|Dimensions|Balance Reference|Factors|Certified Weight/i,t:"General, balance reference & weight limits",keys:["Definitions (usable/unusable fuel, ZFW…), body stations and MAC reference","Certified weight and CG limits"]},
 {m:/Stabilizer|Landing Gear And Flap/i,t:"Takeoff stab trim & configuration moments",keys:["Takeoff horizontal stabilizer settings","Moment changes from gear and flap movement"]},
 {m:/Fuel/i,t:"Fuel",keys:["Usable: mains ≈ 4,876 L each, center ≈ 16,273 L, total ≈ 26,045 L","Density 0.7549–0.8507 kg/L; load mains equally first, then center","Mains full if center holds more than 453 kg"]},
 {m:/Fluids|Water|Waste/i,t:"Fluids, water & waste",keys:["Oil, IDG, hydraulic and potable water/waste quantities and arms"]},
 {m:/Passenger|Interior Arrangement/i,t:"Passengers & cabin",keys:["Standard passenger/crew weight allowances","Main-deck seating arrangement (20C/135Y)"]},
 {m:/Cargo/i,t:"Cargo",keys:["Forward and aft compartment load limits, dimensions and tie-downs"]},
 {m:/Jack|Weighing|Towing|Component|Loading Schedule/i,t:"Ground handling & loading schedule",keys:["Jacking, weighing, towing/tipping limits, component weights, loading schedule development"]}]
};
})();
