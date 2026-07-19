(function() {
  'use strict';
  
function readClipboard() {
  const targets = [
    "text/uri-list",   // Standard für File-URLs (Electron, Nautilus, etc.)
    "UTF8_STRING",     // GTK-Apps, Xviewer
    "text/plain;charset=utf-8",
    "text/plain",
    "STRING",
  ];

  for (const target of targets) {
    try {
      const result = execSync(
        `xclip -selection clipboard -target ${target} -o`,
        { encoding: "utf-8", stdio: ["pipe", "pipe", "ignore"] }
      );
      const cleaned = result
        .split("\n")
        .filter(line => line.trim() && !line.startsWith("#"))  // RFC 2483 Kommentare raus
        .join("\n");
      if (cleaned.trim()) return cleaned;
    } catch (_) {}
  }

  throw new Error("Clipboard leer oder kein lesbares Format gefunden");
}
;


}).call(this);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vc3JjL3JlYWQtY2xpcGJvYXJkLmNvZmZlZSJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFDQTtFQUFBO0VBRUE7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFGQSIsInNvdXJjZXNDb250ZW50IjpbIlxuJ3VzZSBzdHJpY3QnXG5cbmBgYFxuZnVuY3Rpb24gcmVhZENsaXBib2FyZCgpIHtcbiAgY29uc3QgdGFyZ2V0cyA9IFtcbiAgICBcInRleHQvdXJpLWxpc3RcIiwgICAvLyBTdGFuZGFyZCBmw7xyIEZpbGUtVVJMcyAoRWxlY3Ryb24sIE5hdXRpbHVzLCBldGMuKVxuICAgIFwiVVRGOF9TVFJJTkdcIiwgICAgIC8vIEdUSy1BcHBzLCBYdmlld2VyXG4gICAgXCJ0ZXh0L3BsYWluO2NoYXJzZXQ9dXRmLThcIixcbiAgICBcInRleHQvcGxhaW5cIixcbiAgICBcIlNUUklOR1wiLFxuICBdO1xuXG4gIGZvciAoY29uc3QgdGFyZ2V0IG9mIHRhcmdldHMpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzdWx0ID0gZXhlY1N5bmMoXG4gICAgICAgIGB4Y2xpcCAtc2VsZWN0aW9uIGNsaXBib2FyZCAtdGFyZ2V0ICR7dGFyZ2V0fSAtb2AsXG4gICAgICAgIHsgZW5jb2Rpbmc6IFwidXRmLThcIiwgc3RkaW86IFtcInBpcGVcIiwgXCJwaXBlXCIsIFwiaWdub3JlXCJdIH1cbiAgICAgICk7XG4gICAgICBjb25zdCBjbGVhbmVkID0gcmVzdWx0XG4gICAgICAgIC5zcGxpdChcIlxcblwiKVxuICAgICAgICAuZmlsdGVyKGxpbmUgPT4gbGluZS50cmltKCkgJiYgIWxpbmUuc3RhcnRzV2l0aChcIiNcIikpICAvLyBSRkMgMjQ4MyBLb21tZW50YXJlIHJhdXNcbiAgICAgICAgLmpvaW4oXCJcXG5cIik7XG4gICAgICBpZiAoY2xlYW5lZC50cmltKCkpIHJldHVybiBjbGVhbmVkO1xuICAgIH0gY2F0Y2ggKF8pIHt9XG4gIH1cblxuICB0aHJvdyBuZXcgRXJyb3IoXCJDbGlwYm9hcmQgbGVlciBvZGVyIGtlaW4gbGVzYmFyZXMgRm9ybWF0IGdlZnVuZGVuXCIpO1xufVxuYGBgIl19
