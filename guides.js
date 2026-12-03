/* 737 STATION — FCOM & MMEL study guides.
   "Key to keep" points are short study summaries written for training.
   The index under each chapter is built from the unlocked manuals on the device. */
window.GUIDES={
fcom:[
 {k:"L",t:"Limitations",lead:"Operating limits from the AFM plus Boeing operational information. Items marked # in the FCOM are memory items.",keys:[
  "Max takeoff & landing tailwind <b>10 kt</b> · runway slope <b>±2%</b>",
  "Max operating altitude <b>41,000 ft</b> · max takeoff/landing altitude <b>8,400 ft</b> pressure altitude",
  "Weights (this fleet): taxi <b>79,242</b> · takeoff <b>79,015</b> · landing <b>65,317</b> · zero fuel <b>62,731 kg</b>",
  "Severe turbulence (climb/descent) <b>280 KIAS / M.76</b>, whichever is lower",
  "Max cabin differential (relief valves) <b>9.1 psi</b>",
  "Autopilot: not below <b>400 ft AGL</b> after takeoff; single channel approach — disengage by <b>50 ft AGL</b>; no aileron trim with A/P engaged",
  "Autoland: max headwind <b>25</b>, crosswind <b>20</b>, tailwind <b>10 kt</b>; G/S <b>2.5°–3.25°</b>; flaps 30 or 40, both engines",
  "No LVL CHG on final approach below <b>1,000 ft AFE</b>",
  "APU: bleed <b>17,000 ft</b>; bleed + electrical in flight <b>10,000 ft</b>; electrical <b>41,000 ft</b>; 3 aborted starts → <b>15 min</b> cooling; run <b>2 min</b> before using bleed",
  "Flaps extended max <b>20,000 ft</b>; no holding in icing with flaps extended; no speedbrakes below <b>1,000 ft RA</b>; never beyond FLIGHT detent in flight",
  "Fuel temp max <b>49 °C</b>; min <b>−43 °C</b> or freeze point +3 °C (higher); random imbalance max <b>453 kg</b>; mains full if center tank > <b>453 kg</b>",
  "Ignition ON for takeoff, landing, heavy rain and anti-ice operation · no reverse thrust in flight",
  "RVSM: max in-flight CAPT/F/O altitude difference <b>200 ft</b>"]},
 {k:"NP",t:"Normal Procedures",lead:"Normal procedures philosophy, configuration check, crew duties, area-of-responsibility flows and the normal procedures by phase.",keys:[
  "Normal procedures confirm each phase that the airplane condition is satisfactory and the flight deck configuration is correct",
  "They assume all systems work and full use of automation (LNAV, VNAV, autopilot, autothrottle, autoland); manual flight for proficiency is still allowed",
  "Done by memory and scan flow; coordinate with ground crew before hydraulic pressurization, control surface movement or airplane movement",
  "Before start a wrong system light → check the DDG (or operator equivalent) for dispatch effect; after start a warning/caution → do the NNC",
  "Caution that clears after master caution reset during recall → check DDG; no NNC needed",
  "Preflight/postflight duties split Captain / F/O; in flight duties split PF / PM by area of responsibility"]},
 {k:"SP",t:"Supplementary Procedures",lead:"Procedures used only when needed: adverse weather, engine start variations, system tests and non-routine operations.",keys:[
  "Icing conditions: OAT (ground) or TAT (flight) <b>10 °C or below</b> with visible moisture, or contamination on ramps/taxiways/runways",
  "Engine anti-ice must be ON during all ground operations and in flight when icing conditions exist or are expected",
  "Severe turbulence in cruise: use the Severe Turbulence supplementary procedure",
  "Includes cold-weather, hot-weather, windshear and engine start variations (battery, ground air, crossbleed)"]},
 {k:"PD",t:"Performance Dispatch",lead:"Dispatch performance tables: takeoff field/climb/obstacle limit weights, landing limits and corrections.",keys:[
  "Field and climb limit weights for dry and wet runways, with corrections for slope and wind",
  "Use your operator's performance tool/EFB for real dispatch; tables are for training and cross-checks"]},
 {k:"PI",t:"Performance Inflight",lead:"In-flight tables: takeoff speeds, VREF, flap maneuver speeds, climb/cruise/holding, engine-out and non-normal landing distance.",keys:[
  "Takeoff speeds dry/wet, stab trim, VREF and flap maneuver speeds",
  "Engine inoperative driftdown, long-range cruise and holding tables",
  "Non-normal configuration landing distance and VREF additives"]},
 {k:"1",t:"Airplane General, Emergency Equipment, Doors, Windows",lead:"Dimensions, flight deck panels, lighting, oxygen, emergency equipment, doors and windows.",keys:[
  "Panel arrangement and principal dimensions / turning radius",
  "Crew and passenger oxygen, emergency lighting and portable equipment locations",
  "Overwing exit handle covers must be installed before departure when carrying passengers"]},
 {k:"2",t:"Air Systems",lead:"Bleed air, air conditioning, equipment cooling and pressurization.",keys:[
  "Two relief valves limit differential pressure to <b>9.1 psi</b>",
  "Pressure controller keeps cabin altitude about <b>8,000 ft</b> at the 41,000 ft ceiling",
  "Cruise mode starts within <b>0.25 psi</b> of the selected FLT ALT",
  "MAN mode: outflow valve full travel takes up to <b>20 s</b>",
  "Temperature selector range ≈ <b>18–30 °C</b>; alternate cooling fan restores flow within ≈ 5 s",
  "No packs in HIGH for takeoff, approach or landing with engine bleeds ON (except fire/smoke checklists)"]},
 {k:"3",t:"Anti-Ice, Rain",lead:"Window heat, probe heat, engine and wing anti-ice, wipers.",keys:[
  "Icing conditions: OAT/TAT <b>≤ 10 °C</b> with visible moisture or contaminated surfaces",
  "Engine anti-ice ON on the ground and in flight in icing conditions; ignition must be on with anti-ice",
  "Wing anti-ice: see SP.16 for ground and in-flight use; don't rely on airframe visual icing cues before turning engine anti-ice on"]},
 {k:"4",t:"Automatic Flight",lead:"AFDS (autopilot/flight director), MCP modes and autothrottle.",keys:[
  "MCP: speed, vertical (VNAV, LVL CHG, V/S, ALT HOLD), lateral (LNAV, HDG SEL, VOR/LOC, APP)",
  "A/P engages in CMD or CWS; not below 400 ft AGL after takeoff",
  "A/T disengage: push switch once; second push extinguishes the lights"]},
 {k:"5",t:"Communications",lead:"Radio tuning, audio control, ACARS, CVR and interphone.",keys:[
  "Use the VHF connected to the top antenna for primary ATC on the ground",
  "Don't operate HF radios during refueling",
  "ACARS only for messages that are safe if delayed or corrupted (PDC, D-ATIS, W&B, takeoff data verified)"]},
 {k:"6",t:"Electrical",lead:"AC/DC generation and distribution, batteries and standby power.",keys:[
  "Two engine IDGs + APU generator supply 115 V AC; three TR units supply <b>28 V DC</b>",
  "Two <b>24 V NiCd</b> batteries (main + auxiliary); voltage range <b>22–30 V</b>",
  "Fully charged batteries give at least <b>60 min</b> of standby power",
  "Static inverter supplies the AC standby bus from the battery on loss of normal power"]},
 {k:"7",t:"Engines, APU",lead:"CFM56-7 indications, EEC, start/ignition, reversers and APU.",keys:[
  "EEC powered above <b>15% N2</b>; ENG FAIL shown below <b>50% N2</b> with start lever IDLE",
  "Starter cutout ≈ <b>56% N2</b>; on the ground the EEC cuts fuel/ignition on a wet start <b>15 s</b> after IDLE",
  "Reversers deploy only with RA < <b>10 ft</b> or air/ground in ground mode; REVERSER light > ≈ 12 s = malfunction",
  "APU start can take up to <b>120 s</b>; normal shutdown after a <b>60 s</b> cooldown"]},
 {k:"8",t:"Fire Protection",lead:"Engine, APU, cargo, wheel-well and lavatory fire/overheat detection and extinguishing.",keys:[
  "Engine and APU overheat/fire detection with fire switch override",
  "Two engine bottles — either or both can be discharged into either engine",
  "Cargo fire detection and extinguishing for the forward and aft holds"]},
 {k:"9",t:"Flight Controls",lead:"Primary controls, stabilizer trim, high-lift devices, speedbrakes and flap load relief.",keys:[
  "Rudder becomes aerodynamically effective at <b>40–60 kt</b> on takeoff",
  "Do not extend flaps above <b>20,000 ft</b>",
  "Flaps 40 load relief: retracts to 30 above <b>163 kt</b>, re-extends below <b>158 kt</b>",
  "Auto speedbrake on landing needs ARMED, RA < 10 ft, strut compression; SPEEDBRAKES EXTENDED light in landing config or below <b>800 ft</b>",
  "Autoslats driven by system B, backed by system A through the PTU"]},
 {k:"10",t:"Flight Instruments, Displays",lead:"Common display system (CDS), PFD/ND, standby instruments, air data and clocks.",keys:[
  "Six display units; display source and EFIS control selections",
  "Standby instruments do not meet RVSM accuracy",
  "Know the display failure reconfigurations (see QRH 10.x)"]},
 {k:"11",t:"Flight Management, Navigation",lead:"FMC/CDU, IRS, GPS, radio navigation, weather radar and TCAS.",keys:[
  "ADIRU alignment not above <b>78°15′</b> latitude",
  "No magnetic-reference operations where IRS MagVar errors exceed <b>5°</b>",
  "Terrain display is not for navigation; no look-ahead terrain within 15 NM of airports not in the database"]},
 {k:"12",t:"Fuel",lead:"Tanks, pumps, crossfeed, quantity indication and fuel alerts.",keys:[
  "Mains must be full if center tank holds more than <b>453 kg</b>",
  "Random imbalance max <b>453 kg</b>; scheduled imbalance zero",
  "No intentional dry running of a center tank pump (LOW PRESSURE light on)",
  "Center pump LOW PRESSURE may flicker up to ≈ <b>5 min</b> before the master caution comes on"]},
 {k:"13",t:"Hydraulics",lead:"Systems A, B and standby; PTU; landing-gear transfer unit.",keys:[
  "Systems A and B normal pressure <b>3,000 psi</b>; standby system (one electric pump) powers thrust reversers, rudder, LE flaps/slats (extend only) and standby yaw damper",
  "Ground use of electric pumps needs at least <b>760 kg</b> in the related main tank",
  "PTU uses system A pressure to drive system B fluid for autoslats/LE devices if B EDP pressure is lost",
  "Reservoir shows ≈ <b>20%</b> when fluid is at the standpipe top"]},
 {k:"14",t:"Landing Gear",lead:"Gear operation, manual extension, brakes, autobrake, antiskid and steering.",keys:[
  "RTO autobrake: rejected below <b>90 kt</b> = no autobraking; at or above 90 kt = max braking when thrust levers go to IDLE",
  "Landing autobrake can be selected after touchdown before slowing through <b>30 kt</b>",
  "Autobrake disarms with speedbrake lever DOWN, forward thrust advanced (after 3 s), or manual braking",
  "Normal brakes on system B, alternate brakes on system A; don't brake before touchdown"]},
 {k:"15",t:"Warning Systems",lead:"Master caution, configuration and cabin altitude warnings, GPWS, windshear, altitude alert, RAAS.",keys:[
  "Cabin altitude warning above <b>10,000 ft</b>",
  "Gear warning: gear not down & locked, thrust idle, below <b>800 ft</b>; can't silence below <b>200 ft RA</b>",
  "Altitude alert at <b>900 ft</b> before selected altitude; deviation alert at <b>200 ft</b>",
  "Predictive windshear alerts below <b>1,200 ft RA</b>; GPWS below-glideslope can be inhibited below 1,000 ft RA"]}
],
mmel:{
 general:[
  "The <b>MMEL</b> is the FAA master list; your airline's approved <b>MEL</b> governs dispatch",
  "Columns: <b>1</b> repair category · <b>2</b> number installed · <b>3</b> number required for dispatch · <b>4</b> remarks or exceptions",
  "Repair categories (FAA preamble): <b>A</b> as stated in remarks · <b>B</b> 3 consecutive calendar days · <b>C</b> 10 days · <b>D</b> 120 days",
  "<b>(M)</b> = maintenance procedure required · <b>(O)</b> = operational (crew) procedure required — from the Boeing Dispatch Deviations Guide",
  "Many reliefs say <b>“Except for ER operations”</b> — they don't apply to ETOPS",
  "Always check the 737-800 (-600/-700/-800/-900) line of the item, not the Classic (-300/-400/-500) line"],
 ata:{
  "21":["One pack may be inoperative (Cat C, except ER) if you stay at or below <b>FL250</b>"],
  "22":["Autopilot items: reliefs usually require not using the autopilot below 1,500 ft AGL and approach minimums not requiring the autopilot"],
  "24":["One engine-driven generator may be inop (Cat B, except ER) if the APU generator works and is used throughout the flight","APU generator may be inop (Cat C, except ER)"],
  "26":["Dual-loop detection: one loop per engine may be inop (except ER beyond 120 min)"],
  "28":["Center tank pump inop: tank empty and pump deactivated, or fueled with conditions (enough main-tank fuel to divert if the other pump fails, ZFW and balance adjusted)"],
  "30":["Wing anti-ice valve inop closed: no flight in known or forecast icing"],
  "32":["Antiskid inop (Cat C, M/O): channel deactivated and AFM performance decrements applied — no reduced-thrust (assumed temp) takeoff with antiskid inop"],
  "34":["Mach indication inop on the -800: at or below <b>FL280</b> and <b>320 KIAS</b>"],
  "35":["Automatic oxygen mask presentation inop: alternate deployment checked and at or below <b>FL300</b>"],
  "36":["Isolation valve inop (except ER > 120 min): valve stays closed and no flight in known or forecast icing"],
  "49":["APU inop (Cat C, except ER) if procedures don't require it, plus a tail-cone heat-damage check"]
 },
 ataNames:{"21":"Air Conditioning","22":"Auto Flight","23":"Communications","24":"Electrical Power","25":"Equipment / Furnishings","26":"Fire Protection","27":"Flight Controls","28":"Fuel","29":"Hydraulic Power","30":"Ice and Rain Protection","31":"Indicating / Recording","32":"Landing Gear","33":"Lights","34":"Navigation","35":"Oxygen","36":"Pneumatics","38":"Water / Waste","46":"Information Systems","47":"Inert Gas (NGS)","49":"Airborne Auxiliary Power","52":"Doors","73":"Engine Fuel & Control","74":"Ignition","75":"Engine Air","77":"Engine Indicating","78":"Exhaust","79":"Engine Oil","80":"Starting"}
}};
