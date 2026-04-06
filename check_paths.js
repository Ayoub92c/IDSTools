const fs = require('fs');
const path = require('path');
const base = __dirname;
const paths = [
  path.join(base, 'DB', 'fivem'),
  path.join(base, 'DB', 'fivem', 'scrap'),
  path.join(base, 'DB', 'fivem', 'dump')
];
paths.forEach(p => {
  console.log(p, fs.existsSync(p) ? 'exists' : 'missing');
});
