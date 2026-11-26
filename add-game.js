#!/usr/bin/env node
// Usage: node add-game.js <slug> "<Title>" <2D|3D> <tag1,tag2> ["Short description"]
// Put the game in games/<slug>/index.html (+ thumb.webp) first, then run this.
const fs = require('fs');
const [slug, title, type, tags = '', description = ''] = process.argv.slice(2);
if (!slug || !title || !['2D', '3D'].includes(type)) {
  console.log('Usage: node add-game.js <slug> "<Title>" <2D|3D> <tag1,tag2> ["Description"]'); process.exit(1);
}
if (!/^[a-z0-9-]+$/.test(slug)) { console.log('Slug: lowercase letters, numbers and dashes only.'); process.exit(1); }
if (!fs.existsSync(`games/${slug}/index.html`)) { console.log(`Missing games/${slug}/index.html`); process.exit(1); }
const list = JSON.parse(fs.readFileSync('games.json', 'utf8'));
if (list.some(g => g.slug === slug)) { console.log('That slug already exists.'); process.exit(1); }
list.push({ slug, title, type, tags: tags.split(',').map(s => s.trim()).filter(Boolean), thumb: `games/${slug}/thumb.webp`, description, added: new Date().toISOString().slice(0, 10) });
fs.writeFileSync('games.json', JSON.stringify(list, null, 2) + '\n');
console.log(`Added "${title}". Commit and push to publish.`);
