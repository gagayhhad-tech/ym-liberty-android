#!/usr/bin/env python3
"""Build with the existing release key. Passwords pass via environment, never argv."""
from pathlib import Path
import os, re, subprocess
root = Path(__file__).resolve().parent.parent
os.chdir(root)
out = root / 'verification/redesign-2.0'
out.mkdir(parents=True, exist_ok=True)
credentials = (root/'KEYSTORE-CREDENTIALS.local.txt').read_text()
def field(name):
    match = re.search(r'^\s*'+name+r'\s*[:=]\s*(.+)$', credentials, re.M | re.I)
    if not match: raise SystemExit('Required signing field missing: '+name)
    return match.group(1).strip()
env = dict(os.environ, YMLIBERTY_SIGN_PASS=field('password'))
android = Path(os.environ.get('ANDROID_HOME') or os.environ.get('ANDROID_SDK_ROOT') or (Path.home()/'Android'))
bt = android / 'build-tools/34.0.0'
subprocess.run(['python3','tools/build-native-ranges.py'],check=True)
smali_files=list((root/'android_app').glob('smali*/**/*.smali'))
known={re.search(r'^\.class .*?(L[^;]+;)',p.read_text(),re.M).group(1) for p in smali_files}
references={ref for p in smali_files for ref in re.findall(r'Lcom/ymliberty/app/[^;\s]+;',p.read_text())}
if references-known: raise SystemExit('Missing native classes: '+', '.join(sorted(references-known)))
subprocess.run(['java','-jar','apktool.jar','b','android_app','-o',str(out/'unsigned.apk')],check=True)
subprocess.run([str(bt/'zipalign'),'-f','-p','4',str(out/'unsigned.apk'),str(out/'aligned.apk')],check=True)
subprocess.run([str(bt/'apksigner'),'sign','--ks','ymliberty.jks','--ks-key-alias',field('alias'),'--ks-pass','env:YMLIBERTY_SIGN_PASS','--key-pass','env:YMLIBERTY_SIGN_PASS','--out',str(out/'YMLiberty-2.0.apk'),str(out/'aligned.apk')],env=env,check=True)
result = subprocess.run([str(bt/'apksigner'),'verify','--verbose','--print-certs',str(out/'YMLiberty-2.0.apk')],check=True,capture_output=True,text=True)
(out/'signature.txt').write_text(result.stdout)
print(result.stdout)
