#!/usr/bin/env node
/* Adds ?v=<timestamp> to CSS and JS links in index.html so browsers pick up new versions. */
const fs = require('fs'); const path = require('path');
const f = path.join(__dirname, '..', 'index.html'); const v = Date.now().toString(36);
const html = fs.readFileSync(f, 'utf8').replace(/((?:src|href)="(?:css|js|assets\/vendor)\/[^"?]+)(\?v=[a-z0-9]+)?"/g, `$1?v=${v}"`);
fs.writeFileSync(f, html); console.log('Stamped ' + v);
