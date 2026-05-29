/* =====================================================================
   DRUK HOMESTAY — Google Sheet configuration
   ---------------------------------------------------------------------
   EDIT EVERYTHING HERE. This is the single place to configure where
   booking + contact submissions are stored.

   HOW TO SET UP (one time):
   1. Create a Google Sheet. Copy its ID from the URL:
        https://docs.google.com/spreadsheets/d/THIS_IS_THE_ID/edit
   2. In that sheet: Extensions → Apps Script. Paste the code printed
      at the bottom of this file (see APPS_SCRIPT_TEMPLATE comment).
   3. Deploy → New deployment → type "Web app".
        - Execute as: Me
        - Who has access: Anyone
      Copy the resulting Web App URL (ends in /exec).
   4. Paste that URL into WEB_APP_URL below. Done.
   ===================================================================== */

window.DRUK_CONFIG = {
  // Paste your deployed Apps Script Web App URL here (ends with /exec)
  WEB_APP_URL: "PASTE_YOUR_APPS_SCRIPT_WEB_APP_URL_HERE",

  // Your Google Sheet ID (used by the Apps Script, kept here for reference)
  SHEET_ID: "PASTE_YOUR_GOOGLE_SHEET_ID_HERE",

  // Tab names inside the sheet
  BOOKING_TAB: "Bookings",
  CONTACT_TAB: "Contacts",

  // Business contact details (used by FAB, footer, owner modal, contact page)
  CONTACT: {
    phone: "+91 98765 43210",
    whatsapp: "919876543210",          // digits only, with country code
    email: "stay@drukhomestay.com",
    address: "Druk Homestay, Kaza, Spiti Valley, Himachal Pradesh 172114",
    mapsLat: 32.2270,
    mapsLng: 78.0719
  }
};

/* ---------------------------------------------------------------------
   APPS_SCRIPT_TEMPLATE  (paste into Apps Script editor, then deploy)
   ---------------------------------------------------------------------
function doPost(e){
  try{
    var data = JSON.parse(e.postData.contents);
    var ss   = SpreadsheetApp.openById("PASTE_YOUR_GOOGLE_SHEET_ID_HERE");
    var tab  = data.formType === 'contact' ? 'Contacts' : 'Bookings';
    var sh   = ss.getSheetByName(tab) || ss.insertSheet(tab);
    if (tab === 'Bookings'){
      if (sh.getLastRow() === 0)
        sh.appendRow(['Booking ID','Name','Phone','Email','Check In','Check Out',
                      'Guests','Rooms','Room Type','Message','Timestamp']);
      sh.appendRow([data.bookingId,data.name,data.phone,data.email,data.checkIn,
                    data.checkOut,data.guests,data.rooms,data.roomType,
                    data.message,data.timestamp]);
    } else {
      if (sh.getLastRow() === 0)
        sh.appendRow(['Name','Email','Phone','Subject','Message','Timestamp']);
      sh.appendRow([data.name,data.email,data.phone,data.subject,
                    data.message,data.timestamp]);
    }
    return ContentService.createTextOutput(JSON.stringify({result:'success'}))
                         .setMimeType(ContentService.MimeType.JSON);
  }catch(err){
    return ContentService.createTextOutput(JSON.stringify({result:'error',error:String(err)}))
                         .setMimeType(ContentService.MimeType.JSON);
  }
}
--------------------------------------------------------------------- */
