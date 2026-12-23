/* HOSPITAL DETAILS: edit this one file and every page updates.
   Anything still in [square brackets] shows on the site as a marked gap.
   Where you see { en: "...", mr: "..." }, fill in both languages. */
window.HOSPITAL = {
  name:    { en: "Yashoda Multi-Specialty Hospital", mr: "यशोदा मल्टी-स्पेशालिटी हॉस्पिटल" },
  address: { en: "[Street, area, city, PIN code]", mr: "[रस्ता, परिसर, शहर, पिन कोड]" },
  city:    { en: "[City]", mr: "[शहर]" },
  website: "[https://www.example.in]",          // full web address, no slash at the end
  mapLink: "[Google Maps link]",                // Google Maps > Share > Copy link

  phone:    "[Phone number]",                   // e.g. "+91 98765 43210"
  whatsapp: "[WhatsApp number]",                // e.g. "+91 98765 43210"
  email:    "[Email address]",

  // true = you treat emergencies, false = you do not, null = not decided yet
  emergency: { available: null, phone: "[Emergency number]" },

  // OPD timings. Add or remove lines as needed.
  hours: [
    { days: { en: "Monday to Friday", mr: "सोमवार ते शुक्रवार" }, time: { en: "[OPD hours]", mr: "[ओपीडीची वेळ]" } },
    { days: { en: "Saturday", mr: "शनिवार" },                    time: { en: "[OPD hours]", mr: "[ओपीडीची वेळ]" } },
    { days: { en: "Sunday", mr: "रविवार" },                       time: { en: "[Open or closed]", mr: "[सुरू किंवा बंद]" } }
  ],

  // photo: put the picture in the assets folder and write e.g. "assets/dr-surgeon.jpg"
  doctors: {
    surgeon: {
      name:       { en: "Dr. Abhishek Babanrao Patil", mr: "डॉ. अभिषेक बबनराव पाटील" },
      degrees:    "[Degrees]",
      regNo:      "[Medical council registration no.]",
      experience: { en: "[Years of experience]", mr: "[अनुभवाची वर्षे]" },
      languages:  { en: "[Languages spoken]", mr: "[बोलल्या जाणाऱ्या भाषा]" },
      opd:        { en: "[OPD days and hours]", mr: "[ओपीडीचे दिवस आणि वेळ]" },
      photo: ""
    },
    eye: {
      name:       { en: "Dr. Mrs. Vaishnavi Abhishek Patil", mr: "डॉ. सौ. वैष्णवी अभिषेक पाटील" },
      degrees:    "[Degrees]",
      regNo:      "[Medical council registration no.]",
      experience: { en: "[Years of experience]", mr: "[अनुभवाची वर्षे]" },
      languages:  { en: "[Languages spoken]", mr: "[बोलल्या जाणाऱ्या भाषा]" },
      opd:        { en: "[OPD days and hours]", mr: "[ओपीडीचे दिवस आणि वेळ]" },
      photo: ""
    }
  },

  insurance: { en: "[List of insurers, TPAs and government schemes accepted]", mr: "[स्वीकारल्या जाणाऱ्या विमा कंपन्या, टीपीए आणि सरकारी योजनांची यादी]" },
  payment:   { en: "[Cash, UPI, cards]", mr: "[रोख, यूपीआय, कार्ड]" },
  walkIns:   { en: "[Say whether walk-in patients are seen]", mr: "[अपॉइंटमेंटशिवाय रुग्ण पाहिले जातात का, ते लिहा]" },
  fee:       { en: "[Consultation fee]", mr: "[तपासणी शुल्क]" },
  privacyContact: "[Name or email for privacy requests]",
  policyDate: "[Date]",

  // Change to true only after both doctors have read and approved the medical text.
  medicalTextApproved: false
};
