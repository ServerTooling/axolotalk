// The whole course. To add a word: add a line here and a picture with the same id in art.js.
// Each word: [id, Spanish, English]. Each sentence in "say": [picture id, Spanish, English].
const TOPICS = [
  { id: 'animals', es: 'Animales', en: 'Animals', color: '#ff7a59', words: [
    ['perro', 'el perro', 'dog'], ['gato', 'el gato', 'cat'], ['pajaro', 'el pájaro', 'bird'],
    ['pez', 'el pez', 'fish'], ['caballo', 'el caballo', 'horse'], ['vaca', 'la vaca', 'cow']],
    say: [
    ['gato', 'Veo un gato.', 'I see a cat.'],
    ['pez', 'El pez nada.', 'The fish swims.'],
    ['caballo', 'El caballo corre.', 'The horse runs.'],
    ['perro', 'Mi perro come pan.', 'My dog eats bread.'],
    ] },
  { id: 'colors', es: 'Colores', en: 'Colors', color: '#ffc62e', words: [
    ['rojo', 'rojo', 'red'], ['azul', 'azul', 'blue'], ['amarillo', 'amarillo', 'yellow'],
    ['verde', 'verde', 'green'], ['rosa', 'rosa', 'pink'], ['negro', 'negro', 'black']],
    say: [
    ['azul', 'Me gusta el azul.', 'I like blue.'],
    ['sol', 'El sol es amarillo.', 'The sun is yellow.'],
    ['manzana', 'La manzana es roja.', 'The apple is red.'],
    ['verde', 'Mi color es verde.', 'My color is green.'],
    ] },
  { id: 'numbers', es: 'Números', en: 'Numbers', color: '#8ed8f8', words: [
    ['uno', 'uno', 'one'], ['dos', 'dos', 'two'], ['tres', 'tres', 'three'],
    ['cuatro', 'cuatro', 'four'], ['cinco', 'cinco', 'five'], ['seis', 'seis', 'six']],
    say: [
    ['uno', 'Hay un pato.', 'There is one duck.'],
    ['tres', 'Tengo tres patos.', 'I have three ducks.'],
    ['cinco', 'Veo cinco patos.', 'I see five ducks.'],
    ['dos', 'Hay dos patos aquí.', 'There are two ducks here.'],
    ] },
  { id: 'food', es: 'Comida', en: 'Food', color: '#a6dd5b', words: [
    ['manzana', 'la manzana', 'apple'], ['platano', 'el plátano', 'banana'], ['pan', 'el pan', 'bread'],
    ['leche', 'la leche', 'milk'], ['huevo', 'el huevo', 'egg'], ['queso', 'el queso', 'cheese']],
    say: [
    ['leche', 'Quiero leche.', 'I want milk.'],
    ['pan', 'Me gusta el pan.', 'I like bread.'],
    ['manzana', 'Quiero una manzana.', 'I want an apple.'],
    ['huevo', 'Yo como un huevo.', 'I eat an egg.'],
    ] },
  { id: 'family', es: 'Familia', en: 'Family', color: '#ff9ec4', words: [
    ['mama', 'la mamá', 'mom'], ['papa', 'el papá', 'dad'], ['bebe', 'el bebé', 'baby'],
    ['abuela', 'la abuela', 'grandma'], ['abuelo', 'el abuelo', 'grandpa'], ['nina', 'la niña', 'girl']],
    say: [
    ['mama', 'Te quiero, mamá.', 'I love you, Mom.'],
    ['bebe', 'El bebé duerme.', 'The baby sleeps.'],
    ['abuela', 'Mi abuela canta.', 'My grandma sings.'],
    ['papa', 'Mi papá lee un libro.', 'My dad reads a book.'],
    ] },
  { id: 'body', es: 'Cuerpo', en: 'Body', color: '#c9a7ff', words: [
    ['mano', 'la mano', 'hand'], ['pie', 'el pie', 'foot'], ['ojo', 'el ojo', 'eye'],
    ['nariz', 'la nariz', 'nose'], ['boca', 'la boca', 'mouth'], ['oreja', 'la oreja', 'ear']],
    say: [
    ['ojo', 'Tengo dos ojos.', 'I have two eyes.'],
    ['nariz', 'Toco mi nariz.', 'I touch my nose.'],
    ['boca', 'Abro la boca.', 'I open my mouth.'],
    ['mano', 'Mi mano es pequeña.', 'My hand is small.'],
    ] },
  { id: 'outside', es: 'Afuera', en: 'Outside', color: '#6fe0c0', words: [
    ['sol', 'el sol', 'sun'], ['luna', 'la luna', 'moon'], ['estrella', 'la estrella', 'star'],
    ['flor', 'la flor', 'flower'], ['arbol', 'el árbol', 'tree'], ['lluvia', 'la lluvia', 'rain']],
    say: [
    ['luna', 'Veo la luna.', 'I see the moon.'],
    ['sol', 'El sol brilla.', 'The sun shines.'],
    ['arbol', 'El árbol es grande.', 'The tree is big.'],
    ['flor', 'Me gusta la flor.', 'I like the flower.'],
    ] },
  { id: 'home', es: 'En casa', en: 'At home', color: '#ffad42', words: [
    ['casa', 'la casa', 'house'], ['cama', 'la cama', 'bed'], ['silla', 'la silla', 'chair'],
    ['libro', 'el libro', 'book'], ['pelota', 'la pelota', 'ball'], ['zapato', 'el zapato', 'shoe']],
    say: [
    ['libro', 'Leo un libro.', 'I read a book.'],
    ['pelota', 'Quiero la pelota.', 'I want the ball.'],
    ['casa', 'Esta es mi casa.', 'This is my house.'],
    ['cama', 'Mi cama es grande.', 'My bed is big.'],
    ] },
];
