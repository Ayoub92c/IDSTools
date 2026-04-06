const fs = require('fs');
console.log('cwd', process.cwd());
console.log('exists fivem', fs.existsSync('DB/fivem'));
console.log('exists scrap', fs.existsSync('DB/fivem/scrap'));
console.log('exists dump', fs.existsSync('DB/fivem/dump'));
