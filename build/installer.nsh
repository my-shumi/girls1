; 入れ直しのときは data（設定とセーブ）を消さない
; ふつうのアンインストールのときは全部消す
!macro customRemoveFiles
  ${if} ${isUpdated}
    FindFirst $0 $1 "$INSTDIR\*.*"
    girls1_loop:
      StrCmp $1 "" girls1_done
      StrCmp $1 "." girls1_next
      StrCmp $1 ".." girls1_next
      StrCmp $1 "data" girls1_next
      IfFileExists "$INSTDIR\$1\*.*" 0 girls1_file
        RMDir /r "$INSTDIR\$1"
        Goto girls1_next
      girls1_file:
        Delete "$INSTDIR\$1"
      girls1_next:
        FindNext $0 $1
        Goto girls1_loop
    girls1_done:
    FindClose $0
  ${else}
    RMDir /r $INSTDIR
  ${endif}
!macroend
