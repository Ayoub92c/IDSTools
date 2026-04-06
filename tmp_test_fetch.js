fetch('http://localhost:3000/search?query=522713526733766656&type=fivem')
  .then(r => r.text())
  .then(t => console.log(t))
  .catch(e => console.error('ERR', e));
