/**
 * NEXUS-AI Next.js Windows OneDrive Symlink / Reparse Point Patch
 *
 * Resolves Next.js crash on Windows when running inside OneDrive:
 * Error: EINVAL: invalid argument, readlink '...\.next\server\chunks'
 *
 * Root Cause:
 * Windows OneDrive cloud sync filter (cldflt.sys) marks directory chunks with
 * NTFS reparse point tag 0x9000e01a (IO_REPARSE_TAG_CLOUD_6).
 * Node.js libuv sees FILE_ATTRIBUTE_REPARSE_POINT and reports dirent.isSymbolicLink() = true.
 * Next.js recursiveDelete() unconditionally calls fs.promises.readlink() without a try/catch,
 * throwing EINVAL (-4071) when attempting to readlink on a OneDrive cloud reparse point.
 */

const fs = require('fs');
const path = require('path');

function patchFile(filePath, isEsm) {
  if (!fs.existsSync(filePath)) {
    return;
  }

  let content = fs.readFileSync(filePath, 'utf8');

  if (isEsm) {
    const unpatched = `        let isDirectory = part.isDirectory();
        const isSymlink = part.isSymbolicLink();
        if (isSymlink) {
            const linkPath = await promises.readlink(absolutePath);
            try {
                const stats = await promises.stat(isAbsolute(linkPath) ? linkPath : join(dirname(absolutePath), linkPath));
                isDirectory = stats.isDirectory();
            } catch  {}
        }`;

    const patched = `        let isDirectory = part.isDirectory();
        let isSymlink = part.isSymbolicLink();
        if (isSymlink) {
            try {
                const linkPath = await promises.readlink(absolutePath);
                try {
                    const stats = await promises.stat(isAbsolute(linkPath) ? linkPath : join(dirname(absolutePath), linkPath));
                    isDirectory = stats.isDirectory();
                } catch  {}
            } catch {
                isSymlink = false;
            }
        }`;

    if (content.includes(unpatched)) {
      content = content.replace(unpatched, patched);
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`[patch-next] Successfully patched ${filePath}`);
    } else if (content.includes(patched)) {
      console.log(`[patch-next] Already patched: ${filePath}`);
    }
  } else {
    const unpatched = `        let isDirectory = part.isDirectory();
        const isSymlink = part.isSymbolicLink();
        if (isSymlink) {
            const linkPath = await _fs.promises.readlink(absolutePath);
            try {
                const stats = await _fs.promises.stat((0, _path.isAbsolute)(linkPath) ? linkPath : (0, _path.join)((0, _path.dirname)(absolutePath), linkPath));
                isDirectory = stats.isDirectory();
            } catch  {}
        }`;

    const patched = `        let isDirectory = part.isDirectory();
        let isSymlink = part.isSymbolicLink();
        if (isSymlink) {
            try {
                const linkPath = await _fs.promises.readlink(absolutePath);
                try {
                    const stats = await _fs.promises.stat((0, _path.isAbsolute)(linkPath) ? linkPath : (0, _path.join)((0, _path.dirname)(absolutePath), linkPath));
                    isDirectory = stats.isDirectory();
                } catch  {}
            } catch {
                isSymlink = false;
            }
        }`;

    if (content.includes(unpatched)) {
      content = content.replace(unpatched, patched);
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`[patch-next] Successfully patched ${filePath}`);
    } else if (content.includes(patched)) {
      console.log(`[patch-next] Already patched: ${filePath}`);
    }
  }
}

const cjsFile = path.join(__dirname, '..', 'node_modules', 'next', 'dist', 'lib', 'recursive-delete.js');
const esmFile = path.join(__dirname, '..', 'node_modules', 'next', 'dist', 'esm', 'lib', 'recursive-delete.js');

patchFile(cjsFile, false);
patchFile(esmFile, true);
