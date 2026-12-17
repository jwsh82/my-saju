/*
  MY SAJU: ALL YOUR DETAILS LIVE IN THIS FILE.

  Change the words between the quote marks, save, and refresh the page.
  - Keep the quote marks and the commas.
  - If your text has an apostrophe, that is fine: "I'm a designer" works.
  - To add another job, project or certificate, copy one whole { ... } block.
  - To remove a section, delete everything between its [ and ].
    The section and its menu link disappear by themselves.
*/
window.MY_SAJU = {

  siteName: "My Saju",
  name: "Joshua Bumanlag",

  // The big words on the night sky. Leave empty to show the site name.
  // A long line goes onto two lines on phones, split at the last space.
  headline: "I’m Joshua Bumanlag",
  // The line under it, and the sentence under that.
  tagline: "Software Engineer and UX\u00A0Designer",
  role: "Five years of UX experience, three years in software development, and five years in business analysis, accounting, and finance.",

  // Put your photo in the images folder, then write its name here,
  // for example "images/me.jpg". Upright photos work best.
  photo: "images/me.webp",

  // Each line in quotes is one paragraph.
  about: [
    "I'm a multidisciplinary technology professional currently working in the logistics industry, with earlier experience in corporate banking. Over the past five years, I've designed user-centered digital products while also building and supporting software solutions. Before that, I spent five years as a business analyst in accounting and finance, which gave me a strong grounding in how organizations actually operate—not just how systems are supposed to work.",
    "Today, I combine UX design, software development, and business process analysis to deliver solutions that are usable, technically sound, and aligned with real business goals. My project experience includes enterprise management systems, logistics and transportation platforms, automation initiatives, mobile applications, and interactive media—with AI adoption as a consistent theme across my work.",
    "I'm passionate about helping companies modernize responsibly. Whether that means improving a user journey, automating a manual process, or integrating AI into an existing workflow, I focus on outcomes that people can actually use. Outside of work, I'm active in the programming community and enjoy basketball, chess, and board games.",
    "I'm currently seeking opportunities in software engineering, UX design, or software architecture within a company that is investing in technology and AI transformation."
  ],

  facts: [
    { label: "Based in",  value: "Manila City" },
    { label: "Works as",  value: "Software Developer and UX Designer" },
    { label: "Languages", value: "English, Tagalog" }
  ],

  // Newest job first. It gets the highest lamp on the cliff.
  // "when" is a short label (one word or year). "dates" shows under the company.
  experience: [
    { when: "Now",  role: "Software Developer\u00A0/ UI/UX Designer", place: "Larga International Logistics Inc.",         dates: "January 2026 – Present" },
    { when: "2026", role: "Head Operations Admin",                place: "Cartimar Commercial Arcade & Suites (CCAS)", dates: "January 2026 – March 2026" },
    { when: "2019", role: "Central Analytics Data Science",       place: "Deutsche Bank AG",                           dates: "July 2019 – December 2025" },
    { when: "2016", role: "IT Senior Software Admin",             place: "Cloud IO",                                   dates: "June 2016 – December 2017" },
    { when: "2014", role: "Operations Supervisor",                place: "Solaire Resort and Casino",                  dates: "September 2014 – May 2016" }
  ],

  // Short names look best. There are peaks for 3 + 4 + 3 skills.
  // Any extra ones are written out under the heading.
  skills: {
    everyDay: ["Software Development", "Business Analysis", "UX/UI Design"],                         // closest, biggest
    often:    ["Data Analytics", "Process Automation", "Operations Management", "Team Leadership"],  // middle range
    learning: ["AI Integration", "Software Architecture"]                                            // far range
  },

  // image: a picture in the images folder, for example "images/project-one.jpg".
  // link: a web address, or leave "" if there is nothing to open.
  projects: [
    { name: "Arrival Tracker",    image: "images/projects/arrival-tracker.webp", link: "https://github.com/jwsh82",
      text: "Tracks every container from arrival to empty return, and puts the one furthest past its free time first. JavaScript, PHP, MariaDB." },
    { name: "Saju HR",            image: "images/projects/saju-hr.webp",         link: "https://github.com/jwsh82",
      text: "A branded HR system with employees, attendance, leave and payroll, built on Frappe HR and Docker." },
    { name: "My Accounting",      image: "images/projects/my-accounting.webp",   link: "https://github.com/jwsh82",
      text: "Invoices, bills and payments that post their own journal entries, plus stock and reports. JavaScript, Supabase." },
    { name: "SOLoan",             image: "images/projects/soloan.webp",          link: "https://github.com/jwsh82",
      text: "A loan platform for personal, salary and business loans, with costs shown before you sign. CodeIgniter 4, PHP." },
    { name: "LargaCount",         image: "images/projects/largacount.webp",      link: "https://github.com/jwsh82",
      text: "Inventory and supply management: stock in, supply requests with approval, releases and counts. CodeIgniter 4, MySQL." },
    { name: "Translogistica website", image: "images/projects/translogistica.webp", link: "https://github.com/jwsh82",
      text: "A redesign of a freight forwarder's website, with quote and contact forms. HTML, CSS, JavaScript." }
  ],

  education: [
    { name: "Bachelor of Science in Data Analytics", detail: "University of Cordillera, Baguio, Philippines. 2022 – 2024" },
    { name: "Bachelor of Science in Business Administration, Major in Banking Financials", detail: "De La Salle University. 2011 – 2015" }
  ],

  certificates: [
    { name: "World Leadership Program",       detail: "De La Salle University. 2023" },
    { name: "Data Science Training",          detail: "Singapore. 2022" },
    { name: "Global Analytical Leadership",   detail: "Baguio. 2019" }
  ],

  contact: {
    email: "jwsh82official@gmail.com",
    // Shows a "Call" button with this number. Leave empty to hide it.
    phone: "+63 923 942 9618",

    // Put your CV in the main folder, then write its name here,
    // for example "my-cv.pdf". The download button shows up once you do.
    cv: "Joshua-Bumanlag-Resume.pdf",

    links: [
      { label: "LinkedIn", url: "https://www.linkedin.com/in/jjowsh/" },
      { label: "GitHub",   url: "https://github.com/jwsh82" }
    ]
  }
};
