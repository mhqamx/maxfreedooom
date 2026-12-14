#!/bin/zsh
cd "${0:A:h}" || exit 1
python3 ./preview_lan.py
if [[ $? -ne 0 ]]; then
  read '?按回车关闭窗口…'
fi
