/* Pictures: Microsoft Fluent Emoji 3D, MIT License, Copyright (c) Microsoft Corporation. */
/* Vocabulary. Each object: id | picture code in pics.js | English | Spanish with its article.
   Each action: id | English | Spanish. The id also names its drawing in actions.js.
   Put motivating, everyday words first in a group: practice introduces them in this order. */
const row = s => s.trim().split('\n').map(l => l.trim().split('|'));
const obj = s => row(s).map(([id, pic, en, es]) => ({ id, pic, en, es }));
const act = s => row(s).map(([id, en, es]) => ({ id, en, es, action: true }));

const GROUPS = [
  { id: 'toys', en: 'Toys', es: 'Juguetes', words: obj(`
    ball|26bd|ball|la pelota
    balloon|1f388|balloon|el globo
    bubbles|1fae7|bubbles|las burbujas
    teddy|1f9f8|teddy bear|el osito
    drum|1f941|drum|el tambor
    robot|1f916|robot|el robot
    kite|1fa81|kite|el papalote
    yoyo|1fa80|yo-yo|el yoyo
    guitar|1f3b8|guitar|la guitarra
    present|1f381|present|el regalo`) },
  { id: 'go', en: 'Things that go', es: 'Vehículos', words: obj(`
    car|1f697|car|el carro
    truck|1f69a|truck|el camión
    train|1f682|train|el tren
    plane|2708|airplane|el avión
    bus|1f68c|bus|el autobús
    bike|1f6b2|bike|la bicicleta
    firetruck|1f692|fire truck|el camión de bomberos
    tractor|1f69c|tractor|el tractor
    boat|26f5|boat|el barco
    rocket|1f680|rocket|el cohete
    helicopter|1f681|helicopter|el helicóptero
    policecar|1f693|police car|el carro de policía
    ambulance|1f691|ambulance|la ambulancia`) },
  { id: 'actions', en: 'Actions', es: 'Acciones', words: act(`
    jump|jumping|saltando
    eat|eating|comiendo
    sleep|sleeping|durmiendo
    run|running|corriendo
    drink|drinking|tomando agua
    kick|kicking|pateando
    throw|throwing|tirando la pelota
    cry|crying|llorando
    wash|washing hands|lavándose las manos
    drive|driving|manejando
    clap|clapping|aplaudiendo
    swing|swinging|columpiándose
    read|reading|leyendo
    dance|dancing|bailando
    climb|climbing|subiendo
    swim|swimming|nadando
    ride|riding a bike|andando en bicicleta
    slide|sliding|bajando por el tobogán
    push|pushing|empujando
    open|opening|abriendo la caja
    paint|painting|pintando
    brush|brushing teeth|cepillándose los dientes
    blow|blowing bubbles|soplando burbujas
    fall|falling|cayéndose
    hug|hugging|abrazando`) },
  { id: 'food', en: 'Food', es: 'Comida', words: obj(`
    apple|1f34e|apple|la manzana
    cookie|1f36a|cookie|la galleta
    banana|1f34c|banana|el plátano
    milk|1f95b|milk|la leche
    pizza|1f355|pizza|la pizza
    bread|1f35e|bread|el pan
    egg|1f95a|egg|el huevo
    juice|1f9c3|juice|el jugo
    cheese|1f9c0|cheese|el queso
    icecream|1f366|ice cream|el helado
    cake|1f382|cake|el pastel
    orange|1f34a|orange|la naranja
    grapes|1f347|grapes|las uvas
    strawberry|1f353|strawberry|la fresa
    carrot|1f955|carrot|la zanahoria
    corn|1f33d|corn|el maíz`) },
  { id: 'animals', en: 'Animals', es: 'Animales', words: obj(`
    dog|1f415|dog|el perro
    cat|1f408|cat|el gato
    fish|1f41f|fish|el pez
    bird|1f426|bird|el pájaro
    cow|1f404|cow|la vaca
    pig|1f416|pig|el cerdo
    horse|1f40e|horse|el caballo
    duck|1f986|duck|el pato
    chicken|1f414|chicken|la gallina
    rabbit|1f407|rabbit|el conejo
    frog|1f438|frog|la rana
    bear|1f43b|bear|el oso
    lion|1f981|lion|el león
    monkey|1f412|monkey|el mono
    elephant|1f418|elephant|el elefante
    turtle|1f422|turtle|la tortuga`) },
  { id: 'body', en: 'Body', es: 'El cuerpo', words: obj(`
    eye|1f441|eye|el ojo
    nose|1f443|nose|la nariz
    mouth|1f444|mouth|la boca
    ear|1f442|ear|la oreja
    hand|270b|hand|la mano
    foot|1f9b6|foot|el pie
    tooth|1f9b7|tooth|el diente
    leg|1f9b5|leg|la pierna
    arm|1f4aa|arm|el brazo`) },
  { id: 'clothes', en: 'Clothes', es: 'La ropa', words: obj(`
    shoe|1f45f|shoe|el zapato
    hat|1f9e2|hat|la gorra
    shirt|1f455|shirt|la camisa
    pants|1f456|pants|los pantalones
    socks|1f9e6|socks|los calcetines
    coat|1f9e5|coat|el abrigo
    dress|1f457|dress|el vestido
    boot|1f97e|boot|la bota
    glove|1f9e4|glove|el guante
    glasses|1f453|glasses|los lentes`) },
  { id: 'home', en: 'Home', es: 'La casa', words: obj(`
    bed|1f6cf|bed|la cama
    cup|2615|cup|la taza
    spoon|1f944|spoon|la cuchara
    chair|1fa91|chair|la silla
    door|1f6aa|door|la puerta
    toilet|1f6bd|toilet|el inodoro
    toothbrush|1faa5|toothbrush|el cepillo de dientes
    bathtub|1f6c1|bathtub|la tina
    plate|1f37d|plate|el plato
    soap|1f9fc|soap|el jabón
    key|1f511|key|la llave
    light|1f4a1|light|el foco
    tv|1f4fa|TV|la tele
    clock|23f0|clock|el reloj
    window|1fa9f|window|la ventana
    box|1f4e6|box|la caja
    broom|1f9f9|broom|la escoba
    umbrella|2602|umbrella|el paraguas`) },
  { id: 'school', en: 'School', es: 'La escuela', words: obj(`
    book|1f4d6|book|el libro
    crayon|1f58d|crayon|el crayón
    backpack|1f392|backpack|la mochila
    pencil|270f|pencil|el lápiz
    scissors|2702|scissors|las tijeras
    computer|1f4bb|computer|la computadora
    bell|1f514|bell|la campana`) },
  { id: 'outside', en: 'Outside', es: 'Afuera', words: obj(`
    sun|2600|sun|el sol
    tree|1f333|tree|el árbol
    playslide|1f6dd|slide|el tobogán
    house|1f3e0|house|la casa
    flower|1f33b|flower|la flor
    moon|1f319|moon|la luna
    star|2b50|star|la estrella
    rain|1f327|rain|la lluvia
    snowman|26c4|snowman|el muñeco de nieve
    leaf|1f341|leaf|la hoja
    rainbow|1f308|rainbow|el arcoíris
    cloud|2601|cloud|la nube
    fire|1f525|fire|el fuego`) },
];
/* These words sit out of photo mode until photos/<id>.jpg shows them clearly. */
const NO_PHOTO = ['yoyo', 'star', 'fall'];
GROUPS.forEach(g => g.words.forEach(w => { w.group = g.id; if (w.pic) w.src = PICS[w.pic]; if (!NO_PHOTO.includes(w.id)) w.photo = `photos/${w.id}.jpg`; }));
const WORDS = GROUPS.flatMap(g => g.words);
const BY_ID = Object.fromEntries(WORDS.map(w => [w.id, w]));

