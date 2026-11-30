// PRIVATE READ-ONLY Apps Script project. Never deploy as anonymous.
// Script properties: SPREADSHEET_ID, ORGANIZER_EMAILS (comma-separated).
function requireOrganizer_() {
  var props = PropertiesService.getScriptProperties();
  var email = String(Session.getActiveUser().getEmail() || '').trim().toLowerCase();
  var allowed = String(props.getProperty('ORGANIZER_EMAILS') || '').split(',').map(function(x){return x.trim().toLowerCase();}).filter(Boolean);
  if (!email || !allowed.includes(email)) throw new Error('Access denied. Sign in with an authorized Google account.');
  return props.getProperty('SPREADSHEET_ID');
}
function doGet() {
  try { requireOrganizer_(); }
  catch(e) { return HtmlService.createHtmlOutput('<h2>Access denied</h2><p>Sign in with an authorized Google account.</p>').setTitle('Access denied'); }
  return HtmlService.createHtmlOutputFromFile('Dashboard').setTitle('Nicole & David | Guest management').addMetaTag('viewport','width=device-width, initial-scale=1');
}
function getGuests() {
  var id = requireOrganizer_();
  if (!id) throw new Error('Spreadsheet ID is not configured.');
  var sh = SpreadsheetApp.openById(id).getSheetByName('RSVPs');
  if (!sh || sh.getLastRow() < 2) return {rows:[],updated:new Date().toISOString()};
  var data = sh.getRange(2,1,sh.getLastRow()-1,6).getValues();
  var rows = data.filter(function(r){return String(r[1]).trim();}).map(function(r){return {
    timestamp:r[0] instanceof Date ? r[0].toISOString() : String(r[0]||''),
    name:String(r[1]||''),attendance:String(r[2]||''),menu:String(r[3]||''),allergies:String(r[4]||''),notes:String(r[5]||'')
  };}).reverse();
  return {rows:rows,updated:new Date().toISOString()};
}
