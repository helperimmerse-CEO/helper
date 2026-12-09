const { spawn, execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const rootDir = __dirname;
const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';

function ensureWindowsCaBundle() {
  if (process.platform !== 'win32') return null;
  const certDir = path.join(rootDir, 'server', '.certs');
  const certFile = path.join(certDir, 'win-ca.pem');
  if (fs.existsSync(certFile) && fs.statSync(certFile).size > 1024) {
    return certFile;
  }
  try {
    fs.mkdirSync(certDir, { recursive: true });
    const psScript = [
      `$certs = Get-ChildItem Cert:\\LocalMachine\\Root, Cert:\\CurrentUser\\Root, Cert:\\LocalMachine\\CA, Cert:\\CurrentUser\\CA`,
      `$sb = New-Object System.Text.StringBuilder`,
      `foreach ($c in $certs) {`,
      `  $b64 = [Convert]::ToBase64String($c.RawData, 'InsertLineBreaks')`,
      `  [void]$sb.AppendLine('-----BEGIN CERTIFICATE-----')`,
      `  [void]$sb.AppendLine($b64)`,
      `  [void]$sb.AppendLine('-----END CERTIFICATE-----')`,
      `}`,
      `[IO.File]::WriteAllText('${certFile.replace(/'/g, "''")}', $sb.ToString())`,
    ].join('; ');
    execSync(`powershell -NoProfile -Command "${psScript}"`, { stdio: 'ignore' });
    return certFile;
  } catch {
    return null;
  }
}

function prefixStream(stream, label, colorCode, target) {
  let buffer = '';
  stream.on('data', (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      if (line.length > 0) {
        target.write(`\x1b[${colorCode}m[${label}]\x1b[0m ${line}\n`);
      }
    }
  });
  stream.on('end', () => {
    if (buffer.length > 0) {
      target.write(`\x1b[${colorCode}m[${label}]\x1b[0m ${buffer}\n`);
    }
  });
}

function launchService(name, folder, colorCode, extraEnv = {}) {
  const child = spawn(npmCmd, ['run', 'dev'], {
    cwd: path.join(rootDir, folder),
    env: { ...process.env, ...extraEnv },
    shell: process.platform === 'win32',
  });

  prefixStream(child.stdout, name, colorCode, process.stdout);
  prefixStream(child.stderr, name, colorCode, process.stderr);
  return child;
}

const winCaPath = ensureWindowsCaBundle();
const serverEnv = winCaPath && !process.env.NODE_EXTRA_CA_CERTS ? { NODE_EXTRA_CA_CERTS: winCaPath } : {};

const serverProc = launchService('SERVER', 'server', '36', serverEnv);
const clientProc = launchService('CLIENT', 'client', '35');

let shuttingDown = false;
function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;

  for (const proc of [serverProc, clientProc]) {
    if (proc && !proc.killed) {
      if (process.platform === 'win32' && proc.pid) {
        spawn('taskkill', ['/pid', String(proc.pid), '/f', '/t'], { stdio: 'ignore' });
      } else {
        proc.kill('SIGTERM');
      }
    }
  }
  setTimeout(() => process.exit(exitCode), 250);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

serverProc.on('exit', (code) => {
  if (!shuttingDown && code !== 0) {
    console.error(`[DEV] Server exited with code ${code}. Stopping client...`);
    shutdown(code || 1);
  }
});

clientProc.on('exit', (code) => {
  if (!shuttingDown && code !== 0) {
    console.error(`[DEV] Client exited with code ${code}. Stopping server...`);
    shutdown(code || 1);
  }
});
