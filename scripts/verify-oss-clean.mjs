#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

const FORBIDDEN_PATTERNS = [
  { name: 'internal-tool-id', re: /\b(?:A0[1-9]|A10|A12|M07|C12)\b|Tool:A11|tool-a11|A11-tool|data-tool-id="A11"/gi },
  { name: 'internal-section-3', re: /§3/g },
  { name: 'internal-task-id', re: /\bCW-(?:QK|MK|M)\d*\b/g },
  { name: 'local-host-path', re: /\/Users\/sandbox1|chewu-worktrees|车务部微型系统|AI协作框架/g },
  { name: 'server-ip', re: /8\.210\.161\.251|47\.238\.28\.151/g },
  { name: 'tracking-beacon', re: /googletagmanager|gtag\(|\/api\/web\/visit|googleads|doubleclick/gi },
  { name: 'legacy-fare-name', re: /\b(?:Saver|Flex|FlexPlus|Flex\s*\+|Flex\s+Plus)\b|特惠價|特惠价|彈性價|弹性价|靈活彈性|灵活弹性|優先保障價|优先保障价|尊享價|尊享价/g },
  { name: 'stale-bus-route', re: /\b101X\b|\b102X\b/g }
];

function walk(dir) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === '.git' || ent.name === 'node_modules') continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out.sort();
}

const files = walk(ROOT);
let violations = 0;

for (const full of files) {
  const rel = path.relative(ROOT, full);
  // Skip this scanner itself so its regex literals don't self-match
  if (rel === 'scripts/verify-oss-clean.mjs') continue;
  const content = fs.readFileSync(full, 'utf8');
  for (const rule of FORBIDDEN_PATTERNS) {
    const matches = content.match(rule.re);
    if (matches) {
      console.error(`FAIL [${rule.name}] in ${rel}: ${JSON.stringify(matches.slice(0, 5))}`);
      violations++;
    }
  }
}

if (violations > 0) {
  console.error(`OSS clean verification FAILED with ${violations} violation(s).`);
  process.exit(1);
}
console.log(`OSS clean verification PASS (${files.length - 1} files scanned, 0 leaks).`);
