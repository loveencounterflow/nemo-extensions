#!/usr/bin/env node
(async function() {
  //!/usr/bin/env node
  'use strict';
  var CB, FS, File_copy, GUY, PATH, SFMODULES, alert, blue, bold, debug, echo, gold, green, grey, help, info, inspect, lime, log, plain, praise, red, reverse, rpr, urge, url_to_path, warn, whisper, white;

  //===========================================================================================================
  GUY = require('guy');

  ({alert, debug, help, info, plain, praise, urge, warn, whisper} = GUY.trm.get_loggers('jizura-sources-db'));

  ({rpr, inspect, echo, white, green, blue, lime, gold, grey, red, bold, reverse, log} = GUY.trm);

  // { f }                     = require '../../hengist-NG/apps/effstring'
  // write                     = ( p ) -> process.stdout.write p
  // { nfa }                   = require '../../hengist-NG/apps/normalize-function-arguments'
  // GTNG                      = require '../../hengist-NG/apps/guy-test-NG'
  // { Test                  } = GTNG
  FS = require('node:fs');

  PATH = require('node:path');

  url_to_path = (require('node:url')).fileURLToPath;

  //-----------------------------------------------------------------------------------------------------------
  CB = (require('clipboardy')).default;

  SFMODULES = require('../../bricabrac-sfmodules');

  //===========================================================================================================
  File_copy = class File_copy {
    //---------------------------------------------------------------------------------------------------------
    constructor() {
      this.cfg = {};
      this.cfg.copy_flags = FS.constants.COPYFILE_EXCL | FS.constants.COPYFILE_FICLONE;
      this.cfg.log_path = '/tmp/copy-here.output.txt';
      this.start_log();
      this.set_target_path();
      this.set_source_paths();
      this.copy_files();
      void 0;
    }

    //---------------------------------------------------------------------------------------------------------
    exit_with_error(message) {
      this.write_log("ERROR");
      this.write_log(message);
      process.stderr.write(message);
      return process.exit(123);
    }

    //-----------------------------------------------------------------------------------------------------------
    start_log() {
      FS.writeFileSync(this.cfg.log_path, '');
      this.write_log('');
      this.write_log('copy-here');
      this.write_log('=========');
      // date -u +"%Y-%m-%d @ %H:%M:%S +00:00"
      this.write_log(new Date().toISOString());
      this.write_log('');
      // @write_log '1=%s' "$1"
      // @write_log '2=%s' "$2"
      // @write_log '3=%s' "$3"
      return null;
    }

    //-----------------------------------------------------------------------------------------------------------
    write_log(message) {
      info('Ωch___1', `${message}`);
      FS.appendFileSync(this.cfg.log_path, `${message}\n`);
      return null;
    }

    //---------------------------------------------------------------------------------------------------------
    set_target_path() {
      var error, ref, stat;
      this.cfg.target_path = (ref = process.argv[2]) != null ? ref : null;
      try {
        stat = FS.statSync(this.cfg.target_path);
      } catch (error1) {
        error = error1;
        this.exit_with_error(error.message);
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
          throw new Error(`Ωch___2 expected path of file or directory for target_path, got ${rpr(this.cfg.target_path)}`);
      }
      return null;
    }

    //---------------------------------------------------------------------------------------------------------
    set_source_paths() {
      var error, i, len, p, ref;
      this.cfg.source_paths = [];
      ref = CB.readSync().split(/\n/);
      for (i = 0, len = ref.length; i < len; i++) {
        p = ref[i];
        if (p.startsWith('file://')) {
          try {
            p = url_to_path(p);
          } catch (error1) {
            error = error1;
            this.exit_with_error(error.message);
          }
        }
        this.cfg.source_paths.push(p);
      }
      return null;
    }

    //---------------------------------------------------------------------------------------------------------
    copy_files() {
      var error, i, idx, len, nr, ref, source_name, source_path, target_path;
      ref = this.cfg.source_paths;
      for (idx = i = 0, len = ref.length; i < len; idx = ++i) {
        source_path = ref[idx];
        nr = idx + 1;
        source_name = PATH.basename(source_path);
        target_path = PATH.resolve(PATH.join(this.cfg.target_path, source_name));
        this.write_log(`FROM: ${source_path}`);
        this.write_log(`TO:   ${target_path}`);
        try {
          FS.copyFileSync(source_path, target_path, this.cfg.copy_flags);
        } catch (error1) {
          error = error1;
          this.exit_with_error(error.message);
        }
      }
      return null;
    }

  };

  //===========================================================================================================
  if (module === require.main) {
    await (() => {
      var fc;
      return fc = new File_copy();
    })();
  }

  // debug 'Ωch___3', fc.cfg

}).call(this);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vc3JjL2NvcHktaGVyZS5jb2ZmZWUiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IkFBQW1CO0VBQUE7RUFHbkI7QUFIbUIsTUFBQSxFQUFBLEVBQUEsRUFBQSxFQUFBLFNBQUEsRUFBQSxHQUFBLEVBQUEsSUFBQSxFQUFBLFNBQUEsRUFBQSxLQUFBLEVBQUEsSUFBQSxFQUFBLElBQUEsRUFBQSxLQUFBLEVBQUEsSUFBQSxFQUFBLElBQUEsRUFBQSxLQUFBLEVBQUEsSUFBQSxFQUFBLElBQUEsRUFBQSxJQUFBLEVBQUEsT0FBQSxFQUFBLElBQUEsRUFBQSxHQUFBLEVBQUEsS0FBQSxFQUFBLE1BQUEsRUFBQSxHQUFBLEVBQUEsT0FBQSxFQUFBLEdBQUEsRUFBQSxJQUFBLEVBQUEsV0FBQSxFQUFBLElBQUEsRUFBQSxPQUFBLEVBQUEsS0FBQTs7O0VBTW5CLEdBQUEsR0FBNEIsT0FBQSxDQUFRLEtBQVI7O0VBQzVCLENBQUEsQ0FBRSxLQUFGLEVBQ0UsS0FERixFQUVFLElBRkYsRUFHRSxJQUhGLEVBSUUsS0FKRixFQUtFLE1BTEYsRUFNRSxJQU5GLEVBT0UsSUFQRixFQVFFLE9BUkYsQ0FBQSxHQVE0QixHQUFHLENBQUMsR0FBRyxDQUFDLFdBQVIsQ0FBb0IsbUJBQXBCLENBUjVCOztFQVNBLENBQUEsQ0FBRSxHQUFGLEVBQ0UsT0FERixFQUVFLElBRkYsRUFHRSxLQUhGLEVBSUUsS0FKRixFQUtFLElBTEYsRUFNRSxJQU5GLEVBT0UsSUFQRixFQVFFLElBUkYsRUFTRSxHQVRGLEVBVUUsSUFWRixFQVdFLE9BWEYsRUFZRSxHQVpGLENBQUEsR0FZNEIsR0FBRyxDQUFDLEdBWmhDLEVBaEJtQjs7Ozs7OztFQWtDbkIsRUFBQSxHQUE0QixPQUFBLENBQVEsU0FBUjs7RUFDNUIsSUFBQSxHQUE0QixPQUFBLENBQVEsV0FBUjs7RUFDNUIsV0FBQSxHQUE0QixDQUFFLE9BQUEsQ0FBUSxVQUFSLENBQUYsQ0FBc0Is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Q0FBQTtJQURpQyxDQUFBLElBQXhDOzs7RUExSG1CO0FBQUEiLCJzb3VyY2VzQ29udGVudCI6WyIjIS91c3IvYmluL2VudiBub2RlXG5cblxuJ3VzZSBzdHJpY3QnXG5cbiM9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuR1VZICAgICAgICAgICAgICAgICAgICAgICA9IHJlcXVpcmUgJ2d1eSdcbnsgYWxlcnRcbiAgZGVidWdcbiAgaGVscFxuICBpbmZvXG4gIHBsYWluXG4gIHByYWlzZVxuICB1cmdlXG4gIHdhcm5cbiAgd2hpc3BlciB9ICAgICAgICAgICAgICAgPSBHVVkudHJtLmdldF9sb2dnZXJzICdqaXp1cmEtc291cmNlcy1kYidcbnsgcnByXG4gIGluc3BlY3RcbiAgZWNob1xuICB3aGl0ZVxuICBncmVlblxuICBibHVlXG4gIGxpbWVcbiAgZ29sZFxuICBncmV5XG4gIHJlZFxuICBib2xkXG4gIHJldmVyc2VcbiAgbG9nICAgICB9ICAgICAgICAgICAgICAgPSBHVVkudHJtXG4jIHsgZiB9ICAgICAgICAgICAgICAgICAgICAgPSByZXF1aXJlICcuLi8uLi9oZW5naXN0LU5HL2FwcHMvZWZmc3RyaW5nJ1xuIyB3cml0ZSAgICAgICAgICAgICAgICAgICAgID0gKCBwICkgLT4gcHJvY2Vzcy5zdGRvdXQud3JpdGUgcFxuIyB7IG5mYSB9ICAgICAgICAgICAgICAgICAgID0gcmVxdWlyZSAnLi4vLi4vaGVuZ2lzdC1ORy9hcHBzL25vcm1hbGl6ZS1mdW5jdGlvbi1hcmd1bWVudHMnXG4jIEdUTkcgICAgICAgICAgICAgICAgICAgICAgPSByZXF1aXJlICcuLi8uLi9oZW5naXN0LU5HL2FwcHMvZ3V5LXRlc3QtTkcnXG4jIHsgVGVzdCAgICAgICAgICAgICAgICAgIH0gPSBHVE5HXG5GUyAgICAgICAgICAgICAgICAgICAgICAgID0gcmVxdWlyZSAnbm9kZTpmcydcblBBVEggICAgICAgICAgICAgICAgICAgICAgPSByZXF1aXJlICdub2RlOnBhdGgnXG51cmxfdG9fcGF0aCAgICAgICAgICAgICAgID0gKCByZXF1aXJlICdub2RlOnVybCcgKS5maWxlVVJMVG9QYXRoXG4jLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbkNCICAgICAgICAgICAgICAgICAgICAgICAgPSAoIHJlcXVpcmUgJ2NsaXBib2FyZHknICkuZGVmYXVsdFxuU0ZNT0RVTEVTICAgICAgICAgICAgICAgICA9IHJlcXVpcmUgJy4uLy4uL2JyaWNhYnJhYy1zZm1vZHVsZXMnXG5cblxuXG4jPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbmNsYXNzIEZpbGVfY29weVxuXG4gICMtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgY29uc3RydWN0b3I6IC0+XG4gICAgQGNmZyAgICAgICAgICAgID0ge31cbiAgICBAY2ZnLmNvcHlfZmxhZ3MgPSBGUy5jb25zdGFudHMuQ09QWUZJTEVfRVhDTCB8IEZTLmNvbnN0YW50cy5DT1BZRklMRV9GSUNMT05FXG4gICAgQGNmZy5sb2dfcGF0aCAgID0gJy90bXAvY29weS1oZXJlLm91dHB1dC50eHQnXG4gICAgQHN0YXJ0X2xvZygpXG4gICAgQHNldF90YXJnZXRfcGF0aCgpXG4gICAgQHNldF9zb3VyY2VfcGF0aHMoKVxuICAgIEBjb3B5X2ZpbGVzKClcbiAgICA7dW5kZWZpbmVkXG5cbiAgIy0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICBleGl0X3dpdGhfZXJyb3I6ICggbWVzc2FnZSApIC0+XG4gICAgQHdyaXRlX2xvZyBcIkVSUk9SXCJcbiAgICBAd3JpdGVfbG9nIG1lc3NhZ2VcbiAgICBwcm9jZXNzLnN0ZGVyci53cml0ZSBtZXNzYWdlXG4gICAgcHJvY2Vzcy5leGl0IDEyM1xuXG4gICMtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICBzdGFydF9sb2c6IC0+XG4gICAgRlMud3JpdGVGaWxlU3luYyBAY2ZnLmxvZ19wYXRoLCAnJ1xuICAgIEB3cml0ZV9sb2cgJydcbiAgICBAd3JpdGVfbG9nICdjb3B5LWhlcmUnXG4gICAgQHdyaXRlX2xvZyAnPT09PT09PT09J1xuICAgICMgZGF0ZSAtdSArXCIlWS0lbS0lZCBAICVIOiVNOiVTICswMDowMFwiXG4gICAgQHdyaXRlX2xvZyBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKClcbiAgICBAd3JpdGVfbG9nICcnXG4gICAgIyBAd3JpdGVfbG9nICcxPSVzJyBcIiQxXCJcbiAgICAjIEB3cml0ZV9sb2cgJzI9JXMnIFwiJDJcIlxuICAgICMgQHdyaXRlX2xvZyAnMz0lcycgXCIkM1wiXG4gICAgO251bGxcblxuICAjLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgd3JpdGVfbG9nOiAoIG1lc3NhZ2UgKSAtPlxuICAgIGluZm8gJ86pY2hfX18xJywgXCIje21lc3NhZ2V9XCJcbiAgICBGUy5hcHBlbmRGaWxlU3luYyBAY2ZnLmxvZ19wYXRoLCBcIiN7bWVzc2FnZX1cXG5cIlxuICAgIDtudWxsXG5cbiAgIy0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICBzZXRfdGFyZ2V0X3BhdGg6IC0+XG4gICAgQGNmZy50YXJnZXRfcGF0aCAgPSBwcm9jZXNzLmFyZ3ZbIDIgXSA/IG51bGxcbiAgICB0cnkgc3RhdCA9IEZTLnN0YXRTeW5jIEBjZmcudGFyZ2V0X3BhdGggY2F0Y2ggZXJyb3IgdGhlbiBAZXhpdF93aXRoX2Vycm9yIGVycm9yLm1lc3NhZ2VcbiAgICBzd2l0Y2ggdHJ1ZVxuICAgICAgd2hlbiBzdGF0LmlzRGlyZWN0b3J5KClcbiAgICAgICAgbnVsbFxuICAgICAgd2hlbiBzdGF0LmlzRmlsZSgpXG4gICAgICAgIEBjZmcudGFyZ2V0X3BhdGggPSBQQVRILmRpcm5hbWUgQGNmZy50YXJnZXRfcGF0aFxuICAgICAgZWxzZVxuICAgICAgICAjIyMgVEFJTlQ6IGNhbid0IGVycm9yIG91dCwgbXVzdCB3cml0ZSBzdGF0dXMgZmlsZSAjIyNcbiAgICAgICAgdGhyb3cgbmV3IEVycm9yIFwizqljaF9fXzIgZXhwZWN0ZWQgcGF0aCBvZiBmaWxlIG9yIGRpcmVjdG9yeSBmb3IgdGFyZ2V0X3BhdGgsIGdvdCAje3JwciBAY2ZnLnRhcmdldF9wYXRofVwiXG4gICAgO251bGxcblxuICAjLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIHNldF9zb3VyY2VfcGF0aHM6IC0+XG4gICAgQGNmZy5zb3VyY2VfcGF0aHMgID0gW11cbiAgICBmb3IgcCBpbiBDQi5yZWFkU3luYygpLnNwbGl0IC9cXG4vXG4gICAgICBpZiBwLnN0YXJ0c1dpdGggJ2ZpbGU6Ly8nXG4gICAgICAgIHRyeSBwID0gdXJsX3RvX3BhdGggcCBjYXRjaCBlcnJvciB0aGVuIEBleGl0X3dpdGhfZXJyb3IgZXJyb3IubWVzc2FnZVxuICAgICAgQGNmZy5zb3VyY2VfcGF0aHMucHVzaCBwXG4gICAgO251bGxcblxuICAjLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIGNvcHlfZmlsZXM6IC0+XG4gICAgZm9yIHNvdXJjZV9wYXRoLCBpZHggaW4gQGNmZy5zb3VyY2VfcGF0aHNcbiAgICAgIG5yID0gaWR4ICsgMVxuICAgICAgc291cmNlX25hbWUgPSBQQVRILmJhc2VuYW1lIHNvdXJjZV9wYXRoXG4gICAgICB0YXJnZXRfcGF0aCA9IFBBVEgucmVzb2x2ZSBQQVRILmpvaW4gQGNmZy50YXJnZXRfcGF0aCwgc291cmNlX25hbWVcbiAgICAgIEB3cml0ZV9sb2cgXCJGUk9NOiAje3NvdXJjZV9wYXRofVwiXG4gICAgICBAd3JpdGVfbG9nIFwiVE86ICAgI3t0YXJnZXRfcGF0aH1cIlxuICAgICAgdHJ5XG4gICAgICAgIEZTLmNvcHlGaWxlU3luYyBzb3VyY2VfcGF0aCwgdGFyZ2V0X3BhdGgsIEBjZmcuY29weV9mbGFnc1xuICAgICAgY2F0Y2ggZXJyb3JcbiAgICAgICAgQGV4aXRfd2l0aF9lcnJvciBlcnJvci5tZXNzYWdlXG4gICAgO251bGxcblxuIz09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5pZiBtb2R1bGUgaXMgcmVxdWlyZS5tYWluIHRoZW4gYXdhaXQgZG8gPT5cbiAgZmMgPSBuZXcgRmlsZV9jb3B5KClcbiAgIyBkZWJ1ZyAnzqljaF9fXzMnLCBmYy5jZmdcblxuXG5cbiJdfQ==
