#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const VERSION = '1.4.2';
const SKIP = new Set(['node_modules', '.git', '.next', 'dist', 'build', 'coverage', '.venv']);
const EXTENSIONS = /\.(?:ya?ml|json|env)$/i;
const args = process.argv.slice(2);
const command = args[0] || 'scan';
const targetArg = args[1] || '.';
const target = path.resolve(targetArg);

if (command !== 'scan' || args.length > 2) {
  console.log('Usage: daemon-ace scan <file-or-directory>');
  process.exit(2);
}

function collectFiles(input, out = []) {
  let stat;
  try { stat = fs.lstatSync(input); } catch { return out; }
  if (stat.isSymbolicLink()) return out;
  if (stat.isFile()) {
    if (EXTENSIONS.test(input) && !input.endsWith('.healed')) out.push(input);
    return out;
  }
  if (!stat.isDirectory()) return out;
  for (const entry of fs.readdirSync(input, { withFileTypes: true })) {
    if (SKIP.has(entry.name) || entry.isSymbolicLink()) continue;
    collectFiles(path.join(input, entry.name), out);
  }
  return out;
}

function inspect(text) {
  const findings = [];
  const patches = [];
  const add = (id, severity, message, pattern, replacement) => {
    findings.push({ id, severity, message });
    if (pattern && replacement) patches.push({ pattern, replacement });
  };

  if (/\bverbs\s*:\s*\[\s*["']\*["']\s*\]/i.test(text)) {
    add('ACE-K8S-014', 'CRITICAL', 'Wildcard Kubernetes RBAC verbs detected. Review and scope permissions to the workload.');
  }
  if (/\bprivileged\s*:\s*true\b/i.test(text)) {
    add('ACE-K8S-008', 'HIGH', 'Privileged container setting detected. Confirm whether elevated privileges are required.');
  }
  const secretPatterns = [
    /\bsk-(?:live|proj)-[A-Za-z0-9_-]{12,}/g,
    /\bAKIA[0-9A-Z]{16}\b/g,
    /\bgh[pousr]_[A-Za-z0-9]{20,}/g
  ];
  if (secretPatterns.some(re => re.test(text))) {
    add('ACE-SEC-003', 'CRITICAL', 'Possible plaintext API or cloud credential detected. Rotate exposed credentials and move secrets to an approved secret manager.');
  }
  if (/0\.0\.0\.0\/0/.test(text) && /egress/i.test(text)) {
    add('ACE-NET-009', 'HIGH', 'Unrestricted outbound network range appears in an egress-related configuration. Review destination restrictions.');
  }
  return { findings, patches, secretPatterns };
}

function main() {
  if (!fs.existsSync(target)) {
    console.error('[DAEMON ACE] Target does not exist:', target);
    process.exit(2);
  }
  const files = collectFiles(target).sort();
  console.log('\nDAEMON ACE v' + VERSION + ' | Local configuration review');
  console.log('Target: ' + target);
  console.log('Files: ' + files.length + '\n');

  const items = [];
  let total = 0;
  for (const file of files) {
    let raw;
    try { raw = fs.readFileSync(file, 'utf8'); }
    catch (error) {
      items.push({ file: path.relative(process.cwd(), file), status: 'READ_ERROR', findings: [{ id: 'ACE-IO-001', severity: 'ERROR', message: 'File could not be read.' }] });
      total++;
      continue;
    }
    const result = inspect(raw);
    total += result.findings.length;
    const relative = path.relative(process.cwd(), file);
    if (!result.findings.length) {
      console.log('[REVIEWED] ' + relative + ' — no configured heuristic matched');
      items.push({ file: relative, status: 'NO_MATCH', findings: [] });
      continue;
    }

    console.log('[FINDINGS] ' + relative);
    result.findings.forEach(f => console.log('  ' + f.severity + ' ' + f.id + ': ' + f.message));

    // Generate a clearly labeled review copy. Never overwrite the source file and never
    // substitute guessed permissions or silently alter credentials.
    const proposal = [
      '# DAEMON ACE review proposal',
      '# This file is a copy for human review, not an automatically approved remediation.',
      '# Validate syntax, permissions, secret rotation and application behavior before use.',
      '',
      raw
    ].join('\n');
    const proposalPath = file + '.healed.proposed';
    try {
      fs.writeFileSync(proposalPath, proposal, { encoding: 'utf8', flag: 'wx', mode: 0o600 });
      console.log('  Review copy: ' + proposalPath);
    } catch {
      console.log('  Review copy not written (file already exists or destination is not writable).');
    }
    items.push({ file: relative, status: 'REVIEW_REQUIRED', findings: result.findings, proposal: path.relative(process.cwd(), proposalPath) });
  }

  const payload = {
    receipt_version: 'DAEMON-ACE-v' + VERSION,
    generated_at_utc: new Date().toISOString(),
    target,
    files_scanned: files.length,
    findings_count: total,
    result: total ? 'REVIEW_REQUIRED' : 'NO_HEURISTIC_FINDINGS',
    scope: 'Local heuristic review only; not a full parser, runtime control, admission controller, egress firewall, compliance attestation or deployment approval.',
    items
  };
  const canonical = JSON.stringify(payload);
  const digest = crypto.createHash('sha256').update(canonical, 'utf8').digest('hex');
  const receipt = { ...payload, sha256_receipt: digest, hash_scope: 'SHA-256 of the canonical JSON payload before sha256_receipt was added.' };
  const receiptPath = path.resolve(process.cwd(), 'daemon-ace-receipt.json');
  fs.writeFileSync(receiptPath, JSON.stringify(receipt, null, 2) + '\n', { encoding: 'utf8', mode: 0o600 });

  console.log('\nSHA-256 receipt: ' + digest);
  console.log('Receipt file: ' + receiptPath);
  console.log(total ? '\nReview required. No source files were modified.' : '\nNo configured heuristic findings. This is not a security certification.');
  if (total) process.exitCode = 1;
}

main();
