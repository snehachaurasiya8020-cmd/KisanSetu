// ═══════════════════════════════════════════════════════════════
// KisanSetu — All-India Location Dataset
// All 28 States + 8 Union Territories · Districts · Blocks · Mandis
// ═══════════════════════════════════════════════════════════════
"use strict";

const INDIA_LOCATIONS = {

  // ── STATES & UNION TERRITORIES ────────────────────────────────
  states: [
    // ── ANDHRA PRADESH ─────────────────────────────────────────
    { code:"AP", name:"Andhra Pradesh", nameHi:"आंध्र प्रदेश", region:"South",
      districts:[
        { name:"Guntur",    nameHi:"गुंटूर",    blocks:["Guntur","Ponnur","Bapatla","Repalle"],    mandis:["Guntur Mandi","Bapatla APMC","Ponnur Market"],    crops:["Rice","Chilli","Cotton","Tobacco"] },
        { name:"Kurnool",   nameHi:"कुर्नूल",   blocks:["Kurnool","Nandyal","Adoni","Yemmiganur"], mandis:["Kurnool APMC","Nandyal Mandi","Adoni Market"],     crops:["Rice","Groundnut","Sunflower","Maize"] },
        { name:"Chittoor",  nameHi:"चित्तूर",   blocks:["Chittoor","Tirupati","Madanapalle"],      mandis:["Chittoor Mandi","Madanapalle Market"],             crops:["Tomato","Mango","Groundnut","Rice"] },
        { name:"Krishna",   nameHi:"कृष्णा",    blocks:["Machilipatnam","Gudivada","Vijayawada"],  mandis:["Gudivada APMC","Machilipatnam Mandi"],             crops:["Rice","Banana","Coconut"] },
        { name:"Prakasam",  nameHi:"प्रकाशम",   blocks:["Ongole","Chirala","Markapur"],            mandis:["Ongole APMC","Chirala Market"],                    crops:["Cotton","Chilli","Tobacco","Groundnut"] },
      ]
    },

    // ── BIHAR ──────────────────────────────────────────────────
    { code:"BR", name:"Bihar", nameHi:"बिहार", region:"East",
      districts:[
        { name:"Patna",        nameHi:"पटना",       blocks:["Patna Sahib","Phulwari","Danapur","Maner"],    mandis:["Patna APMC","Maner Mandi"],             crops:["Maize","Wheat","Rice","Lentil"] },
        { name:"Gaya",         nameHi:"गया",        blocks:["Gaya","Bodh Gaya","Aurangabad","Sherghati"],   mandis:["Gaya APMC","Aurangabad Market"],        crops:["Wheat","Maize","Mustard"] },
        { name:"Muzaffarpur",  nameHi:"मुजफ्फरपुर", blocks:["Muzaffarpur","Sitamarhi","Motihari"],         mandis:["Muzaffarpur APMC","Motihari Mandi"],    crops:["Litchi","Banana","Maize","Rice"] },
        { name:"Darbhanga",    nameHi:"दरभंगा",     blocks:["Darbhanga","Madhubani","Samastipur"],         mandis:["Darbhanga APMC","Samastipur Market"],   crops:["Maize","Makhana","Rice"] },
        { name:"Bhagalpur",    nameHi:"भागलपुर",    blocks:["Bhagalpur","Banka","Munger"],                 mandis:["Bhagalpur APMC","Banka Market"],        crops:["Wheat","Maize","Mustard","Jute"] },
      ]
    },

    // ── GUJARAT ────────────────────────────────────────────────
    { code:"GJ", name:"Gujarat", nameHi:"गुजरात", region:"West",
      districts:[
        { name:"Junagadh",  nameHi:"जूनागढ़",  blocks:["Junagadh","Veraval","Keshod","Visavadar"],  mandis:["Junagadh APMC","Keshod Market"],            crops:["Groundnut","Wheat","Cotton","Mango"] },
        { name:"Rajkot",    nameHi:"राजकोट",   blocks:["Rajkot","Morbi","Gondal","Jetpur"],        mandis:["Rajkot APMC","Gondal Mandi"],               crops:["Groundnut","Sesame","Cotton","Wheat"] },
        { name:"Surat",     nameHi:"सूरत",     blocks:["Surat","Bardoli","Mandvi","Kamrej"],       mandis:["Surat APMC","Bardoli Market"],              crops:["Sugarcane","Mango","Rice","Vegetables"] },
        { name:"Anand",     nameHi:"आनंद",     blocks:["Anand","Kheda","Nadiad","Petlad"],         mandis:["Anand APMC","Nadiad Market"],               crops:["Tobacco","Potato","Vegetables","Rice"] },
        { name:"Banaskantha",nameHi:"बनासकांठा",blocks:["Palanpur","Deesa","Dhanera","Tharad"],   mandis:["Deesa APMC","Palanpur Mandi"],              crops:["Potato","Castor","Wheat","Groundnut"] },
      ]
    },

    // ── HARYANA ────────────────────────────────────────────────
    { code:"HR", name:"Haryana", nameHi:"हरियाणा", region:"North",
      districts:[
        { name:"Karnal",    nameHi:"करनाल",    blocks:["Karnal","Nilokheri","Assandh","Indri"],    mandis:["Karnal APMC","Indri Mandi","Nilokheri Market"], crops:["Wheat","Rice","Mustard","Sugarcane"] },
        { name:"Hissar",    nameHi:"हिसार",    blocks:["Hisar","Hansi","Barwala","Narnaund"],      mandis:["Hisar APMC","Hansi Market","Barwala Mandi"],    crops:["Cotton","Wheat","Mustard","Bajra"] },
        { name:"Ambala",    nameHi:"अंबाला",   blocks:["Ambala","Naraingarh","Mullana"],           mandis:["Ambala Grain Market","Naraingarh Mandi"],       crops:["Wheat","Rice","Sugarcane","Vegetables"] },
        { name:"Rohtak",    nameHi:"रोहतक",    blocks:["Rohtak","Bahadurgarh","Beri","Kalanaur"],  mandis:["Rohtak APMC","Bahadurgarh Market"],             crops:["Wheat","Mustard","Vegetables"] },
        { name:"Panipat",   nameHi:"पानीपत",   blocks:["Panipat","Samalkha","Madlauda"],           mandis:["Panipat APMC","Samalkha Mandi"],                crops:["Wheat","Rice","Sugarcane"] },
      ]
    },

    // ── HIMACHAL PRADESH ───────────────────────────────────────
    { code:"HP", name:"Himachal Pradesh", nameHi:"हिमाचल प्रदेश", region:"North",
      districts:[
        { name:"Shimla",   nameHi:"शिमला",   blocks:["Shimla","Rampur","Rohru","Chopal"],    mandis:["Shimla APMC","Rohru Market"],    crops:["Apple","Plum","Cherry","Potato","Peas"] },
        { name:"Kullu",    nameHi:"कुल्लू",  blocks:["Kullu","Manali","Bhuntar","Anni"],     mandis:["Bhuntar APMC","Kullu Market"],   crops:["Apple","Potato","Peas","Maize"] },
        { name:"Mandi",    nameHi:"मंडी",    blocks:["Mandi","Sundernagar","Jogindernagar"], mandis:["Mandi APMC","Sundernagar Mandi"],crops:["Wheat","Maize","Tomato","Ginger"] },
        { name:"Kangra",   nameHi:"कांगड़ा", blocks:["Dharamsala","Palampur","Nurpur"],      mandis:["Palampur APMC","Nurpur Market"], crops:["Rice","Maize","Tea","Ginger"] },
      ]
    },

    // ── JHARKHAND ──────────────────────────────────────────────
    { code:"JH", name:"Jharkhand", nameHi:"झारखंड", region:"East",
      districts:[
        { name:"Ranchi",    nameHi:"रांची",   blocks:["Ranchi","Namkum","Kanke","Ratu"],    mandis:["Ranchi APMC","Namkum Mandi"],       crops:["Rice","Maize","Tomato","Potato"] },
        { name:"Dhanbad",   nameHi:"धनबाद",   blocks:["Dhanbad","Jharia","Nirsa","Topchanchi"],mandis:["Dhanbad APMC"],                  crops:["Rice","Maize","Vegetables"] },
        { name:"Hazaribagh",nameHi:"हजारीबाग", blocks:["Hazaribagh","Giridih","Barkagaon"],  mandis:["Hazaribagh APMC"],                  crops:["Potato","Tomato","Maize","Cauliflower"] },
      ]
    },

    // ── KARNATAKA ──────────────────────────────────────────────
    { code:"KA", name:"Karnataka", nameHi:"कर्नाटक", region:"South",
      districts:[
        { name:"Belgaum",   nameHi:"बेलगाम",   blocks:["Belgaum","Gokak","Bailhongal","Chikkodi"], mandis:["Belgaum APMC","Gokak Market"],        crops:["Sugarcane","Rice","Jowar","Wheat"] },
        { name:"Davangere", nameHi:"दावणगेरे",  blocks:["Davangere","Harihar","Channagiri"],        mandis:["Davangere APMC","Harihar Market"],    crops:["Maize","Cotton","Groundnut","Rice"] },
        { name:"Kolar",     nameHi:"कोलार",     blocks:["Kolar","Chikkaballapura","Mulbagal"],      mandis:["Kolar APMC","Mulbagal Market"],       crops:["Tomato","Ragi","Vegetables","Silk"] },
        { name:"Mysore",    nameHi:"मैसूर",     blocks:["Mysore","Nanjangud","Hunsur","T-Narsipur"],mandis:["Mysore APMC","Nanjangud Market"],     crops:["Rice","Sugarcane","Vegetables","Silk"] },
        { name:"Tumkur",    nameHi:"तुमकुर",    blocks:["Tumkur","Sira","Tiptur","Madhugiri"],      mandis:["Tumkur APMC","Tiptur Coconut Market"],crops:["Coconut","Groundnut","Mulberry","Ragi"] },
      ]
    },

    // ── KERALA ─────────────────────────────────────────────────
    { code:"KL", name:"Kerala", nameHi:"केरल", region:"South",
      districts:[
        { name:"Thrissur",   nameHi:"त्रिशूर",    blocks:["Thrissur","Chalakudy","Kodungallur"],    mandis:["Thrissur APMC","Chalakudy Market"],  crops:["Coconut","Rice","Rubber","Banana"] },
        { name:"Palakkad",   nameHi:"पालक्काड",   blocks:["Palakkad","Shoranur","Ottapalam"],       mandis:["Palakkad APMC","Ottapalam Market"],  crops:["Rice","Coconut","Sugarcane","Vegetables"] },
        { name:"Wayanad",    nameHi:"वायनाड",     blocks:["Mananthavady","Sulthan Bathery","Vythiri"],mandis:["Mananthavady APMC"],               crops:["Coffee","Tea","Pepper","Ginger","Banana"] },
        { name:"Ernakulam",  nameHi:"एर्नाकुलम",  blocks:["Ernakulam","Aluva","Perumbavoor"],       mandis:["Ernakulam APMC","Aluva Market"],     crops:["Rice","Tapioca","Vegetables","Coconut"] },
      ]
    },

    // ── MADHYA PRADESH ─────────────────────────────────────────
    { code:"MP", name:"Madhya Pradesh", nameHi:"मध्य प्रदेश", region:"Central",
      districts:[
        { name:"Indore",    nameHi:"इंदौर",   blocks:["Indore","Mhow","Sanwer","Depalpur"],       mandis:["Indore APMC","Mhow Mandi","Sanwer Market"],         crops:["Wheat","Soybean","Garlic","Onion","Pulses"] },
        { name:"Bhopal",    nameHi:"भोपाल",   blocks:["Bhopal","Hoshangabad","Raisen","Sehore"],   mandis:["Bhopal APMC","Hoshangabad Market","Sehore Mandi"],  crops:["Wheat","Soybean","Pulses","Vegetables"] },
        { name:"Gwalior",   nameHi:"ग्वालियर", blocks:["Gwalior","Bhind","Morena","Sheopur"],      mandis:["Gwalior APMC","Bhind Market","Morena Mandi"],        crops:["Mustard","Wheat","Tomato","Potato"] },
        { name:"Rewa",      nameHi:"रीवा",     blocks:["Rewa","Satna","Sidhi","Panna"],            mandis:["Rewa APMC","Satna Market"],                         crops:["Wheat","Rice","Tomato","Pulses"] },
        { name:"Ujjain",    nameHi:"उज्जैन",  blocks:["Ujjain","Nagda","Ratlam","Mandsaur"],      mandis:["Ujjain APMC","Mandsaur Opium Market","Ratlam Mandi"],crops:["Wheat","Garlic","Onion","Soybean","Opium"] },
      ]
    },

    // ── MAHARASHTRA ────────────────────────────────────────────
    { code:"MH", name:"Maharashtra", nameHi:"महाराष्ट्र", region:"West",
      districts:[
        { name:"Nashik",    nameHi:"नासिक",    blocks:["Nashik","Igatpuri","Niphad","Dindori"],     mandis:["Nashik APMC","Lasalgaon Onion Market","Niphad Mandi"],crops:["Onion","Grapes","Tomato","Pomegranate","Wheat"] },
        { name:"Pune",      nameHi:"पुणे",     blocks:["Pune","Shirur","Baramati","Haveli","Junnar"],mandis:["Pune APMC","Baramati Market","Shirur Mandi"],         crops:["Sugar","Pomegranate","Vegetables","Wheat","Rice"] },
        { name:"Solapur",   nameHi:"सोलापुर",  blocks:["Solapur","Pandharpur","Barshi","Mangalvedha"],mandis:["Solapur APMC","Pandharpur Market","Barshi Mandi"],    crops:["Onion","Sorghum","Cotton","Pomegranate","Sugar"] },
        { name:"Aurangabad",nameHi:"औरंगाबाद", blocks:["Aurangabad","Paithan","Gangapur","Kannad"],  mandis:["Aurangabad APMC","Paithan Market"],                   crops:["Cotton","Soybean","Corn","Sweet Lime","Grapes"] },
        { name:"Kolhapur",  nameHi:"कोल्हापुर", blocks:["Kolhapur","Ichalkaranji","Hatkanangle"],    mandis:["Kolhapur APMC","Ichalkaranji Market"],                crops:["Sugarcane","Rice","Corn","Jaggery"] },
        { name:"Ratnagiri", nameHi:"रत्नागिरी", blocks:["Ratnagiri","Chiplun","Dapoli","Guhagar"],   mandis:["Ratnagiri APMC","Chiplun Market"],                    crops:["Mango","Cashew","Coconut","Rice"] },
      ]
    },

    // ── ODISHA ─────────────────────────────────────────────────
    { code:"OD", name:"Odisha", nameHi:"ओडिशा", region:"East",
      districts:[
        { name:"Cuttack",    nameHi:"कटक",        blocks:["Cuttack","Kendrapara","Jagatsinghpur"], mandis:["Cuttack APMC","Jagatsinghpur Market"],  crops:["Rice","Jute","Tomato","Brinjal"] },
        { name:"Puri",       nameHi:"पुरी",        blocks:["Puri","Khordha","Nayagarh"],           mandis:["Puri APMC","Khordha Market"],           crops:["Rice","Coconut","Vegetables","Tomato"] },
        { name:"Sambalpur",  nameHi:"संबलपुर",     blocks:["Sambalpur","Bargarh","Balangir"],      mandis:["Sambalpur APMC","Bargarh Market"],      crops:["Rice","Cotton","Oilseeds","Pulses"] },
        { name:"Koraput",    nameHi:"कोरापुट",     blocks:["Koraput","Jeypore","Nabarangpur"],     mandis:["Koraput APMC","Jeypore Mandi"],         crops:["Rice","Turmeric","Ginger","Vegetables"] },
      ]
    },

    // ── PUNJAB ─────────────────────────────────────────────────
    { code:"PB", name:"Punjab", nameHi:"पंजाब", region:"North",
      districts:[
        { name:"Ludhiana",   nameHi:"लुधियाना",  blocks:["Ludhiana","Khanna","Jagraon","Raikot"],    mandis:["Ludhiana APMC","Khanna Grain Market","Jagraon Mandi"],  crops:["Wheat","Rice","Maize","Potato","Vegetables"] },
        { name:"Amritsar",   nameHi:"अमृतसर",    blocks:["Amritsar","Majitha","Ajnala","Tarsikka"],   mandis:["Amritsar APMC","Majitha Mandi","Ajnala Market"],        crops:["Wheat","Rice","Mustard","Vegetables"] },
        { name:"Jalandhar",  nameHi:"जालंधर",    blocks:["Jalandhar","Phagwara","Kartarpur","Nakodar"],mandis:["Jalandhar APMC","Phagwara Market","Kartarpur Mandi"],  crops:["Wheat","Rice","Potato","Vegetables"] },
        { name:"Bathinda",   nameHi:"बठिंडा",    blocks:["Bathinda","Talwandi Sabo","Rampura","Phul"],mandis:["Bathinda APMC","Rampura Phul Mandi"],                   crops:["Wheat","Cotton","Sunflower","Mustard"] },
        { name:"Patiala",    nameHi:"पटियाला",   blocks:["Patiala","Rajpura","Nabha","Fatehgarh"],    mandis:["Patiala APMC","Rajpura Market","Nabha Mandi"],          crops:["Wheat","Rice","Sugarcane","Mustard"] },
      ]
    },

    // ── RAJASTHAN ──────────────────────────────────────────────
    { code:"RJ", name:"Rajasthan", nameHi:"राजस्थान", region:"North",
      districts:[
        { name:"Jaipur",     nameHi:"जयपुर",    blocks:["Jaipur","Chomu","Sanganer","Bassi"],        mandis:["Muhana Mandi","Jaipur APMC","Chomu Market"],         crops:["Wheat","Mustard","Vegetables","Maize"] },
        { name:"Bharatpur",  nameHi:"भरतपुर",   blocks:["Bharatpur","Deeg","Nagar","Kaman"],         mandis:["Bharatpur APMC","Deeg Market","Nagar Mandi"],        crops:["Mustard","Wheat","Vegetables","Rice"] },
        { name:"Alwar",      nameHi:"अलवर",     blocks:["Alwar","Behror","Kishangarh Bas","Tijara"],  mandis:["Alwar APMC","Behror Market","Tijara Mandi"],         crops:["Mustard","Wheat","Tomato","Vegetables"] },
        { name:"Jodhpur",    nameHi:"जोधपुर",   blocks:["Jodhpur","Phalodi","Bilara","Shergarh"],    mandis:["Jodhpur APMC","Phalodi Market"],                     crops:["Cumin","Coriander","Bajra","Moth","Vegetables"] },
        { name:"Kota",       nameHi:"कोटा",     blocks:["Kota","Ramganj Mandi","Baran","Bundi"],     mandis:["Kota APMC","Ramganj Mandi","Baran Market"],          crops:["Coriander","Wheat","Mustard","Soybean","Pulses"] },
        { name:"Sikar",      nameHi:"सीकर",     blocks:["Sikar","Fatehpur","Laxmangarh","Danta"],    mandis:["Sikar APMC","Fatehpur Market"],                      crops:["Wheat","Mustard","Guar","Bajra","Groundnut"] },
      ]
    },

    // ── TAMIL NADU ─────────────────────────────────────────────
    { code:"TN", name:"Tamil Nadu", nameHi:"तमिलनाडु", region:"South",
      districts:[
        { name:"Coimbatore", nameHi:"कोयंबटूर",  blocks:["Coimbatore","Pollachi","Mettupalayam","Tirupur"],mandis:["Coimbatore APMC","Pollachi Market"],            crops:["Cotton","Banana","Coconut","Turmeric","Maize"] },
        { name:"Erode",      nameHi:"इरोड",       blocks:["Erode","Bhavani","Gobichettipalayam","Perundurai"],mandis:["Erode APMC","Bhavani Market"],               crops:["Turmeric","Coconut","Banana","Maize","Cotton"] },
        { name:"Salem",      nameHi:"सेलम",       blocks:["Salem","Mettur","Omalur","Edappadi"],       mandis:["Salem APMC","Mettur Market"],                       crops:["Mango","Tapioca","Maize","Vegetables","Sugarcane"] },
        { name:"Thanjavur",  nameHi:"तंजावुर",    blocks:["Thanjavur","Kumbakonam","Papanasam","Pattukkottai"],mandis:["Thanjavur APMC","Kumbakonam Market"],       crops:["Rice","Banana","Sugarcane","Groundnut"] },
        { name:"Dindigul",   nameHi:"डिंडीगुल",  blocks:["Dindigul","Palani","Oddanchatram","Natham"],  mandis:["Dindigul APMC","Palani Market"],                   crops:["Banana","Cardamom","Pepper","Pepper","Tomato"] },
      ]
    },

    // ── TELANGANA ──────────────────────────────────────────────
    { code:"TS", name:"Telangana", nameHi:"तेलंगाना", region:"South",
      districts:[
        { name:"Medak",       nameHi:"मेडक",       blocks:["Medak","Sangareddy","Toopran","Narsapur"],   mandis:["Medak APMC","Sangareddy Market"],         crops:["Rice","Maize","Cotton","Soybean","Tomato"] },
        { name:"Warangal",    nameHi:"वारंगल",     blocks:["Warangal","Hanamkonda","Kazipet","Narsampet"],mandis:["Warangal APMC","Narsampet Market"],       crops:["Rice","Cotton","Chilli","Turmeric","Maize"] },
        { name:"Nizamabad",   nameHi:"निजामाबाद",  blocks:["Nizamabad","Bodhan","Armoor","Banswada"],    mandis:["Nizamabad APMC","Bodhan Market"],         crops:["Rice","Maize","Soybean","Turmeric"] },
        { name:"Karimnagar",  nameHi:"करीमनगर",    blocks:["Karimnagar","Huzurabad","Jagtial","Peddapalle"],mandis:["Karimnagar APMC","Jagtial Market"],    crops:["Rice","Cotton","Chilli","Turmeric","Maize"] },
      ]
    },

    // ── UTTAR PRADESH ──────────────────────────────────────────
    { code:"UP", name:"Uttar Pradesh", nameHi:"उत्तर प्रदेश", region:"North",
      districts:[
        { name:"Meerut",         nameHi:"मेरठ",        blocks:["Meerut","Hapur","Baghpat","Modipuram"],          mandis:["Meerut APMC","Hapur Mandi","Baghpat Market"],    crops:["Wheat","Sugarcane","Potato","Maize","Vegetables"] },
        { name:"Agra",           nameHi:"आगरा",         blocks:["Agra","Firozabad","Etmadpur","Fatehabad"],        mandis:["Agra APMC","Firozabad Market","Etmadpur Mandi"], crops:["Potato","Wheat","Mustard","Tomato","Vegetables"] },
        { name:"Varanasi",       nameHi:"वाराणसी",      blocks:["Varanasi","Mirzapur","Jaunpur","Ghazipur"],       mandis:["Varanasi APMC","Mirzapur Market","Jaunpur Mandi"],crops:["Rice","Wheat","Tomato","Vegetables","Pulses"] },
        { name:"Muzaffarnagar",  nameHi:"मुजफ्फरनगर",   blocks:["Muzaffarnagar","Shamli","Budhana","Khatauli"],    mandis:["Muzaffarnagar APMC","Shamli Market","Khatauli Mandi"],crops:["Sugarcane","Wheat","Potato","Jaggery","Rice"] },
        { name:"Bareilly",       nameHi:"बरेली",        blocks:["Bareilly","Pilibhit","Shahjahanpur","Budaun"],    mandis:["Bareilly APMC","Pilibhit Market","Shahjahanpur Mandi"],crops:["Wheat","Rice","Mustard","Sugarcane","Mentha"] },
        { name:"Lucknow",        nameHi:"लखनऊ",         blocks:["Lucknow","Barabanki","Sitapur","Hardoi"],         mandis:["Lucknow APMC","Barabanki Market","Sitapur Mandi"], crops:["Rice","Wheat","Tomato","Potato","Vegetables"] },
        { name:"Gorakhpur",      nameHi:"गोरखपुर",      blocks:["Gorakhpur","Deoria","Kushinagar","Maharajganj"],  mandis:["Gorakhpur APMC","Deoria Market","Kushinagar Mandi"],crops:["Rice","Wheat","Sugarcane","Potato","Vegetables"] },
        { name:"Allahabad",      nameHi:"प्रयागराज",    blocks:["Prayagraj","Kaushambi","Fatehpur","Pratapgarh"],  mandis:["Allahabad APMC","Fatehpur Market"],               crops:["Wheat","Rice","Potato","Tomato","Pulses"] },
      ]
    },

    // ── UTTARAKHAND ────────────────────────────────────────────
    { code:"UK", name:"Uttarakhand", nameHi:"उत्तराखंड", region:"North",
      districts:[
        { name:"Dehradun",    nameHi:"देहरादून",   blocks:["Dehradun","Rishikesh","Doiwala","Vikasnagar"],  mandis:["Dehradun APMC","Rishikesh Market"],        crops:["Wheat","Rice","Tomato","Litchi","Vegetables"] },
        { name:"Haridwar",    nameHi:"हरिद्वार",   blocks:["Haridwar","Roorkee","Laksar","Manglaur"],       mandis:["Haridwar APMC","Roorkee Market","Laksar Mandi"],crops:["Sugarcane","Wheat","Rice","Vegetables"] },
        { name:"Nainital",    nameHi:"नैनीताल",   blocks:["Nainital","Haldwani","Ramnagar","Bhimtal"],     mandis:["Haldwani APMC","Ramnagar Market"],         crops:["Vegetables","Apple","Peach","Litchi","Rice"] },
        { name:"Almora",      nameHi:"अल्मोड़ा",   blocks:["Almora","Ranikhet","Dwarahat","Salt"],         mandis:["Almora APMC","Ranikhet Market"],           crops:["Apple","Walnut","Wheat","Kidney Bean","Herbs"] },
      ]
    },

    // ── WEST BENGAL ────────────────────────────────────────────
    { code:"WB", name:"West Bengal", nameHi:"पश्चिम बंगाल", region:"East",
      districts:[
        { name:"Bardhaman",   nameHi:"बर्धमान",    blocks:["Bardhaman","Durgapur","Asansol","Memari"],    mandis:["Bardhaman APMC","Memari Market"],        crops:["Rice","Mustard","Potato","Jute","Vegetables"] },
        { name:"Hooghly",     nameHi:"हुगली",      blocks:["Hooghly","Chinsurah","Serampore","Arambag"],  mandis:["Hooghly APMC","Arambag Market"],         crops:["Rice","Jute","Potato","Vegetables","Flowers"] },
        { name:"Murshidabad", nameHi:"मुर्शिदाबाद", blocks:["Murshidabad","Berhampore","Baharampur"],     mandis:["Murshidabad APMC","Berhampore Market"],  crops:["Rice","Jute","Mango","Vegetables","Mustard"] },
        { name:"Jalpaiguri",  nameHi:"जलपाईगुड़ी", blocks:["Jalpaiguri","Siliguri","Alipurduar"],        mandis:["Jalpaiguri APMC","Siliguri Market"],     crops:["Tea","Jute","Rice","Ginger","Cardamom"] },
      ]
    },

    // ── CHHATTISGARH ───────────────────────────────────────────
    { code:"CG", name:"Chhattisgarh", nameHi:"छत्तीसगढ़", region:"Central",
      districts:[
        { name:"Raipur",    nameHi:"रायपुर",    blocks:["Raipur","Bhilai","Durg","Rajnandgaon"],   mandis:["Raipur APMC","Durg Market","Rajnandgaon Mandi"],crops:["Rice","Maize","Soybean","Tomato","Vegetables"] },
        { name:"Bilaspur",  nameHi:"बिलासपुर",  blocks:["Bilaspur","Korba","Janjgir","Mungeli"],   mandis:["Bilaspur APMC","Korba Market","Janjgir Mandi"],  crops:["Rice","Wheat","Tomato","Vegetables","Pulses"] },
        { name:"Bastar",    nameHi:"बस्तर",     blocks:["Jagdalpur","Kondagaon","Narayanpur"],     mandis:["Jagdalpur APMC","Kondagaon Market"],            crops:["Rice","Maize","Tamarind","Tendu","Vegetables"] },
      ]
    },

    // ── GOA ────────────────────────────────────────────────────
    { code:"GA", name:"Goa", nameHi:"गोवा", region:"West",
      districts:[
        { name:"North Goa",  nameHi:"उत्तर गोवा", blocks:["Panaji","Mapusa","Bicholim","Pernem"], mandis:["Panaji APMC","Mapusa Market"],    crops:["Coconut","Cashew","Pineapple","Vegetables","Rice"] },
        { name:"South Goa",  nameHi:"दक्षिण गोवा", blocks:["Margao","Vasco","Canacona","Ponda"],  mandis:["Margao APMC","Ponda Market"],     crops:["Coconut","Rice","Cashew","Spices"] },
      ]
    },

    // ── ASSAM ──────────────────────────────────────────────────
    { code:"AS", name:"Assam", nameHi:"असम", region:"Northeast",
      districts:[
        { name:"Kamrup",    nameHi:"कामरूप",   blocks:["Guwahati","Hajo","Kamalpur","Rangia"],   mandis:["Guwahati APMC","Hajo Market"],     crops:["Rice","Jute","Tea","Mustard","Vegetables"] },
        { name:"Dibrugarh", nameHi:"डिब्रूगढ़", blocks:["Dibrugarh","Sibsagar","Jorhat","Nazira"],mandis:["Dibrugarh APMC","Jorhat Market"],   crops:["Tea","Rice","Tomato","Ginger","Potato"] },
        { name:"Nagaon",    nameHi:"नागांव",   blocks:["Nagaon","Hojai","Morigaon","Raha"],      mandis:["Nagaon APMC","Hojai Market"],       crops:["Rice","Mustard","Sesame","Vegetables","Jute"] },
      ]
    },

    // ── MANIPUR ────────────────────────────────────────────────
    { code:"MN", name:"Manipur", nameHi:"मणिपुर", region:"Northeast",
      districts:[
        { name:"Imphal West",nameHi:"इंफाल पश्चिम",blocks:["Imphal","Lamphel","Patsoi"],           mandis:["Imphal APMC","Khwairamband Market"],crops:["Rice","Vegetables","Tomato","Pineapple","Ginger"] },
        { name:"Thoubal",    nameHi:"थौबल",         blocks:["Thoubal","Lilong","Kakching"],          mandis:["Thoubal Market"],                   crops:["Rice","Tomato","Vegetables","Chilli"] },
      ]
    },

    // ── MEGHALAYA ──────────────────────────────────────────────
    { code:"ML", name:"Meghalaya", nameHi:"मेघालय", region:"Northeast",
      districts:[
        { name:"East Khasi Hills",nameHi:"पूर्व खासी हिल्स",blocks:["Shillong","Cherrapunji","Nongpoh"],mandis:["Shillong APMC","Iewduh Market"],crops:["Potato","Ginger","Turmeric","Pineapple","Orange"] },
      ]
    },
    { code:"AR", name:"Arunachal Pradesh", nameHi:"अरुणाचल प्रदेश", region:"Northeast",
      districts:[
        { name:"Papum Pare", nameHi:"पापुम पारे", blocks:["Itanagar","Naharlagun","Kimin"], mandis:["Itanagar Mandi"], crops:["Rice","Maize","Orange","Cardamom","Ginger"] },
        { name:"West Siang", nameHi:"पश्चिम सियांग", blocks:["Aalo","Basar","Mechuka"], mandis:["Aalo Mandi"], crops:["Rice","Maize","Orange","Large Cardamom"] }
      ]
    },
    { code:"MZ", name:"Mizoram", nameHi:"मिजोरम", region:"Northeast",
      districts:[
        { name:"Aizawl", nameHi:"आइजोल", blocks:["Aizawl","Sairang","Tlungvel"], mandis:["Aizawl Mandi"], crops:["Rice","Banana","Pineapple","Orange","Ginger"] }
      ]
    },
    { code:"NL", name:"Nagaland", nameHi:"नागालैंड", region:"Northeast",
      districts:[
        { name:"Dimapur", nameHi:"दीमापुर", blocks:["Dimapur","Chumukedima","Dhansiripar"], mandis:["Dimapur Mandi"], crops:["Rice","Maize","Chilli","Potato","Ginger"] }
      ]
    },
    { code:"SK", name:"Sikkim", nameHi:"सिक्किम", region:"Northeast",
      districts:[
        { name:"Gangtok", nameHi:"गंगटोक", blocks:["Gangtok","Ranka","Mangan"], mandis:["Gangtok Mandi"], crops:["Cardamom","Ginger","Potato","Orange","Tea"] }
      ]
    },
    { code:"TR", name:"Tripura", nameHi:"त्रिपुरा", region:"Northeast",
      districts:[
        { name:"West Tripura", nameHi:"पश्चिम त्रिपुरा", blocks:["Agartala","Jirania","Mandai"], mandis:["Agartala Mandi"], crops:["Rice","Pineapple","Jackfruit","Rubber","Vegetables"] }
      ]
    },
    { code:"JK", name:"Jammu and Kashmir", nameHi:"जम्मू और कश्मीर", region:"North",
      districts:[
        { name:"Srinagar", nameHi:"श्रीनगर", blocks:["Srinagar","Khanyar","Hazratbal"], mandis:["Srinagar Mandi"], crops:["Apple","Saffron","Walnut","Rice","Vegetables"] }
      ]
    },
    { code:"LA", name:"Ladakh", nameHi:"लद्दाख", region:"North",
      districts:[
        { name:"Leh", nameHi:"लेह", blocks:["Leh","Nubra","Changthang"], mandis:["Leh Mandi"], crops:["Apricot","Apple","Barley","Potato","Vegetables"] }
      ]
    },
    { code:"AN", name:"Andaman and Nicobar Islands", nameHi:"अंडमान और निकोबार द्वीपसमूह", region:"South",
      districts:[
        { name:"South Andaman", nameHi:"दक्षिण अंडमान", blocks:["Port Blair","Ferrargunj","Little Andaman"], mandis:["Port Blair Mandi"], crops:["Coconut","Arecanut","Banana","Vegetables","Spices"] }
      ]
    },
    { code:"LD", name:"Lakshadweep", nameHi:"लक्षद्वीप", region:"South",
      districts:[
        { name:"Lakshadweep", nameHi:"लक्षद्वीप", blocks:["Kavaratti","Andrott","Minicoy"], mandis:["Kavaratti Mandi"], crops:["Coconut","Tuna","Vegetables","Banana"] }
      ]
    },
    { code:"DN", name:"Dadra and Nagar Haveli and Daman and Diu", nameHi:"दादरा नगर हवेली और दमन दीव", region:"West",
      districts:[
        { name:"Daman", nameHi:"दमण", blocks:["Daman","Nani Daman","Diu"], mandis:["Daman Mandi"], crops:["Rice","Mango","Vegetables","Fruits"] }
      ]
    },

    // ── UNION TERRITORIES ──────────────────────────────────────
    { code:"DL", name:"Delhi", nameHi:"दिल्ली", region:"North",
      districts:[
        { name:"New Delhi",    nameHi:"नई दिल्ली",    blocks:["Connaught Place","Dwarka","Rohini"],    mandis:["Azadpur APMC","Okhla Mandi","Keshopur Market"],crops:["Vegetables","Fruits","Flowers","Grains"] },
        { name:"South Delhi",  nameHi:"दक्षिण दिल्ली", blocks:["Saket","Lajpat Nagar","Vasant Kunj"],  mandis:["Okhla Market"],                               crops:["Vegetables","Fruits"] },
        { name:"North Delhi",  nameHi:"उत्तर दिल्ली",  blocks:["Rohini","Pitampura","Narela"],         mandis:["Narela Mandi","Rohini Market"],                crops:["Wheat","Vegetables","Fruits"] },
      ]
    },
    { code:"PY", name:"Puducherry", nameHi:"पुदुच्चेरी", region:"South",
      districts:[
        { name:"Puducherry", nameHi:"पुदुच्चेरी", blocks:["Puducherry","Ozhukarai","Villianur"], mandis:["Puducherry APMC"], crops:["Rice","Sugarcane","Coconut","Groundnut"] },
      ]
    },
    { code:"CH", name:"Chandigarh", nameHi:"चंडीगढ़", region:"North",
      districts:[
        { name:"Chandigarh", nameHi:"चंडीगढ़", blocks:["Sector 17","Manimajra","Hallomajra"], mandis:["Chandigarh Sector 26 Mandi"], crops:["Wheat","Vegetables","Fruits"] },
      ]
    },
  ],

  // ── Nearby mandi lookup by district ───────────────────────────
  getNearbyMandis(districtName) {
    for (const st of this.states) {
      const dist = st.districts.find(d => d.name === districtName);
      if (dist) return dist.mandis;
    }
    return [];
  },

  // ── Recommended crops by district ─────────────────────────────
  getCropsForDistrict(districtName) {
    for (const st of this.states) {
      const dist = st.districts.find(d => d.name === districtName);
      if (dist) return dist.crops;
    }
    return [];
  },

  // ── Get state for district ─────────────────────────────────────
  getStateForDistrict(districtName) {
    for (const st of this.states) {
      if (st.districts.some(d => d.name === districtName)) return st;
    }
    return null;
  },

  // ── Pincode→district lookup (sample, expand as needed) ────────
  pincodeMap: {
    "110001":"New Delhi","110002":"New Delhi","110003":"New Delhi",
    "141001":"Ludhiana","141002":"Ludhiana","141003":"Ludhiana",
    "143001":"Amritsar","143002":"Amritsar",
    "144001":"Jalandhar","151001":"Bathinda",
    "132001":"Karnal","125001":"Hissar",
    "302001":"Jaipur","302002":"Jaipur","321001":"Bharatpur","301001":"Alwar",
    "342001":"Jodhpur","324001":"Kota","332001":"Sikar",
    "452001":"Indore","462001":"Bhopal","474001":"Gwalior","486001":"Rewa","456001":"Ujjain",
    "250001":"Meerut","282001":"Agra","221001":"Varanasi","251001":"Muzaffarnagar",
    "243001":"Bareilly","226001":"Lucknow","273001":"Gorakhpur",
    "422001":"Nashik","411001":"Pune","413001":"Solapur","413501":"Aurangabad",
    "416001":"Kolhapur","415001":"Ratnagiri",
    "500001":"Medak","506001":"Warangal","503001":"Nizamabad",
    "522001":"Guntur","518001":"Kurnool","517001":"Chittoor",
    "641001":"Coimbatore","638001":"Erode","636001":"Salem","613001":"Thanjavur",
    "591001":"Belgaum","577001":"Davangere","563101":"Kolar","570001":"Mysore",
    "531001":"Bardhaman","712101":"Hooghly","742101":"Murshidabad",
    "793001":"Kamrup","786001":"Dibrugarh",
    "248001":"Dehradun","249401":"Haridwar","263001":"Nainital",
    "700001":"Kolkata", // West Bengal metro
    "492001":"Raipur","495001":"Bilaspur",
    "591001":"Belgaum",
    "793001":"Kamrup",
  },

  lookupByPincode(pin) {
    return this.pincodeMap[pin] || null;
  },

  // ── All districts flat list ────────────────────────────────────
  get allDistricts() {
    return this.states.flatMap(s => s.districts.map(d => ({ ...d, state: s.name, stateCode: s.code, stateHi: s.nameHi })));
  },
};
