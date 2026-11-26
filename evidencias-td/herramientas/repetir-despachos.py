"""Registra cada repetición en una carpeta nueva, sin sobrescribir evidencias previas."""
from pathlib import Path
import hashlib, json, subprocess, sys
from ejecutar import ROOT, OUT, JOBS, execute, sanitize, now

revision=sys.argv[1]
assert revision.startswith('R') and revision[1:].isdigit()
base=OUT/'revisiones/vehicle-dispatch-2026-11-22'/revision
assert not base.exists(), 'La revisión ya existe; usar otro identificador para conservarla.'
base.mkdir(parents=True)
files=['backend/scripts/iteration-four.acceptance.mjs','backend/scripts/order-workflow.acceptance.mjs']
sources={name:hashlib.sha256((ROOT/name).read_bytes()).hexdigest() for name in files}
diff=subprocess.check_output(['git','diff','--',*files],cwd=ROOT,text=True)
(base/'cambios.patch').write_text(sanitize(diff))
(base/'version-probada.json').write_text(json.dumps({'fecha':now(),'commit_base':subprocess.check_output(['git','rev-parse','HEAD'],cwd=ROOT,text=True).strip(),
    'cambios_sin_commit':True,'sha256_fuentes':sources,'sha256_diff_original':hashlib.sha256(diff.encode()).hexdigest(),
    'nota':'cambios.patch oculta credenciales de contexto; hashes calculados sobre originales.'},indent=2)+'\n')
for evidence in ['I4-E01','TR-WF']:
    original=next(j for j in JOBS if j['evidence']==evidence)
    job={**original,'folder':str((base/evidence).relative_to(OUT)), 'evidence':f'{evidence}-{revision}', 'base_evidence':evidence}
    execute(job)
    assert all(hashlib.sha256((ROOT/name).read_bytes()).hexdigest()==value for name,value in sources.items())
