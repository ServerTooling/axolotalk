// The whole course. To add a word: add a line here and a picture with the same id in art.js.
// Each word: [id, Spanish, English]. Each sentence in "say": [picture id, Spanish, English].
const LEVELS = { 1: 'First words', 2: 'Keep going', 3: 'Longer sentences' };
const TOPICS = [
  { id: 'animals', es: 'Animales', en: 'Animals', color: '#ff7a59', level: 1, words: [
    ['perro', 'el perro', 'dog'], ['gato', 'el gato', 'cat'], ['pajaro', 'el pájaro', 'bird'],
    ['pez', 'el pez', 'fish'], ['caballo', 'el caballo', 'horse'], ['vaca', 'la vaca', 'cow']],
    say: [
    ['gato', 'Veo un gato.', 'I see a cat.'],
    ['pez', 'El pez nada.', 'The fish swims.'],
    ['caballo', 'El caballo corre.', 'The horse runs.'],
    ['perro', 'Mi perro come pan.', 'My dog eats bread.'],
    ] },
  { id: 'colors', es: 'Colores', en: 'Colors', color: '#ffc62e', level: 1, words: [
    ['rojo', 'rojo', 'red'], ['azul', 'azul', 'blue'], ['amarillo', 'amarillo', 'yellow'],
    ['verde', 'verde', 'green'], ['rosa', 'rosa', 'pink'], ['negro', 'negro', 'black']],
    say: [
    ['azul', 'Me gusta el azul.', 'I like blue.'],
    ['sol', 'El sol es amarillo.', 'The sun is yellow.'],
    ['manzana', 'La manzana es roja.', 'The apple is red.'],
    ['verde', 'Mi color es verde.', 'My color is green.'],
    ] },
  { id: 'numbers', es: 'Números', en: 'Numbers', color: '#8ed8f8', level: 1, words: [
    ['uno', 'uno', 'one'], ['dos', 'dos', 'two'], ['tres', 'tres', 'three'],
    ['cuatro', 'cuatro', 'four'], ['cinco', 'cinco', 'five'], ['seis', 'seis', 'six']],
    say: [
    ['uno', 'Hay un pato.', 'There is one duck.'],
    ['tres', 'Tengo tres patos.', 'I have three ducks.'],
    ['cinco', 'Veo cinco patos.', 'I see five ducks.'],
    ['dos', 'Hay dos patos aquí.', 'There are two ducks here.'],
    ] },
  { id: 'food', es: 'Comida', en: 'Food', color: '#a6dd5b', level: 1, words: [
    ['manzana', 'la manzana', 'apple'], ['platano', 'el plátano', 'banana'], ['pan', 'el pan', 'bread'],
    ['leche', 'la leche', 'milk'], ['huevo', 'el huevo', 'egg'], ['queso', 'el queso', 'cheese']],
    say: [
    ['leche', 'Quiero leche.', 'I want milk.'],
    ['pan', 'Me gusta el pan.', 'I like bread.'],
    ['manzana', 'Quiero una manzana.', 'I want an apple.'],
    ['huevo', 'Yo como un huevo.', 'I eat an egg.'],
    ] },
  { id: 'family', es: 'Familia', en: 'Family', color: '#ff9ec4', level: 1, words: [
    ['mama', 'la mamá', 'mom'], ['papa', 'el papá', 'dad'], ['bebe', 'el bebé', 'baby'],
    ['abuela', 'la abuela', 'grandma'], ['abuelo', 'el abuelo', 'grandpa'], ['nina', 'la niña', 'girl']],
    say: [
    ['mama', 'Te quiero, mamá.', 'I love you, Mom.'],
    ['bebe', 'El bebé duerme.', 'The baby sleeps.'],
    ['abuela', 'Mi abuela canta.', 'My grandma sings.'],
    ['papa', 'Mi papá lee un libro.', 'My dad reads a book.'],
    ] },
  { id: 'body', es: 'Cuerpo', en: 'Body', color: '#c9a7ff', level: 1, words: [
    ['mano', 'la mano', 'hand'], ['pie', 'el pie', 'foot'], ['ojo', 'el ojo', 'eye'],
    ['nariz', 'la nariz', 'nose'], ['boca', 'la boca', 'mouth'], ['oreja', 'la oreja', 'ear']],
    say: [
    ['ojo', 'Tengo dos ojos.', 'I have two eyes.'],
    ['nariz', 'Toco mi nariz.', 'I touch my nose.'],
    ['boca', 'Abro la boca.', 'I open my mouth.'],
    ['mano', 'Mi mano es pequeña.', 'My hand is small.'],
    ] },
  { id: 'outside', es: 'Afuera', en: 'Outside', color: '#6fe0c0', level: 1, words: [
    ['sol', 'el sol', 'sun'], ['luna', 'la luna', 'moon'], ['estrella', 'la estrella', 'star'],
    ['flor', 'la flor', 'flower'], ['arbol', 'el árbol', 'tree'], ['lluvia', 'la lluvia', 'rain']],
    say: [
    ['luna', 'Veo la luna.', 'I see the moon.'],
    ['sol', 'El sol brilla.', 'The sun shines.'],
    ['arbol', 'El árbol es grande.', 'The tree is big.'],
    ['flor', 'Me gusta la flor.', 'I like the flower.'],
    ] },
  { id: 'home', es: 'En casa', en: 'At home', color: '#ffad42', level: 1, words: [
    ['casa', 'la casa', 'house'], ['cama', 'la cama', 'bed'], ['silla', 'la silla', 'chair'],
    ['libro', 'el libro', 'book'], ['pelota', 'la pelota', 'ball'], ['zapato', 'el zapato', 'shoe']],
    say: [
    ['libro', 'Leo un libro.', 'I read a book.'],
    ['pelota', 'Quiero la pelota.', 'I want the ball.'],
    ['casa', 'Esta es mi casa.', 'This is my house.'],
    ['cama', 'Mi cama es grande.', 'My bed is big.'],
    ] },
  { id: 'greetings', es: 'Saludos', en: 'Hello and thanks', color: '#ffc62e', level: 2, words: [
    ['hola', 'hola', 'hello'], ['gracias', 'gracias', 'thank you'], ['porfavor', 'por favor', 'please'],
    ['dias', 'buenos días', 'good morning'], ['noches', 'buenas noches', 'good night'], ['tequiero', 'te quiero', 'I love you']],
    say: [
    ['hola', 'Hola, me llamo Lolo.', 'Hello, my name is Lolo.'],
    ['gracias', 'Muchas gracias, mamá.', 'Thank you very much, Mom.'],
    ['leche', 'Quiero leche, por favor.', 'I want milk, please.'],
    ['noches', 'Buenas noches, papá.', 'Good night, Dad.'],
    ] },
  { id: 'wild', es: 'Animales salvajes', en: 'Wild animals', color: '#a6dd5b', level: 2, words: [
    ['leon', 'el león', 'lion'], ['elefante', 'el elefante', 'elephant'], ['mono', 'el mono', 'monkey'],
    ['tortuga', 'la tortuga', 'turtle'], ['rana', 'la rana', 'frog'], ['pato', 'el pato', 'duck']],
    say: [
    ['elefante', 'El elefante es muy grande.', 'The elephant is very big.'],
    ['rana', 'La rana es verde.', 'The frog is green.'],
    ['mono', 'El mono come plátanos.', 'The monkey eats bananas.'],
    ['tortuga', 'La tortuga camina despacio.', 'The turtle walks slowly.'],
    ] },
  { id: 'clothes', es: 'Ropa', en: 'Clothes', color: '#ff9ec4', level: 2, words: [
    ['camisa', 'la camisa', 'shirt'], ['pantalon', 'el pantalón', 'pants'], ['vestido', 'el vestido', 'dress'],
    ['sombrero', 'el sombrero', 'hat'], ['calcetines', 'los calcetines', 'socks'], ['abrigo', 'el abrigo', 'coat']],
    say: [
    ['sombrero', 'Me gusta tu sombrero.', 'I like your hat.'],
    ['calcetines', '¿Dónde están mis calcetines?', 'Where are my socks?'],
    ['camisa', 'Quiero la camisa nueva.', 'I want the new shirt.'],
    ['abrigo', 'Hace frío, ponte el abrigo.', 'It’s cold, put on your coat.'],
    ] },
  { id: 'garden', es: 'Frutas y verduras', en: 'Fruit and vegetables', color: '#ff7a59', level: 2, words: [
    ['fresa', 'la fresa', 'strawberry'], ['uvas', 'las uvas', 'grapes'], ['sandia', 'la sandía', 'watermelon'],
    ['zanahoria', 'la zanahoria', 'carrot'], ['maiz', 'el maíz', 'corn'], ['tomate', 'el tomate', 'tomato']],
    say: [
    ['zanahoria', 'El caballo come una zanahoria.', 'The horse eats a carrot.'],
    ['uvas', '¿Quieres uvas o sandía?', 'Do you want grapes or watermelon?'],
    ['fresa', 'La fresa es roja y dulce.', 'The strawberry is red and sweet.'],
    ['tomate', 'Hay un tomate en la mesa.', 'There is a tomato on the table.'],
    ] },
  { id: 'treats', es: 'Cosas ricas', en: 'Tasty things', color: '#8ed8f8', level: 2, words: [
    ['agua', 'el agua', 'water'], ['jugo', 'el jugo', 'juice'], ['galleta', 'la galleta', 'cookie'],
    ['pastel', 'el pastel', 'cake'], ['helado', 'el helado', 'ice cream'], ['pizza', 'la pizza', 'pizza']],
    say: [
    ['pastel', 'Comemos pastel y helado.', 'We eat cake and ice cream.'],
    ['agua', 'Tengo sed, quiero agua.', 'I’m thirsty, I want water.'],
    ['galleta', '¿Me das una galleta?', 'Can you give me a cookie?'],
    ['helado', 'El helado está muy frío.', 'The ice cream is very cold.'],
    ] },
  { id: 'feelings', es: 'Sentimientos', en: 'Feelings', color: '#c9a7ff', level: 2, words: [
    ['feliz', 'feliz', 'happy'], ['triste', 'triste', 'sad'], ['enojado', 'enojado', 'angry'],
    ['cansado', 'cansado', 'tired'], ['asustado', 'asustado', 'scared'], ['enfermo', 'enfermo', 'sick']],
    say: [
    ['cansado', 'Papá está cansado.', 'Dad is tired.'],
    ['triste', '¿Por qué estás triste?', 'Why are you sad?'],
    ['feliz', 'Estoy muy feliz contigo.', 'I am very happy with you.'],
    ['enfermo', 'El niño está enfermo.', 'The boy is sick.'],
    ] },
  { id: 'travel', es: 'Transporte', en: 'Getting around', color: '#ffad42', level: 3, words: [
    ['carro', 'el carro', 'car'], ['autobus', 'el autobús', 'bus'], ['tren', 'el tren', 'train'],
    ['avion', 'el avión', 'plane'], ['barco', 'el barco', 'boat'], ['bicicleta', 'la bicicleta', 'bicycle']],
    say: [
    ['avion', 'El avión vuela muy alto.', 'The plane flies very high.'],
    ['bicicleta', 'Mi hermana tiene una bicicleta.', 'My sister has a bicycle.'],
    ['tren', 'El tren es largo y rápido.', 'The train is long and fast.'],
    ['autobus', 'Vamos a la escuela en autobús.', 'We go to school by bus.'],
    ] },
  { id: 'school', es: 'Escuela', en: 'School', color: '#6fe0c0', level: 3, words: [
    ['lapiz', 'el lápiz', 'pencil'], ['mochila', 'la mochila', 'backpack'], ['escuela', 'la escuela', 'school'],
    ['maestra', 'la maestra', 'teacher'], ['tijeras', 'las tijeras', 'scissors'], ['reloj', 'el reloj', 'clock']],
    say: [
    ['lapiz', 'Escribo con mi lápiz.', 'I write with my pencil.'],
    ['maestra', 'La maestra lee un cuento.', 'The teacher reads a story.'],
    ['escuela', 'Me gusta ir a la escuela.', 'I like going to school.'],
    ['mochila', 'El libro está en la mochila.', 'The book is in the backpack.'],
    ] },
  { id: 'weather', es: 'El tiempo', en: 'Weather', color: '#8ed8f8', level: 3, words: [
    ['nieve', 'la nieve', 'snow'], ['viento', 'el viento', 'wind'], ['nube', 'la nube', 'cloud'],
    ['arcoiris', 'el arcoíris', 'rainbow'], ['calor', 'el calor', 'heat'], ['frio', 'el frío', 'cold']],
    say: [
    ['calor', 'Tengo mucho calor.', 'I’m very hot.'],
    ['viento', 'El viento mueve los árboles.', 'The wind moves the trees.'],
    ['nieve', 'La nieve es blanca y fría.', 'Snow is white and cold.'],
    ['arcoiris', 'Hay un arcoíris en el cielo.', 'There is a rainbow in the sky.'],
    ] },
  { id: 'numbers2', es: 'Más números', en: 'More numbers', color: '#ffc62e', level: 3, words: [
    ['siete', 'siete', 'seven'], ['ocho', 'ocho', 'eight'], ['nueve', 'nueve', 'nine'],
    ['diez', 'diez', 'ten'], ['once', 'once', 'eleven'], ['doce', 'doce', 'twelve']],
    say: [
    ['diez', 'Puedo contar hasta diez.', 'I can count to ten.'],
    ['nueve', 'Tengo nueve patos pequeños.', 'I have nine little ducks.'],
    ['ocho', 'Mi hermano tiene ocho años.', 'My brother is eight years old.'],
    ['siete', 'Hay siete patos en el agua.', 'There are seven ducks in the water.'],
    ] },
  { id: 'actions', es: 'Acciones', en: 'Things we do', color: '#ff7a59', level: 3, words: [
    ['correr', 'correr', 'to run'], ['bailar', 'bailar', 'to dance'], ['nadar', 'nadar', 'to swim'],
    ['dormir', 'dormir', 'to sleep'], ['cantar', 'cantar', 'to sing'], ['leer', 'leer', 'to read']],
    say: [
    ['dormir', 'Es hora de dormir.', 'It’s time to sleep.'],
    ['nadar', '¿Quieres nadar conmigo?', 'Do you want to swim with me?'],
    ['cantar', 'Vamos a cantar y bailar.', 'Let’s sing and dance.'],
    ['correr', 'Me gusta correr en el parque.', 'I like to run in the park.'],
    ] },
  { id: 'places', es: 'Lugares', en: 'Places', color: '#a6dd5b', level: 3, words: [
    ['playa', 'la playa', 'beach'], ['montana', 'la montaña', 'mountain'], ['ciudad', 'la ciudad', 'city'],
    ['mar', 'el mar', 'sea'], ['isla', 'la isla', 'island'], ['castillo', 'el castillo', 'castle']],
    say: [
    ['playa', 'Jugamos en la playa.', 'We play at the beach.'],
    ['montana', 'La montaña es muy alta.', 'The mountain is very tall.'],
    ['castillo', 'El rey vive en un castillo.', 'The king lives in a castle.'],
    ['isla', 'El barco va a la isla.', 'The boat goes to the island.'],
    ] },
];
