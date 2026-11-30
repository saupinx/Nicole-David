// PUBLIC WRITE-ONLY Apps Script project. Script property: SPREADSHEET_ID.
const HEADERS = ['Timestamp','Full Name','Attendance','Menu','Allergies','Notes','Request ID'];
const ACCEPT = 'Joyfully accepts', DECLINE = 'Regretfully declines';
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var p = e && e.parameter || {};
    var name = String(p.fullName || '').trim(), attendance = String(p.attendance || '');
    var menu = attendance === ACCEPT ? String(p.menu || '') : '';
    var allergies = attendance === ACCEPT ? String(p.allergies || '').trim() : '';
    var notes = String(p.notes || '').trim(), id = String(p.requestId || '');
    if (!name || name.length > 150 || ![ACCEPT,DECLINE].includes(attendance) ||
        (attendance === ACCEPT && !['Meat','Fish','Vegetarian','Vegan'].includes(menu)) ||
        allergies.length > 1000 || notes.length > 1000 || !/^[a-zA-Z0-9-]{20,80}$/.test(id) || p.website) {
      return json_({ok:false,code:'INVALID'});
    }
    lock.waitLock(10000);
    var ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID'));
    var sh = ss.getSheetByName('RSVPs') || ss.insertSheet('RSVPs');
    if (!sh.getLastRow()) {
      sh.appendRow(HEADERS); sh.setFrozenRows(1);
    } else {
      var h = sh.getRange(1,1,1,7).getDisplayValues()[0];
      if (h.slice(0,6).join('|') !== HEADERS.slice(0,6).join('|') || (h[6] && h[6] !== HEADERS[6])) throw new Error('Schema mismatch');
      if (!h[6]) sh.getRange(1,7).setValue(HEADERS[6]);
    }
    var last = sh.getLastRow();
    if (last > 1 && sh.getRange(2,7,last-1,1).createTextFinder(id).matchEntireCell(true).findNext()) return json_({ok:true});
    sh.appendRow([new Date(),safe_(name),attendance,menu,safe_(allergies),safe_(notes),id]);
    SpreadsheetApp.flush();
    return json_({ok:true});
  } catch (err) { return json_({ok:false,code:'SERVER'}); }
  finally { if(lock.hasLock()) lock.releaseLock(); }
}
function safe_(v) { return /^\s*[=+\-@]|^[\t\r\n]/.test(v) ? "'"+v : v; }
function json_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
