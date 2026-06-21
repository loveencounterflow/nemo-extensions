#!/usr/bin/env node


'use strict'

#===========================================================================================================
GUY                       = require 'guy'
{ alert
  debug
  help
  info
  plain
  praise
  urge
  warn
  whisper }               = GUY.trm.get_loggers 'jizura-sources-db'
{ rpr
  inspect
  echo
  white
  green
  blue
  lime
  gold
  grey
  red
  bold
  reverse
  log     }               = GUY.trm
# { f }                     = require '../../hengist-NG/apps/effstring'
# write                     = ( p ) -> process.stdout.write p
# { nfa }                   = require '../../hengist-NG/apps/normalize-function-arguments'
# GTNG                      = require '../../hengist-NG/apps/guy-test-NG'
# { Test                  } = GTNG
FS                        = require 'node:fs'
PATH                      = require 'node:path'
url_to_path               = ( require 'node:url' ).fileURLToPath
#-----------------------------------------------------------------------------------------------------------
CB                        = ( require 'clipboardy' ).default
SFMODULES                 = require '../../bricabrac-sfmodules'



#===========================================================================================================
class File_copy

  #---------------------------------------------------------------------------------------------------------
  constructor: ->
    @cfg            = {}
    @cfg.copy_flags = FS.constants.COPYFILE_EXCL | FS.constants.COPYFILE_FICLONE
    @cfg.log_path   = '/tmp/copy-here.output.txt'
    @start_log()
    @set_target_path()
    @set_source_paths()
    @copy_files()
    ;undefined

  #---------------------------------------------------------------------------------------------------------
  exit_with_error: ( message ) ->
    @write_log "ERROR"
    @write_log message
    process.stderr.write message
    process.exit 123

  #-----------------------------------------------------------------------------------------------------------
  start_log: ->
    FS.writeFileSync @cfg.log_path, ''
    @write_log ''
    @write_log 'copy-here'
    @write_log '========='
    # date -u +"%Y-%m-%d @ %H:%M:%S +00:00"
    @write_log new Date().toISOString()
    @write_log ''
    # @write_log '1=%s' "$1"
    # @write_log '2=%s' "$2"
    # @write_log '3=%s' "$3"
    ;null

  #-----------------------------------------------------------------------------------------------------------
  write_log: ( message ) ->
    info 'Ωch___1', "#{message}"
    FS.appendFileSync @cfg.log_path, "#{message}\n"
    ;null

  #---------------------------------------------------------------------------------------------------------
  set_target_path: ->
    @cfg.target_path  = process.argv[ 2 ] ? null
    try stat = FS.statSync @cfg.target_path catch error then @exit_with_error error.message
    switch true
      when stat.isDirectory()
        null
      when stat.isFile()
        @cfg.target_path = PATH.dirname @cfg.target_path
      else
        ### TAINT: can't error out, must write status file ###
        throw new Error "Ωch___2 expected path of file or directory for target_path, got #{rpr @cfg.target_path}"
    ;null

  #---------------------------------------------------------------------------------------------------------
  set_source_paths: ->
    @cfg.source_paths  = []
    for p in CB.readSync().split /\n/
      if p.startsWith 'file://'
        try p = url_to_path p catch error then @exit_with_error error.message
      @cfg.source_paths.push p
    ;null

  #---------------------------------------------------------------------------------------------------------
  copy_files: ->
    for source_path, idx in @cfg.source_paths
      nr = idx + 1
      source_name = PATH.basename source_path
      target_path = PATH.resolve PATH.join @cfg.target_path, source_name
      @write_log "FROM: #{source_path}"
      @write_log "TO:   #{target_path}"
      try
        FS.copyFileSync source_path, target_path, @cfg.copy_flags
      catch error
        @exit_with_error error.message
    ;null

#===========================================================================================================
if module is require.main then await do =>
  fc = new File_copy()
  # debug 'Ωch___3', fc.cfg



