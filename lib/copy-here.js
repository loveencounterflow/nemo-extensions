#!/usr/bin/env node
(async function() {
  //!/usr/bin/env node
  'use strict';
  var $, FS, File_copy, GUY, NOTIFY, PATH, SFMODULES, _NOTIFIER, alert, blue, bold, debug, demo_read_clipboard_formats, echo, gold, green, grey, help, info, inspect, lime, log, plain, praise, red, reverse, rpr, urge, url_to_path, warn, whisper, white;

  //===========================================================================================================
  GUY = require('guy');

  ({alert, debug, help, info, plain, praise, urge, warn, whisper} = GUY.trm.get_loggers('jizura-sources-db'));

  ({rpr, inspect, echo, white, green, blue, lime, gold, grey, red, bold, reverse, log} = GUY.trm);

  FS = require('node:fs');

  PATH = require('node:path');

  url_to_path = (require('node:url')).fileURLToPath;

  //-----------------------------------------------------------------------------------------------------------
  // CB                        = ( require 'clipboardy' ).default
  SFMODULES = require('bricabrac-sfmodules');

  _NOTIFIER = require('node-notifier');

  // { parseCommandString
  //   execa
  //   execaSync
  //   $ }                     = require 'execa'
  ({$} = require('execa'));

  //===========================================================================================================
  NOTIFY = {
    //---------------------------------------------------------------------------------------------------------
    _notify: function(title, message) {
      _NOTIFIER.notify({
        title,
        message,
        wait: true,
        timeout: 5
      });
      return null;
    },
    //---------------------------------------------------------------------------------------------------------
    copy_success: function(source_paths, target_path) {
      this._notify("Copy File", `FROM: ${source_paths}\nTO: ${target_path}`);
      return null;
    },
    //---------------------------------------------------------------------------------------------------------
    copy_error: function(source_paths, target_path) {
      var paths;
      paths = source_paths.join(', ');
      this._notify("🔴🔴🔴 Copy File Error  🔴🔴🔴", `couldn't copy ${paths} to ${target_path}`);
      return null;
    },
    //---------------------------------------------------------------------------------------------------------
    other_error: function(error) {
      this._notify("🔺🔺🔺 Error  🔺🔺🔺", `${error.name}:\n${error.message}`);
      return null;
    }
  };

  //===========================================================================================================
  File_copy = class File_copy {
    //---------------------------------------------------------------------------------------------------------
    constructor() {
      this.cfg = {};
      this.cfg.copy_flags = FS.constants.COPYFILE_EXCL | FS.constants.COPYFILE_FICLONE;
      this.set_target_path();
      this.set_source_paths();
      this.copy_files();
      void 0;
    }

    //---------------------------------------------------------------------------------------------------------
    exit_with_error(error) {
      NOTIFY.copy_error(error);
      process.stderr.write(error.message);
      return process.exit(123);
    }

    //---------------------------------------------------------------------------------------------------------
    set_target_path() {
      var error, ref, stat;
      this.cfg.target_path = (ref = process.argv[2]) != null ? ref : null;
      if (this.cfg.target_path == null) {
        throw new Error(`missing 3rd argument to executable: ${rpr(process.argv)}`);
      }
      try {
        stat = FS.statSync(this.cfg.target_path);
      } catch (error1) {
        error = error1;
        this.exit_with_error(error);
      }
      switch (true) {
        case stat.isDirectory():
          null;
          break;
        case stat.isFile():
          this.cfg.target_path = PATH.dirname(this.cfg.target_path);
          break;
        default:
          /* TAINT: can't error out, must write status file */
          throw new Error(`Ωch___1 expected path of file or directory for target_path, got ${rpr(this.cfg.target_path)}`);
      }
      return null;
    }

    //---------------------------------------------------------------------------------------------------------
    copy_files() {
      var error, error_paths, i, idx, len, nr, ref, source_name, source_path, success_paths, target_path;
      success_paths = [];
      error_paths = [];
      ref = this.cfg.source_paths;
      for (idx = i = 0, len = ref.length; i < len; idx = ++i) {
        source_path = ref[idx];
        nr = idx + 1;
        source_name = PATH.basename(source_path);
        target_path = PATH.resolve(PATH.join(this.cfg.target_path, source_name));
        try {
          FS.copyFileSync(source_path, target_path, this.cfg.copy_flags);
          success_paths.push(source_path);
        } catch (error1) {
          error = error1;
          error_paths.push(source_path);
        }
      }
      if (success_paths.length > 0) {
        // return @exit_with_error error
        NOTIFY.copy_success(success_paths, target_path);
      }
      if (error_paths.length > 0) {
        NOTIFY.copy_error(error_paths, target_path);
      }
      return null;
    }

    //---------------------------------------------------------------------------------------------------------
    /* NOTE: previous implementation used clipboardy, but that doesn't support alternative formats,
     especially not `text/uri-list` which is often used by Electron apps (see
     https://claude.ai/share/c9552fa0-efb5-4fd5-bee3-c18f81a74436). */
    // set_source_paths: ->
    //   @cfg.source_paths  = []
    //   for p in CB.readSync().split /\n/
    //     if p.startsWith 'file://'
    //       try p = url_to_path p catch error then @exit_with_error error
    //     @cfg.source_paths.push p
    //   ;null

      //---------------------------------------------------------------------------------------------------------
    set_source_paths() {
      var R, error, format, formats, i, len, path;
      R = [];
      formats = ['text/uri-list'/* Standard für File-URLs (Electron, Nautilus, etc.) */ , 'UTF8_STRING'/* GTK-Apps, Xviewer */ , 'text/plain;charset=utf-8', 'text/plain', 'STRING'];
      for (i = 0, len = formats.length; i < len; i++) {
        format = formats[i];
        try {
          ({
            stdout: R
          } = $.sync('xclip', ['-selection', 'clipboard', '-target', format, '-o'], {
            lines: true
          }));
        } catch (error1) {
          error = error1;
          if (error.exitCode === 1) {
            continue;
          }
          throw error;
        }
        break;
      }
      this.cfg.source_paths = (function() {
        var j, len1, results;
        results = [];
        for (j = 0, len1 = R.length; j < len1; j++) {
          path = R[j];
          results.push(this._resolve_url(path));
        }
        return results;
      }).call(this);
      return null;
    }

    //---------------------------------------------------------------------------------------------------------
    _resolve_url(text) {
      var R, error;
      if (!text.startsWith('file://')) {
        return text;
      }
      try {
        R = url_to_path(text);
      } catch (error1) {
        error = error1;
        this.exit_with_error(error);
      }
      return R;
    }

  };

  //===========================================================================================================
  demo_read_clipboard_formats = function() {
    var read_clipboard_formats;
    //---------------------------------------------------------------------------------------------------------
    read_clipboard_formats = function() {
      var format, formats;
      ({
        stdout: formats
      } = $.sync('xclip', ['-selection', 'clipboard', '-target', 'TARGETS', '-o'], {
        lines: true
      }));
      return (function() {
        var i, len, results;
        results = [];
        for (i = 0, len = formats.length; i < len; i++) {
          format = formats[i];
          if (format !== 'TARGETS' && format !== 'MULTIPLE') {
            results.push(format);
          }
        }
        return results;
      })();
    };
    debug('Ωch___2', read_clipboard_formats());
    return null;
  };

  //===========================================================================================================
  if (module === require.main) {
    await (() => {
      var error, fc;
      try {
        fc = new File_copy();
      } catch (error1) {
        error = error1;
        NOTIFY.other_error(error);
        throw error;
      }
      //---------------------------------------------------------------------------------------------------------
      return null;
    })();
  }

}).call(this);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vc3JjL2NvcHktaGVyZS5jb2ZmZWUiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IkFBQW1CO0VBQUE7RUFHbkI7QUFIbUIsTUFBQSxDQUFBLEVBQUEsRUFBQSxFQUFBLFNBQUEsRUFBQSxHQUFBLEVBQUEsTUFBQSxFQUFBLElBQUEsRUFBQSxTQUFBLEVBQUEsU0FBQSxFQUFBLEtBQUEsRUFBQSxJQUFBLEVBQUEsSUFBQSxFQUFBLEtBQUEsRUFBQSwyQkFBQSxFQUFBLElBQUEsRUFBQSxJQUFBLEVBQUEsS0FBQSxFQUFBLElBQUEsRUFBQSxJQUFBLEVBQUEsSUFBQSxFQUFBLE9BQUEsRUFBQSxJQUFBLEVBQUEsR0FBQSxFQUFBLEtBQUEsRUFBQSxNQUFBLEVBQUEsR0FBQSxFQUFBLE9BQUEsRUFBQSxHQUFBLEVBQUEsSUFBQSxFQUFBLFdBQUEsRUFBQSxJQUFBLEVBQUEsT0FBQSxFQUFBLEtBQUE7OztFQU1uQixHQUFBLEdBQTRCLE9BQUEsQ0FBUSxLQUFSOztFQUM1QixDQUFBLENBQUUsS0FBRixFQUNFLEtBREYsRUFFRSxJQUZGLEVBR0UsSUFIRixFQUlFLEtBSkYsRUFLRSxNQUxGLEVBTUUsSUFORixFQU9FLElBUEYsRUFRRSxPQVJGLENBQUEsR0FRNEIsR0FBRyxDQUFDLEdBQUcsQ0FBQyxXQUFSLENBQW9CLG1CQUFwQixDQVI1Qjs7RUFTQSxDQUFBLENBQUUsR0FBRixFQUNFLE9BREYsRUFFRSxJQUZGLEVBR0UsS0FIRixFQUlFLEtBSkYsRUFLRSxJQUxGLEVBTUUsSUFORixFQU9FLElBUEYsRUFRRSxJQVJGLEVBU0UsR0FURixFQVVFLElBVkYsRUFXRSxPQVhGLEVBWUUsR0FaRixDQUFBLEdBWTRCLEdBQUcsQ0FBQyxHQVpoQzs7RUFhQSxFQUFBLEdBQTRCLE9BQUEsQ0FBUSxTQUFSOztFQUM1QixJQUFBLEdBQTRCLE9BQUEsQ0FBUSxXQUFSOztFQUM1QixXQUFBLEdBQTRCLENBQUUsT0FBQSxDQUFRLFVBQVIsQ0FBRixDQUFzQixDQUFDLGNBL0JoQzs7OztFQWtDbkIsU0FBQSxHQUE0QixPQUFBLENBQVEscUJBQVI7O0VBQzVCLFNBQUEsR0FBNEIsT0FBQSxDQUFRLGVBQVIsRUFuQ1Q7Ozs7OztFQXdDbkIsQ0FBQSxDQUFFLENBQUYsQ0FBQSxHQUE0QixPQUFBLENBQVEsT0FBUixDQUE1QixFQXhDbUI7OztFQTZDbkIsTUFBQSxHQUdFLENBQUE7O0lBQUEsT0FBQSxFQUFTLFFBQUEsQ0FBRSxLQUFGLEVBQVMsT0FBVCxDQUFBO01BQ1AsU0FBUyxDQUFDLE1BQVYsQ0FBaUI7UUFBRSxLQUFGO1FBQVMsT0FBVDtRQUFrQixJQUFBLEVBQU0sSUFBeEI7UUFBOEIsT0FBQSxFQUFTO01BQXZDLENBQWpCO2FBQ0M7SUFGTSxDQUFUOztJQUtBLFlBQUEsRUFBYyxRQUFBLENBQUUsWUFBRixFQUFnQixXQUFoQixDQUFBO01BQ1osSUFBQyxDQUFBLE9BQUQsQ0FBUyxXQUFULEVBQXNCLENBQUEsTUFBQSxDQUFBLENBQVMsWUFBVCxDQUFBLE1BQUEsQ0FBQSxDQUE4QixXQUE5QixDQUFBLENBQXRCO2FBQ0M7SUFGVyxDQUxkOztJQVVBLFVBQUEsRUFBWSxRQUFBLENBQUUsWUFBRixFQUFnQixXQUFoQixDQUFBO0FBQ2QsVUFBQTtNQUFJLEtBQUEsR0FBUSxZQUFZLENBQUMsSUFBYixDQUFrQixJQUFsQjtNQUNSLElBQUMsQ0FBQSxPQUFELENBQVMsZ0NBQVQsRUFBMkMsQ0FBQSxjQUFBLENBQUEsQ0FBaUIsS0FBakIsQ0FBQSxJQUFBLENBQUEsQ0FBNkIsV0FBN0IsQ0FBQSxDQUEzQzthQUNDO0lBSFMsQ0FWWjs7SUFnQkEsV0FBQSxFQUFhLFFBQUEsQ0FBRSxLQUFGLENBQUE7TUFDWCxJQUFDLENBQUEsT0FBRCxDQUFTLHNCQUFULEVBQWlDLENBQUEsQ0FBQSxDQUFHLEtBQUssQ0FBQyxJQUFULENBQUEsR0FBQSxDQUFBLENBQW1CLEtBQUssQ0FBQyxPQUF6QixDQUFBLENBQWpDO2FBQ0M7SUFGVTtFQWhCYixFQWhEaUI7OztFQXNFYixZQUFOLE1BQUEsVUFBQSxDQUFBOztJQUdFLFdBQWEsQ0FBQSxDQUFBO01BQ1gsSUFBQyxDQUFBLEdBQUQsR0FBa0IsQ0FBQTtNQUNsQixJQUFDLENBQUEsR0FBRyxDQUFDLFVBQUwsR0FBa0IsRUFBRSxDQUFDLFNBQVMsQ0FBQyxhQUFiLEdBQTZCLEVBQUUsQ0FBQyxTQUFTLENBQUM7TUFDNUQsSUFBQyxDQUFBLGVBQUQsQ0FBQTtNQUNBLElBQUMsQ0FBQSxnQkFBRCxDQUFBO01BQ0EsSUFBQyxDQUFBLFVBQUQsQ0FBQTtNQUNDO0lBTlUsQ0FEZjs7O0lBVUUsZUFBaUIsQ0FBRSxLQUFGLENBQUE7TUFDZixNQUFNLENBQUMsVUFBUCxDQUFrQixLQUFsQjtNQUNBLE9BQU8sQ0FBQyxNQUFNLENBQUMsS0FBZixDQUFxQixLQUFLLENBQUMsT0FBM0I7YUFDQSxPQUFPLENBQUMsSUFBUixDQUFhLEdBQWI7SUFIZSxDQVZuQjs7O0lBZ0JFLGVBQWlCLENBQUEsQ0FBQTtBQUNuQixVQUFBLEtBQUEsRUFBQSxHQUFBLEVBQUE7TUFBSSxJQUFDLENBQUEsR0FBRyxDQUFDLFdBQUwsMkNBQXdDO01BQ3hDLElBQU8sNEJBQVA7UUFDRSxNQUFNLElBQUksS0FBSixDQUFVLENBQUEsb0NBQUEsQ0FBQSxDQUF1QyxHQUFBLENBQUksT0FBTyxDQUFDLElBQVosQ0FBdkMsQ0FBQSxDQUFWLEVBRFI7O0FBRUE7UUFBSSxJQUFBLEdBQU8sRUFBRSxDQUFDLFFBQUgsQ0FBWSxJQUFDLENBQUEsR0FBRyxDQUFDLFdBQWpCLEVBQVg7T0FBd0MsY0FBQTtRQUFNO1FBQVcsSUFBQyxDQUFBLGVBQUQsQ0FBaUIsS0FBakIsRUFBakI7O0FBQ3hDLGNBQU8sSUFBUDtBQUFBLGFBQ08sSUFBSSxDQUFDLFdBQUwsQ0FBQSxDQURQO1VBRUk7QUFERztBQURQLGFBR08sSUFBSSxDQUFDLE1BQUwsQ0FBQSxDQUhQO1VBSUksSUFBQyxDQUFBLEdBQUcsQ0FBQyxXQUFMLEdBQW1CLElBQUksQ0FBQyxPQUFMLENBQWEsSUFBQyxDQUFBLEdBQUcsQ0FBQyxXQUFsQjtBQURoQjtBQUhQOztVQU9JLE1BQU0sSUFBSSxLQUFKLENBQVUsQ0FBQSxnRUFBQSxDQUFBLENBQW1FLEdBQUEsQ0FBSSxJQUFDLENBQUEsR0FBRyxDQUFDLFdBQVQsQ0FBbkUsQ0FBQSxDQUFWO0FBUFY7YUFRQztJQWJjLENBaEJuQjs7O0lBZ0NFLFVBQVksQ0FBQSxDQUFBO0FBQ2QsVUFBQSxLQUFBLEVBQUEsV0FBQSxFQUFBLENBQUEsRUFBQSxHQUFBLEVBQUEsR0FBQSxFQUFBLEVBQUEsRUFBQSxHQUFBLEVBQUEsV0FBQSxFQUFBLFdBQUEsRUFBQSxhQUFBLEVBQUE7TUFBSSxhQUFBLEdBQWdCO01BQ2hCLFdBQUEsR0FBZ0I7QUFDaEI7TUFBQSxLQUFBLGlEQUFBOztRQUNFLEVBQUEsR0FBSyxHQUFBLEdBQU07UUFDWCxXQUFBLEdBQWMsSUFBSSxDQUFDLFFBQUwsQ0FBYyxXQUFkO1FBQ2QsV0FBQSxHQUFjLElBQUksQ0FBQyxPQUFMLENBQWEsSUFBSSxDQUFDLElBQUwsQ0FBVSxJQUFDLENBQUEsR0FBRyxDQUFDLFdBQWYsRUFBNEIsV0FBNUIsQ0FBYjtBQUNkO1VBQ0UsRUFBRSxDQUFDLFlBQUgsQ0FBZ0IsV0FBaEIsRUFBNkIsV0FBN0IsRUFBMEMsSUFBQyxDQUFBLEdBQUcsQ0FBQyxVQUEvQztVQUNBLGFBQWEsQ0FBQyxJQUFkLENBQW1CLFdBQW5CLEVBRkY7U0FHQSxjQUFBO1VBQU07VUFDSixXQUFXLENBQUMsSUFBWixDQUFpQixXQUFqQixFQURGOztNQVBGO01BVUEsSUFBbUQsYUFBYSxDQUFDLE1BQWQsR0FBdUIsQ0FBMUU7O1FBQUEsTUFBTSxDQUFDLFlBQVAsQ0FBb0IsYUFBcEIsRUFBb0MsV0FBcEMsRUFBQTs7TUFDQSxJQUFtRCxXQUFXLENBQUMsTUFBWixHQUF1QixDQUExRTtRQUFBLE1BQU0sQ0FBQyxVQUFQLENBQW9CLFdBQXBCLEVBQW9DLFdBQXBDLEVBQUE7O2FBQ0M7SUFmUyxDQWhDZDs7Ozs7Ozs7Ozs7Ozs7O0lBOERFLGdCQUFrQixDQUFBLENBQUE7QUFDcEIsVUFBQSxDQUFBLEVBQUEsS0FBQSxFQUFBLE1BQUEsRUFBQSxPQUFBLEVBQUEsQ0FBQSxFQUFBLEdBQUEsRUFBQTtNQUFJLENBQUEsR0FBVTtNQUNWLE9BQUEsR0FBVSxDQUNSLGVBQWdDLHdEQUR4QixFQUVSLGFBQWdDLHdCQUZ4QixFQUdSLDBCQUhRLEVBSVIsWUFKUSxFQUtSLFFBTFE7TUFNVixLQUFBLHlDQUFBOztBQUNFO1VBQ0UsQ0FBQTtZQUFFLE1BQUEsRUFBUTtVQUFWLENBQUEsR0FBaUIsQ0FBQyxDQUFDLElBQUYsQ0FBTyxPQUFQLEVBQWdCLENBQUUsWUFBRixFQUFnQixXQUFoQixFQUE2QixTQUE3QixFQUF3QyxNQUF4QyxFQUFnRCxJQUFoRCxDQUFoQixFQUF5RTtZQUFFLEtBQUEsRUFBTztVQUFULENBQXpFLENBQWpCLEVBREY7U0FFQSxjQUFBO1VBQU07VUFDSixJQUFZLEtBQUssQ0FBQyxRQUFOLEtBQWtCLENBQTlCO0FBQUEscUJBQUE7O1VBQ0EsTUFBTSxNQUZSOztBQUdBO01BTkY7TUFPQSxJQUFDLENBQUEsR0FBRyxDQUFDLFlBQUw7O0FBQXNCO1FBQUEsS0FBQSxxQ0FBQTs7dUJBQUEsSUFBQyxDQUFBLFlBQUQsQ0FBYyxJQUFkO1FBQUEsQ0FBQTs7O2FBQ3JCO0lBaEJlLENBOURwQjs7O0lBaUZFLFlBQWMsQ0FBRSxJQUFGLENBQUE7QUFDaEIsVUFBQSxDQUFBLEVBQUE7TUFBSSxLQUFtQixJQUFJLENBQUMsVUFBTCxDQUFnQixTQUFoQixDQUFuQjtBQUFBLGVBQU8sS0FBUDs7QUFDQTtRQUFJLENBQUEsR0FBSSxXQUFBLENBQVksSUFBWixFQUFSO09BQXlCLGNBQUE7UUFBTTtRQUFXLElBQUMsQ0FBQSxlQUFELENBQWlCLEtBQWpCLEVBQWpCOztBQUN6QixhQUFPO0lBSEs7O0VBbkZoQixFQXRFbUI7OztFQWdLbkIsMkJBQUEsR0FBOEIsUUFBQSxDQUFBLENBQUE7QUFDOUIsUUFBQSxzQkFBQTs7SUFDRSxzQkFBQSxHQUF5QixRQUFBLENBQUEsQ0FBQTtBQUMzQixVQUFBLE1BQUEsRUFBQTtNQUFJLENBQUE7UUFBRSxNQUFBLEVBQVE7TUFBVixDQUFBLEdBQXVCLENBQUMsQ0FBQyxJQUFGLENBQU8sT0FBUCxFQUFnQixDQUFFLFlBQUYsRUFBZ0IsV0FBaEIsRUFBNkIsU0FBN0IsRUFBd0MsU0FBeEMsRUFBbUQsSUFBbkQsQ0FBaEIsRUFBNEU7UUFBRSxLQUFBLEVBQU87TUFBVCxDQUE1RSxDQUF2QjtBQUNBOztBQUFTO1FBQUEsS0FBQSx5Q0FBQTs7Y0FBa0MsV0FBZ0IsYUFBaEIsV0FBMkI7eUJBQTdEOztRQUFBLENBQUE7OztJQUZjO0lBR3pCLEtBQUEsQ0FBTSxTQUFOLEVBQWlCLHNCQUFBLENBQUEsQ0FBakI7V0FDQztFQU4yQixFQWhLWDs7O0VBMEtuQixJQUFHLE1BQUEsS0FBVSxPQUFPLENBQUMsSUFBckI7SUFBK0IsTUFBUyxDQUFBLENBQUEsQ0FBQSxHQUFBO0FBQ3hDLFVBQUEsS0FBQSxFQUFBO0FBQUU7UUFBSSxFQUFBLEdBQUssSUFBSSxTQUFKLENBQUEsRUFBVDtPQUF5QixjQUFBO1FBQU07UUFDN0IsTUFBTSxDQUFDLFdBQVAsQ0FBbUIsS0FBbkI7UUFDQSxNQUFNLE1BRmlCO09BQTNCOzthQUlHO0lBTHFDLENBQUEsSUFBeEM7O0FBMUttQiIsInNvdXJjZXNDb250ZW50IjpbIiMhL3Vzci9iaW4vZW52IG5vZGVcblxuXG4ndXNlIHN0cmljdCdcblxuIz09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5HVVkgICAgICAgICAgICAgICAgICAgICAgID0gcmVxdWlyZSAnZ3V5J1xueyBhbGVydFxuICBkZWJ1Z1xuICBoZWxwXG4gIGluZm9cbiAgcGxhaW5cbiAgcHJhaXNlXG4gIHVyZ2VcbiAgd2FyblxuICB3aGlzcGVyIH0gICAgICAgICAgICAgICA9IEdVWS50cm0uZ2V0X2xvZ2dlcnMgJ2ppenVyYS1zb3VyY2VzLWRiJ1xueyBycHJcbiAgaW5zcGVjdFxuICBlY2hvXG4gIHdoaXRlXG4gIGdyZWVuXG4gIGJsdWVcbiAgbGltZVxuICBnb2xkXG4gIGdyZXlcbiAgcmVkXG4gIGJvbGRcbiAgcmV2ZXJzZVxuICBsb2cgICAgIH0gICAgICAgICAgICAgICA9IEdVWS50cm1cbkZTICAgICAgICAgICAgICAgICAgICAgICAgPSByZXF1aXJlICdub2RlOmZzJ1xuUEFUSCAgICAgICAgICAgICAgICAgICAgICA9IHJlcXVpcmUgJ25vZGU6cGF0aCdcbnVybF90b19wYXRoICAgICAgICAgICAgICAgPSAoIHJlcXVpcmUgJ25vZGU6dXJsJyApLmZpbGVVUkxUb1BhdGhcbiMtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuIyBDQiAgICAgICAgICAgICAgICAgICAgICAgID0gKCByZXF1aXJlICdjbGlwYm9hcmR5JyApLmRlZmF1bHRcblNGTU9EVUxFUyAgICAgICAgICAgICAgICAgPSByZXF1aXJlICdicmljYWJyYWMtc2Ztb2R1bGVzJ1xuX05PVElGSUVSICAgICAgICAgICAgICAgICA9IHJlcXVpcmUgJ25vZGUtbm90aWZpZXInXG4jIHsgcGFyc2VDb21tYW5kU3RyaW5nXG4jICAgZXhlY2FcbiMgICBleGVjYVN5bmNcbiMgICAkIH0gICAgICAgICAgICAgICAgICAgICA9IHJlcXVpcmUgJ2V4ZWNhJ1xueyAkIH0gICAgICAgICAgICAgICAgICAgICA9IHJlcXVpcmUgJ2V4ZWNhJ1xuXG5cblxuIz09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5OT1RJRlkgPVxuXG4gICMtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgX25vdGlmeTogKCB0aXRsZSwgbWVzc2FnZSApIC0+XG4gICAgX05PVElGSUVSLm5vdGlmeSB7IHRpdGxlLCBtZXNzYWdlLCB3YWl0OiB0cnVlLCB0aW1lb3V0OiA1LCB9XG4gICAgO251bGxcblxuICAjLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIGNvcHlfc3VjY2VzczogKCBzb3VyY2VfcGF0aHMsIHRhcmdldF9wYXRoICkgLT5cbiAgICBAX25vdGlmeSBcIkNvcHkgRmlsZVwiLCBcIkZST006ICN7c291cmNlX3BhdGhzfVxcblRPOiAje3RhcmdldF9wYXRofVwiXG4gICAgO251bGxcblxuICAjLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIGNvcHlfZXJyb3I6ICggc291cmNlX3BhdGhzLCB0YXJnZXRfcGF0aCApIC0+XG4gICAgcGF0aHMgPSBzb3VyY2VfcGF0aHMuam9pbiAnLCAnXG4gICAgQF9ub3RpZnkgXCLwn5S08J+UtPCflLQgQ29weSBGaWxlIEVycm9yICDwn5S08J+UtPCflLRcIiwgXCJjb3VsZG4ndCBjb3B5ICN7cGF0aHN9IHRvICN7dGFyZ2V0X3BhdGh9XCJcbiAgICA7bnVsbFxuXG4gICMtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgb3RoZXJfZXJyb3I6ICggZXJyb3IgKSAtPlxuICAgIEBfbm90aWZ5IFwi8J+UuvCflLrwn5S6IEVycm9yICDwn5S68J+UuvCflLpcIiwgXCIje2Vycm9yLm5hbWV9OlxcbiN7ZXJyb3IubWVzc2FnZX1cIlxuICAgIDtudWxsXG5cblxuIz09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5jbGFzcyBGaWxlX2NvcHlcblxuICAjLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIGNvbnN0cnVjdG9yOiAtPlxuICAgIEBjZmcgICAgICAgICAgICA9IHt9XG4gICAgQGNmZy5jb3B5X2ZsYWdzID0gRlMuY29uc3RhbnRzLkNPUFlGSUxFX0VYQ0wgfCBGUy5jb25zdGFudHMuQ09QWUZJTEVfRklDTE9ORVxuICAgIEBzZXRfdGFyZ2V0X3BhdGgoKVxuICAgIEBzZXRfc291cmNlX3BhdGhzKClcbiAgICBAY29weV9maWxlcygpXG4gICAgO3VuZGVmaW5lZFxuXG4gICMtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgZXhpdF93aXRoX2Vycm9yOiAoIGVycm9yICkgLT5cbiAgICBOT1RJRlkuY29weV9lcnJvciBlcnJvclxuICAgIHByb2Nlc3Muc3RkZXJyLndyaXRlIGVycm9yLm1lc3NhZ2VcbiAgICBwcm9jZXNzLmV4aXQgMTIzXG5cbiAgIy0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICBzZXRfdGFyZ2V0X3BhdGg6IC0+XG4gICAgQGNmZy50YXJnZXRfcGF0aCAgPSBwcm9jZXNzLmFyZ3ZbIDIgXSA/IG51bGxcbiAgICB1bmxlc3MgQGNmZy50YXJnZXRfcGF0aD9cbiAgICAgIHRocm93IG5ldyBFcnJvciBcIm1pc3NpbmcgM3JkIGFyZ3VtZW50IHRvIGV4ZWN1dGFibGU6ICN7cnByIHByb2Nlc3MuYXJndn1cIlxuICAgIHRyeSBzdGF0ID0gRlMuc3RhdFN5bmMgQGNmZy50YXJnZXRfcGF0aCBjYXRjaCBlcnJvciB0aGVuIEBleGl0X3dpdGhfZXJyb3IgZXJyb3JcbiAgICBzd2l0Y2ggdHJ1ZVxuICAgICAgd2hlbiBzdGF0LmlzRGlyZWN0b3J5KClcbiAgICAgICAgbnVsbFxuICAgICAgd2hlbiBzdGF0LmlzRmlsZSgpXG4gICAgICAgIEBjZmcudGFyZ2V0X3BhdGggPSBQQVRILmRpcm5hbWUgQGNmZy50YXJnZXRfcGF0aFxuICAgICAgZWxzZVxuICAgICAgICAjIyMgVEFJTlQ6IGNhbid0IGVycm9yIG91dCwgbXVzdCB3cml0ZSBzdGF0dXMgZmlsZSAjIyNcbiAgICAgICAgdGhyb3cgbmV3IEVycm9yIFwizqljaF9fXzEgZXhwZWN0ZWQgcGF0aCBvZiBmaWxlIG9yIGRpcmVjdG9yeSBmb3IgdGFyZ2V0X3BhdGgsIGdvdCAje3JwciBAY2ZnLnRhcmdldF9wYXRofVwiXG4gICAgO251bGxcblxuICAjLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIGNvcHlfZmlsZXM6IC0+XG4gICAgc3VjY2Vzc19wYXRocyA9IFtdXG4gICAgZXJyb3JfcGF0aHMgICA9IFtdXG4gICAgZm9yIHNvdXJjZV9wYXRoLCBpZHggaW4gQGNmZy5zb3VyY2VfcGF0aHNcbiAgICAgIG5yID0gaWR4ICsgMVxuICAgICAgc291cmNlX25hbWUgPSBQQVRILmJhc2VuYW1lIHNvdXJjZV9wYXRoXG4gICAgICB0YXJnZXRfcGF0aCA9IFBBVEgucmVzb2x2ZSBQQVRILmpvaW4gQGNmZy50YXJnZXRfcGF0aCwgc291cmNlX25hbWVcbiAgICAgIHRyeVxuICAgICAgICBGUy5jb3B5RmlsZVN5bmMgc291cmNlX3BhdGgsIHRhcmdldF9wYXRoLCBAY2ZnLmNvcHlfZmxhZ3NcbiAgICAgICAgc3VjY2Vzc19wYXRocy5wdXNoIHNvdXJjZV9wYXRoXG4gICAgICBjYXRjaCBlcnJvclxuICAgICAgICBlcnJvcl9wYXRocy5wdXNoIHNvdXJjZV9wYXRoXG4gICAgICAgICMgcmV0dXJuIEBleGl0X3dpdGhfZXJyb3IgZXJyb3JcbiAgICBOT1RJRlkuY29weV9zdWNjZXNzIHN1Y2Nlc3NfcGF0aHMsICB0YXJnZXRfcGF0aCBpZiBzdWNjZXNzX3BhdGhzLmxlbmd0aCA+IDBcbiAgICBOT1RJRlkuY29weV9lcnJvciAgIGVycm9yX3BhdGhzLCAgICB0YXJnZXRfcGF0aCBpZiBlcnJvcl9wYXRocy5sZW5ndGggICA+IDBcbiAgICA7bnVsbFxuXG4gICMtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgIyMjIE5PVEU6IHByZXZpb3VzIGltcGxlbWVudGF0aW9uIHVzZWQgY2xpcGJvYXJkeSwgYnV0IHRoYXQgZG9lc24ndCBzdXBwb3J0IGFsdGVybmF0aXZlIGZvcm1hdHMsXG4gIGVzcGVjaWFsbHkgbm90IGB0ZXh0L3VyaS1saXN0YCB3aGljaCBpcyBvZnRlbiB1c2VkIGJ5IEVsZWN0cm9uIGFwcHMgKHNlZVxuICBodHRwczovL2NsYXVkZS5haS9zaGFyZS9jOTU1MmZhMC1lZmI1LTRmZDUtYmVlMy1jMThmODFhNzQ0MzYpLiAjIyNcbiAgIyBzZXRfc291cmNlX3BhdGhzOiAtPlxuICAjICAgQGNmZy5zb3VyY2VfcGF0aHMgID0gW11cbiAgIyAgIGZvciBwIGluIENCLnJlYWRTeW5jKCkuc3BsaXQgL1xcbi9cbiAgIyAgICAgaWYgcC5zdGFydHNXaXRoICdmaWxlOi8vJ1xuICAjICAgICAgIHRyeSBwID0gdXJsX3RvX3BhdGggcCBjYXRjaCBlcnJvciB0aGVuIEBleGl0X3dpdGhfZXJyb3IgZXJyb3JcbiAgIyAgICAgQGNmZy5zb3VyY2VfcGF0aHMucHVzaCBwXG4gICMgICA7bnVsbFxuXG4gICMtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgc2V0X3NvdXJjZV9wYXRoczogLT5cbiAgICBSICAgICAgID0gW11cbiAgICBmb3JtYXRzID0gW1xuICAgICAgJ3RleHQvdXJpLWxpc3QnICAgICAgICAgICAgICAgICAjIyMgU3RhbmRhcmQgZsO8ciBGaWxlLVVSTHMgKEVsZWN0cm9uLCBOYXV0aWx1cywgZXRjLikgIyMjXG4gICAgICAnVVRGOF9TVFJJTkcnICAgICAgICAgICAgICAgICAgICMjIyBHVEstQXBwcywgWHZpZXdlciAjIyNcbiAgICAgICd0ZXh0L3BsYWluO2NoYXJzZXQ9dXRmLTgnXG4gICAgICAndGV4dC9wbGFpbidcbiAgICAgICdTVFJJTkcnIF1cbiAgICBmb3IgZm9ybWF0IGluIGZvcm1hdHNcbiAgICAgIHRyeVxuICAgICAgICB7IHN0ZG91dDogUiwgfSA9ICQuc3luYyAneGNsaXAnLCBbICctc2VsZWN0aW9uJywgJ2NsaXBib2FyZCcsICctdGFyZ2V0JywgZm9ybWF0LCAnLW8nLCBdLCB7IGxpbmVzOiB0cnVlLCB9XG4gICAgICBjYXRjaCBlcnJvclxuICAgICAgICBjb250aW51ZSBpZiBlcnJvci5leGl0Q29kZSBpcyAxXG4gICAgICAgIHRocm93IGVycm9yXG4gICAgICBicmVha1xuICAgIEBjZmcuc291cmNlX3BhdGhzID0gKCBAX3Jlc29sdmVfdXJsIHBhdGggZm9yIHBhdGggaW4gUiApXG4gICAgO251bGxcblxuICAjLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIF9yZXNvbHZlX3VybDogKCB0ZXh0ICkgLT5cbiAgICByZXR1cm4gdGV4dCB1bmxlc3MgdGV4dC5zdGFydHNXaXRoICdmaWxlOi8vJ1xuICAgIHRyeSBSID0gdXJsX3RvX3BhdGggdGV4dCBjYXRjaCBlcnJvciB0aGVuIEBleGl0X3dpdGhfZXJyb3IgZXJyb3JcbiAgICByZXR1cm4gUlxuXG5cbiM9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuZGVtb19yZWFkX2NsaXBib2FyZF9mb3JtYXRzID0gLT5cbiAgIy0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICByZWFkX2NsaXBib2FyZF9mb3JtYXRzID0gLT5cbiAgICB7IHN0ZG91dDogZm9ybWF0cywgfSA9ICQuc3luYyAneGNsaXAnLCBbICctc2VsZWN0aW9uJywgJ2NsaXBib2FyZCcsICctdGFyZ2V0JywgJ1RBUkdFVFMnLCAnLW8nLCBdLCB7IGxpbmVzOiB0cnVlLCB9XG4gICAgcmV0dXJuICggZm9ybWF0IGZvciBmb3JtYXQgaW4gZm9ybWF0cyB3aGVuIGZvcm1hdCBub3QgaW4gWyAnVEFSR0VUUycsICdNVUxUSVBMRScsIF0gKVxuICBkZWJ1ZyAnzqljaF9fXzInLCByZWFkX2NsaXBib2FyZF9mb3JtYXRzKClcbiAgO251bGxcblxuXG4jPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbmlmIG1vZHVsZSBpcyByZXF1aXJlLm1haW4gdGhlbiBhd2FpdCBkbyA9PlxuICB0cnkgZmMgPSBuZXcgRmlsZV9jb3B5KCkgY2F0Y2ggZXJyb3JcbiAgICBOT1RJRlkub3RoZXJfZXJyb3IgZXJyb3JcbiAgICB0aHJvdyBlcnJvclxuICAjLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIDtudWxsXG5cblxuXG4iXX0=
