/* Fuelogic site search
   ---------------------------------------------------------------------------------
   Adds a search field to the header (top bar on desktop, icon + menu field on phones)
   and a search panel with live results.

   What it searches (built when the page loads, so it stays up to date):
   1. Every option in the header menu and its dropdowns, using whatever link each option
      has. When you replace a "#" placeholder with your own page, search follows it.
   2. Footer and top-bar links (Site Locator, Mylogic, Privacy Policy, Slavery Statement…).
   3. Phone / WhatsApp contacts.
   4. Sections of the homepage and About us page (PAGE_SECTIONS below).
   Each entry also has extra keywords (KEYWORDS below) so "red diesel", "jobs" or
   "electric" find the right page. Add more keywords or sections whenever you like.

   Every result opens a real local page: while a menu option is still a "#" placeholder,
   LOCAL (below) sends it to the closest local page or section; options with no page yet are hidden.

   Shortcuts: Ctrl+K / ⌘K or "/" opens search, ↑ ↓ to move, Enter to open, Esc to close.
*/
(function () {
  'use strict';

  // ---- Extra words people might type, keyed by option name (lower case) ----
  const KEYWORDS = {
    'home': 'homepage start main',
    'about us': 'about company who we are history story team independent broker',
    'meet the team': 'staff people team contacts account manager',
    'how we help': 'help service support process how it works',
    'products & services': 'products services solutions what we do',
    'fuel bill analysis': 'free analysis save savings saving money cheaper reduce cut cost costs price prices pricing compare comparison review bills invoice audit spend quote',
    'fuel solutions': 'fuel solution supply options',
    'ev solutions': 'electric vehicle ev charging charger charge points shell recharge greenlogic ev card rapid charging',
    'carbon offsetting': 'carbon co2 emissions net zero offset offsetting sustainability',
    'adblue': 'adblue def diesel exhaust fluid',
    'additives': 'fuel additive treatment',
    'insurance': 'fleet insurance cover',
    'monitoring device': 'tank monitoring gauge telemetry sensor level',
    'tank solutions': 'fuel tank storage bunded tanks',
    'fuel cards': 'fuel card cards fleet card forecourt diesel petrol compare cards',
    'prime card': 'prime card no site surcharges diesel network',
    'shell card': 'shell card',
    'shell electric': 'shell recharge electric ev charging card',
    'esso card connect': 'esso card',
    'fastfuel texaco': 'texaco fastfuel card',
    'uk fuels': 'ukfuels card network',
    'keyfuels': 'key fuels card bunker network',
    'supermarket': 'supermarket fuelgenie card',
    'pay as you go': 'payg pay as you go card no contract',
    'bulk fuels': 'bulk fuel delivery deliveries tanker diesel red diesel gas oil heating oil',
    'gas oil': 'red diesel gasoil agricultural plant machinery off road',
    'kerosene': 'heating oil boiler kero',
    'gtl': 'gas to liquid cleaner diesel shell gtl',
    'hvo': 'hydrotreated vegetable oil renewable diesel biofuel green diesel',
    'rdco forms': 'rdco forms registered dealer controlled oil hmrc paperwork',
    'greener fuels': 'green greener sustainability sustainable low carbon emissions environment net zero',
    'apply': 'apply application sign up open account',
    'fuel card': 'apply for a fuel card application',
    'bulk fuel': 'apply bulk fuel account application',
    'other services': 'apply other services application',
    'careers': 'jobs job vacancies vacancy work hiring recruitment apply cv apprentice apprenticeship trainee sales credit control kelvedon',
    'contact us': 'contact phone email call help support enquiry enquiries address office message form get in touch',
    'site locator': 'find fuel station forecourt map near me locate sites',
    'mylogic login': 'mylogic account portal online login log in sign in manage cards',
    'mylogic': 'mylogic my logic portal platform online account bulk login log in sign in orders invoices statements deliveries password new launch launched live',
    'privacy policy': 'privacy gdpr data cookies policy',
    'slavery statement': 'modern slavery statement',
    'emergency fuel line': 'emergency urgent out of hours fuel now 24 hour',
    'sales': 'sales phone call telephone number',
    'chat on whatsapp': 'whatsapp chat message'
  };

  // ---- Page sections (title, page, anchor, description, keywords) ----
  const PAGE_SECTIONS = [
    ['What we analyse', 'homepage-new-design.html', 'what-we-analyse', 'Fuel pricing, additional charges, fuel usage and current arrangements', 'pricing charges usage arrangements analyse'],
    ['Why choose Fuelogic?', 'homepage-new-design.html', 'why-fuelogic', 'Independent advice. Smarter fuel decisions.', 'why choose benefits independent'],
    ['Our approach', 'homepage-new-design.html', 'our-approach', 'Analyse, identify, recommend, source and manage', 'approach process steps how it works'],
    ['Sectors we work with', 'about-us.html', 'sectors', 'Construction, transport, manufacturing, retail, healthcare and more', 'sectors industries construction transport logistics manufacturing retail hospitality healthcare public facilities agriculture forestry'],
    ['Customer reviews', 'homepage-new-design.html', 'reviews', 'What our customers say about Fuelogic', 'reviews testimonials feedback rating stars'],
    ['Get your free fuel bill analysis', 'homepage-new-design.html', 'cta-band', 'Send us your fuel bills — no obligation', 'free analysis save savings bills quote'],
    ['Our story', 'about-us.html', 'our-story', 'How Fuelogic started and grew', 'story history founded about'],
    ['Who we are today', 'about-us.html', 'who-we-are', 'The Fuelogic team and what we do', 'today team company who we are'],
    ['Our brand', 'about-us.html', 'our-brand', 'The Fuelogic rebrand', 'brand rebrand logo'],
    ['What we’re known for', 'about-us.html', 'known-for', 'Saving money, competitive pricing, fuel cost management and service', 'known for reputation service pricing'],
    ['Diesel (DERV)', 'diesel.html', 'diesel','Road diesel for lorries, HGVs, vans, buses and coaches', 'diesel derv white diesel road diesel fleet bulk hgv lcv'],
    ['What is DERV?', 'diesel.html', 'what-is-derv', 'Diesel Engine Road Vehicle fuel explained', 'derv diesel engine road vehicle white diesel'],
    ['What is FAME?', 'diesel.html', 'fame', 'Renewable biodiesel and the RTFO rules', 'fame biodiesel rtfo renewable regulations fatty acid methyl esters'],
    ['Gas Oil (red diesel)', 'gas-oil.html', '', 'Red diesel for off-road vehicles and machinery', 'gas oil gasoil red diesel off road agricultural plant machinery bulk'],
    ['What is red diesel?', 'gas-oil.html', 'about-gas-oil', 'Red dye, Customs and Excise rules and duty rates', 'red diesel red dye duty rate customs excise white diesel'],
    ['Red diesel entitlement', 'gas-oil.html', 'entitlement', 'Who can use red diesel since April 2022', 'red diesel entitlement rules april 2022 heating agriculture horticulture railway fish farming forestry'],
    ['Red diesel specification', 'gas-oil.html', 'specification', 'BS2869 Class A2, Class D and EN590 standards', 'specification bs2869 class a2 class d en590 sulphur cetane'],
    ['What does red diesel power?', 'gas-oil.html', 'industries', 'Tractors, agricultural vehicles, mowers and snow clearing', 'industries tractors agricultural vehicles mowing snow clearing unlicensed'],
    ['Kerosene', 'kerosene.html', '', 'Heating oil for homes and businesses, aviation and agriculture', 'kerosene kero paraffin 28 second oil heating oil boiler bulk'],
    ['What is kerosene?', 'kerosene.html', 'about-kerosene', 'Low viscosity, lower freezing point, higher flash point than gas oil', 'what is kerosene paraffin 28 second oil viscosity freezing flash point shelf life'],
    ['What is kerosene used for?', 'kerosene.html', 'uses', 'Aviation, heating homes and businesses, machinery, lighting oil and cleaning', 'kerosene uses jet fuel aviation heating lighting oil cleaning agent engines'],
    ['How is kerosene made?', 'kerosene.html', 'how-its-made', 'Fractional distillation of crude oil at 150–275°C', 'how is kerosene made fractional distillation crude oil density technical information'],
    ['AdBlue', 'adblue.html', '', 'AdBlue in 20L packs, 1000L IBCs and large bulks, delivered nationwide', 'adblue ad blue def diesel exhaust fluid urea scr ibc 20l pack bulk pump storage tank'],
    ['How AdBlue works', 'adblue.html', 'how-it-works', '32.5% urea in purified water, dosed into the exhaust to turn NOx into nitrogen and water', 'what is adblue how does adblue work urea solution scr catalyst nox ecu dosing consumption'],
    ['What does AdBlue do?', 'adblue.html', 'what-it-does', 'Euro 4 and Euro 5 emission standards, Selective Catalytic Reduction', 'what does adblue do euro 4 euro 5 emission standards selective catalytic reduction scr hgv nox soot'],
    ['Advantages of AdBlue', 'adblue.html', 'advantages', 'Around 85% of NOx converted, 2–5% less fuel, no extra maintenance', 'adblue advantages benefits nox reduction fuel saving maintenance scr'],
    ['Our bulk fuels', 'bulk-fuels.html', 'our-fuels', 'Diesel, gas oil, kerosene, AdBlue, HVO and GTL', 'bulk fuels delivery quote tanker'],
    ['Our full list of fuel cards', 'fuel-cards.html', 'card-list', 'Shell Multi Network, Shell Commercial, UK Fuels, Esso, Shell Electric, Keyfuels, Texaco, Prime, Supermarket, Pay as you GO', 'compare cards list all fuel cards range shell commercial multi network esso texaco keyfuels uk fuels prime supermarket payg electric'],
    ['Our partners & networks', 'fuel-cards.html', 'our-networks', 'Shell, Esso, Fastfuels, UK Fuels, Keyfuels and Fuelgenie', 'partners networks shell esso texaco fastfuels uk fuels keyfuels fuelgenie coverage'],
    ['Save money on your fuel bills', 'fuel-cards.html', 'save-money', 'Three steps to your free fuel bill analysis', 'save money savings steps free analysis bills']
  ];
  PAGE_SECTIONS.push(
    ['Greener Fuels', 'greener-fuels.html', '', 'Greenlogic: HVO, GTL, EV charging cards and carbon offsetting', 'greener green fuels greenlogic sustainable low carbon net zero environment eco'],
    ['Greenlogic Energy', 'greener-fuels.html', 'greenlogic', 'Our green division', 'greenlogic green division energy'],
    ['HVO (Hydrotreated Vegetable Oil)', 'hvo.html', '', 'Fossil-free fuel with up to 90% lower emissions', 'hvo hydrotreated vegetable oil fossil free renewable biofuel emissions drop in'],
    ['Why HVO?', 'hvo.html', 'why-hvo', 'Cleaner than diesel or FAME, stable in storage, works in extreme temperatures', 'why hvo benefits fame biodiesel en15940 en 15940 astm d975 storage cold'],
    ['HVO advantages', 'hvo.html', 'advantages', 'Reduce emissions, fossil-free, on and off road', 'advantages benefits emissions freezing temperatures'],
    ['HVO White', 'hvo.html', 'hvo-white', 'On-road HVO that replaces diesel', 'hvo white on road diesel replacement nox'],
    ['HVO Red', 'hvo.html', 'hvo-red', 'Off-road HVO that replaces gas oil', 'hvo red off road gas oil red diesel replacement mcpd'],
    ['GTL (Gas to Liquid)', 'gtl.html', '', 'Cleaner-burning diesel and gas oil alternatives with Shell', 'gtl gas to liquid shell cleaner burn'],
    ['About GTL', 'gtl.html', 'about-gtl', 'Made from natural gas, up to 25% lower NOx and 38% lower particulates', 'about gtl fischer tropsch natural gas cetane paraffinic nox particulates emissions'],
    ['GTL engine approvals', 'gtl.html', 'approvals', 'Approved by DAF, Scania, Caterpillar, Cummins, John Deere and MAN', 'oem approved approval manufacturers daf scania caterpillar cummins john deere man'],
    ['GTL questions', 'gtl.html', 'faq', 'GTL FAQs: blending, delivery, MCPD and how to buy', 'gtl faq questions mix blend pure delivery mcpd generators buy order'],
    ['GTL D', 'gtl.html', 'gtl-d', 'Gas to liquid diesel, a drop-in diesel alternative', 'gtl d diesel alternative drop in'],
    ['GTL G', 'gtl.html', 'gtl-g', 'Gas to liquid gas oil for off-road vehicles', 'gtl g gas oil alternative off road'],
    ['How carbon offsetting works', 'carbon-offsetting.html', 'how-it-works', 'Opt in, choose a category, we secure it, you get a certificate', 'how carbon offsetting works steps process opt in certificate'],
    ['Carbon offset projects', 'carbon-offsetting.html', 'projects', 'Reduction (forestry) or prevention (renewable energy) projects', 'projects reduction prevention forestry renewable energy co2e'],
    ['Carbon verification standards', 'carbon-offsetting.html', 'standards', 'Verra, Climate Action Reserve and Gold Standard', 'verra vcs verified carbon standard climate action reserve gold standard verification certificate'],
    ['Carbon offsetting', 'carbon-offsetting.html', '', 'Offset your fuel with verified forestry or renewable projects', 'carbon offsetting offset credits net zero verra vcs certificate forestry renewable co2']
  );
  PAGE_SECTIONS.push(
    ['Shell Multi Fleet Card', 'shell-card.html', 'multi-fleet', 'Diesel & petrol for vans, cars & LCVs — 3,483 Shell and third-party stations', 'shell multi fleet multi network card coverage vans cars lcv esso total texaco circle k gulf morrisons tesco pace gleaner go+ points'],
    ['Shell Commercial Premium Card', 'shell-card.html', 'commercial-premium', 'Diesel & petrol for HGVs & LCVs — cheaper rates at HGV sites', 'shell commercial premium hgv lorry truck motorway hgv lanes']
  );
  PAGE_SECTIONS.push(
    ['UK Fuels Card', 'uk-fuels.html', 'card', 'Weekly fixed discounted diesel prices at 3,497 UK sites for vans, cars & LGVs', 'uk fuels ukfuels card network diesel vans cars lgv supermarket bp jet murco tesco co-op coop sainsburys applegreen morrisons esso shell texaco gulf pace gleaner total']
  );
  PAGE_SECTIONS.push(
    ['Esso Card™ Connect', 'esso-card-connect.html', 'card', 'Weekly fixed discounted diesel prices at 1,240+ Esso sites — 3,600 UK stations with Shell and BP', 'esso card connect essoconnect network diesel vans cars lcv hgv shell bp nectar tesco clubcard network restrictions']
  );
  PAGE_SECTIONS.push(
    ['Keyfuels Card', 'keyfuels.html', 'card', 'Weekly fixed discounted diesel prices at 3,000+ multi-branded UK sites for vans, cars, LCVs & HGVs', 'keyfuels key fuels card network diesel vans cars lcv hgv m6 toll motorway high speed pumps shell esso bp total texaco jet gleaner tesco murco gulf pace co-op coop morrisons adblue']
  );
  PAGE_SECTIONS.push(
    ['Supermarket Card', 'supermarket.html', 'card', 'Diesel & petrol at 1,350+ Tesco, Morrisons & Sainsbury’s stations for vans, cars & LCVs', 'supermarket fuelgenie fuel genie card tesco morrisons sainsburys diesel petrol vans cars lcv loyalty points adblue lubricants tolls car wash shop']
  );
  PAGE_SECTIONS.push(
    ['Prime Card', 'prime-card.html', 'card', 'Weekly fixed discounted diesel prices with no site surcharges at 3,254 UK sites for vans, cars, LCVs & HGVs', 'prime card network diesel vans cars lcv hgv no site surcharges prime core non core sites shell esso bp total texaco jet gleaner murco gulf pace co-op coop applegreen adblue hvo lpg car wash lubricants pin fill limit network restrictions excludes supermarkets']
  );
  PAGE_SECTIONS.push(
    ['Pay as you GO Card', 'pay-as-you-go.html', 'card', 'Top up your account and get a weekly fixed price at 3,000+ sites — no credit checks, no contract', 'pay as you go payg go card top up prepaid no credit check checks no contract no minimum spend no hidden fees weekly fixed price direct debit start up new business refused credit diesel petrol vans cars hgv lcv']
  );
  PAGE_SECTIONS.push(
    ['Fastfuel Texaco Card', 'fastfuel-texaco.html', 'card', 'Weekly fixed discounted diesel & petrol prices at 3,200+ UK stations for vans, cars & LCVs', 'fastfuel fast fuel fastfuels texaco card network diesel petrol vans cars lcv supermarket network restrictions shell esso bp total jet applegreen gleaner tesco express gulf murco pace morrisons adblue lubricants tolls car wash shop']
  );
  PAGE_SECTIONS.push(
    ['Shell Recharge Electric Charging Card', 'shell-electric.html', 'card', '22,000+ UK charge points — rapid 50–150kW charging on 100% renewable energy', 'shell electric recharge ev electric vehicle charging charge points chargers hybrid cars ubitricity chargepoint chargy newmotion ionity alfen rapid renewable app']
  );
  PAGE_SECTIONS.push(
    ['What we offer', 'products-and-services.html', 'what-we-offer', 'One partner for all your fuel needs', 'what we offer divisions services products range solutions'],
    ['Fuel Cards service', 'products-and-services.html', 'svc-fuel-cards', 'Independent fuel cards with Shell, Esso, Keyfuels, UK Fuels and Texaco', 'fuel cards service independent provider shell esso keyfuels uk fuels texaco'],
    ['Bulk Fuel service', 'products-and-services.html', 'svc-bulk-fuel', 'White & red diesel, HVO, kerosene, GTL, Ultra 35, AdBlue & lubricants', 'bulk fuel delivery white red diesel hvo kerosene gtl ultra 35 adblue lubricants oil'],
    ['EV Solutions service', 'products-and-services.html', 'svc-ev', 'A growing network of fast EV charging points', 'ev electric vehicle charging charge points chargers co2 emissions'],
    ['Fuel Storage service', 'products-and-services.html', 'svc-storage', 'Bulk fuel tanks for commercial or domestic clients', 'fuel storage tanks tank install installation commercial domestic'],
    ['Monitoring Devices service', 'products-and-services.html', 'svc-monitoring', 'Battery-driven radar level monitor that reorders fuel for you', 'monitoring device tank level monitor radar reorder automatic telemetry'],
    ['Greener Fuels service', 'products-and-services.html', 'svc-greener', 'Reliable, competitive greener fuel with nationwide coverage', 'greener fuels green division sustainable low carbon nationwide'],
    ['Our fuel industry partners', 'products-and-services.html', 'our-partners', 'Shell, Esso, Texaco, UK Fuels, Keyfuels and Fuelgenie', 'partners brands shell esso texaco uk fuels keyfuels fuelgenie']
  );
  PAGE_SECTIONS.push(
    ['What we analyse in your fuel bill', 'fuel-bill-analysis.html', 'what-we-analyse', 'Fuel pricing, additional charges, fuel usage and your current arrangement', 'what we analyse fuel bill pricing rates additional charges fees usage volumes buying patterns current arrangement review'],
    ['Free fuel bill analysis in 3 easy steps', 'fuel-bill-analysis.html', 'three-steps', 'Enter your details, upload your current bills, add any extra information', '3 three easy steps how it works enter details upload bills invoices additional information form start free analysis'],
    ['How the free fuel bill analysis works', 'fuel-bill-analysis.html', 'how-it-works', 'Our experts review your bills and handle the complete switch-over', 'how it works free fuel bill analysis savings switch over tailor made solution transparency assurance integrity confidential no obligation'],
    ['Fuel bill analysis request form', 'fuel-bill-analysis-form.html', 'analysis-form-card', 'Request your free analysis: your details, upload your bill, additional information', 'form request apply free fuel bill analysis upload bill invoice statement submit details supplier payment terms credit limit monthly spend']
  );
  PAGE_SECTIONS.push(
    ['Why join our team?', 'careers.html', 'why-join', 'Training, career progression, modern offices in Kelvedon and a supportive team', 'why join work for us benefits training progression culture life at fuelogic'],
    ['Current vacancies', 'careers.html', 'vacancies', 'Open roles in sales and accounts at our Kelvedon office', 'vacancies jobs roles openings positions hiring current opportunities'],
    ['Apprentice Sales Executive', 'careers.html', 'apprentice-sales-executive', 'Sales · Full time · £14,560 pa + commission · NVQ Level 3', 'apprentice apprenticeship sales executive junior entry level nvq school leaver job vacancy'],
    ['Credit & Collections Specialist', 'careers.html', 'credit-collections-specialist', 'Accounts · Full time · £28,000 – £32,000 pa DOE', 'credit control collections accounts finance ledger debt job vacancy'],
    ['Trainee Sales Executive', 'careers.html', 'trainee-sales-executive', 'Sales · Full time · £25,000 pa + commission', 'trainee sales executive graduate entry level job vacancy'],
    ['New Business Developer', 'careers.html', 'new-business-developer', 'Sales · Full time · £28,000 – £30,000 + uncapped commission', 'new business developer business development sales bdm job vacancy'],
    ['Apply for a job', 'careers.html', 'apply', 'Send us your details and upload your CV', 'apply application cv resume upload job form careers']
  );
  PAGE_SECTIONS.push(
    ['FAQs', 'faqs.html', '', 'Frequently asked questions about your account and becoming a customer', 'faq faqs questions answers help support frequently asked'],
    ['Payment terms', 'faqs.html', 'payment-terms', 'What are the standard payment terms?', 'payment terms pay credit account offer letter'],
    ['What is myLogic?', 'faqs.html', 'what-is-mylogic', 'Free 24/7 online account with fleet reports, invoices and prices', 'mylogic online account portal reports transactions pin reminders'],
    ['Get a copy of my invoice', 'faqs.html', 'invoice-copy', 'Download up to 2 years of invoices on myLogic', 'invoice invoices copy statement download bill'],
    ['Lost or stolen card', 'faqs.html', 'lost-stolen-card', 'Tell us immediately on myLogic, by phone or email', 'lost stolen card missing fraud report cancel block'],
    ['Order new cards', 'faqs.html', 'order-new-cards', 'Order extra fuel cards on myLogic, by phone or email', 'order new cards extra additional replacement card'],
    ['Hidden fees?', 'faqs.html', 'hidden-fees', 'No transaction fees, no minimum usage or contract', 'hidden fees charges transaction fee contract minimum usage credit check'],
    ['Where can I use my card?', 'faqs.html', 'where-to-use-card', 'Check the site locator for our networks', 'where use card network stations sites kiosk'],
    ['Card PINs', 'faqs.html', 'pins', 'PINs are needed at most sites; pumps lock after 3 wrong tries', 'pin pins locked wrong pin security'],
    ['Registration numbers on cards', 'faqs.html', 'registration-numbers', 'Not compulsory, but recommended — or emboss driver names', 'registration reg number driver name emboss vehicle'],
    ['Office hours', 'faqs.html', 'office-hours', 'Mon–Fri 9am–5:30pm', 'office hours opening times out of hours telephone'],
    ['Other products on fuel cards', 'faqs.html', 'other-products', 'Restrict cards to certain products to avoid surcharges', 'other products shop surcharge restrict cards purchases']
  );
  PAGE_SECTIONS.push(
    ['Send us a message', 'contact-us.html', 'contact-form', 'Contact form: your details and enquiry', 'contact form message enquiry enquiries email write send question get in touch callback'],
    ['Where we’re based', 'contact-us.html', 'our-office', 'Ground Floor, Tintagel House, London Road, Kelvedon, Essex CO5 9BP', 'address office location where based kelvedon colchester essex co5 9bp tintagel house london road head office'],
    ['Opening hours', 'contact-us.html', 'our-office', 'Monday to Friday, 9am to 5:30pm', 'opening hours office hours open times when closed weekend monday friday']
  );
  PAGE_SECTIONS.push(
    ['EV charging by Greenlogic', 'ev-solutions.html', 'greenlogic', 'Smart, integrated charging on the road, at home and at the office', 'greenlogic smart integrated ev charging home office electric vehicle'],
    ['Shell Recharge charging network', 'ev-solutions.html', 'network', '22,000+ UK charge points, 150kW rapid charging, 20–80% in 30 minutes', 'shell recharge network rapid ultra rapid charge points 150kw ubitricity newmotion ionity chargepoint chargy alfen app'],
    ['EV charging card', 'ev-solutions.html', 'ev-card', 'Shell Recharge card: one card for 22,000+ UK charge points', 'ev card electric charging card fleet apply reduce costs regulations climate'],
    ['EV key benefits', 'ev-solutions.html', 'benefits', 'Contactless payment, 100% renewable energy, lower emissions, accessibility', 'ev benefits contactless renewable energy efficiency emissions accessibility'],
    ['Rewards while you charge', 'ev-solutions.html', 'rewards', 'Costa Coffee and Jamie Oliver deli by Shell while you charge', 'rewards costa coffee jamie oliver deli food shop charge'],
    ['EV charging at Waitrose', 'ev-solutions.html', 'waitrose', 'Up to 800 Shell charge points at 100 Waitrose shops', 'waitrose supermarket charge while you shop 22kw 50kw']
  );
  PAGE_SECTIONS.push(
    ['Fuel storage by Tanklogic', 'tank-solutions.html', 'tanklogic', 'High quality fuel storage tanks, accessories and flexible payment options', 'tanklogic fuel storage tanks tank dispensing accessories flexible payment finance options'],
    ['Commercial fuel tanks', 'tank-solutions.html', 'tanks', 'Metal and plastic tanks from 500 to 120,000 litres, built bespoke', 'commercial tanks fuel tank metal steel plastic 500 litres 120000 litres bespoke sizes sectors environmental'],
    ['Bunded tank range', 'tank-solutions.html', 'range', 'Steel and plastic bunded tanks, cubes to cylinders, professionally installed', 'bunded tanks oil tank cube cylinder range install installation health safety manufacture specification'],
    ['ilogic tank monitoring', 'tank-solutions.html', 'ilogic', 'Radar level monitor with a reorder service — never run out of fuel', 'ilogic monitoring monitor radar level sensor reorder never run out fuel theft emergency delivery telemetry'],
    ['Speak to a tank specialist', 'tank-solutions.html', 'specialist', 'Call 01376 574 410 or email info@fuelogic.co.uk', 'tank specialist advisor contact phone email quote']
  );
  PAGE_SECTIONS.push(
    ['Meet ilogic', 'monitoring-device.html', 'ilogic', "World's first battery driven remote radar level monitor", 'ilogic monitoring device radar level monitor battery remote tank gauge telemetry sensor'],
    ['What ilogic does', 'monitoring-device.html', 'what-it-does', 'Monitors your tank, acts as an anti-theft device and reorders fuel automatically', 'monitor tank level anti theft security fuel theft drop alert reorder automatic dashboard'],
    ['How ilogic works', 'monitoring-device.html', 'how-it-works', 'Monitor, alert, reorder — never run out of fuel again', 'how it works monitor alert reorder low level never run out'],
    ['ilogic key features', 'monitoring-device.html', 'features', 'Weatherproof, accurate up to 4m, no drilling, 5-year battery', 'features weatherproof all weather accuracy 4m installation no drilling battery 5 years long life'],
    ['Speak to an ilogic advisor', 'monitoring-device.html', 'monitor-your-fuel', 'Call 01376 574 410 to find out more about ilogic', 'monitor your fuel save money advisor call phone contact']
  );
  PAGE_SECTIONS.push(
    ['Exocet fuel additives', 'additives.html', 'about', 'Fuelogic are a reseller of Exocet® fuel additives (FAST)', 'exocet fuel additives fast formulate blend fuel quality advice reseller'],
    ['What are fuel additives?', 'additives.html', 'what-are-additives', 'Concentrated products, from 50ml bottles to 1,000 litre IBCs or in bulk', 'what are fuel additives 50ml bottles ibc bulk container sizes performance'],
    ['Benefits of fuel additives', 'additives.html', 'benefits', 'Stops filter plugging, protects against corrosion, improves efficiency, cleans engines', 'benefits plugging filters gauges corrosion tanks pipes fuel efficiency clean engine'],
    ['Exocet Demulsifier', 'additives.html', 'demulsifier', 'Prevents fuel-water emulsions and clears water haze from fuel', 'demulsifier water in fuel emulsion separate dehazer haze clear bright bulk storage'],
    ['Exocet Diesel Defender', 'additives.html', 'diesel-defender', 'Anti-theft dye: 200ml treats 2,000 litres and turns diesel green', 'diesel defender fuel theft dye green deterrent security stolen diesel'],
    ['Exocet Anti Bug Kill', 'additives.html', 'anti-bug-kill', 'Kills and prevents the diesel bug in tanks and vehicles', 'anti bug kill protect diesel bug microbial contamination biocide slime blocked filters'],
    ['Exocet Diesel Supreme', 'additives.html', 'diesel-supreme', 'An additive package for basic EN590 diesel (DERV)', 'diesel supreme premium derv en590 additive package performance fleet'],
    ['Speak to an additives advisor', 'additives.html', 'advisor', 'Call 01376 574 410 to find the right additive', 'additive advisor contact phone help which additive']
  );
  PAGE_SECTIONS.push(
    ['Important information about rebated fuels', 'rdco-forms.html', 'rebated-fuels', 'Red diesel only in excepted machines; marked kerosene for heating only', 'rebated fuel rules red diesel biodiesel excepted machine marked kerosene heating duty rate ulsd petrol not registered'],
    ['Kerosene RDCO form', 'rdco-kerosene-form.html', '', 'Complete and sign online: commercial kerosene (including IHO) and large domestic supplies', 'kerosene rdco form heating oil commercial iho domestic declaration hmrc'],
    ['Gas Oil RDCO form', 'rdco-gas-oil-form.html', '', 'Complete and sign online: partially rebated marked gas oil (red diesel)', 'gas oil rdco form red diesel rebated excepted machines declaration hmrc'],
    ['RDCO usage codes', 'rdco-forms.html', 'usage-codes', 'Codes 1 to 8 and R (reseller), and the declaration you sign', 'rdco usage codes heating agricultural railways marine casc golf domestic reseller rdco number declaration hydrocarbon oil duties act']
  );
  PAGE_SECTIONS.push(
    ['Fuel cost management', 'fuel-solutions.html', 'about', 'Industry leaders in cutting fuel costs, with a vast selection of fuel cost saving utilities', 'fuel solutions cost management cutting fuel costs saving utilities best packages fuel market'],
    ['Products we offer', 'fuel-solutions.html', 'products', 'Fuel Cards, AdBlue, Additives and Bulk Fuel', 'products we offer fuel cards adblue additives bulk fuel solutions range'],
    ['Find the best fuel card', 'fuel-solutions.html', 'fuel-cards', 'Options for any fleet, with 3,000+ fuel stations nationwide', 'best fuel card package fleet large small fuel spend 3000 stations nationwide coverage no route deviation'],
    ['Bulk fuels: keep your fleet moving', 'fuel-solutions.html', 'bulk-fuels', 'National delivery of diesel, gas oil, kerosene, HVO and GTL, including emergencies', 'bulk fuels national delivery emergency diesel gas oil kerosene hvo gtl price quote'],
    ['AdBlue: a simple and effective solution', 'fuel-solutions.html', 'adblue', 'Nationwide AdBlue supply in 20L packs, 1,000L IBCs and large bulks', 'adblue emission standards pollutants diesel 20l packs 1000l ibc bulk nationwide'],
    ['Additives: enhance your fuel', 'fuel-solutions.html', 'additives', 'Fuel additives from 50ml bottles to 1,000 litre IBCs, or in bulk', 'fuel additives enhance fuel quality equipment performance 50ml ibc bulk']
  );
  PAGE_SECTIONS.push(
    ['Business insurance', 'insurance.html', 'about', 'Policies built to match your needs, so you only pay for what you need', 'business insurance insurelogic policy cover protection everyday risks quote'],
    ['What we cover: Non-Motor', 'insurance.html', 'non-motor', '40 types of cover, from Cafe and Cyber to Public Liability and Tradesperson', 'non motor cover cafe care catering events charity cleaning computers construction contract works cyber dentists doctors directors officers drain education employee benefits employers liability engineering inspection environment impairment event excess of loss hobbies clubs hotels guest houses land liability landlord legal protection management liability manufacturing market traders medical malpractice not for profit office professional indemnity property public liability renewable energy restaurants bars shop social enterprise technology life sciences tradesperson'],
    ['What we cover: Motor', 'insurance.html', 'motor', 'Motor Fleet, Motor Trade, Taxi, Marine Cargo and Airside & Aviation Liability', 'motor fleet insurance motor trade taxi marine cargo airside aviation liability vehicle van lorry hgv'],
    ['Partnered with Evergreen', 'insurance.html', 'evergreen', 'Get a quote: complete the form and attach your current schedules', 'evergreen insurance services partner quote enquire schedules expert'],
    ['Why we partnered with Evergreen', 'insurance.html', 'why-evergreen', 'Multi award-winning and voted UK’s most ethical insurance broker', 'evergreen award winning ethical broker natural world charity donate'],
    ['Our specialists', 'insurance.html', 'specialists', 'An ethical broker that gives part of its commission to charity partners', 'specialists ethical broker commission charity partners natural world'],
    ['How Evergreen have helped others', 'insurance.html', 'charity', 'Education hubs, schools and food donations around the world', 'charity stories education hub lusaka otter tanzania emagnevy school vegetarian society seed madagascar food donation']
  );
  PAGE_SECTIONS.push(
    ['Mylogic is live!', 'mylogic.html', 'mylogic-live', 'A simpler way to manage your fuel account: bulk account, orders, invoices and deliveries', 'mylogic launch launched live new platform bulk account orders invoices deliveries secure password log in sign in'],
    ['Mylogic: this change is for bulk only', 'mylogic.html', 'bulk-only', 'Fuel card accounts can still be accessed as normal', 'mylogic bulk only fuel card accounts as normal']
  );
  const PAGE_NAMES = { 'homepage-new-design.html': 'Homepage', 'fuel-solutions.html': 'Fuel Solutions page', 'about-us.html': 'About us page', 'fuel-cards.html': 'Fuel Cards page', 'uk-fuels.html': 'UK Fuels page', 'esso-card-connect.html': 'Esso Card Connect page', 'keyfuels.html': 'Keyfuels page', 'supermarket.html': 'Supermarket page', 'pay-as-you-go.html': 'Pay as you GO page','prime-card.html': 'Prime Card page', 'fastfuel-texaco.html': 'Fastfuel Texaco page','shell-electric.html': 'Shell Electric page', 'shell-card.html': 'Shell Card page', 'products-and-services.html': 'Products & Services page', 'fuel-bill-analysis.html': 'Fuel Bill Analysis page', 'fuel-bill-analysis-form.html': 'Analysis request form', 'bulk-fuels.html': 'Bulk Fuels page', 'diesel.html': 'Diesel page', 'kerosene.html': 'Kerosene page', 'adblue.html': 'AdBlue page','greener-fuels.html': 'Greener Fuels page', 'meet-the-team.html': 'Meet the team page', 'how-we-help.html': 'How we help page', 'careers.html': 'Careers page', 'faqs.html': 'FAQs page', 'contact-us.html': 'Contact us page', 'ev-solutions.html': 'EV Solutions page', 'tank-solutions.html': 'Tank Solutions page', 'monitoring-device.html': 'Monitoring Device page', 'additives.html': 'Additives page', 'insurance.html': 'Insurance page','apply.html': 'Apply page', 'mylogic.html': 'Mylogic page','rdco-forms.html': 'RDCO Forms page', 'rdco-kerosene-form.html': 'Kerosene RDCO form', 'rdco-gas-oil-form.html': 'Gas Oil RDCO form', 'apply-fuel-card.html': 'Fuel card application', 'apply-bulk-fuel.html': 'Bulk fuel application', 'apply-other-services.html': 'Other services application', 'bulk-fuel-quote.html': 'Bulk fuel quote' };

  // ---- Where a result goes while its menu / footer link is still a "#" placeholder ----
  // Keyed "group|title" (group = the menu it sits under, "Menu" for top level) or just "title".
  // A value starting with "@" scrolls to that element on the current page instead (e.g. the footer contact column).
  // A real link in the menu always wins over this list. Options with no local page yet are left out of the results.
  const LOCAL = {
    'products & services|carbon offsetting': 'carbon-offsetting.html',
    'products & services|adblue':          'adblue.html',
    'products & services|additives':       'additives.html',
    'products & services|insurance':       'insurance.html',
    'fuel cards|prime card':        'prime-card.html',
    'fuel cards|shell electric':    'shell-electric.html',
    'fuel cards|esso card connect': 'esso-card-connect.html',
    'fuel cards|fastfuel texaco':   'fastfuel-texaco.html',
    'fuel cards|uk fuels':          'uk-fuels.html',
    'fuel cards|keyfuels':          'keyfuels.html',
    'fuel cards|supermarket':       'supermarket.html',
    'fuel cards|pay as you go':     'pay-as-you-go.html',
    'menu|greener fuels':           'greener-fuels.html',
    'greener fuels|hvo':            'hvo.html',
    'greener fuels|gtl':            'gtl.html',
    'greener fuels|carbon offsetting': 'carbon-offsetting.html',
    'menu|apply':                   'apply.html',
    'apply|fuel card':              'apply-fuel-card.html',
    'apply|bulk fuel':              'apply-bulk-fuel.html',
    'apply|other services':         'apply-other-services.html',
    'menu|careers':                 'careers.html',
    'mylogic login':                'mylogic.html',   // the "Mylogic login" links are still "#": search opens the Mylogic page
    'menu|contact us':              '@.ft-contact',
    // footer copies of the same options
    'greener fuels': 'greener-fuels.html', 'ev solutions': 'ev-solutions.html',
    'carbon offsetting': 'carbon-offsetting.html', 'careers': 'careers.html',
    'contact us': '@.ft-contact'
  };
  const isPlaceholder = href => !href || href === '#';
  const localFor = (group, title) => LOCAL[(group + '|' + title).toLowerCase()] || LOCAL[title.toLowerCase()] || null;

  const POPULAR = ['Fuel Bill Analysis', 'Fuel Cards', 'Bulk Fuels', 'Greener Fuels', 'Emergency fuel line', 'Contact us'];

  const header = document.getElementById('header');
  if (!header) return;
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const here = location.pathname.split('/').pop() || 'homepage-new-design.html';

  // ---------------------------------------------------------------- icons
  const ICONS = {
    search: '<path d="M10.5 18a7.5 7.5 0 100-15 7.5 7.5 0 000 15zM21 21l-5.2-5.2"/>',
    page: '<path d="M14 2.5H6.5a2 2 0 00-2 2v15a2 2 0 002 2h11a2 2 0 002-2V8z"/><path d="M14 2.5V8h5.5M8.5 13h7M8.5 17h5"/>',
    section: '<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/>',
    phone: '<path d="M21.5 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 011.6 4.2 2 2 0 013.6 2h3a2 2 0 012 1.7c.1.9.4 1.8.7 2.7a2 2 0 01-.5 2.1L7.5 9.8a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.5c.9.3 1.8.6 2.7.7a2 2 0 011.7 2z"/>',
    chat: '<path d="M21 11.5a8.4 8.4 0 01-12.3 7.4L3 21l2.1-5.6A8.4 8.4 0 1121 11.5z"/>',
    pin: '<path d="M12 22s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>'
  };
  const svg = (name, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

  // ---------------------------------------------------------------- build the index
  const index = [];
  const seen = new Set();
  const clean = s => (s || '').replace(/\s+/g, ' ').trim();
  const add = (entry) => {
    if (isPlaceholder(entry.href)) {                     // swap "#" for the best local page, or leave it out
      const dest = localFor(entry.group, entry.title);
      if (!dest) return;
      if (dest[0] === '@') { entry.href = '#'; entry.sameSelector = dest.slice(1); } else entry.href = dest;
    }
    const [page, hash] = entry.href.split('#');
    if (!entry.sameAnchor && hash && (page === here || page === '') && !/^(tel:|https?:)/.test(entry.href)) entry.sameAnchor = hash;
    const key = (entry.title + '|' + entry.group).toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    const kw = KEYWORDS[entry.title.toLowerCase()] || '';
    entry.keywords = clean((entry.keywords || '') + ' ' + kw);
    entry.hay = norm([entry.title, entry.group, entry.desc, entry.keywords].join(' '));
    entry.titleN = norm(entry.title);
    index.push(entry);
  };

  // 1. Header menu (top level + dropdown options)
  header.querySelectorAll('.nav-list > li').forEach(li => {
    const top = li.querySelector(':scope > .nav-link');
    if (!top) return;
    const topTitle = clean(top.textContent);
    add({ title: topTitle, href: top.getAttribute('href'), group: 'Menu', type: 'page' });
    li.querySelectorAll('.dropdown ul a').forEach(a => add({ title: clean(a.textContent), href: a.getAttribute('href'), group: topTitle, type: 'page' }));
  });

  // 2. Top bar / footer extras (Site Locator, Mylogic, legal pages)
  document.querySelectorAll('.tb-link, .ft-legal a, .ft-col ul a').forEach(a => {
    const href = a.getAttribute('href') || '';
    const title = clean(a.textContent);
    if (!title || href.startsWith('tel:') || href.includes('wa.me')) return;
    if (index.some(e => e.title.toLowerCase() === title.toLowerCase())) return;   // already in the menu
    const isLegal = !!a.closest('.ft-legal');
    add({ title, href, group: isLegal ? 'Legal' : 'Account & tools', type: /locator/i.test(title) ? 'pin' : /mylogic/i.test(title) ? 'user' : 'page' });
  });

  // 3. Contacts
  add({ title: 'Emergency fuel line', href: 'tel:01376317018', group: 'Contact', desc: '01376 317018', type: 'phone' });
  add({ title: 'Sales', href: 'tel:01376574410', group: 'Contact', desc: '01376 574 410', type: 'phone' });
  add({ title: 'Chat on WhatsApp', href: 'https://wa.me/message/KSLTSXOVA354H1', group: 'Contact', desc: 'Message the team on WhatsApp', type: 'chat', external: true });

  // 4. Page sections
  PAGE_SECTIONS.forEach(([title, page, id, desc, keywords]) => {
    const onThisPage = page === here;
    add({ title, href: (onThisPage ? '' : page) + (id ? '#' + id : ''), group: onThisPage ? 'On this page' : (PAGE_NAMES[page] || page), desc, keywords, type: 'section', sameAnchor: onThisPage ? id : null });
  });

  // ---------------------------------------------------------------- matching
  function norm(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function near(a, b) {           // true if a and b differ by at most one edit (for typos)
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0, j = 0, edits = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++edits > 1) return false;
      if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
    }
    return edits + (a.length - i) + (b.length - j) <= 1;
  }
  function score(entry, q, tokens) {
    let s = 0;
    if (entry.titleN === q) s += 120;
    else if (entry.titleN.startsWith(q)) s += 90;
    else if (entry.titleN.includes(q)) s += 60;
    const titleWords = entry.titleN.split(' '), hayWords = entry.hay.split(' ');
    for (const t of tokens) {
      if (titleWords.some(w => w.startsWith(t))) s += 30;
      else if (hayWords.some(w => w.startsWith(t))) s += 14;
      else if (t.length >= 5 && hayWords.some(w => near(w, t))) s += 8;
      else return 0;                // every word typed must match something
    }
    if (entry.group === 'Menu') s += 6;
    if (entry.type === 'section') s -= 4;
    return s;
  }
  // Filler words people type ("how do I apply for a card") that shouldn't have to match
  const STOP = new Set('a an and the for to of in on at my me i we you your our can do does how what where is are it with get need want find about'.split(' '));
  function search(raw) {
    const q = norm(raw);
    if (!q) return [];
    let tokens = q.split(' ').filter(Boolean);
    const meaningful = tokens.filter(t => !STOP.has(t));
    if (meaningful.length) tokens = meaningful;
    return index.map(e => ({ e, s: score(e, q, tokens) })).filter(r => r.s > 0).sort((a, b) => b.s - a.s).slice(0, 8).map(r => r.e);
  }
  const escapeHtml = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function highlight(text, raw) {
    const words = norm(raw).split(' ').filter(w => w.length > 1).sort((a, b) => b.length - a.length);
    let html = escapeHtml(text);
    if (!words.length) return html;
    const re = new RegExp('(' + words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
    return html.replace(re, '<mark>$1</mark>');
  }

  // ---------------------------------------------------------------- UI: triggers
  const shortcut = isMac ? '⌘K' : 'Ctrl K';
  const triggerHtml = `${svg('search', 'ss-ico')}<span class="ss-trigger-text">Search the site</span><kbd>${shortcut}</kbd>`;

  const tbRight = header.querySelector('.tb-inner .tb-group:last-child');
  if (tbRight) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'ss-trigger'; b.setAttribute('aria-label', 'Search the site'); b.innerHTML = triggerHtml;
    tbRight.prepend(b);
  }
  const mbInner = header.querySelector('.mb-inner');
  const menuBtn = header.querySelector('.menu-btn');
  if (mbInner && menuBtn) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'ss-icon-btn'; b.setAttribute('aria-label', 'Search the site'); b.innerHTML = svg('search');
    mbInner.insertBefore(b, menuBtn);
  }
  const nav = header.querySelector('.nav');
  if (nav) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'ss-menu-field'; b.innerHTML = `${svg('search', 'ss-ico')}<span>Search the site</span>`;
    nav.prepend(b);
  }

  // ---------------------------------------------------------------- UI: panel
  const overlay = document.createElement('div');
  overlay.className = 'ss-overlay';
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="ss-panel" role="dialog" aria-modal="true" aria-label="Search the site">
      <div class="ss-field">
        ${svg('search', 'ss-field-ico')}
        <input class="ss-input" type="search" placeholder="Search fuel cards, bulk fuel, careers…" autocomplete="off" spellcheck="false"
               role="combobox" aria-expanded="false" aria-controls="ss-results" aria-autocomplete="list">
        <button class="ss-close" type="button" aria-label="Close search">${svg('close')}<span class="ss-esc">Esc</span></button>
      </div>
      <div class="ss-body">
        <div class="ss-popular">
          <p class="ss-label">Popular searches</p>
          <div class="ss-chips"></div>
        </div>
        <ul class="ss-results" id="ss-results" role="listbox" aria-label="Search results"></ul>
        <div class="ss-empty" hidden></div>
      </div>
      <div class="ss-foot" aria-hidden="true">
        <span><kbd>↑</kbd><kbd>↓</kbd> to move</span><span><kbd>↵</kbd> to open</span><span><kbd>Esc</kbd> to close</span>
      </div>
    </div>`;
  document.body.appendChild(overlay);

  const input = overlay.querySelector('.ss-input');
  const list = overlay.querySelector('.ss-results');
  const popular = overlay.querySelector('.ss-popular');
  const empty = overlay.querySelector('.ss-empty');
  const chips = overlay.querySelector('.ss-chips');
  let results = [], active = -1, lastFocus = null;

  POPULAR.forEach(t => {
    const c = document.createElement('button');
    c.type = 'button'; c.className = 'ss-chip'; c.textContent = t;
    c.addEventListener('click', () => { input.value = t; render(); input.focus(); });
    chips.appendChild(c);
  });

  const iconFor = e => ({ phone: 'phone', chat: 'chat', pin: 'pin', user: 'user', section: 'section' }[e.type] || 'page');
  const subFor = e => e.desc ? `${e.group} · ${e.desc}` : (e.group === 'Menu' ? 'Main menu' : e.group);

  function render() {
    const q = input.value;
    results = search(q);
    active = results.length ? 0 : -1;
    popular.hidden = !!q.trim();
    list.innerHTML = results.map((e, i) => `
      <li role="option" id="ss-opt-${i}" aria-selected="${i === active}">
        <a href="${escapeHtml(e.href || '#')}" class="ss-item" data-i="${i}"${e.external ? ' target="_blank" rel="noopener"' : ''} tabindex="-1">
          <span class="ss-item-ico">${svg(iconFor(e))}</span>
          <span class="ss-item-text"><span class="ss-item-title">${highlight(e.title, q)}</span><span class="ss-item-sub">${escapeHtml(subFor(e))}</span></span>
          ${svg('arrow', 'ss-item-go')}
        </a>
      </li>`).join('');
    const noHits = !!q.trim() && !results.length;
    empty.hidden = !noHits;
    if (noHits) {
      empty.innerHTML = `<p class="ss-empty-title">No results for “${escapeHtml(q.trim())}”</p>
        <p>Try a different word, or talk to us directly:</p>
        <div class="ss-empty-actions"><a href="tel:01376574410">${svg('phone')}Call sales 01376 574 410</a><a href="https://wa.me/message/KSLTSXOVA354H1" target="_blank" rel="noopener">${svg('chat')}Chat on WhatsApp</a></div>`;
    }
    input.setAttribute('aria-expanded', String(results.length > 0));
    updateActive();
  }
  function updateActive() {
    list.querySelectorAll('[role="option"]').forEach((li, i) => li.setAttribute('aria-selected', String(i === active)));
    if (active >= 0) {
      input.setAttribute('aria-activedescendant', 'ss-opt-' + active);
      list.querySelector('#ss-opt-' + active)?.scrollIntoView({ block: 'nearest' });
    } else input.removeAttribute('aria-activedescendant');
  }

  function open() {
    if (!overlay.hidden) return;
    lastFocus = document.activeElement;
    overlay.hidden = false;
    document.documentElement.classList.add('ss-lock');
    void overlay.offsetWidth;            // apply the hidden state first so the fade-in runs
    overlay.classList.add('is-open');
    input.value = ''; render();
    input.focus();                        // focus straight away (also opens the keyboard on phones)
  }
  function close(restoreFocus = true) {
    if (overlay.hidden) return;
    overlay.classList.remove('is-open');
    document.documentElement.classList.remove('ss-lock');
    setTimeout(() => { overlay.hidden = true; }, 160);
    if (restoreFocus && lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function go(i) {
    const e = results[i]; if (!e) return;
    const a = list.querySelector(`.ss-item[data-i="${i}"]`);
    close(false);
    if (header.classList.contains('open') && menuBtn) menuBtn.click();        // close the phone menu
    if (e.sameAnchor || e.sameSelector) {          // already on the right page: glide to the spot
      const target = e.sameSelector ? document.querySelector(e.sameSelector) : document.getElementById(e.sameAnchor);
      if (target) {
        const block = e.sameSelector ? 'center' : 'start';
        target.scrollIntoView({ behavior: 'smooth', block });
        // If the glide gets cut short (e.g. something on the page shifts mid-way), finish the job.
        // Re-landing when it's already in place doesn't move anything.
        let done = false;
        const settle = () => { if (done) return; done = true; window.removeEventListener('scrollend', settle); target.scrollIntoView({ behavior: 'instant', block }); };
        window.addEventListener('scrollend', settle);
        setTimeout(settle, 1500);
        ['wheel', 'touchstart', 'keydown'].forEach(t => window.addEventListener(t, () => { done = true; }, { once: true, passive: true }));   // visitor took over
        if (e.sameAnchor) history.replaceState(null, '', '#' + e.sameAnchor);
        return;
      }
    }
    if (!e.href || e.href === '#') return;
    // Navigate directly (calling a.click() here would be caught by the list's own click handler and cancelled)
    if (e.external) window.open(a.href, '_blank', 'noopener');
    else window.location.href = a.href;
  }

  document.addEventListener('click', ev => {
    if (ev.target.closest('.ss-trigger, .ss-icon-btn, .ss-menu-field')) { ev.preventDefault(); open(); }
  });
  overlay.addEventListener('mousedown', ev => { if (ev.target === overlay) close(); });
  overlay.querySelector('.ss-close').addEventListener('click', () => close());
  input.addEventListener('input', render);
  list.addEventListener('click', ev => {
    const a = ev.target.closest('.ss-item'); if (!a) return;
    ev.preventDefault(); go(+a.dataset.i);
  });
  list.addEventListener('mousemove', ev => {
    const a = ev.target.closest('.ss-item'); if (!a || +a.dataset.i === active) return;
    active = +a.dataset.i; updateActive();
  });
  input.addEventListener('keydown', ev => {
    if (ev.key === 'ArrowDown' && results.length) { ev.preventDefault(); active = (active + 1) % results.length; updateActive(); }
    else if (ev.key === 'ArrowUp' && results.length) { ev.preventDefault(); active = (active - 1 + results.length) % results.length; updateActive(); }
    else if (ev.key === 'Enter' && active >= 0) { ev.preventDefault(); go(active); }
  });
  overlay.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); close(); }
    if (ev.key === 'Tab') {                         // keep focus inside the panel
      const f = [...overlay.querySelectorAll('input, button:not([hidden]), a[href]')].filter(el => el.offsetParent !== null && el.tabIndex !== -1);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
    }
  });
  document.addEventListener('keydown', ev => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
    if ((ev.key === 'k' || ev.key === 'K') && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); overlay.hidden ? open() : close(); }
    else if (ev.key === '/' && !typing && overlay.hidden) { ev.preventDefault(); open(); }
  });

  // Exposed for testing / other scripts (landOnHash is below, outside this block)
  window.FuelogicSearch = { open, close, search: q => search(q).map(e => ({ title: e.title, group: e.group, href: e.href })), size: () => index.length };
})();

/* Land on "page.html#section" links properly (search results and menu links).
   The browser jumps to the section as soon as it exists, but photos and the hero above it are still
   loading and push it down. Re-land once the page has loaded, unless the visitor has started scrolling. */
(function landOnHash() {
  'use strict';
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id || !document.getElementById(id)) return;
  let moved = false;
  const stop = () => { moved = true; };
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(t => window.addEventListener(t, stop, { once: true, passive: true }));
  const land = () => {
    if (moved) return;
    const t = document.getElementById(id);
    if (t) t.scrollIntoView({ behavior: 'instant', block: 'start' });
  };
  land();
  if (document.readyState === 'complete') setTimeout(land, 350);
  else window.addEventListener('load', () => { land(); setTimeout(land, 350); });
})();

/* The header menu's "Home" link, the Fuelogic logo (header and footer) and the breadcrumb "Home" link open the
   homepage without the handshake intro (the user asked for this). They leave a one-time flag that the inline
   script in homepage-new-design.html's head reads and clears. Arriving from outside the site (typing the
   address, a bookmark) still plays the intro. */
document.addEventListener('click', e => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest && e.target.closest('a.nav-link, a.brand, a.ft-logo, .crumbs a');
  if (!a || !/(^|\/)homepage-new-design\.html$/.test(a.getAttribute('href') || '')) return;
  try { sessionStorage.setItem('fl-skip-intro', '1'); } catch (_) { /* storage blocked: intro just plays */ }
});