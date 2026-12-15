const { spawn } = require('child_process');
const path = require('path');

function run(name, cwd, cmd, args) {
  const proc = spawn(cmd, args, {
    cwd: path.join(__dirname, cwd),
    stdio: 'inherit',
    shell: true,
  });
  proc.on('exit', (code) => {
    if (code !== 0 && code !== null) {
      console.error(`[${name}] exited with code ${code}`);
    }
  });
  return proc;
}

const backend = run('backend', 'backend', 'npm', ['run', 'dev']);
const frontend = run('frontend', 'frontend', 'npm', ['run', 'dev']);

function shutdown() {
  backend.kill('SIGINT');
  frontend.kill('SIGINT');
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
