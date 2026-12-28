// The whole course. To add a word: add a line here and a picture with the same id in art.js.
// Each word: [id, Spanish, English]
const TOPICS = [
  { id: 'animals', es: 'Animales', en: 'Animals', color: '#ff7a59', words: [
    ['perro', 'el perro', 'dog'], ['gato', 'el gato', 'cat'], ['pajaro', 'el pájaro', 'bird'],
    ['pez', 'el pez', 'fish'], ['caballo', 'el caballo', 'horse'], ['vaca', 'la vaca', 'cow']] },
  { id: 'colors', es: 'Colores', en: 'Colors', color: '#ffc62e', words: [
    ['rojo', 'rojo', 'red'], ['azul', 'azul', 'blue'], ['amarillo', 'amarillo', 'yellow'],
    ['verde', 'verde', 'green'], ['rosa', 'rosa', 'pink'], ['negro', 'negro', 'black']] },
  { id: 'numbers', es: 'Números', en: 'Numbers', color: '#8ed8f8', words: [
    ['uno', 'uno', 'one'], ['dos', 'dos', 'two'], ['tres', 'tres', 'three'],
    ['cuatro', 'cuatro', 'four'], ['cinco', 'cinco', 'five'], ['seis', 'seis', 'six']] },
  { id: 'food', es: 'Comida', en: 'Food', color: '#a6dd5b', words: [
    ['manzana', 'la manzana', 'apple'], ['platano', 'el plátano', 'banana'], ['pan', 'el pan', 'bread'],
    ['leche', 'la leche', 'milk'], ['huevo', 'el huevo', 'egg'], ['queso', 'el queso', 'cheese']] },
  { id: 'family', es: 'Familia', en: 'Family', color: '#ff9ec4', words: [
    ['mama', 'la mamá', 'mom'], ['papa', 'el papá', 'dad'], ['bebe', 'el bebé', 'baby'],
    ['abuela', 'la abuela', 'grandma'], ['abuelo', 'el abuelo', 'grandpa'], ['nina', 'la niña', 'girl']] },
  { id: 'body', es: 'Cuerpo', en: 'Body', color: '#c9a7ff', words: [
    ['mano', 'la mano', 'hand'], ['pie', 'el pie', 'foot'], ['ojo', 'el ojo', 'eye'],
    ['nariz', 'la nariz', 'nose'], ['boca', 'la boca', 'mouth'], ['oreja', 'la oreja', 'ear']] },
  { id: 'outside', es: 'Afuera', en: 'Outside', color: '#6fe0c0', words: [
    ['sol', 'el sol', 'sun'], ['luna', 'la luna', 'moon'], ['estrella', 'la estrella', 'star'],
    ['flor', 'la flor', 'flower'], ['arbol', 'el árbol', 'tree'], ['lluvia', 'la lluvia', 'rain']] },
  { id: 'home', es: 'En casa', en: 'At home', color: '#ffad42', words: [
    ['casa', 'la casa', 'house'], ['cama', 'la cama', 'bed'], ['silla', 'la silla', 'chair'],
    ['libro', 'el libro', 'book'], ['pelota', 'la pelota', 'ball'], ['zapato', 'el zapato', 'shoe']] },
];
