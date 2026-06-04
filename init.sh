#!/usr/bin/env bash
# init.sh — Verificación e inicialización del entorno
#
# Este script lo ejecuta el agente al COMENZAR una sesión y antes de
# declarar cualquier tarea como `done`. Si falla, la sesión no debe avanzar.
#
# Salida esperada: códigos de salida claros y bloques marcados con [OK]/[FAIL].

set -u
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
NC='\033[0m'

ok()    { printf "${GREEN}[OK]${NC}    %s\n" "$1"; }
warn()  { printf "${YELLOW}[WARN]${NC}  %s\n" "$1"; }
fail()  { printf "${RED}[FAIL]${NC}  %s\n" "$1"; }

EXIT_CODE=0

echo "── 1. Verificando entorno ─────────────────────────────"

# Node disponible
if ! command -v node >/dev/null 2>&1; then
  fail "node no está instalado (se requiere Node.js >= 20)"
  exit 1
fi
NODE_VERSION=$(node --version)
ok "node -> $NODE_VERSION"

# Versión mínima 20 (Next.js 15 requiere Node 18.18+, pedimos 20 LTS)
NODE_MAJOR=$(node -p "process.versions.node.split('.')[0]")
if [ "$NODE_MAJOR" -lt 20 ]; then
  fail "Se requiere Node.js >= 20 (detectado: $NODE_VERSION)"
  exit 1
fi
ok "Versión de Node compatible"

# npm disponible
if ! command -v npm >/dev/null 2>&1; then
  fail "npm no está instalado"
  exit 1
fi
ok "npm -> $(npm --version)"

echo ""
echo "── 2. Verificando archivos base del arnés ──────────────"

for f in AGENTS.md feature_list.json progress/current.md docs/architecture.md docs/conventions.md docs/verification.md CHECKPOINTS.md; do
  if [ ! -f "$f" ]; then
    fail "Falta archivo base: $f"
    EXIT_CODE=1
  else
    ok "Existe $f"
  fi
done

echo ""
echo "── 3. Validando feature_list.json y specs ─────────────"

node - <<'JS'
const fs = require('fs');
const path = require('path');
try {
  const data = JSON.parse(fs.readFileSync('feature_list.json', 'utf8'));
  const valid = new Set(['pending', 'spec_ready', 'in_progress', 'done', 'blocked']);
  const inProgress = data.features.filter(f => f.status === 'in_progress');
  if (inProgress.length > 1) {
    console.log(`[FAIL]  Hay ${inProgress.length} features en in_progress (máximo 1)`);
    process.exit(1);
  }
  const requiresSpec = new Set(['spec_ready', 'in_progress', 'done']);
  const specErrors = [];
  for (const f of data.features) {
    if (!valid.has(f.status)) {
      console.log(`[FAIL]  Estado inválido en feature ${f.id}: ${f.status}`);
      process.exit(1);
    }
    if (f.sdd && requiresSpec.has(f.status)) {
      const specDir = path.join('specs', f.name);
      for (const fname of ['requirements.md', 'design.md', 'tasks.md']) {
        if (!fs.existsSync(path.join(specDir, fname))) {
          specErrors.push(`feature ${f.id} (${f.name}) en ${f.status} sin ${specDir}/${fname}`);
        }
      }
    }
  }
  if (specErrors.length) {
    for (const e of specErrors) console.log(`[FAIL]  ${e}`);
    process.exit(1);
  }
  console.log(`[OK]    feature_list.json válido (${data.features.length} features)`);
  console.log(`[OK]    Specs presentes para features sdd con estado no-pending`);
} catch (e) {
  console.log(`[FAIL]  feature_list.json o specs inválidos: ${e.message}`);
  process.exit(1);
}
JS

if [ $? -ne 0 ]; then EXIT_CODE=1; fi

echo ""
echo "── 4. Verificando dependencias del proyecto ────────────"

if [ ! -f "package.json" ]; then
  warn "package.json no existe todavía — el scaffold (feature 1) aún no se ha ejecutado"
  warn "Esto es esperado hasta que se implemente la feature 'scaffold_nextjs'"
else
  ok "package.json presente"
  if [ ! -d "node_modules" ]; then
    warn "node_modules no presente — ejecutando 'npm install'"
    if npm install --no-audit --no-fund 2>&1 | tail -5; then
      ok "Dependencias instaladas"
    else
      fail "npm install falló"
      EXIT_CODE=1
    fi
  else
    ok "node_modules presente"
  fi
fi

echo ""
echo "── 5. Ejecutando verificación de código ────────────────"

if [ -f "package.json" ]; then
  # Typecheck
  if npm run --silent typecheck 2>&1; then
    ok "typecheck pasa"
  else
    fail "typecheck falló"
    EXIT_CODE=1
  fi

  # Lint
  if npm run --silent lint 2>&1; then
    ok "lint pasa"
  else
    fail "lint falló"
    EXIT_CODE=1
  fi

  # Tests (si hay)
  if npm run --silent test 2>&1; then
    ok "Todos los tests pasan"
  else
    # Si no hay script de test todavía, no es un fail
    if ! npm run --silent | grep -q "^  test"; then
      warn "Script 'test' no definido todavía"
    else
      fail "Hay tests rotos"
      EXIT_CODE=1
    fi
  fi
else
  warn "Saltando verificación de código (package.json aún no existe)"
fi

echo ""
echo "── 6. Resumen ──────────────────────────────────────────"

if [ $EXIT_CODE -eq 0 ]; then
  ok "Entorno listo. Puedes empezar a trabajar."
else
  fail "Entorno NO está listo. Resuelve los errores antes de avanzar."
fi

exit $EXIT_CODE
