/**
 * Nihongo-N2-Master -> Google NotebookLM Single-Doc Drive Hub Receiver
 *
 * Copy-pasteable Google Apps Script template (do NOT deploy automatically).
 * Accepts POST JSON sent with Content-Type: text/plain;charset=utf-8 (avoids CORS preflight):
 *   { secretToken?, title, notebookMode, lessonMarkdown, audioPrompt, updatedAt }
 *
 * Creates or OVERWRITES ONE Google Doc named "Nihongo-N2-Master Active Lesson Hub"
 * inside Google Drive folder "NotebookLM-Nihongo-Hub" and returns:
 *   { ok: true, docUrl, updatedAt }
 *
 * Optional Security Setup (Apps Script -> Project Settings -> Script Properties):
 *   Add key: NOTEBOOKLM_SYNC_TOKEN
 *   Value:   your personal random passphrase (match Settings -> NotebookLM Bridge -> Optional Token)
 */

var FOLDER_NAME = 'NotebookLM-Nihongo-Hub';
var DOC_NAME = 'Nihongo-N2-Master Active Lesson Hub';

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function getOrCreateFolder(name) {
  var folders = DriveApp.getFoldersByName(name);
  if (folders.hasNext()) {
    return folders.next();
  }
  return DriveApp.createFolder(name);
}

function getOrCreateDoc(folder, name) {
  var files = folder.getFilesByName(name);
  if (files.hasNext()) {
    var existing = files.next();
    return DocumentApp.openById(existing.getId());
  }
  var doc = DocumentApp.create(name);
  var file = DriveApp.getFileById(doc.getId());
  folder.addFile(file);
  DriveApp.getRootFolder().removeFile(file);
  return doc;
}

function doPost(e) {
  try {
    var raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    var payload = JSON.parse(raw);

    // Optional shared secret token validation via Script Properties
    var expectedToken = PropertiesService.getScriptProperties().getProperty('NOTEBOOKLM_SYNC_TOKEN');
    if (expectedToken && expectedToken.trim() !== '') {
      var provided = String(payload.secretToken || '').trim();
      if (provided !== expectedToken.trim()) {
        return jsonResponse({ ok: false, error: 'Unauthorized: invalid secretToken' });
      }
    }

    var title = String(payload.title || DOC_NAME).trim();
    var notebookMode = String(payload.notebookMode || 'deep').trim();
    var lessonMarkdown = String(payload.lessonMarkdown || '').trim();
    var audioPrompt = String(payload.audioPrompt || '').trim();
    var updatedAt = String(payload.updatedAt || new Date().toISOString());

    var folder = getOrCreateFolder(FOLDER_NAME);
    var doc = getOrCreateDoc(folder, DOC_NAME);
    var body = doc.getBody();
    body.clear();

    body.appendParagraph(DOC_NAME).setHeading(DocumentApp.ParagraphHeading.HEADING1);
    body.appendParagraph('Last Updated: ' + updatedAt + ' | Mode: ' + notebookMode + ' | Focus: ' + title);
    body.appendParagraph('');

    if (audioPrompt) {
      body.appendParagraph('Audio Overview Custom Prompt').setHeading(DocumentApp.ParagraphHeading.HEADING2);
      body.appendParagraph(audioPrompt);
      body.appendParagraph('');
    }

    body.appendParagraph('Active Rolling Lesson Sources').setHeading(DocumentApp.ParagraphHeading.HEADING2);
    body.appendParagraph(lessonMarkdown || '(No lesson content received)');

    doc.saveAndClose();

    return jsonResponse({
      ok: true,
      docUrl: doc.getUrl(),
      updatedAt: updatedAt
    });
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: err && err.message ? err.message : String(err)
    });
  }
}

function doGet() {
  return jsonResponse({
    ok: true,
    service: 'Nihongo-N2-Master NotebookLM Hub Receiver',
    folder: FOLDER_NAME,
    docName: DOC_NAME
  });
}
