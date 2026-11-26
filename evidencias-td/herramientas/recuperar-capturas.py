"""Reaplica la ocultación sobre los logs originales de aceptación, sin repetir suites."""
import json, re, shutil
from pathlib import Path
from ejecutar import ROOT, OUT, sanitize, command

def legacy(text):
    values={'unused-local-sentinel'}
    for p in list((ROOT/'backend/scripts').glob('*.mjs'))+list((ROOT/'backend/src').rglob('*.spec.ts')):
        source=p.read_text()
        for pattern in [r"(?:password|secret|token|key)\w*\s*[:=]\s*['\"]([^'\"]+)['\"]",
                        r"(?:PASSWORD|SECRET|KEY|TOKEN)\s*:\s*['\"]([^'\"]+)['\"]"]:
            values.update(re.findall(pattern,source,re.I))
    for value in sorted(values,key=len,reverse=True):
        if len(value)>=6 and not value.startswith(('http','process.')):
            text=text.replace(value,'[OCULTO]')
    return sanitize(text)

for meta in sorted(OUT.glob('**/resultado.json')):
    if 'anteriores' in meta.parts: continue
    result=json.loads(meta.read_text())
    if result['kind']!='acceptance': continue
    folder=meta.parent; log=(folder/'salida.log').read_text()
    original=log
    source_match=re.search(r'Logs: (.+)',log)
    if not source_match: continue
    source=Path(source_match.group(1).strip())
    assert ROOT/'output/acceptance' in source.parents
    target=folder/'diagnosticos'; target.mkdir(exist_ok=True)
    for p in source.glob('*.log'):
        raw=p.read_text(); old=legacy(raw); clean=sanitize(raw)
        if old in log: log=log.replace(old,clean)
        (target/p.name).write_text(clean)
    # El encabezado del ejecutor sólo contiene el nombre de la suite, no datos de prueba.
    label=result['label']
    log=log.replace(legacy(label),label)
    for args in result['commands']:
        for token in args:
            if 'production' in token: log=log.replace(legacy(token),token)
    assert '[OCULTO]ion' not in log and '[OCULTO]o ' not in log, result['folder']
    if log!=original:
        archive=OUT/'anteriores/captura-preliminar'/result['folder']
        archive.mkdir(parents=True,exist_ok=True)
        (archive/'salida.log').write_text(original)
    (folder/'salida.log').write_text(log)
    (folder/'captura.txt').write_text('\n'.join([
        f"Commit {result['commit'][:7]} | {result['started']}",
        *[command(c) for c in result['commands']], *log.splitlines()[-25:]])+'\n')
    print('Verificada captura original:',result['evidence'])