/* Words in the same line never share a screen, because either picture could be a fair answer. */
const CLASH = `foot leg|hand arm|shoe boot|coat shirt|truck firetruck|truck ambulance|firetruck ambulance|firetruck policecar
|ambulance policecar|car policecar|car truck|car ambulance|car bus|cup milk|cup juice|milk juice|teddy bear|cloud rain|tree leaf
|bird duck|bird chicken|duck chicken|tooth mouth|tooth toothbrush|bathtub soap|bubbles soap|sun light|light clock|pencil crayon
|house door|house window|spoon plate|snowman hat|box present|throw kick|fall run|run dance|jump dance|throw push|eat brush|drink brush|drink eat|glove hand|socks shoe|socks boot`
  .replace(/\n/g, '').split('|').map(p => p.split(' '));
/* The same, for photos only: one photo also shows the other word, or an orange thing could answer "the orange". */
const PHOTO_CLASH = `orange ball|orange balloon|orange shirt|orange fish|orange carrot|orange moon|swing slide|sleep hug|wash brush|run jump
|nose mouth|tooth hand|pants chair|bed light|bed door|house tree|rocket sun|cloud plane|cloud kite|cloud helicopter|cloud rainbow|cake cookie|computer tv|tractor truck`
  .replace(/\n/g, '').split('|').map(p => p.split(' '));
const clash = (a, b, photo) => (photo ? [...CLASH, ...PHOTO_CLASH] : CLASH).some(([x, y]) => (x === a && y === b) || (x === b && y === a));
