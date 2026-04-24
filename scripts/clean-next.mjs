import fs from 'fs/promises';

try {
  await fs.rm('.next', {
    recursive: true,
    force: true,
    maxRetries: 5,
    retryDelay: 250,
  });
} catch (error) {
  if (error && typeof error === 'object' && 'code' in error && error.code !== 'ENOENT') {
    throw error;
  }
}
