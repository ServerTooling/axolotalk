"""Builds web/art.js and web/font.css from the open-licensed picture set and font."""
import json, sys, base64
icons, font, out = sys.argv[1:4]
d = json.load(open(icons))['icons']
M = dict(perro='dog-face', gato='cat-face', pajaro='bird', pez='tropical-fish', caballo='horse-face', vaca='cow-face',
 manzana='red-apple', platano='banana', pan='bread', leche='glass-of-milk', huevo='egg', queso='cheese-wedge',
 mama='woman', papa='man', bebe='baby', abuela='old-woman', abuelo='old-man', nina='girl',
 mano='hand-with-fingers-splayed', pie='foot', ojo='eye', nariz='nose', boca='mouth', oreja='ear',
 sol='sun', luna='crescent-moon', estrella='star', flor='blossom', arbol='deciduous-tree', lluvia='cloud-with-rain',
 casa='house', cama='bed', silla='chair', libro='closed-book', pelota='soccer-ball', zapato='running-shoe')
A = {k: d[v]['body'] for k, v in M.items()}
splat = 'M16 3c3 0 3.6 2.6 6 3 2.600.4 5.500 1.200 5.500 4.200 0 2.300-1.700 3.300-1.300 5.500.4 2.400 3 3.700 2.300 6.700-.7 2.900-3.900 2.400-6 3.300-2 .9-2.500 3.800-5.500 3.800s-3.700-2.700-6-3.500c-2.400-.8-5.900.2-6.900-2.800-.9-2.800 1.800-4.200 2-6.700.2-2.300-2-3.700-1.300-6.200.8-2.700 3.700-2.300 5.700-3.500C12.300 5.700 13 3 16 3Z'
for k, c in dict(rojo='#e8332a', azul='#1f6fe5', amarillo='#ffd21f', verde='#2fae49', rosa='#ff8fc0', negro='#26222b').items():
    A[k] = f'<path fill="{c}" d="{splat}"/><ellipse cx="11.500" cy="10.500" rx="2.600" ry="1.500" fill="#fff" opacity=".45" transform="rotate(-35 11.500 10.500)"/>'
duck = d['duck']['body']
pos = {1:[(9,14,14)], 2:[(3,15,12.5),(16.5,15,12.5)], 3:[(1,16,10),(11,16,10),(21,16,10)],
 4:[(6,13.500,9),(17,13.500,9),(6,22.500,9),(17,22.500,9)], 5:[(1.500,13.500,9),(11.500,13.500,9),(21.500,13.500,9),(6.500,22.500,9),(16.500,22.500,9)],
 6:[(1.500,13.500,9),(11.500,13.500,9),(21.500,13.500,9),(1.500,22.500,9),(11.500,22.500,9),(21.500,22.500,9)]}
for n, k in enumerate('uno dos tres cuatro cinco seis'.split(), 1):
    A[k] = f'<text x="16" y="12" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="14" fill="#c2185b">{n}</text>' + ''.join(
        f'<svg x="{x}" y="{y}" width="{s}" height="{s}" viewBox="0 0 32 32">{duck}</svg>' for x, y, s in pos[n])
with open(out + '/art.js', 'w') as f:
    f.write('// Pictures by word id (32x32 SVG bodies). Objects: Fluent Emoji by Microsoft, MIT licence. Made by tools/make_art.py.\nconst ART = {\n')
    for k, v in A.items(): f.write(f'  {k}: {json.dumps(v)},\n')
    f.write('};\n')
b = base64.b64encode(open(font, 'rb').read()).decode()
open(out + '/font.css', 'w').write("/* Fredoka, SIL Open Font License 1.1 */\n@font-face{font-family:Fredoka;font-weight:300 700;src:url(data:font/woff2;base64," + b + ") format('woff2')}\n")
