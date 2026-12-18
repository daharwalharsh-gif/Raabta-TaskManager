// ══════════════════════════════════════════════════════
// KISE KYA DIKHE — saari email/naam wali access lists ek jagah
// ══════════════════════════════════════════════════════
// Pehle ye lists server.js me alag-alag jagah (aur PC wali app.html me bhi)
// likhi thin. Ab sirf yahan badlo, phir app RESTART karo. Admin role ko ye
// sab apne aap milta hai (jahan pehle bhi milta tha).
// Emails chhote akshar (lowercase) me likho.
module.exports = {
  // HR ka access (sabki leaves + approve/reject, HR Reporting). .env ka
  // HR_EMAIL bhi isme jud jaata hai.
  hrEmails: ['hr@raabtajewels.com'],

  // HR Reporting: sab employee aur har step ka status DEKHNA + naya employee
  // JODNA. Salary/notes/documents nahi, edit/delete/doer badalna/doosre ka
  // step Done nahi. Apne step pehle jaise Done. (18 Dec: Nishant; Tamanpreet ka login pc@)
  hrReportViewEmails: ['nishant@raabtajewels.com', 'pc@raabtajewels.com'],

  // MIS Report me SABKI report (Harsh, 17 Oct)
  misAllEmails: ['cssamritisharma@gmail.com'],

  // PC (CRM) tab, chahe role normal 'user' ho (Harsh, 9 Sep: Nishant bhi)
  pcEmails: ['pc@raabtajewels.com', 'nishant@raabtajewels.com'],

  // Casting System
  castingEmails: ['gurjeet-inventory@raabtajewels.com', 'shekhakram655@gmail.com'],

  // Gold System
  goldEmails: ['gurjeet-inventory@raabtajewels.com', 'ashok@raabtajewels.com'],

  // Festival Themes chalane wale. .env me FESTIVAL_OWNER_EMAILS ho to wo chalti hai.
  festivalOwnerEmails: ['harsh@gmail.com', 'akhileshvyas@e-marketingtech.in'],

  // Maintenance: in logon ka apna khaata (naam ke pehle shabd se milta hai)
  maintPersons: ['Bappi ji', 'Bajji ji'],
  // Maintenance (Office Cash) ka poora hisaab -- naam ya email me ye shabd ho
  // (Harsh, 10 Oct: Gurjeet bhi). Naam sirf admin badal sakta hai.
  maintMainLog: ['ashok', 'gurjeet']
};
