#!/usr/bin/env python3
"""Regenerate the checked-in range helper smali from its small Java source."""
from pathlib import Path
import os,subprocess,tempfile,shutil
root=Path(__file__).resolve().parent.parent
android=Path(os.environ.get('ANDROID_HOME') or os.environ.get('ANDROID_SDK_ROOT') or (Path.home()/'Android'))
jar=android/'platforms/android-34/android.jar'
with tempfile.TemporaryDirectory() as tmp:
 tmp=Path(tmp);classes=tmp/'classes';dex=tmp/'dex';smali=tmp/'smali'
 classes.mkdir();dex.mkdir()
 subprocess.run(['javac','--release','8','-Xlint:-options','-cp',str(jar),'-d',str(classes),*[str(p) for p in (root/'native-src').rglob('*.java')]],check=True)
 subprocess.run([str(android/'build-tools/34.0.0/d8'),'--min-api','26','--lib',str(jar),'--output',str(dex),*[str(p) for p in classes.rglob('*.class')]],check=True)
 tool_classes=tmp/'tools';tool_classes.mkdir()
 subprocess.run(['javac','--release','8','-Xlint:-options','-cp',str(root/'apktool.jar'),'-d',str(tool_classes),str(root/'tools/DisassembleNative.java')],check=True)
 subprocess.run(['java','-cp',str(tool_classes)+':'+str(root/'apktool.jar'),'DisassembleNative',str(dex/'classes.dex'),str(smali)],check=True)
 if not list(smali.rglob('OfflineRangeResponse.smali')): raise SystemExit('Native range helper was not generated')
 for file in smali.rglob('*.smali'):
  target=root/'android_app/smali'/file.relative_to(smali)
  target.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(file,target)
 print('Generated OfflineRangeResponse smali.')
