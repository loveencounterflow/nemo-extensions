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
FS                        = require 'node:fs'
PATH                      = require 'node:path'
url_to_path               = ( require 'node:url' ).fileURLToPath
#-----------------------------------------------------------------------------------------------------------
# CB                        = ( require 'clipboardy' ).default
SFMODULES                 = require 'bricabrac-sfmodules'
_NOTIFIER                 = require 'node-notifier'
# { parseCommandString
#   execa
#   execaSync
#   $ }                     = require 'execa'
{ $ }                     = require 'execa'



#===========================================================================================================
NOTIFY =

  #---------------------------------------------------------------------------------------------------------
  _notify: ( title, message ) ->
    _NOTIFIER.notify { title, message, wait: true, timeout: 5, }
    ;null

  #---------------------------------------------------------------------------------------------------------
  copy_success: ( source_paths, target_path ) ->
    @_notify "Copy File", "FROM: #{source_paths}\nTO: #{target_path}"
    ;null

  #---------------------------------------------------------------------------------------------------------
  copy_error: ( source_paths, target_path ) ->
    paths = source_paths.join ', '
    @_notify "🔴🔴🔴 Copy File Error  🔴🔴🔴", "couldn't copy #{paths} to #{target_path}"
    ;null

  #---------------------------------------------------------------------------------------------------------
  other_error: ( error ) ->
    @_notify "🔺🔺🔺 Error  🔺🔺🔺", "#{error.name}:\n#{error.message}"
    ;null


#===========================================================================================================
class File_copy

  #---------------------------------------------------------------------------------------------------------
  constructor: ->
    @cfg            = {}
    @cfg.copy_flags = FS.constants.COPYFILE_EXCL | FS.constants.COPYFILE_FICLONE
    @set_target_path()
    @set_source_paths()
    @copy_files()
    ;undefined

  #---------------------------------------------------------------------------------------------------------
  exit_with_error: ( error ) ->
    NOTIFY.copy_error error
    process.stderr.write error.message
    process.exit 123

  #---------------------------------------------------------------------------------------------------------
  set_target_path: ->
    @cfg.target_path  = process.argv[ 2 ] ? null
    unless @cfg.target_path?
      throw new Error "missing 3rd argument to executable: #{rpr process.argv}"
    try stat = FS.statSync @cfg.target_path catch error then @exit_with_error error
    switch true
      when stat.isDirectory()
        null
      when stat.isFile()
        @cfg.target_path = PATH.dirname @cfg.target_path
      else
        ### TAINT: can't error out, must write status file ###
        throw new Error "Ωch___1 expected path of file or directory for target_path, got #{rpr @cfg.target_path}"
    ;null

  #---------------------------------------------------------------------------------------------------------
  copy_files: ->
    success_paths = []
    error_paths   = []
    for source_path, idx in @cfg.source_paths
      nr = idx + 1
      source_name = PATH.basename source_path
      target_path = PATH.resolve PATH.join @cfg.target_path, source_name
      try
        FS.copyFileSync source_path, target_path, @cfg.copy_flags
        success_paths.push source_path
      catch error
        error_paths.push source_path
        # return @exit_with_error error
    NOTIFY.copy_success success_paths,  target_path if success_paths.length > 0
    NOTIFY.copy_error   error_paths,    target_path if error_paths.length   > 0
    ;null

  #---------------------------------------------------------------------------------------------------------
  ### NOTE: previous implementation used clipboardy, but that doesn't support alternative formats,
  especially not `text/uri-list` which is often used by Electron apps (see
  https://claude.ai/share/c9552fa0-efb5-4fd5-bee3-c18f81a74436). ###
  # set_source_paths: ->
  #   @cfg.source_paths  = []
  #   for p in CB.readSync().split /\n/
  #     if p.startsWith 'file://'
  #       try p = url_to_path p catch error then @exit_with_error error
  #     @cfg.source_paths.push p
  #   ;null

  #---------------------------------------------------------------------------------------------------------
  set_source_paths: ->
    R       = []
    formats = [
      'text/uri-list'                 ### Standard für File-URLs (Electron, Nautilus, etc.) ###
      'UTF8_STRING'                   ### GTK-Apps, Xviewer ###
      'text/plain;charset=utf-8'
      'text/plain'
      'STRING' ]
    for format in formats
      try
        { stdout: R, } = $.sync 'xclip', [ '-selection', 'clipboard', '-target', format, '-o', ], { lines: true, }
      catch error
        continue if error.exitCode is 1
        throw error
      break
    @cfg.source_paths = ( @_resolve_url path for path in R )
    ;null

  #---------------------------------------------------------------------------------------------------------
  _resolve_url: ( text ) ->
    return text unless text.startsWith 'file://'
    try R = url_to_path text catch error then @exit_with_error error
    return R


#===========================================================================================================
demo_read_clipboard_formats = ->
  #---------------------------------------------------------------------------------------------------------
  read_clipboard_formats = ->
    { stdout: formats, } = $.sync 'xclip', [ '-selection', 'clipboard', '-target', 'TARGETS', '-o', ], { lines: true, }
    return ( format for format in formats when format not in [ 'TARGETS', 'MULTIPLE', ] )
  debug 'Ωch___2', read_clipboard_formats()
  ;null


#===========================================================================================================
if module is require.main then await do =>
  try fc = new File_copy() catch error
    NOTIFY.other_error error
    throw error
  #---------------------------------------------------------------------------------------------------------
  ;null



