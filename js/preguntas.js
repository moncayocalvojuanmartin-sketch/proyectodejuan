/* ==========================================================================
   preguntas.js — Banco de Desafíos Marinos.
   Cada pregunta pertenece a una zona (que define su tema) y tiene una
   dificultad que determina cuántas conchas otorga al acertar:
   facil = 1, media = 2, dificil = 3.
   ========================================================================== */

var Preguntas = (function () {
  'use strict';

  var CONCHAS_POR_DIFICULTAD = { facil: 1, media: 2, dificil: 3 };

  var BANCO = [

    /* ---------- ZONA 1 · Pulpo Reef — Arrecifes de coral ---------- */
    {
      zona: 1, dificultad: 'facil',
      enunciado: '¿Qué son los corales que forman los arrecifes?',
      opciones: ['Animales llamados pólipos', 'Plantas marinas', 'Rocas de origen volcánico', 'Hongos del fondo del mar'],
      correcta: 0,
      explicacion: 'Los corales son animales: colonias de pequeños pólipos emparentados con las medusas y las anémonas. Su esqueleto de carbonato de calcio es lo que construye el arrecife.'
    },
    {
      zona: 1, dificultad: 'facil',
      enunciado: '¿Qué le da color al coral y le aporta la mayor parte de su alimento?',
      opciones: ['Unas algas microscópicas que viven dentro de él', 'Los minerales del agua de mar', 'Los peces que lo limpian', 'La luz de la luna'],
      correcta: 0,
      explicacion: 'Se llaman zooxantelas. Viven dentro del coral y le entregan alimento mediante la fotosíntesis; a cambio reciben refugio. Es una simbiosis, y también su punto débil.'
    },
    {
      zona: 1, dificultad: 'facil',
      enunciado: '¿Cómo se llama el fenómeno en que un coral pierde su color y queda blanco?',
      opciones: ['Blanqueamiento de coral', 'Marea roja', 'Eutrofización', 'Afloramiento'],
      correcta: 0,
      explicacion: 'Cuando el coral sufre estrés expulsa a sus zooxantelas y queda blanco. No está muerto todavía, pero sin ellas se queda sin alimento y morirá si las condiciones no mejoran.'
    },
    {
      zona: 1, dificultad: 'facil',
      enunciado: '¿Cuál es la causa principal del blanqueamiento de los corales?',
      opciones: ['El aumento de la temperatura del mar', 'El ruido de los barcos', 'La luna llena', 'El exceso de peces herbívoros'],
      correcta: 0,
      explicacion: 'Bastan una o dos semanas con el agua un par de grados por encima de lo normal. Por eso el calentamiento global es hoy la mayor amenaza para los arrecifes del planeta.'
    },
    {
      zona: 1, dificultad: 'facil',
      enunciado: 'Los arrecifes ocupan menos del 1% del fondo marino. ¿Qué proporción de las especies marinas albergan?',
      opciones: ['Alrededor del 25%', 'Menos del 1%', 'Cerca del 70%', 'Prácticamente ninguna'],
      correcta: 0,
      explicacion: 'Aproximadamente una de cada cuatro especies marinas conocidas depende de los arrecifes. Por eso se les llama "las selvas tropicales del mar".'
    },
    {
      zona: 1, dificultad: 'facil',
      enunciado: 'Además de albergar vida, ¿qué servicio presta un arrecife a la costa que tiene detrás?',
      opciones: ['Frena el oleaje y evita la erosión', 'Aumenta la altura de las olas', 'Calienta el agua de las playas', 'Genera corrientes de agua dulce'],
      correcta: 0,
      explicacion: 'Un arrecife sano puede disipar buena parte de la energía de las olas. Funciona como un rompeolas natural que protege playas, manglares y poblaciones de las tormentas.'
    },
    {
      zona: 1, dificultad: 'facil',
      enunciado: '¿Cuál es el sistema de arrecifes de coral más grande del mundo?',
      opciones: ['La Gran Barrera de Coral, en Australia', 'El arrecife del Mar Rojo', 'El arrecife de Florida', 'El atolón de Bikini'],
      correcta: 0,
      explicacion: 'Se extiende más de 2.300 km frente a la costa de Australia y es visible desde el espacio. Ha sufrido varios episodios masivos de blanqueamiento en las últimas décadas.'
    },
    {
      zona: 1, dificultad: 'facil',
      enunciado: '¿Qué ingrediente de algunos protectores solares daña a los corales?',
      opciones: ['La oxibenzona', 'El óxido de zinc', 'La glicerina', 'El agua purificada'],
      correcta: 0,
      explicacion: 'La oxibenzona favorece el blanqueamiento y daña las larvas de coral. Varios destinos turísticos ya la prohibieron; existen protectores minerales que son seguros para el arrecife.'
    },

    /* ---------- ZONA 2 · Golden Kelp Forests — Bosques de algas ---------- */
    {
      zona: 2, dificultad: 'facil',
      enunciado: '¿Qué es el kelp?',
      opciones: ['Un alga parda gigante', 'Un coral de aguas frías', 'Un pez de gran tamaño', 'Una esponja marina'],
      correcta: 0,
      explicacion: 'El kelp es un alga parda que puede superar los 30 metros de largo. Sus densas agrupaciones forman verdaderos bosques submarinos llenos de vida.'
    },
    {
      zona: 2, dificultad: 'facil',
      enunciado: '¿Qué condiciones necesita el kelp para formar bosques?',
      opciones: ['Agua fría, rica en nutrientes y con luz', 'Agua cálida y sin corrientes', 'Agua dulce y estancada', 'Total oscuridad y mucha profundidad'],
      correcta: 0,
      explicacion: 'Por eso los grandes bosques de kelp están en costas templadas y frías, como California, Chile o Sudáfrica, donde las corrientes traen nutrientes desde el fondo.'
    },
    {
      zona: 2, dificultad: 'facil',
      enunciado: '¿Cómo se sujeta el kelp al fondo del mar?',
      opciones: ['Con un grampón que se agarra a la roca', 'Con raíces que absorben nutrientes', 'Con ventosas como las del pulpo', 'Flota libremente, sin sujetarse'],
      correcta: 0,
      explicacion: 'El grampón parece una raíz, pero solo sirve de ancla: el alga absorbe los nutrientes por toda su superficie, directamente del agua.'
    },
    {
      zona: 2, dificultad: 'facil',
      enunciado: '¿Qué aportan las algas marinas a la atmósfera del planeta?',
      opciones: ['Oxígeno, mediante la fotosíntesis', 'Dióxido de carbono', 'Metano', 'Vapor de agua salada'],
      correcta: 0,
      explicacion: 'Igual que las plantas terrestres, las algas capturan CO₂ y liberan oxígeno. El océano genera cerca de la mitad del oxígeno que respiramos.'
    },
    {
      zona: 2, dificultad: 'media',
      enunciado: '¿Qué animal protege los bosques de kelp manteniendo a raya a los erizos de mar?',
      opciones: ['La nutria marina', 'El delfín nariz de botella', 'La ballena jorobada', 'El pingüino de Humboldt'],
      correcta: 0,
      explicacion: 'La nutria marina come erizos sin parar. Es una "especie clave": su presencia sostiene todo el ecosistema aunque su población sea pequeña.'
    },
    {
      zona: 2, dificultad: 'media',
      enunciado: 'Si desaparecen las nutrias marinas de una zona, ¿qué suele ocurrir con el bosque de kelp?',
      opciones: ['Los erizos se multiplican y lo arrasan', 'El kelp crece el doble de rápido', 'El agua se vuelve más fría', 'No ocurre ningún cambio'],
      correcta: 0,
      explicacion: 'Sin su depredador, los erizos devoran los grampones y el bosque se desploma. Queda un fondo pelado que los biólogos llaman "erizal" o desierto de erizos.'
    },
    {
      zona: 2, dificultad: 'media',
      enunciado: 'En condiciones ideales, ¿cuánto puede crecer el kelp gigante en un solo día?',
      opciones: ['Hasta medio metro', 'Un par de milímetros', 'Unos 5 metros', 'No crece: solo se alarga al morir'],
      correcta: 0,
      explicacion: 'Es uno de los seres vivos de crecimiento más rápido del planeta. Esa velocidad le permite recuperarse pronto de las tormentas, si el ecosistema está sano.'
    },
    {
      zona: 2, dificultad: 'media',
      enunciado: '¿Qué fenómeno climático está destruyendo bosques de kelp en todo el mundo?',
      opciones: ['Las olas de calor marinas', 'Las lluvias de invierno', 'Los eclipses solares', 'El deshielo de los glaciares de montaña'],
      correcta: 0,
      explicacion: 'Una ola de calor marina puede acabar con un bosque entero en pocas semanas. El kelp necesita agua fría, y el mar se está calentando.'
    },

    /* ---------- ZONA 3 · Pei-Pei Atoll — Biodiversidad marina ---------- */
    {
      zona: 3, dificultad: 'media',
      enunciado: '¿Cuántos corazones tiene un pulpo?',
      opciones: ['Tres', 'Uno', 'Dos', 'Cinco'],
      correcta: 0,
      explicacion: 'Dos bombean sangre hacia las branquias y el tercero al resto del cuerpo. Su sangre es azul porque transporta oxígeno con cobre en vez de hierro.'
    },
    {
      zona: 3, dificultad: 'media',
      enunciado: '¿Qué hace único al caballito de mar entre todos los peces?',
      opciones: ['El macho gesta y da a luz a las crías', 'Puede vivir fuera del agua', 'No tiene ojos', 'Cambia de especie al crecer'],
      correcta: 0,
      explicacion: 'La hembra deposita los huevos en una bolsa del macho, y él los incuba hasta que nacen. Es el único grupo animal donde el macho se embaraza de verdad.'
    },
    {
      zona: 3, dificultad: 'media',
      enunciado: '¿Con qué animal vive el pez payaso en simbiosis?',
      opciones: ['La anémona de mar', 'La estrella de mar', 'El erizo de mar', 'El pepino de mar'],
      correcta: 0,
      explicacion: 'Una mucosa especial protege al pez payaso del veneno de la anémona. Él encuentra refugio y ella recibe limpieza, nutrientes y defensa frente a otros peces.'
    },
    {
      zona: 3, dificultad: 'media',
      enunciado: '¿Qué es el fitoplancton?',
      opciones: ['Organismos microscópicos que hacen fotosíntesis', 'Crías de pez recién nacidas', 'Restos de plástico flotante', 'Sal disuelta en el agua'],
      correcta: 0,
      explicacion: 'Es la base de casi toda la cadena alimenticia del océano y produce una parte enorme del oxígeno del planeta, pese a ser invisible a simple vista.'
    },
    {
      zona: 3, dificultad: 'media',
      enunciado: '¿Qué es un atolón?',
      opciones: ['Un arrecife en forma de anillo alrededor de una laguna', 'Una fosa muy profunda', 'Una corriente de agua caliente', 'Una playa de arena negra'],
      correcta: 0,
      explicacion: 'Se forma cuando una isla volcánica se hunde lentamente y el coral que la rodeaba sigue creciendo hacia arriba, dejando un anillo con una laguna en el centro.'
    },
    {
      zona: 3, dificultad: 'media',
      enunciado: 'Aproximadamente, ¿qué parte del oxígeno del planeta produce el océano?',
      opciones: ['Cerca de la mitad', 'Menos del 1%', 'Alrededor del 5%', 'Casi la totalidad'],
      correcta: 0,
      explicacion: 'En torno al 50%, gracias sobre todo al fitoplancton. Cuidar el mar es, literalmente, cuidar el aire que respiramos.'
    },
    {
      zona: 3, dificultad: 'media',
      enunciado: '¿Qué caracteriza a la zona afótica del océano?',
      opciones: ['No llega la luz del sol', 'El agua es dulce', 'Está siempre congelada', 'Es la más rica en algas'],
      correcta: 0,
      explicacion: 'Por debajo de unos 200 metros la luz ya no basta para la fotosíntesis. Allí muchos animales fabrican su propia luz: es la bioluminiscencia.'
    },
    {
      zona: 3, dificultad: 'media',
      enunciado: 'Que una especie sea "endémica" de un lugar significa que...',
      opciones: ['Solo existe de forma natural en ese lugar', 'Está a punto de extinguirse', 'Fue llevada allí por el ser humano', 'Migra cada año a ese lugar'],
      correcta: 0,
      explicacion: 'Las especies endémicas son especialmente frágiles: si su único hábitat se destruye, desaparecen del planeta entero. Las islas y atolones están llenos de ellas.'
    },

    /* ---------- ZONA 4 · Turtle Shallows — Especies en peligro ---------- */
    {
      zona: 4, dificultad: 'media',
      enunciado: '¿Por qué las bolsas de plástico son mortales para las tortugas marinas?',
      opciones: ['Las confunden con medusas y se las comen', 'Les tapan la vista al nadar', 'Les cambian el color del caparazón', 'Las asustan y las alejan de la costa'],
      correcta: 0,
      explicacion: 'Una bolsa flotando se parece muchísimo a una medusa. Al tragarla, la tortuga sufre obstrucciones digestivas y puede morir de hambre con el estómago lleno.'
    },
    {
      zona: 4, dificultad: 'media',
      enunciado: '¿Qué determina si las crías de tortuga marina nacen macho o hembra?',
      opciones: ['La temperatura de la arena del nido', 'El tamaño del huevo', 'La profundidad del nido', 'La fase lunar de la puesta'],
      correcta: 0,
      explicacion: 'La arena más cálida produce hembras y la más fría, machos. Con el calentamiento global, en algunas playas ya nacen casi únicamente hembras.'
    },
    {
      zona: 4, dificultad: 'media',
      enunciado: '¿Qué es la captura incidental o "bycatch"?',
      opciones: ['Especies no buscadas que caen en las redes', 'Pescar de noche sin permiso', 'Criar peces en cautiverio', 'Pescar más allá del límite legal'],
      correcta: 0,
      explicacion: 'Tortugas, delfines, tiburones y aves marinas mueren atrapados en artes de pesca dirigidos a otras especies. Es una de las mayores causas de mortalidad marina.'
    },
    {
      zona: 4, dificultad: 'media',
      enunciado: '¿Por qué las luces artificiales en las playas amenazan a las tortugas recién nacidas?',
      opciones: ['Las desorientan y se alejan del mar', 'Les queman el caparazón', 'Atraen a sus depredadores naturales', 'Impiden que los huevos se abran'],
      correcta: 0,
      explicacion: 'Las crías buscan el reflejo de la luna sobre el agua. Las luces de hoteles y calles las hacen caminar tierra adentro, donde mueren deshidratadas o atropelladas.'
    },
    {
      zona: 4, dificultad: 'dificil',
      enunciado: '¿Qué significa exactamente que haya sobrepesca en una zona?',
      opciones: ['Se extraen peces más rápido de lo que logran reproducirse', 'Se pesca con redes demasiado grandes', 'Se pesca en temporada de lluvias', 'Hay demasiados peces para el alimento disponible'],
      correcta: 0,
      explicacion: 'El problema no es el número absoluto sino el ritmo: si se saca más de lo que la población repone, esta se desploma y puede no recuperarse jamás.'
    },
    {
      zona: 4, dificultad: 'dificil',
      enunciado: '¿Qué método de pesca arrasa el fondo marino a su paso?',
      opciones: ['La pesca de arrastre', 'La pesca con caña', 'La pesca con nasas', 'El buceo con arpón'],
      correcta: 0,
      explicacion: 'Las redes de arrastre barren el lecho marino y destruyen corales, esponjas y praderas que tardan siglos en formarse. Se ha comparado con talar un bosque para cazar un conejo.'
    },
    {
      zona: 4, dificultad: 'dificil',
      enunciado: '¿Qué organización publica la "Lista Roja" de especies amenazadas?',
      opciones: ['La UICN', 'La OMS', 'La FIFA', 'La NASA'],
      correcta: 0,
      explicacion: 'La Unión Internacional para la Conservación de la Naturaleza clasifica a cada especie desde "preocupación menor" hasta "extinta". Es la referencia mundial en conservación.'
    },
    {
      zona: 4, dificultad: 'dificil',
      enunciado: '¿Por qué es grave para el ecosistema perder a los tiburones?',
      opciones: ['Son depredadores tope y mantienen el equilibrio', 'Son los únicos que comen plástico', 'Producen la mayor parte del oxígeno', 'Fabrican el coral de los arrecifes'],
      correcta: 0,
      explicacion: 'Al desaparecer, sus presas se multiplican sin control y arrasan los niveles inferiores de la cadena. Un arrecife sin tiburones termina degradándose por completo.'
    },

    /* ---------- ZONA 5 · Sunken Atlantis — Contaminación y conservación ---------- */
    {
      zona: 5, dificultad: 'dificil',
      enunciado: '¿Qué son los microplásticos?',
      opciones: ['Fragmentos de plástico menores de 5 milímetros', 'Plásticos que se disuelven en el agua', 'Bacterias que comen plástico', 'Plásticos fabricados con algas'],
      correcta: 0,
      explicacion: 'Provienen de la fragmentación de residuos y de fibras textiles. Ya se han hallado en el plancton, en la sal de mesa y en el propio cuerpo humano.'
    },
    {
      zona: 5, dificultad: 'dificil',
      enunciado: '¿Qué es la acidificación del océano?',
      opciones: ['El descenso del pH del mar al absorber CO₂', 'El aumento de la sal del agua', 'La llegada de ácidos industriales por los ríos', 'El calentamiento de las aguas superficiales'],
      correcta: 0,
      explicacion: 'Al disolverse en el agua, el CO₂ atmosférico forma ácido carbónico. El pH del océano ya ha bajado de forma medible desde la Revolución Industrial.'
    },
    {
      zona: 5, dificultad: 'dificil',
      enunciado: '¿Por qué la acidificación perjudica a corales, moluscos y caracoles marinos?',
      opciones: ['Les cuesta formar sus estructuras de carbonato de calcio', 'Les impide encontrar alimento', 'Los vuelve más visibles a los depredadores', 'Les sube la temperatura corporal'],
      correcta: 0,
      explicacion: 'El agua más ácida disuelve el carbonato de calcio con que fabrican conchas y esqueletos. Algunos animales llegan a gastar tanta energía en repararlos que dejan de crecer.'
    },
    {
      zona: 5, dificultad: 'dificil',
      enunciado: '¿Qué es una "zona muerta" del océano?',
      opciones: ['Un área con tan poco oxígeno que la vida no sobrevive', 'Una fosa donde nunca ha habido vida', 'Un lugar donde el agua está congelada todo el año', 'Una región donde está prohibido pescar'],
      correcta: 0,
      explicacion: 'Son áreas hipóxicas donde peces e invertebrados mueren o huyen. La del Golfo de México llega a superar los 20.000 km² en verano.'
    },
    {
      zona: 5, dificultad: 'dificil',
      enunciado: '¿Qué provoca principalmente la aparición de zonas muertas?',
      opciones: ['El exceso de fertilizantes que llega al mar por los ríos', 'El ruido de los barcos de carga', 'La pesca deportiva', 'Las corrientes frías de profundidad'],
      correcta: 0,
      explicacion: 'Los nutrientes agrícolas disparan floraciones de algas; al morir y descomponerse, las bacterias consumen todo el oxígeno del agua. Se llama eutrofización.'
    },
    {
      zona: 5, dificultad: 'dificil',
      enunciado: '¿Qué es un Área Marina Protegida (AMP)?',
      opciones: ['Una zona del mar con actividades restringidas para conservarla', 'Un criadero artificial de peces', 'Una playa cerrada al público', 'Un puerto de uso exclusivamente militar'],
      correcta: 0,
      explicacion: 'En las AMP bien gestionadas los peces crecen más grandes y numerosos, y ese excedente repuebla las aguas vecinas: conservar también beneficia a la pesca.'
    },
    {
      zona: 5, dificultad: 'dificil',
      enunciado: 'Aproximadamente, ¿cuánto del CO₂ emitido por el ser humano ha absorbido el océano?',
      opciones: ['Entre un cuarto y un tercio', 'Prácticamente nada', 'Más del 90%', 'Exactamente la mitad'],
      correcta: 0,
      explicacion: 'El océano ha amortiguado enormemente el cambio climático, pero a un precio: ese CO₂ es justamente el que lo está acidificando y calentando.'
    },
    {
      zona: 5, dificultad: 'dificil',
      enunciado: '¿A qué se llama "carbono azul"?',
      opciones: ['Al carbono capturado por manglares, marismas y praderas marinas', 'Al CO₂ disuelto en los icebergs', 'Al carbón mineral extraído del fondo del mar', 'Al carbono que emiten los barcos'],
      correcta: 0,
      explicacion: 'Estos ecosistemas costeros almacenan carbono en sus suelos durante siglos, y por hectárea capturan mucho más que un bosque tropical. Protegerlos es acción climática.'
    }
  ];

  /* --- Consultas ------------------------------------------------------ */

  function porZona(zona) {
    var lista = [];
    for (var i = 0; i < BANCO.length; i++) {
      if (BANCO[i].zona === zona) lista.push(i);
    }
    return lista;
  }

  function obtener(indice) {
    return BANCO[indice];
  }

  function conchasDe(pregunta) {
    return CONCHAS_POR_DIFICULTAD[pregunta.dificultad] || 1;
  }

  function total() {
    return BANCO.length;
  }

  return {
    banco: BANCO,
    porZona: porZona,
    obtener: obtener,
    conchasDe: conchasDe,
    total: total,
    CONCHAS_POR_DIFICULTAD: CONCHAS_POR_DIFICULTAD
  };
})();
